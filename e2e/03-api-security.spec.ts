import { DEFAULT_SITE_DATA } from "@/lib/siteData";
import { E2E_ADMIN } from "./support/constants";
import { expect, isoDay, resetContent, test, uid } from "./support/fixtures";

const enquiry = () => ({
  source: "Hero",
  fullName: `API ${uid()}`,
  phone: "9830012345",
  carSlug: DEFAULT_SITE_DATA.cars[0].slug,
  pickupDate: isoDay(3),
  pickupLocation: "Airport",
});

test.describe("public API validation", () => {
  test("enquiry: valid → 201 with ref", async ({ request }) => {
    const res = await request.post("/api/enquiries", { data: enquiry() });
    expect(res.status()).toBe(201);
    expect((await res.json()).id).toMatch(/^BTH-\d{6}$/);
  });

  for (const [label, patch, message] of [
    ["bad phone", { phone: "123" }, /phone/i],
    ["past date", { pickupDate: "2020-01-01" }, /date/i],
    ["unknown car", { carSlug: "flying-car" }, /car/i],
    ["missing name", { fullName: "" }, /name/i],
  ] as const) {
    test(`enquiry: ${label} → 400 with a message`, async ({ request }) => {
      const res = await request.post("/api/enquiries", { data: { ...enquiry(), ...patch } });
      expect(res.status()).toBe(400);
      expect((await res.json()).error).toMatch(message);
    });
  }

  test("malformed JSON → 400, oversized body → 413", async ({ request }) => {
    const bad = await request.post("/api/enquiries", { data: "{oops", headers: { "content-type": "application/json" } });
    expect(bad.status()).toBe(400);
    const big = await request.post("/api/contact", {
      data: { fullName: "x", phone: "9830012345", message: "x".repeat(40_000) },
    });
    expect(big.status()).toBe(413);
  });

  test("server ignores client-supplied fields (ref, status, carName)", async ({ request, admin }) => {
    const res = await request.post("/api/enquiries", {
      data: { ...enquiry(), id: "BTH-000001", status: "Confirmed", carName: "Lamborghini" },
    });
    const { id } = await res.json();
    expect(id).not.toBe("BTH-000001");
    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.enquiries.find((e: { id: string }) => e.id === id)).toMatchObject({
      status: "New",
      carName: DEFAULT_SITE_DATA.cars[0].name,
    });
  });

  test("public forms are rate limited per client IP (429 + Retry-After)", async ({ request }) => {
    const statuses: number[] = [];
    let retryAfter: string | undefined;
    for (let i = 0; i < 7; i++) {
      const res = await request.post("/api/subscribe", { data: { email: `rl-${uid()}@x.test` } });
      statuses.push(res.status());
      if (res.status() === 429) retryAfter = res.headers()["retry-after"];
    }
    expect(statuses.slice(0, 5).every((s) => s === 201 || s === 200)).toBe(true);
    expect(statuses.at(-1)).toBe(429);
    expect(Number(retryAfter)).toBeGreaterThan(0);
  });

  test("only POST is allowed on public form endpoints", async ({ request }) => {
    expect((await request.get("/api/enquiries")).status()).toBe(405);
    expect((await request.delete("/api/contact")).status()).toBe(405);
  });
});

