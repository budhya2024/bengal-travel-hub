import "server-only";
import { randomBytes } from "node:crypto";
import { DeleteObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { inArray } from "drizzle-orm";
import { getDb, tables } from "@/lib/server/db";
import { getEnv } from "@/lib/server/env";
import { HttpError } from "@/lib/server/http";

/*
 * Image storage behind one interface. The provider is chosen with
 * IMAGE_PROVIDER=imagekit | r2 (see .env.example).
 */

export type UploadFolder = "cars" | "blog";

export interface StoredImage {
  url: string;
  provider: "imagekit" | "r2";
  key: string;
}

const IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
} as const;
type ImageMime = keyof typeof IMAGE_TYPES;

/** Detects the real image type from magic bytes (never trust the client's MIME type). SVG is rejected on purpose. */
export function sniffImageType(buf: Buffer): ImageMime | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return "image/gif";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  const brand = buf.subarray(4, 12).toString("ascii");
  if (brand === "ftypavif" || brand === "ftypavis") return "image/avif";
  return null;
}

function buildFileName(original: string, ext: string): string {
  const base =
    original
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "image";
  return `${base}-${Date.now().toString(36)}${randomBytes(4).toString("hex")}.${ext}`;
}

// ── Where this site's uploads live ───────────────────────────────────────────

/** ImageKit folder for uploads, e.g. "/uploads" (leading slash, no trailing slash). */
function imageKitRoot(): string {
  const folder = getEnv().IMAGEKIT_FOLDER.replace(/^\/+|\/+$/g, "");
  return folder ? `/${folder}` : "";
}

/** R2 key prefix for uploads, e.g. "uploads" (no slashes at the ends). */
function r2Root(): string {
  return getEnv().R2_KEY_PREFIX.replace(/^\/+|\/+$/g, "");
}

const UPLOAD_FOLDERS: UploadFolder[] = ["cars", "blog"];

/** A file this site uploaded, located from its public URL. */
export type ManagedImage = { provider: "imagekit"; filePath: string } | { provider: "r2"; key: string };

/**
 * Maps a public image URL back to the file this site uploaded, or null when the
 * URL is anything else (local /images files, other hosts, or files outside the
 * site's upload folders). Only managed images are ever deleted.
 */
export function toManagedImage(url: string): ManagedImage | null {
  const env = getEnv();
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    return null; // site-relative paths like /images/...
  }
  const inUploadFolder = (relative: string, root: string) =>
    UPLOAD_FOLDERS.some((folder) => relative.startsWith(`${root}${root ? "/" : ""}${folder}/`)) && !relative.includes("..");

  if (env.IMAGEKIT_URL_ENDPOINT && env.IMAGEKIT_PRIVATE_KEY && url.startsWith(`${env.IMAGEKIT_URL_ENDPOINT.replace(/\/$/, "")}/`)) {
    const base = new URL(env.IMAGEKIT_URL_ENDPOINT).pathname.replace(/\/$/, "");
    const filePath = decodeURIComponent(pathname.slice(base.length)); // "/uploads/cars/x.jpg"
    const root = imageKitRoot();
    return inUploadFolder(filePath, root) && filePath.startsWith("/") ? { provider: "imagekit", filePath } : null;
  }
  if (env.R2_PUBLIC_URL && env.R2_BUCKET && env.R2_ACCESS_KEY_ID && url.startsWith(`${env.R2_PUBLIC_URL.replace(/\/$/, "")}/`)) {
    const base = new URL(env.R2_PUBLIC_URL).pathname.replace(/\/$/, "");
    const key = decodeURIComponent(pathname.slice(base.length + 1)); // "uploads/cars/x.jpg"
    return inUploadFolder(key, r2Root()) ? { provider: "r2", key } : null;
  }
  return null;
}

/**
 * Stable identity for comparing image URLs: the stored file for this site's
 * uploads (ignoring query strings such as ImageKit's ?updatedAt=…), otherwise
 * the URL without query/hash.
 */
