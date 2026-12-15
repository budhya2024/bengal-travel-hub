import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withEnv } from "../helpers/env";
import { truncateAll } from "../helpers/db";

const IK = {
  IMAGE_PROVIDER: "imagekit",
  IMAGEKIT_PRIVATE_KEY: "private_test",
  IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/demo",
  IMAGEKIT_FOLDER: "/uploads",
};
const R2 = {
  IMAGE_PROVIDER: "r2",
  R2_ACCOUNT_ID: "acc",
  R2_ACCESS_KEY_ID: "key",
  R2_SECRET_ACCESS_KEY: "secret",
  R2_BUCKET: "bucket",
  R2_PUBLIC_URL: "https://img.example.com",
  R2_KEY_PREFIX: "uploads",
};
const ikUrl = (p: string) => `https://ik.imagekit.io/demo/uploads/${p}`;

type FetchCall = { url: string; method: string; body?: string };
let calls: FetchCall[];

function mockImageKit(handlers: { search?: (url: string) => unknown[] } = {}) {
  calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const call = { url, method: init.method ?? "GET", body: typeof init.body === "string" ? init.body : undefined };
      calls.push(call);
      if (url.startsWith("https://upload.imagekit.io")) {
        return Response.json({ url: ikUrl("cars/new-abc.jpg"), fileId: "file_new" });
      }
      if (url.includes("/v1/files?")) return Response.json(handlers.search?.(url) ?? []);
      if (url.endsWith("/files/batch/deleteByFileIds")) return Response.json({ successfullyDeletedFileIds: [] });
      if (url.endsWith("/files/purge")) return Response.json({ requestId: "r" }, { status: 201 });
      return new Response("not found", { status: 404 });
    })
  );
}

async function load(env: Record<string, string>) {
  withEnv(env);
  const storage = await import("@/lib/server/storage");
  const cleanup = await import("@/lib/server/imageCleanup");
  const { getDb, tables } = await import("@/lib/server/db");
  return { ...storage, ...cleanup, db: getDb(), t: tables };
}

beforeEach(async () => {
  await truncateAll();
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("@aws-sdk/client-s3");
});

describe("toManagedImage / imageIdentity", () => {
  it("recognises this site's ImageKit uploads only", async () => {
    const { toManagedImage, imageIdentity } = await load(IK);
    expect(toManagedImage(ikUrl("cars/a.jpg"))).toEqual({ provider: "imagekit", filePath: "/uploads/cars/a.jpg" });
    expect(toManagedImage(`${ikUrl("blog/b.jpg")}?updatedAt=123`)).toEqual({ provider: "imagekit", filePath: "/uploads/blog/b.jpg" });
    expect(imageIdentity(`${ikUrl("cars/a.jpg")}?updatedAt=1`)).toBe(imageIdentity(ikUrl("cars/a.jpg")));
    for (const url of [
      "/images/cars/honda-city-1.jpg", // local file
      "https://ik.imagekit.io/demo/other-folder/cars/a.jpg", // outside upload folder
      "https://ik.imagekit.io/demo/uploads/logo.png", // not in cars/ or blog/
      "https://ik.imagekit.io/someone-else/uploads/cars/a.jpg", // another account
      "https://ik.imagekit.io/demo/uploads/cars/../../secret.jpg",
      "not a url",
    ]) {
      expect(toManagedImage(url), url).toBeNull();
    }
  });

  it("recognises this site's R2 uploads only", async () => {
    const { toManagedImage } = await load(R2);
    expect(toManagedImage("https://img.example.com/uploads/cars/a.jpg")).toEqual({ provider: "r2", key: "uploads/cars/a.jpg" });
    expect(toManagedImage("https://img.example.com/other/cars/a.jpg")).toBeNull();
    expect(toManagedImage("https://evil.example.com/uploads/cars/a.jpg")).toBeNull();
  });
});

describe("storeImage records the upload", () => {
  it("saves the provider file id for later deletion", async () => {
    mockImageKit();
    const { storeImage, db, t } = await load(IK);
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    await storeImage(new File([new Uint8Array(png)], "a.png", { type: "image/png" }), "cars");
    expect(await db.select().from(t.uploadedImages)).toMatchObject([
      { url: ikUrl("cars/new-abc.jpg"), provider: "imagekit", fileKey: "file_new" },
    ]);
  });
});

