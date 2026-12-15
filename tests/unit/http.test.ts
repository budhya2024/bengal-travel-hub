import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { z } from "zod";
import { withEnv } from "../helpers/env";

function req(url: string, init: { method?: string; headers?: Record<string, string>; body?: string } = {}) {
  return new NextRequest(new URL(url, "http://hub.test"), init);
}

async function load(env: Record<string, string> = {}) {
  withEnv(env);
  return import("@/lib/server/http");
}

describe("readJson", () => {
  const schema = z.object({ name: z.string().min(1) });

  it("parses and validates JSON", async () => {
    const { readJson } = await load();
    const r = req("/x", { method: "POST", body: JSON.stringify({ name: "a" }) });
    await expect(readJson(r, schema)).resolves.toEqual({ name: "a" });
  });
  it("400 on invalid JSON", async () => {
    const { readJson } = await load();
    await expect(readJson(req("/x", { method: "POST", body: "{bad" }), schema)).rejects.toMatchObject({ status: 400 });
  });
  it("400 with a readable message on schema failure", async () => {
    const { readJson } = await load();
    await expect(
      readJson(req("/x", { method: "POST", body: JSON.stringify({ name: "" }) }), schema)
    ).rejects.toMatchObject({ status: 400 });
  });
  it("413 when the body exceeds the limit (declared or actual)", async () => {
    const { readJson } = await load();
    const body = JSON.stringify({ name: "x".repeat(200) });
    await expect(readJson(req("/x", { method: "POST", body }), schema, 100)).rejects.toMatchObject({ status: 413 });
    await expect(
      readJson(req("/x", { method: "POST", body: "{}", headers: { "content-length": "999999" } }), schema, 100)
    ).rejects.toMatchObject({ status: 413 });
  });
});

describe("assertSameOrigin (CSRF)", () => {
  it.each([
    ["same origin", { origin: "http://hub.test", host: "hub.test" }, true],
    ["no Origin header (non-browser)", { host: "hub.test" }, true],
    ["behind proxy via X-Forwarded-Host", { origin: "https://hub.test", host: "127.0.0.1:3000", "x-forwarded-host": "hub.test" }, true],
    ["sec-fetch-site same-origin", { "sec-fetch-site": "same-origin", host: "hub.test" }, true],
    ["foreign origin", { origin: "https://evil.test", host: "hub.test" }, false],
    ["cross-site fetch metadata", { "sec-fetch-site": "cross-site", host: "hub.test" }, false],
    ["same-site subdomain", { "sec-fetch-site": "same-site", origin: "https://a.hub.test", host: "hub.test" }, false],
    ["garbage origin", { origin: "not a url", host: "hub.test" }, false],
  ])("%s", async (_l, headers, allowed) => {
    const { assertSameOrigin } = await load();
    const run = () => assertSameOrigin(req("/x", { method: "POST", headers: headers as Record<string, string> }));
    if (allowed) expect(run).not.toThrow();
    else expect(run).toThrow(expect.objectContaining({ status: 403 }));
  });
});

describe("getClientIp", () => {
  it("uses the first X-Forwarded-For hop when TRUST_PROXY is on", async () => {
    const { getClientIp } = await load();
    expect(getClientIp(req("/", { headers: { "x-forwarded-for": "1.2.3.4, 10.0.0.1" } }))).toBe("1.2.3.4");
    expect(getClientIp(req("/", { headers: { "x-real-ip": "5.6.7.8" } }))).toBe("5.6.7.8");
    expect(getClientIp(req("/"))).toBe("unknown");
  });
  it("ignores forwarding headers when TRUST_PROXY=false", async () => {
    const { getClientIp } = await load({ TRUST_PROXY: "false" });
    expect(getClientIp(req("/", { headers: { "x-forwarded-for": "1.2.3.4" } }))).toBe("unknown");
  });
});

describe("route wrapper", () => {
  it("passes through successful responses", async () => {
    const { route, json } = await load();
    const res = await route(async () => json({ ok: true }))(req("/x"), {});
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
  it("maps HttpError to JSON with status and headers", async () => {
    const { route, HttpError } = await load();
    const res = await route(async () => {
      throw new HttpError(429, "Slow down", { "Retry-After": "7" });
    })(req("/x"), {});
    expect(res.status).toBe(429);
    expect(res.headers.get("retry-after")).toBe("7");
    expect(await res.json()).toEqual({ error: "Slow down" });
  });
  it("maps unexpected errors to a generic 500 without leaking details", async () => {
    const { route } = await load();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await route(async () => {
      throw new Error("password=hunter2 connection failed");
    })(req("/x"), {});
    expect(res.status).toBe(500);
    expect(JSON.stringify(await res.json())).not.toContain("hunter2");
  });
});
