import type { Page } from "@playwright/test";
import { E2E_ADMIN, FEATURABLE } from "./support/constants";
import { expect, test } from "./support/fixtures";
import { gotoDashboard, openTab } from "./support/admin";

const reviewsSection = (page: Page) => page.locator('section[aria-labelledby="testimonials-heading"]');
const SAMPLE_REVIEWER = "Ananya & Subhajit Roy";

async function openReviewsSettings(page: Page) {
  await gotoDashboard(page);
  await openTab(page, "Home Page");
  await page.getByRole("button", { name: "Google Reviews", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Google Reviews (Featurable)" })).toBeVisible();
}

test.describe.configure({ mode: "serial" });

test.describe("Google reviews (Featurable)", () => {
  test.beforeEach(async ({ admin }) => {
    await admin.api.put("/api/admin/reviews", { data: { widgetId: "" } }); // start from "not connected"
    await admin.login();
  });

  test.afterAll(async ({ playwright }) => {
    // Leave the shared e2e site with its sample reviews for other specs.
    const api = await playwright.request.newContext({ baseURL: test.info().project.use.baseURL });
    await api.post("/api/admin/auth/login", { data: E2E_ADMIN, headers: { "x-forwarded-for": "10.99.0.1" } });
    await api.put("/api/admin/reviews", { data: { widgetId: "" }, headers: { "x-forwarded-for": "10.99.0.1" } });
    await api.dispose();
  });

  test("not connected: the section shows the sample reviews", async ({ page }) => {
    await page.goto("/");
    await expect(reviewsSection(page).getByText(SAMPLE_REVIEWER).first()).toBeAttached();
  });

  test("admin connects a widget: home and about show real reviews with Google photos", async ({ page }) => {
    await openReviewsSettings(page);
    await expect(page.getByTestId("reviews-status")).toContainText("Not connected");

    // Unknown widget → clear message.
    await page.getByLabel("Featurable Widget ID").fill("e2e-missing-0001");
    await page.getByRole("button", { name: "Save & Fetch Reviews" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "No Featurable widget" })).toBeVisible();

    // Widget not yet linked to Google (example reviews) → refused.
    await page.getByLabel("Featurable Widget ID").fill(FEATURABLE.exampleWidgetId);
    await page.getByRole("button", { name: "Save & Fetch Reviews" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "example reviews" })).toBeVisible();

    // The widget ID alone is enough (no API key).
    await page.getByLabel("Featurable Widget ID").fill(FEATURABLE.widgetId);
    await expect(page.getByLabel(/Featurable API Key/)).toHaveValue("");
    await page.getByRole("button", { name: "Save & Fetch Reviews" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Saved. 2 reviews are now live." })).toBeVisible();
    await expect(page.getByTestId("reviews-status")).toContainText("Live: 2 Google reviews");
    await expect(page.getByRole("button", { name: "Remove API Key" })).toHaveCount(0);

    for (const path of ["/", "/about"]) {
      await page.goto(path);
      const section = reviewsSection(page);
      await expect(section.getByText(SAMPLE_REVIEWER)).toHaveCount(0);
      const card = section.locator("article").filter({ hasText: FEATURABLE.reviewer }).first();
      await expect(card).toContainText("Smooth airport pickup and a very polite driver.");
      await expect(card).toContainText("a week ago");
      await expect(card.getByRole("img", { name: "Rated 5 out of 5" })).toBeAttached();
      // Google profile photo is used and actually loads.
      const photo = card.getByRole("img", { name: FEATURABLE.reviewer });
      await expect(photo).toHaveAttribute("src", /\/featurable\/avatar\.png$/);
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      // No photo → initials badge; real rating shown; no car/route line on real reviews.
      const arjun = section.locator("article").filter({ hasText: "Arjun Mehta" }).first();
      await expect(arjun).toContainText("AM");
      await expect(arjun.getByRole("img", { name: "Rated 4 out of 5" })).toBeAttached();
      await expect(arjun.locator("p.border-t")).toHaveCount(0);
      // Rating-only reviews (no text) are skipped.
      await expect(section.getByText("Rating Only")).toHaveCount(0);
      await expect(section.getByRole("link", { name: "Write a Review" })).toHaveAttribute("href", "https://search.google.com/local/writereview?placeid=e2e");
    }

    // Refresh fetches again.
    await openReviewsSettings(page);
    await page.getByRole("button", { name: "Refresh Now" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Refreshed. 2 reviews are live." })).toBeVisible();

    // Turn off → samples return.
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Turn Off" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Real reviews turned off." })).toBeVisible();
    await expect(page.getByTestId("reviews-status")).toContainText("Not connected");
    await page.goto("/");
    await expect(reviewsSection(page).getByText(SAMPLE_REVIEWER).first()).toBeAttached();
    await expect(reviewsSection(page).getByText(FEATURABLE.reviewer)).toHaveCount(0);
  });

  test("an optional API key: a wrong one is refused, a right one is kept secret and can be removed", async ({ page, admin }) => {
    await openReviewsSettings(page);
    await page.getByLabel("Featurable Widget ID").fill(FEATURABLE.widgetId);
    await page.getByLabel(/Featurable API Key/).fill("wrong-key-0000");
    await page.getByRole("button", { name: "Save & Fetch Reviews" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Featurable rejected the API key" })).toBeVisible();
    await expect(page.getByTestId("reviews-status")).toContainText("Not connected");

    await page.getByLabel(/Featurable API Key/).fill(FEATURABLE.apiKey);
    await page.getByRole("button", { name: "Save & Fetch Reviews" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Saved. 2 reviews are now live." })).toBeVisible();
    await expect(page.getByLabel(/Featurable API Key/)).toHaveValue("");
    await expect(page.getByLabel(/Featurable API Key/)).toHaveAttribute("placeholder", /Saved \(••••1234\)/);

    // The key never goes back to the browser or into pages.
    const settings = await (await admin.api.get("/api/admin/reviews")).text();
    expect(settings).not.toContain(FEATURABLE.apiKey);
    expect(settings).toContain("••••1234");
    for (const path of ["/", "/about"]) {
      expect(await (await page.request.get(path)).text()).not.toContain(FEATURABLE.apiKey);
    }

    // Refresh keeps the key; Remove API Key drops it and reviews keep working.
    await page.getByRole("button", { name: "Refresh Now" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Refreshed. 2 reviews are live." })).toBeVisible();
    await page.getByRole("button", { name: "Remove API Key" }).click();
    await expect(page.getByRole("status").filter({ hasText: "API key removed" })).toBeVisible();
    await expect(page.getByLabel(/Featurable API Key/)).toHaveAttribute("placeholder", "Not needed for most widgets");
    expect(await (await admin.api.get("/api/admin/reviews")).json()).toMatchObject({ widgetId: FEATURABLE.widgetId, apiKeyHint: null });
    await page.goto("/");
    await expect(reviewsSection(page).getByText(FEATURABLE.reviewer).first()).toBeAttached();
  });

  test("the settings API is admin-only", async ({ request }) => {
    expect((await request.get("/api/admin/reviews")).status()).toBe(401);
    expect((await request.put("/api/admin/reviews", { data: { widgetId: "x" } })).status()).toBeGreaterThanOrEqual(400);
  });
});