describe("deleteImages (ImageKit)", () => {
  it("deletes by the recorded file id, purges the CDN and forgets the record", async () => {
    mockImageKit();
    const { deleteImages, db, t } = await load(IK);
    await db.insert(t.uploadedImages).values({ url: ikUrl("cars/a.jpg"), provider: "imagekit", fileKey: "file_a" });

    expect(await deleteImages([ikUrl("cars/a.jpg")])).toBe(1);
    expect(calls.some((c) => c.url.includes("/v1/files?"))).toBe(false); // no search needed
    const batch = calls.find((c) => c.url.endsWith("/files/batch/deleteByFileIds"));
    expect(JSON.parse(batch!.body!)).toEqual({ fileIds: ["file_a"] });
    const purge = calls.find((c) => c.url.endsWith("/files/purge"));
    expect(JSON.parse(purge!.body!)).toEqual({ url: ikUrl("cars/a.jpg") });
    expect(await db.$count(t.uploadedImages)).toBe(0);
  });

  it("falls back to searching by name for files uploaded before records existed", async () => {
    mockImageKit({
      search: (url) =>
        decodeURIComponent(url).includes('name = "old.jpg"')
          ? [
              { fileId: "file_other", filePath: "/uploads/cars/sub/old.jpg", url: "x", name: "old.jpg", createdAt: "" },
              { fileId: "file_old", filePath: "/uploads/cars/old.jpg", url: `${ikUrl("cars/old.jpg")}?updatedAt=1`, name: "old.jpg", createdAt: "" },
            ]
          : [],
    });
    const { deleteImages } = await load(IK);
    expect(await deleteImages([ikUrl("cars/old.jpg"), ikUrl("cars/missing.jpg")])).toBe(1);
    const search = calls.find((c) => c.url.includes("/v1/files?"))!;
    expect(decodeURIComponent(search.url)).toContain("path=/uploads/cars");
    expect(JSON.parse(calls.find((c) => c.url.endsWith("deleteByFileIds"))!.body!)).toEqual({ fileIds: ["file_old"] });
  });

  it("ignores anything that isn't this site's upload", async () => {
    mockImageKit();
    const { deleteImages } = await load(IK);
    expect(await deleteImages(["/images/cars/x.jpg", "https://cdn.example.com/a.jpg", "https://ik.imagekit.io/demo/elsewhere/a.jpg"])).toBe(0);
    expect(calls).toEqual([]);
  });

  it("never throws when ImageKit fails, and keeps the record for a retry", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 500 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { deleteImages, db, t } = await load(IK);
    await db.insert(t.uploadedImages).values({ url: ikUrl("cars/a.jpg"), provider: "imagekit", fileKey: "file_a" });
    await expect(deleteImages([ikUrl("cars/a.jpg")])).resolves.toBe(0);
    expect(await db.$count(t.uploadedImages)).toBe(1);
  });
});

describe("deleteImages (R2)", () => {
  it("deletes each object key", async () => {
    const sent: { name: string; input: Record<string, unknown> }[] = [];
    vi.doMock("@aws-sdk/client-s3", () => {
      const cmd = (name: string) =>
        class {
          constructor(public input: Record<string, unknown>) {
            Object.defineProperty(this, "name", { value: name });
          }
        };
      return {
        S3Client: class {
          send = async (c: { name: string; input: Record<string, unknown> }) => {
            sent.push({ name: c.name, input: c.input });
            return {};
          };
        },
        PutObjectCommand: cmd("Put"),
        DeleteObjectCommand: cmd("Delete"),
        ListObjectsV2Command: cmd("List"),
      };
    });
    const { deleteImages } = await load(R2);
    expect(await deleteImages(["https://img.example.com/uploads/cars/a.jpg", "https://img.example.com/uploads/blog/b.jpg"])).toBe(2);
    expect(sent).toEqual([
      { name: "Delete", input: { Bucket: "bucket", Key: "uploads/cars/a.jpg" } },
      { name: "Delete", input: { Bucket: "bucket", Key: "uploads/blog/b.jpg" } },
    ]);
  });
});

describe("deleteUnreferencedImages", () => {
  it("deletes only images the saved content no longer uses", async () => {
    mockImageKit();
    const { deleteUnreferencedImages, db } = await load(IK);
    const { resetAllContent, writeSection, loadContent } = await import("@/lib/server/contentStore");
    await resetAllContent(db);
    const content = await loadContent(db);
    const kept = ikUrl("cars/kept.jpg");
    const shared = ikUrl("blog/shared.jpg");
    await db.transaction(async (tx) => {
      await writeSection(tx, "cars", [{ ...content.cars[0], images: [{ src: kept, alt: "", label: "" }, { src: shared, alt: "", label: "" }] }]);
      await writeSection(tx, "blogPosts", [{ ...content.blogPosts[0], image: { src: shared, alt: "" } }]);
    });

    const removed = ikUrl("cars/removed.jpg");
    const count = await deleteUnreferencedImages([kept, `${kept}?updatedAt=5`, shared, removed, "/images/cars/x.jpg"], db);
    expect(count).toBe(0); // "removed" has no record and search returns nothing
    const searched = calls.filter((c) => c.url.includes("/v1/files?")).map((c) => decodeURIComponent(c.url));
    expect(searched).toHaveLength(1);
    expect(searched[0]).toContain('name = "removed.jpg"');
  });
});
