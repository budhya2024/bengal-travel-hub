import { afterEach, describe, expect, it, vi } from "vitest";
import { withEnv } from "../helpers/env";

// Minimal valid file headers for each supported type.
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48]);
const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
const GIF = Buffer.from("GIF89a\x01\x00\x01\x00\x00\x00", "latin1");
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([0, 0, 0, 0]), Buffer.from("WEBPVP8 ")]);
const AVIF = Buffer.concat([Buffer.from([0, 0, 0, 0x20]), Buffer.from("ftypavif"), Buffer.alloc(4)]);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

const file = (data: Buffer, name = "photo.png", type = "image/png") => new File([new Uint8Array(data)], name, { type });

const R2_ENV = {
  IMAGE_PROVIDER: "r2",
  R2_ACCOUNT_ID: "acc",
  R2_ACCESS_KEY_ID: "key",
  R2_SECRET_ACCESS_KEY: "secret",
  R2_BUCKET: "bucket",
  R2_PUBLIC_URL: "https://img.example.com/",
};
const IK_ENV = {
  IMAGE_PROVIDER: "imagekit",
  IMAGEKIT_PRIVATE_KEY: "private_abc",
  IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/demo",
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.doUnmock("@aws-sdk/client-s3");
});

describe("sniffImageType", () => {
  it("detects real image types from magic bytes", async () => {
    withEnv({});
    const { sniffImageType } = await import("@/lib/server/storage");
    expect(sniffImageType(PNG)).toBe("image/png");
    expect(sniffImageType(JPG)).toBe("image/jpeg");
    expect(sniffImageType(GIF)).toBe("image/gif");
    expect(sniffImageType(WEBP)).toBe("image/webp");
    expect(sniffImageType(AVIF)).toBe("image/avif");
  });
  it("rejects SVG, text, and tiny buffers", async () => {
    withEnv({});
    const { sniffImageType } = await import("@/lib/server/storage");
    expect(sniffImageType(SVG)).toBeNull();
    expect(sniffImageType(Buffer.from("hello world, not an image"))).toBeNull();
    expect(sniffImageType(Buffer.from([0xff, 0xd8]))).toBeNull();
  });
});

describe("storeImage guards", () => {
  it("503 when no provider is configured", async () => {
    withEnv({});
    const { storeImage } = await import("@/lib/server/storage");
    await expect(storeImage(file(PNG), "cars")).rejects.toMatchObject({ status: 503 });
  });
  it("400 for an empty file", async () => {
    withEnv(R2_ENV);
    const { storeImage } = await import("@/lib/server/storage");
    await expect(storeImage(file(Buffer.alloc(0)), "cars")).rejects.toMatchObject({ status: 400 });
  });
  it("413 when larger than MAX_UPLOAD_MB", async () => {
    withEnv({ ...R2_ENV, MAX_UPLOAD_MB: "1" });
    const { storeImage } = await import("@/lib/server/storage");
    const big = Buffer.concat([PNG, Buffer.alloc(1024 * 1024 + 1)]);
    await expect(storeImage(file(big), "cars")).rejects.toMatchObject({ status: 413 });
  });
  it("415 when the content is not an image, even with an image MIME type", async () => {
    withEnv(R2_ENV);
    const { storeImage } = await import("@/lib/server/storage");
    await expect(storeImage(file(SVG, "x.png", "image/png"), "cars")).rejects.toMatchObject({ status: 415 });
  });
});

describe("ImageKit provider", () => {
  it("uploads with Basic auth to the right folder and returns the URL", async () => {
    withEnv(IK_ENV);
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ url: "https://ik.imagekit.io/demo/cars/a.png", fileId: "f1" }), { status: 200 })
    );
    vi.stubGlobal("fetch", fetchMock);
    const { storeImage } = await import("@/lib/server/storage");

    const result = await storeImage(file(PNG, "My Car Photo!!.PNG"), "cars");

    expect(result).toEqual({ url: "https://ik.imagekit.io/demo/cars/a.png", provider: "imagekit", key: "f1" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://upload.imagekit.io/api/v1/files/upload");
    expect((init.headers as Record<string, string>).Authorization).toBe(
      `Basic ${Buffer.from("private_abc:").toString("base64")}`
    );
    const form = init.body as FormData;
    expect(form.get("folder")).toBe("/bengal-traveller-hub/cars");
    expect(String(form.get("fileName"))).toMatch(/^my-car-photo-[a-z0-9]+\.png$/);
  });

  it("maps provider failures to 502", async () => {
    withEnv(IK_ENV);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("bad key", { status: 403 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { storeImage } = await import("@/lib/server/storage");
    await expect(storeImage(file(PNG), "blog")).rejects.toMatchObject({ status: 502 });
  });
});

describe("Cloudflare R2 provider", () => {
  async function loadWithS3Mock(send: (cmd: { input: Record<string, unknown> }) => Promise<unknown>) {
    const configs: Record<string, unknown>[] = [];
    vi.doMock("@aws-sdk/client-s3", () => ({
      S3Client: class {
        constructor(config: Record<string, unknown>) {
          configs.push(config);
        }
        send = send;
      },
      PutObjectCommand: class {
        constructor(public input: Record<string, unknown>) {}
      },
    }));
    const mod = await import("@/lib/server/storage");
    return { ...mod, configs };
  }

  it("puts the object with content type + cache headers and returns the public URL", async () => {
    withEnv(R2_ENV);
    const send = vi.fn(async () => ({}));
    const { storeImage, configs } = await loadWithS3Mock(send);

    const result = await storeImage(file(JPG, "front.jpg", "image/jpeg"), "blog");

    const input = (send.mock.calls[0] as unknown as [{ input: Record<string, unknown> }])[0].input;
    expect(input.Bucket).toBe("bucket");
    expect(input.ContentType).toBe("image/jpeg");
    expect(input.CacheControl).toContain("immutable");
    expect(String(input.Key)).toMatch(/^uploads\/blog\/front-[a-z0-9]+\.jpg$/);
    expect(result.url).toBe(`https://img.example.com/${input.Key}`);
    expect(configs[0].endpoint).toBe("https://acc.r2.cloudflarestorage.com");
    expect(configs[0].region).toBe("auto");
  });

  it("honours R2_ENDPOINT (EU buckets)", async () => {
    withEnv({ ...R2_ENV, R2_ENDPOINT: "https://acc.eu.r2.cloudflarestorage.com" });
    const { storeImage, configs } = await loadWithS3Mock(vi.fn(async () => ({})));
    await storeImage(file(PNG), "cars");
    expect(configs[0].endpoint).toBe("https://acc.eu.r2.cloudflarestorage.com");
  });

  it("maps S3 errors to 502", async () => {
    withEnv(R2_ENV);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { storeImage } = await loadWithS3Mock(vi.fn(async () => Promise.reject(new Error("AccessDenied"))));
    await expect(storeImage(file(PNG), "cars")).rejects.toMatchObject({ status: 502 });
  });
});