export function imageIdentity(url: string): string {
  const managed = toManagedImage(url);
  if (managed) return managed.provider === "imagekit" ? `imagekit:${managed.filePath}` : `r2:${managed.key}`;
  return url.split(/[?#]/)[0];
}

// ── ImageKit ─────────────────────────────────────────────────────────────────

const imageKitAuth = () => `Basic ${Buffer.from(`${getEnv().IMAGEKIT_PRIVATE_KEY}:`).toString("base64")}`;

type ImageKitFile = { fileId: string; name: string; filePath: string; url: string; createdAt: string };

async function imageKitApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`https://api.imagekit.io/v1${path}`, {
    ...init,
    headers: { Authorization: imageKitAuth(), ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok && res.status !== 404) {
    const detail = await res.text().catch(() => "");
    throw new Error(`ImageKit ${init.method ?? "GET"} ${path} failed (${res.status}): ${detail.slice(0, 300)}`);
  }
  return (res.status === 204 || res.status === 404 ? null : await res.json()) as T;
}

/** Lists every file in one ImageKit folder (paged). */
async function listImageKitFolder(folderPath: string): Promise<ImageKitFile[]> {
  const files: ImageKitFile[] = [];
  for (let skip = 0; ; skip += 1000) {
    const page = await imageKitApi<ImageKitFile[] | null>(
      `/files?type=file&limit=1000&skip=${skip}&path=${encodeURIComponent(folderPath)}`
    );
    if (!page?.length) break;
    files.push(...page.filter((f) => f.filePath.startsWith(`${folderPath}/`)));
    if (page.length < 1000) break;
  }
  return files;
}

async function deleteFromImageKit(files: { filePath: string; url: string; fileId?: string }[]): Promise<number> {
  // ImageKit deletes by fileId. Uploads made by this app have it recorded; for
  // older files, look it up by name (ImageKit's search index lags new uploads,
  // which is why ids are recorded at upload time).
  const ids = files.filter((f) => f.fileId).map((f) => f.fileId!);
  const urls = files.filter((f) => f.fileId).map((f) => f.url.split("?")[0]);
  for (const { filePath } of files.filter((f) => !f.fileId)) {
    const folder = filePath.slice(0, filePath.lastIndexOf("/"));
    const name = filePath.slice(filePath.lastIndexOf("/") + 1);
    const query = encodeURIComponent(`name = "${name.replace(/"/g, "")}"`);
    const matches = await imageKitApi<ImageKitFile[] | null>(
      `/files?type=file&path=${encodeURIComponent(folder)}&searchQuery=${query}`
    );
    const file = matches?.find((f) => f.filePath === filePath);
    if (file) {
      ids.push(file.fileId);
      urls.push(file.url.split("?")[0]);
    }
  }
  if (ids.length === 0) return 0;
  await imageKitApi("/files/batch/deleteByFileIds", { method: "POST", body: JSON.stringify({ fileIds: ids }) });
  // Also drop the CDN copies so the files stop being served right away.
  for (const url of urls) {
    await imageKitApi("/files/purge", { method: "POST", body: JSON.stringify({ url }) }).catch((err) =>
      console.warn(`[storage:imagekit] CDN purge failed for ${url}:`, err instanceof Error ? err.message : err)
    );
  }
  return ids.length;
}

async function uploadToImageKit(data: Buffer, fileName: string, mime: ImageMime, folder: UploadFolder): Promise<StoredImage> {
  const env = getEnv();
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(data)], { type: mime }), fileName);
  form.append("fileName", fileName);
  form.append("folder", `${imageKitRoot()}/${folder}`);
  form.append("useUniqueFileName", "false");

  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${env.IMAGEKIT_PRIVATE_KEY}:`).toString("base64")}` },
    body: form,
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(`[storage:imagekit] upload failed (${res.status}): ${detail.slice(0, 500)}`);
    throw new HttpError(502, "Image upload failed. Please try again.");
  }
  const body = (await res.json()) as { url?: string; fileId?: string; filePath?: string };
  if (!body.url) throw new HttpError(502, "Image upload failed. Please try again.");
  return { url: body.url, provider: "imagekit", key: body.fileId ?? body.filePath ?? fileName };
}

// ── Cloudflare R2 (S3 compatible) ────────────────────────────────────────────

const globalForR2 = globalThis as unknown as { __bthR2?: S3Client };