test.describe("admin API protection", () => {
  const adminEndpoints: [string, string][] = [
    ["GET", "/api/admin/data"],
    ["GET", "/api/admin/auth/session"],
    ["PUT", "/api/admin/content/routes"],
    ["POST", "/api/admin/content/reset"],
    ["PATCH", "/api/admin/leads/enquiries/BTH-000000"],
    ["DELETE", "/api/admin/leads/enquiries"],
    ["POST", "/api/admin/upload"],
    ["POST", "/api/admin/auth/password"],
  ];
  for (const [method, path] of adminEndpoints) {
    test(`${method} ${path} without a session → 401`, async ({ request }) => {
      const res = await request.fetch(path, { method, data: method === "GET" ? undefined : {} });
      expect(res.status()).toBe(401);
    });
  }

  test("forged session cookie → 401", async ({ request }) => {
    const res = await request.get("/api/admin/data", { headers: { cookie: "bth_admin_session=forged-token" } });
    expect(res.status()).toBe(401);
  });

  test("login: wrong password 401, rate limited after 5 tries", async ({ request }) => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      statuses.push((await request.post("/api/admin/auth/login", { data: { email: E2E_ADMIN.email, password: "wrong" } })).status());
    }
    expect(statuses.slice(0, 5)).toEqual([401, 401, 401, 401, 401]);
    expect(statuses[5]).toBe(429);
  });

  test("login sets an HttpOnly, SameSite=Lax session cookie", async ({ request }) => {
    const res = await request.post("/api/admin/auth/login", { data: E2E_ADMIN });
    expect(res.status()).toBe(200);
    const cookie = res.headers()["set-cookie"];
    expect(cookie).toMatch(/bth_admin_session=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Path=\//);
  });

  test("cross-site admin writes are refused (CSRF) even with a valid session", async ({ admin }) => {
    const res = await admin.api.put("/api/admin/content/routes", {
      data: ["Hijacked"],
      headers: { origin: "https://evil.example", "sec-fetch-site": "cross-site" },
    });
    expect(res.status()).toBe(403);
    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.routes).not.toContain("Hijacked");
  });

  test("content writes are validated", async ({ admin }) => {
    const dupe = DEFAULT_SITE_DATA.cars[0];
    const res = await admin.api.put("/api/admin/content/cars", { data: [dupe, dupe] });
    expect(res.status()).toBe(400);
    const xss = await admin.api.put("/api/admin/content/cars", {
      data: [{ ...dupe, images: [{ src: "javascript:alert(1)", alt: "", label: "" }] }],
    });
    expect(xss.status()).toBe(400);
    const unknown = await admin.api.put("/api/admin/content/secrets", { data: {} });
    expect(unknown.status()).toBe(404);
  });

  test("upload rejects non-images and wrong folders", async ({ admin }) => {
    const text = await admin.api.post("/api/admin/upload", {
      multipart: { folder: "cars", file: { name: "x.png", mimeType: "image/png", buffer: Buffer.from("not an image") } },
    });
    expect(text.status()).toBe(415);
    const svg = await admin.api.post("/api/admin/upload", {
      multipart: { folder: "cars", file: { name: "x.svg", mimeType: "image/svg+xml", buffer: Buffer.from("<svg onload=alert(1)>") } },
    });
    expect(svg.status()).toBe(415);
    // Unknown folders fall back to "cars": no path traversal into the bucket.
    const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
    const folder = await admin.api.post("/api/admin/upload", {
      multipart: { folder: "../../etc", file: { name: "../../passwd.png", mimeType: "image/png", buffer: png } },
    });
    expect(folder.status()).toBe(201);
    expect((await folder.json()).url).toMatch(/\/public\/uploads\/cars\/passwd-[a-z0-9]+\.png$/);
  });

  test("lead endpoints validate kind and status", async ({ admin }) => {
    expect((await admin.api.patch("/api/admin/leads/users/X", { data: { status: "New" } })).status()).toBe(404);
    expect((await admin.api.patch("/api/admin/leads/enquiries/BTH-000000", { data: { status: "Hacked" } })).status()).toBe(400);
    expect((await admin.api.patch("/api/admin/leads/enquiries/BTH-000000", { data: { status: "Confirmed" } })).status()).toBe(404);
  });

  test("a deactivated car cannot be booked and disappears from the site", async ({ admin, request, page }) => {
    const target = DEFAULT_SITE_DATA.cars[3];
    const cars = DEFAULT_SITE_DATA.cars.map((c) => (c.slug === target.slug ? { ...c, isActive: false } : c));
    expect((await admin.api.put("/api/admin/content/cars", { data: cars })).status()).toBe(200);
    try {
      const res = await request.post("/api/enquiries", { data: { ...enquiry(), carSlug: target.slug } });
      expect(res.status()).toBe(400);
      await page.goto("/");
      await expect(page.locator(`a[href="/cars/${target.slug}"]`)).toHaveCount(0);
      await page.goto(`/cars/${target.slug}`);
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
    } finally {
      await resetContent(admin.api);
    }
  });
});
