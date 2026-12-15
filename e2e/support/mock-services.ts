/**
 * Local stand-ins for the external services used in e2e tests:
 *  - HTTP :3201  S3-compatible PUT (Cloudflare R2), public GET of stored files,
 *                and /__test/* endpoints to inspect/reset captured data.
 *  - SMTP :2526  accepts AUTH PLAIN/LOGIN and records every message.
 * Nothing leaves the machine.
 */
import http from "node:http";
import net from "node:net";

const HTTP_PORT = Number(process.env.MOCK_HTTP_PORT ?? 3201);
const SMTP_PORT = Number(process.env.MOCK_SMTP_PORT ?? 2526);

type StoredObject = { body: Buffer; contentType: string };
type Mail = { from: string; to: string[]; raw: string; subject: string };

const objects = new Map<string, StoredObject>();
const mails: Mail[] = [];
const puts: { key: string; contentType: string; cacheControl: string; authorized: boolean }[] = [];
const deletes: string[] = [];

// ── HTTP: S3 + public bucket + inspector ─────────────────────────────────────
http
  .createServer((req, res) => {
    const url = new URL(req.url ?? "/", `http://localhost:${HTTP_PORT}`);
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const body = Buffer.concat(chunks);
      if (url.pathname === "/__test/mails") return sendJson(res, mails);
      if (url.pathname === "/__test/puts") return sendJson(res, puts);
      if (url.pathname === "/__test/deletes") return sendJson(res, deletes);
      if (url.pathname === "/__test/objects") return sendJson(res, [...objects.keys()]);
      if (url.pathname === "/__test/reset") {
        mails.length = 0;
        puts.length = 0;
        deletes.length = 0;
        objects.clear();
        return sendJson(res, { ok: true });
      }
      // S3 path-style: PUT /<bucket>/<key>
      if (req.method === "PUT") {
        const [, bucket, ...rest] = url.pathname.split("/");
        const key = decodeURIComponent(rest.join("/"));
        const authorized = String(req.headers.authorization ?? "").startsWith("AWS4-HMAC-SHA256");
        puts.push({ key, contentType: String(req.headers["content-type"]), cacheControl: String(req.headers["cache-control"]), authorized });
        if (bucket !== "e2e-bucket" || !authorized) {
          res.writeHead(403, { "content-type": "application/xml" });
          return res.end("<Error><Code>AccessDenied</Code></Error>");
        }
        objects.set(key, { body, contentType: String(req.headers["content-type"] ?? "application/octet-stream") });
        res.writeHead(200, { ETag: '"e2e"' });
        return res.end();
      }
      // S3 path-style: DELETE /<bucket>/<key>
      if (req.method === "DELETE") {
        const [, bucket, ...rest] = url.pathname.split("/");
        const key = decodeURIComponent(rest.join("/"));
        if (bucket !== "e2e-bucket" || !String(req.headers.authorization ?? "").startsWith("AWS4-HMAC-SHA256")) {
          res.writeHead(403);
          return res.end();
        }
        deletes.push(key);
        objects.delete(key);
        res.writeHead(204);
        return res.end();
      }
      // Public bucket URL: GET /public/<key>
      if (req.method === "GET" && url.pathname.startsWith("/public/")) {
        const obj = objects.get(decodeURIComponent(url.pathname.slice("/public/".length)));
        if (!obj) {
          res.writeHead(404);
          return res.end();
        }
        res.writeHead(200, { "content-type": obj.contentType });
        return res.end(obj.body);
      }
      res.writeHead(404);
      res.end();
    });
  })
  .listen(HTTP_PORT, () => console.log(`[mock] http on :${HTTP_PORT}`));

function sendJson(res: http.ServerResponse, value: unknown) {
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify(value));
}

// ── SMTP ─────────────────────────────────────────────────────────────────────
net
  .createServer((socket) => {
    let from = "";
    let to: string[] = [];
    let inData = false;
    let data = "";
    let buffer = "";
    let authStep = 0;
    const reply = (line: string) => socket.write(`${line}\r\n`);
    reply("220 mock.smtp ESMTP ready");

    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      while (true) {
        if (inData) {
          const end = buffer.indexOf("\r\n.\r\n");
          if (end === -1) return;
          data += buffer.slice(0, end);
          buffer = buffer.slice(end + 5);
          inData = false;
          const subject = decodeSubject(/^Subject: (.*(?:\r\n[ \t].*)*)/im.exec(data)?.[1] ?? "");
          mails.push({ from, to, raw: data, subject });
          from = "";
          to = [];
          data = "";
          reply("250 OK queued");
          continue;
        }
        const nl = buffer.indexOf("\r\n");
        if (nl === -1) return;
        const line = buffer.slice(0, nl);
        buffer = buffer.slice(nl + 2);
        const cmd = line.toUpperCase();
        if (authStep === 1) { authStep = 2; reply("334 UGFzc3dvcmQ6"); continue; }
        if (authStep === 2) { authStep = 0; reply("235 Authenticated"); continue; }
        if (cmd.startsWith("EHLO")) reply("250-mock.smtp\r\n250-AUTH PLAIN LOGIN\r\n250 8BITMIME");
        else if (cmd.startsWith("HELO")) reply("250 mock.smtp");
        else if (cmd.startsWith("AUTH PLAIN")) reply("235 Authenticated");
        else if (cmd.startsWith("AUTH LOGIN")) { authStep = 1; reply("334 VXNlcm5hbWU6"); }
        else if (cmd.startsWith("MAIL FROM")) { from = line.slice(10).replace(/[<>]/g, "").split(" ")[0]; reply("250 OK"); }
        else if (cmd.startsWith("RCPT TO")) { to.push(line.slice(8).replace(/[<>]/g, "")); reply("250 OK"); }
        else if (cmd === "DATA") { inData = true; reply("354 End data with <CR><LF>.<CR><LF>"); }
        else if (cmd === "RSET") { from = ""; to = []; reply("250 OK"); }
        else if (cmd === "NOOP") reply("250 OK");
        else if (cmd === "QUIT") { reply("221 Bye"); socket.end(); return; }
        else reply("250 OK");
      }
    });
    socket.on("error", () => {});
  })
  .listen(SMTP_PORT, () => console.log(`[mock] smtp on :${SMTP_PORT}`));

/** Decodes RFC 2047 encoded-words (nodemailer uses them for non-ASCII). */
function decodeSubject(value: string): string {
  return value
    .replace(/\r\n[ \t]/g, " ")
    .replace(/=\?utf-8\?([bq])\?([^?]*)\?=\s*/gi, (_m, enc: string, text: string) =>
      enc.toLowerCase() === "b"
        ? Buffer.from(text, "base64").toString("utf8")
        : decodeURIComponent(text.replace(/_/g, " ").replace(/=([0-9A-F]{2})/gi, "%$1"))
    )
    .trim();
}
