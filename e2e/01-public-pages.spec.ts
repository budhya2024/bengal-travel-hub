import { DEFAULT_SITE_DATA } from "@/lib/siteData";
import { expect, test, trackPageErrors } from "./support/fixtures";

const STATIC_PAGES = ["/", "/about", "/contact", "/blog", "/privacy-policy", "/terms-and-conditions", "/payment-policy", "/sitemap"];
const CAR_PAGES = DEFAULT_SITE_DATA.cars.map((c) => `/cars/${c.slug}`);
const BLOG_PAGES = DEFAULT_SITE_DATA.blogPosts.filter((p) => p.status !== "Draft").map((p) => `/blog/${p.slug}`);

test.describe("public pages render from the database", () => {
  for (const path of [...STATIC_PAGES, ...CAR_PAGES, ...BLOG_PAGES]) {
    test(`GET ${path}`, async ({ page }) => {
      const errors = trackPageErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("header").first()).toBeVisible();
      await expect(page.locator("footer").first()).toBeVisible();
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0);
      await page.waitForLoadState("load");
      await page.waitForTimeout(300);
      expect(errors).toEqual([]);
    });
  }

  test("car page shows that car's data", async ({ page }) => {
    const car = DEFAULT_SITE_DATA.cars[1];
    await page.goto(`/cars/${car.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: car.name })).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(car.name));
  });

  test("blog post shows its sections and headings", async ({ page }) => {
    const post = DEFAULT_SITE_DATA.blogPosts[0];
    await page.goto(`/blog/${post.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(post.title);
    const heading = post.sections.find((s) => s.heading)?.heading;
    if (heading) await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  });

  test("home page lists every active car", async ({ page }) => {
    await page.goto("/");
    for (const car of DEFAULT_SITE_DATA.cars) {
      await expect(page.locator(`a[href="/cars/${car.slug}"]`).first()).toBeAttached();
    }
  });

  test("unknown car and post show the not-found page, never indexed", async ({ page }) => {
    for (const path of ["/cars/no-such-car", "/blog/no-such-post"]) {
      const res = await page.goto(path);
      expect([200, 404]).toContain(res?.status()); // streamed pages can start with 200
      await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
      await expect(page.locator("body")).toContainText(/not found|404/i);
    }
  });

  test("sitemap.xml lists every car and post", async ({ request }) => {
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const xml = await sitemap.text();
    for (const path of [...CAR_PAGES, ...BLOG_PAGES, "/contact"]) {
      expect(xml).toContain(`http://localhost:3100${path}`);
    }
  });

  test("health check reports the database", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    expect(await res.json()).toMatchObject({ status: "ok" });
    expect(res.headers()["cache-control"]).toContain("no-store");
  });

  test("security headers are set", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("SAMEORIGIN");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["x-powered-by"]).toBeUndefined();
  });
});