function getR2(): S3Client {
  if (!globalForR2.__bthR2) {
    const env = getEnv();
    globalForR2.__bthR2 = new S3Client({
      region: "auto",
      endpoint: env.R2_ENDPOINT ?? `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      forcePathStyle: true,
      credentials: { accessKeyId: env.R2_ACCESS_KEY_ID!, secretAccessKey: env.R2_SECRET_ACCESS_KEY! },
    });
  }
  return globalForR2.__bthR2;
}

async function uploadToR2(data: Buffer, fileName: string, mime: ImageMime, folder: UploadFolder): Promise<StoredImage> {
  const env = getEnv();
  const key = [r2Root(), folder, fileName].filter(Boolean).join("/");
  try {
    await getR2().send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET,
        Key: key,
        Body: data,
        ContentType: mime,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
  } catch (err) {
    console.error("[storage:r2] upload failed:", err);
    throw new HttpError(502, "Image upload failed. Please try again.");
  }
  return { url: `${env.R2_PUBLIC_URL!.replace(/\/$/, "")}/${key}`, provider: "r2", key };
}

async function deleteFromR2(keys: string[]): Promise<number> {
  const env = getEnv();
  // One request per key: plain DeleteObject works on every S3-compatible store.
  await Promise.all(keys.map((Key) => getR2().send(new DeleteObjectCommand({ Bucket: env.R2_BUCKET, Key }))));
  return keys.length;
}

async function listR2Prefix(prefix: string): Promise<{ key: string; lastModified: Date }[]> {
  const env = getEnv();
  const out: { key: string; lastModified: Date }[] = [];
  let token: string | undefined;
  do {
    const page = await getR2().send(new ListObjectsV2Command({ Bucket: env.R2_BUCKET, Prefix: prefix, ContinuationToken: token }));
    for (const obj of page.Contents ?? []) if (obj.Key) out.push({ key: obj.Key, lastModified: obj.LastModified ?? new Date() });
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  return out;
}

// ── Public API ───────────────────────────────────────────────────────────────

/**
 * Deletes uploaded images by their public URLs. URLs that are not this site's
 * uploads are ignored. Never throws: failures are logged, because the content
 * change that triggered the deletion has already been saved.
 */
export async function deleteImages(urls: Iterable<string>): Promise<number> {
  const imageKit = new Map<string, { filePath: string; url: string; fileId?: string }>();
  const r2 = new Map<string, { key: string; url: string }>();
  for (const url of urls) {
    const managed = toManagedImage(url);
    const clean = url.split(/[?#]/)[0];
    if (managed?.provider === "imagekit") imageKit.set(managed.filePath, { filePath: managed.filePath, url: clean });
    else if (managed?.provider === "r2") r2.set(managed.key, { key: managed.key, url: clean });
  }
  if (imageKit.size === 0 && r2.size === 0) return 0;

  const allUrls = [...imageKit.values(), ...r2.values()].map((f) => f.url);
  const db = getDb();
  try {
    const records = await db.select().from(tables.uploadedImages).where(inArray(tables.uploadedImages.url, allUrls));
    for (const rec of records) {
      if (rec.provider !== "imagekit") continue;
      const managed = toManagedImage(rec.url);
      const entry = managed?.provider === "imagekit" ? imageKit.get(managed.filePath) : undefined;
      if (entry) entry.fileId = rec.fileKey;
    }
  } catch (err) {
    console.warn("[storage] could not read upload records:", err instanceof Error ? err.message : err);
  }

  let deleted = 0;
  const done: string[] = [];
  if (imageKit.size) {
    try {
      deleted += await deleteFromImageKit([...imageKit.values()]);
      done.push(...[...imageKit.values()].map((f) => f.url));
    } catch (err) {
      console.error("[storage:imagekit] delete failed:", err instanceof Error ? err.message : err);
    }
  }
  if (r2.size) {
    try {
      deleted += await deleteFromR2([...r2.keys()]);
      done.push(...[...r2.values()].map((f) => f.url));
    } catch (err) {
      console.error("[storage:r2] delete failed:", err instanceof Error ? err.message : err);
    }
  }
  if (done.length) {
    await db.delete(tables.uploadedImages).where(inArray(tables.uploadedImages.url, done)).catch(() => {});
  }
  if (deleted) console.info(`[storage] Deleted ${deleted} unused image(s).`);
  return deleted;
}

/** Every image this site has uploaded to the active provider, with its upload time. */
export async function listUploadedImages(): Promise<{ url: string; createdAt: Date }[]> {
  const env = getEnv();
  if (env.IMAGE_PROVIDER === "imagekit") {
    const files = (await Promise.all(UPLOAD_FOLDERS.map((f) => listImageKitFolder(`${imageKitRoot()}/${f}`)))).flat();
    return files.map((f) => ({ url: f.url, createdAt: new Date(f.createdAt) }));
  }
  if (env.IMAGE_PROVIDER === "r2") {
    const base = env.R2_PUBLIC_URL!.replace(/\/$/, "");
    const objects = (await Promise.all(UPLOAD_FOLDERS.map((f) => listR2Prefix([r2Root(), f, ""].filter((p, i) => p || i === 2).join("/"))))).flat();
    return objects.map((o) => ({ url: `${base}/${o.key}`, createdAt: o.lastModified }));
  }
  return [];
}

export async function storeImage(file: File, folder: UploadFolder): Promise<StoredImage> {
  const env = getEnv();
  if (!env.IMAGE_PROVIDER) {
    throw new HttpError(503, "Image uploads are not configured. Set IMAGE_PROVIDER in the environment.");
  }
  const maxBytes = env.MAX_UPLOAD_MB * 1024 * 1024;
  if (file.size === 0) throw new HttpError(400, "The selected file is empty.");
  if (file.size > maxBytes) throw new HttpError(413, `Images must be ${env.MAX_UPLOAD_MB} MB or smaller.`);

  const data = Buffer.from(await file.arrayBuffer());
  const mime = sniffImageType(data);
  if (!mime) throw new HttpError(415, "Only JPG, PNG, WebP, GIF or AVIF images can be uploaded.");

  const fileName = buildFileName(file.name || "image", IMAGE_TYPES[mime]);
  const stored =
    env.IMAGE_PROVIDER === "imagekit"
      ? await uploadToImageKit(data, fileName, mime, folder)
      : await uploadToR2(data, fileName, mime, folder);

  // Remember the provider's file id so the file can be deleted later.
  await getDb()
    .insert(tables.uploadedImages)
    .values({ url: stored.url.split("?")[0], provider: stored.provider, fileKey: stored.key })
    .onConflictDoNothing()
    .catch((err) => console.warn("[storage] could not record upload:", err instanceof Error ? err.message : err));
  return stored;
}
