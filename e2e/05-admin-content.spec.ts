import { readFileSync } from "node:fs";
import path from "node:path";
import { DEFAULT_SITE_DATA } from "@/lib/siteData";
import { MOCK_URL } from "./support/constants";
import { expect, isoDay, resetContent, test, trackPageErrors, uid } from "./support/fixtures";
import { fieldByLabel, gotoDashboard, openTab, waitForSaves } from "./support/admin";

const CAR_IMAGE = readFileSync(path.join(process.cwd(), "e2e/support/test-car.jpg"));

test.describe("admin content editing → public site", () => {
  test.beforeEach(async ({ admin, request }) => {
    await resetContent(admin.api);
    await request.get(`${MOCK_URL}/__test/reset`);
    await admin.login();
  });

  test("Contact Us: auto-saves and updates the contact page, header and footer", async ({ page, admin }) => {
    const errors = trackPageErrors(page);
    await gotoDashboard(page);
    await openTab(page, "Contact Us");
    await fieldByLabel(page, "Phone Number").fill("+91 90000 12345");
    await fieldByLabel(page, "Email Address").fill("bookings@hub.test");
    await fieldByLabel(page, "Office Address").fill("12 Park Street, Kolkata 700016");
    await waitForSaves(page);

    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.contact).toMatchObject({ phone: "+91 90000 12345", email: "bookings@hub.test" });

    const site = await page.context().newPage();
    await site.goto("/contact");
    await expect(site.locator("body")).toContainText("+91 90000 12345");
    await expect(site.locator("body")).toContainText("12 Park Street, Kolkata 700016");
    await expect(site.locator('header a[href="tel:+919000012345"]').first()).toBeAttached();
    await expect(site.locator("footer")).toContainText("bookings@hub.test");
    await expect(site.locator('a[href*="wa.me/919000012345"]').first()).toBeAttached();
    expect(errors).toEqual([]);
  });

  test("Home Page › Routes: add and remove a destination", async ({ page }) => {
    const place = `Testpur ${uid()}`;
    await gotoDashboard(page);
    await openTab(page, "Home Page");
    await page.getByRole("button", { name: "Routes We Serve" }).click();
    await page.getByPlaceholder("Add destination (e.g. Kalimpong)").fill(place);
    await page.getByRole("button", { name: "Add Place" }).click();
    await expect(page.getByText("Added route")).toBeVisible();
    await waitForSaves(page);

    const site = await page.context().newPage();
    await site.goto("/");
    await expect(site.getByText(place)).toBeVisible();

    await page.getByRole("button", { name: `Remove ${place}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Removed route")).toBeVisible();
    await waitForSaves(page);
    await site.reload();
    await expect(site.getByText(place)).toHaveCount(0);
  });

  test("Add Car › toggle: inactive cars vanish from the site and come back", async ({ page }) => {
    const car = DEFAULT_SITE_DATA.cars[1];
    await gotoDashboard(page);
    await openTab(page, "Add Car");
    const row = page.locator("tr", { hasText: car.name });
    await row.getByRole("switch").first().click();
    await expect(page.getByText("Car hidden from website")).toBeVisible();
    await expect(row.getByRole("switch").first()).toHaveAttribute("aria-checked", "false");
    await waitForSaves(page);

    const site = await page.context().newPage();
    await site.goto("/");
    await expect(site.locator(`a[href="/cars/${car.slug}"]`)).toHaveCount(0);

    await page.reload(); // state comes back from the database
    await openTab(page, "Add Car");
    await expect(page.locator("tr", { hasText: car.name }).getByRole("switch").first()).toHaveAttribute("aria-checked", "false");
    await page.locator("tr", { hasText: car.name }).getByRole("switch").first().click();
    await expect(page.getByText("Car is live on website")).toBeVisible();
    await waitForSaves(page);
    await site.reload();
    await expect(site.locator(`a[href="/cars/${car.slug}"]`).first()).toBeAttached();
  });

  test("Add Car › Popular: the footer lists marked cars and keeps the mark after an edit", async ({ page }) => {
    const car = DEFAULT_SITE_DATA.cars[5];
    await gotoDashboard(page);
    await openTab(page, "Add Car");
    const toggle = page.locator("tr", { hasText: car.name }).getByRole("switch").nth(1);
    await toggle.click();
    await expect(page.getByText("Marked as popular")).toBeVisible();
    await waitForSaves(page);

    const site = await page.context().newPage();
    const links = site.locator('footer a[href^="/cars/"]');
    await site.goto("/about");
    await expect(links).toHaveCount(1);
    await expect(links).toContainText(car.name);

    await page.goto(`/admin/cars/${car.slug}`);
    await page.getByRole("button", { name: "Save Car Changes" }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
    await openTab(page, "Add Car");
    await expect(toggle).toHaveAttribute("aria-checked", "true");

    await toggle.click();
    await waitForSaves(page);
    await site.reload();
    await expect(links).toHaveCount(4);
  });

  test("Add Car › editor: create with an uploaded photo (R2), book it, then delete it", async ({ page, request }) => {
    const errors = trackPageErrors(page);
    const slug = `e2e-car-${uid()}`;
    const name = `E2E Tempo ${slug.slice(-6)}`;
    await page.goto("/admin/cars/new");
    await page.getByPlaceholder("e.g. Toyota Innova Crysta").fill(name);
    await page.getByPlaceholder("toyota-innova-crysta").fill(slug);
    await page.getByPlaceholder("e.g. 7 Seater", { exact: true }).fill("7 Seater");
    await page.getByPlaceholder("Describe comfort, cabin space, and ideal routes...").fill("Spacious test vehicle.");
    await page.locator('input[type="file"]').setInputFiles({ name: "Front View.jpg", mimeType: "image/jpeg", buffer: CAR_IMAGE });
    await expect(page.getByText(/Uploading 1 image/)).toBeHidden({ timeout: 15_000 });
    await expect(page.locator(`img[src*="${encodeURIComponent(MOCK_URL)}"], img[src^="${MOCK_URL}"]`).first()).toBeAttached();

    // The file really went to the bucket, signed and with the right headers.
    const puts = (await (await request.get(`${MOCK_URL}/__test/puts`)).json()) as { key: string; contentType: string; cacheControl: string; authorized: boolean }[];
    expect(puts).toHaveLength(1);
    expect(puts[0]).toMatchObject({ contentType: "image/jpeg", authorized: true });
    expect(puts[0].key).toMatch(/^uploads\/cars\/front-view-[a-z0-9]+\.jpg$/);
    expect(puts[0].cacheControl).toContain("immutable");
    const publicUrl = `${MOCK_URL}/public/${puts[0].key}`;
    expect((await request.get(publicUrl)).status()).toBe(200);

    await page.getByRole("button", { name: "Add Car to Fleet" }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });

    // Public car page exists and uses the uploaded image.
    const site = await page.context().newPage();
    await site.goto(`/cars/${slug}`);
    await expect(site.getByRole("heading", { level: 1, name })).toBeVisible();
    await expect(site.locator(`img[src*="${encodeURIComponent(puts[0].key)}"], img[src*="${puts[0].key}"]`).first()).toBeAttached();
    await site.goto("/");
    await expect(site.locator(`a[href="/cars/${slug}"]`).first()).toBeAttached();

    // It can be booked.
    const booking = await request.post("/api/enquiries", {
      data: { source: "Car Details", fullName: "New Car Fan", phone: "9830012345", carSlug: slug, pickupDate: isoDay(3), pickupLocation: "Airport" },
    });
    expect(booking.status()).toBe(201);

    // Edit it.
    await page.goto(`/admin/cars/${slug}`);
    await expect(page.getByPlaceholder("e.g. Toyota Innova Crysta")).toHaveValue(name);
    await page.getByPlaceholder("e.g. Toyota Innova Crysta").fill(`${name} Plus`);
    await page.getByRole("button", { name: "Save Car Changes" }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
    await site.goto(`/cars/${slug}`);
    await expect(site.getByRole("heading", { level: 1, name: `${name} Plus` })).toBeVisible();

    // Delete it via the confirm dialog.
    await openTab(page, "Add Car");
    await page.getByRole("button", { name: `Remove ${name} Plus` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Removed car")).toBeVisible();
    await waitForSaves(page);
    await site.goto("/");
    await expect(site.locator(`a[href="/cars/${slug}"]`)).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test("Add Car › editor: a new car form starts empty", async ({ page }) => {
    await page.goto("/admin/cars/new");
    for (const hint of ["e.g. 7 Seater", "e.g. 7 Seater · MPV", "e.g. AC, GPS, Bluetooth", "e.g. Air Conditioning, GPS Navigation"]) {
      await expect(page.getByPlaceholder(hint, { exact: true })).toHaveValue("");
    }
    await expect(page.getByPlaceholder("Reason Title")).toHaveCount(0);
  });

  test("Add Car › editor: duplicate slug is refused with a message", async ({ page }) => {
    await page.goto("/admin/cars/new");
    await page.getByPlaceholder("e.g. Toyota Innova Crysta").fill("Clone");
    await page.getByPlaceholder("toyota-innova-crysta").fill(DEFAULT_SITE_DATA.cars[0].slug);
    await page.getByPlaceholder("e.g. 7 Seater", { exact: true }).fill("7 Seater");
    await page.getByRole("button", { name: "Add Car to Fleet" }).click();
    await expect(page.getByText(`The URL slug "${DEFAULT_SITE_DATA.cars[0].slug}" is already in use. Please choose another.`)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/cars\/new$/);
  });

  test("Add Car › editor: a new car starts without photos and cannot be saved without one", async ({ page }) => {
    await page.goto("/admin/cars/new");
    await expect(page.getByText("Car Images (0)")).toBeVisible();
    await page.getByPlaceholder("e.g. Toyota Innova Crysta").fill("No Photo Car");
    await page.getByPlaceholder("toyota-innova-crysta").fill(`no-photo-${uid()}`);
    await page.getByPlaceholder("e.g. 7 Seater", { exact: true }).fill("7 Seater");
    await page.getByRole("button", { name: "Add Car to Fleet" }).click();
    await expect(page.getByText("Please upload at least one car image.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/cars\/new$/);
  });

  test("Add Car › editor: a rejected save shows the server's reason and keeps the form", async ({ page }) => {
    await page.goto("/admin/cars/new");
    await page.getByPlaceholder("e.g. Toyota Innova Crysta").fill("Too Long Features");
    await page.getByPlaceholder("toyota-innova-crysta").fill(`too-long-${uid()}`);
    await page.getByPlaceholder("e.g. 7 Seater", { exact: true }).fill("7 Seater");
    // Fields with a single limit can't take too much text…
    const seating = page.getByPlaceholder("e.g. 7 Seater", { exact: true });
    await seating.fill("x".repeat(60));
    await expect(seating).toHaveValue("x".repeat(40));
    // …but each comma-separated feature is checked by the server.
    await fieldByLabel(page, "Key Features \\(comma separated\\)").fill(`AC, ${"y".repeat(90)}`);
    await page.locator('input[type="file"]').setInputFiles({ name: "front.jpg", mimeType: "image/jpeg", buffer: CAR_IMAGE });
    await expect(page.getByText(/Uploading 1 image/)).toBeHidden({ timeout: 15_000 });
    await page.getByRole("button", { name: "Add Car to Fleet" }).click();
    const alert = page.getByRole("alert").filter({ hasText: "Could not save the car" });
    await expect(alert).toHaveText("Could not save the car: Key features 2: Must be at most 80 characters");
    await page.waitForTimeout(6000); // still there after the old 5 s limit
    await expect(alert).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/cars\/new$/);
    await expect(page.getByPlaceholder("e.g. Toyota Innova Crysta")).toHaveValue("Too Long Features");
    await alert.click();
    await expect(alert).toBeHidden();
  });

  test("Add Car › editor: a rejected upload shows an error", async ({ page }) => {
    await page.goto("/admin/cars/new");
    await page.locator('input[type="file"]').setInputFiles({ name: "notes.jpg", mimeType: "image/jpeg", buffer: Buffer.from("plain text") });
    await expect(page.getByText(/notes\.jpg: .*(image|supported)/i)).toBeVisible();
  });

  test("Blog: draft is hidden, publishing shows it with headings, then delete", async ({ page }) => {
    const slug = `e2e-post-${uid()}`;
    const title = `E2E Road Trip ${slug.slice(-6)}`;
    await page.goto("/admin/blog/new");
    await page.getByPlaceholder("Enter blog post title...").fill(title);
    await page.getByPlaceholder("darjeeling-road-trip-guide").fill(slug);
    await page.getByPlaceholder("Short summary shown on blog cards...").fill("A short test excerpt.");
    const body = page.locator("[contenteditable]");
    await body.click();
    await body.evaluate((el) => {
      el.innerHTML = "<p>Opening paragraph.</p><h2>Best Season</h2><p>October to March.</p>";
    });
    await body.blur(); // the editor commits its HTML when focus leaves, as when clicking Save
    await page.locator("select").filter({ has: page.locator('option[value="Draft"]') }).selectOption("Draft");

    // A new post has no stock image: the preview is empty and publishing needs an upload.
    await expect(page.locator('img[alt="Featured preview"], img[alt="' + title + '"]')).toHaveCount(0);
    await page.getByRole("button", { name: "Publish Post" }).click();
    await expect(page.getByText("Please upload a featured image.")).toBeVisible();
    await page.locator('input[type="file"]').setInputFiles({ name: "cover.jpg", mimeType: "image/jpeg", buffer: CAR_IMAGE });
    await expect(page.getByText("Uploading...")).toBeHidden({ timeout: 15_000 });
    await expect(page.locator(`img[src*="${encodeURIComponent(MOCK_URL)}"], img[src^="${MOCK_URL}"]`).first()).toBeAttached();
    await page.getByRole("button", { name: "Publish Post" }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });

    const site = await page.context().newPage();
    await site.goto("/blog");
    await expect(site.getByText(title)).toHaveCount(0);
    await site.goto(`/blog/${slug}`);
    await expect(site.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);

    // Publish from the list toggle.
    await openTab(page, "Blog Posts");
    const row = page.locator("tr", { hasText: title });
    await expect(row.getByRole("switch").first()).toHaveAttribute("aria-checked", "false");
    await row.getByRole("switch").first().click();
    await waitForSaves(page);

    await site.goto("/blog");
    await expect(site.getByText(title).first()).toBeVisible();
    await site.goto(`/blog/${slug}`);
    await expect(site.getByRole("heading", { level: 1 })).toContainText(title);
    await expect(site.getByRole("heading", { name: "Best Season" })).toBeVisible();
    await expect(site.getByText("October to March.")).toBeVisible();

    // Editor reloads the saved headings (no content loss on re-save).
    await page.goto(`/admin/blog/${slug}`);
    await expect(page.locator("[contenteditable] h2")).toHaveText("Best Season");
    await page.getByRole("button", { name: "Update Post" }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });
    await site.goto(`/blog/${slug}`);
    await expect(site.getByRole("heading", { name: "Best Season" })).toBeVisible();

    await openTab(page, "Blog Posts");
    await page.getByRole("button", { name: `Delete ${title}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await waitForSaves(page);
    await site.goto("/blog");
    await expect(site.getByText(title)).toHaveCount(0);
  });

  test("Policy pages: edits appear on the public policy page", async ({ page }) => {
    await gotoDashboard(page);
    await openTab(page, "Policy Pages");
    const marker = `Updated clause ${uid()}`;
    const editable = page.locator("main [contenteditable]").first();
    await editable.click();
    await editable.press("ControlOrMeta+End");
    await editable.pressSequentially(` ${marker}`);
    await waitForSaves(page);
    const site = await page.context().newPage();
    await site.goto("/privacy-policy");
    await expect(site.locator("body")).toContainText(marker);
  });

  test("Policy pages: add a section, then delete it", async ({ page }) => {
    await gotoDashboard(page);
    await openTab(page, "Policy Pages");
    const count = DEFAULT_SITE_DATA.policies.privacy.length;
    const title = `New clause ${uid()}`;
    await page.getByRole("button", { name: "Add Section" }).click();
    await page.locator('main input[value="New Section"]').fill(title);
    await waitForSaves(page);
    const site = await page.context().newPage();
    await site.goto("/privacy-policy");
    await expect(site.getByRole("heading", { name: title })).toBeVisible();

    await page.getByRole("button", { name: `Delete section ${count + 1}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Removed section")).toBeVisible();
    await waitForSaves(page);
    await site.reload();
    await expect(site.getByRole("heading", { name: title })).toHaveCount(0);
  });

  test("Policy pages: bullets and numbers are editable, and the heading and contact details come from the database", async ({ page }) => {
    await gotoDashboard(page);
    await openTab(page, "Policy Pages");
    const box = page.getByRole("textbox", { name: "Description of section 1" });
    await expect(box.locator("li")).toHaveCount(DEFAULT_SITE_DATA.policies.privacy[0].points!.length);

    await box.fill("Plain intro");
    await box.press("End");
    await box.press("Enter");
    await page.getByRole("button", { name: "Bulleted list" }).first().click();
    await box.pressSequentially("First bullet");
    await box.press("Enter");
    await box.pressSequentially("Second <b>bullet</b>");
    await page.getByRole("textbox", { name: "Page heading" }).fill("Our Privacy Promise");
    await page.getByRole("textbox", { name: "Description of section 2" }).fill("Step one");
    await page.getByRole("button", { name: "Numbered list" }).nth(1).click();
    await waitForSaves(page);

    const site = await page.context().newPage();
    await site.goto("/privacy-policy");
    const first = site.locator("article").nth(0);
    await expect(first.locator("p")).toHaveText(["Plain intro"]);
    await expect(first.locator("ul li")).toHaveText(["First bullet", "Second <b>bullet</b>"]);
    await expect(site.locator("article").nth(1).locator("ol li")).toHaveText(["Step one"]);
    await expect(site.getByRole("heading", { level: 1 })).toHaveText("Our Privacy Promise");
    await expect(site.locator("main")).toContainText(DEFAULT_SITE_DATA.contact.email);

    await page.reload();
    await openTab(page, "Policy Pages");
    await expect(box.locator("li")).toHaveText(["First bullet", "Second <b>bullet</b>"]);
  });

  test("Settings › Reset Defaults restores content but keeps leads", async ({ page, admin, request }) => {
    const lead = await request.post("/api/enquiries", {
      data: { source: "Hero", fullName: `Keep Me ${uid()}`, phone: "9830012345", carSlug: "", pickupDate: isoDay(3), pickupLocation: "Airport" },
    });
    const { id } = await lead.json();
    await admin.api.put("/api/admin/content/routes", { data: ["Only One Route"] });

    await gotoDashboard(page);
    await openTab(page, "Settings");
    await page.getByRole("button", { name: "Reset Defaults" }).click();
    await expect(page.getByText("Restored default website content")).toBeVisible();

    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.routes).toEqual(DEFAULT_SITE_DATA.routes);
    expect(data.enquiries.some((e: { id: string }) => e.id === id)).toBe(true);
  });
});

test.describe("uploaded images are deleted from storage once unused", () => {
  type Api = import("@playwright/test").APIRequestContext;
  const upload = async (api: Api, name: string, folder: "cars" | "blog" = "cars") => {
    const res = await api.post("/api/admin/upload", {
      multipart: { folder, file: { name, mimeType: "image/jpeg", buffer: CAR_IMAGE } },
    });
    expect(res.status()).toBe(201);
    const { url } = (await res.json()) as { url: string };
    return { url, key: url.replace(`${MOCK_URL}/public/`, "") };
  };
  const objects = async (api: Api) => (await (await api.get(`${MOCK_URL}/__test/objects`)).json()) as string[];
  const expectGone = (api: Api, key: string) =>
    expect.poll(async () => (await objects(api)).includes(key), { message: `${key} deleted`, timeout: 10_000 }).toBe(false);

  test.beforeEach(async ({ admin, request }) => {
    await resetContent(admin.api);
    await request.get(`${MOCK_URL}/__test/reset`);
    await admin.login();
  });

  async function createCar(api: Api, images: { url: string }[]) {
    const slug = `img-car-${uid()}`;
    const base = DEFAULT_SITE_DATA.cars[0];
    const car = { ...base, slug, name: `Image Car ${slug.slice(-6)}`, images: images.map((i, n) => ({ src: i.url, alt: `p${n}`, label: `Photo ${n + 1}` })) };
    expect((await api.put("/api/admin/content/cars", { data: [...DEFAULT_SITE_DATA.cars, car] })).status()).toBe(200);
    return car;
  }

  test("removing a photo in the car editor deletes just that file", async ({ page, admin }) => {
    const a = await upload(admin.api, "front.jpg");
    const b = await upload(admin.api, "rear.jpg");
    const car = await createCar(admin.api, [a, b]);

    await page.goto(`/admin/cars/${car.slug}`);
    await page.getByRole("button", { name: "Remove image 1" }).click();
    await page.getByRole("button", { name: "Save Car Changes" }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });

    await expectGone(admin.api, a.key);
    expect(await objects(admin.api)).toContain(b.key);
  });

  test("deleting a car deletes its photos", async ({ page, admin }) => {
    const a = await upload(admin.api, "one.jpg");
    const b = await upload(admin.api, "two.jpg");
    const car = await createCar(admin.api, [a, b]);
    await gotoDashboard(page);
    await openTab(page, "Add Car");
    await page.getByRole("button", { name: `Remove ${car.name}` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
    await expectGone(admin.api, a.key);
    await expectGone(admin.api, b.key);
  });

  test("an image shared by a car and a blog post survives until neither uses it", async ({ admin }) => {
    const shared = await upload(admin.api, "shared.jpg", "blog");
    const car = await createCar(admin.api, [shared]);
    const post = { ...DEFAULT_SITE_DATA.blogPosts[0], image: { src: shared.url, alt: "shared" } };
    await admin.api.put("/api/admin/content/blogPosts", { data: [post, ...DEFAULT_SITE_DATA.blogPosts.slice(1)] });

    // Car removed: the post still uses the image.
    await admin.api.put("/api/admin/content/cars", { data: DEFAULT_SITE_DATA.cars });
    await new Promise((r) => setTimeout(r, 1500));
    expect(await objects(admin.api)).toContain(shared.key);
    expect(car.slug).toBeTruthy();

    // Post cover replaced: now unused.
    await admin.api.put("/api/admin/content/blogPosts", { data: DEFAULT_SITE_DATA.blogPosts });
    await expectGone(admin.api, shared.key);
  });

  test("replacing a blog cover in the editor deletes the old cover", async ({ page, admin }) => {
    const oldCover = await upload(admin.api, "old-cover.jpg", "blog");
    const post = { ...DEFAULT_SITE_DATA.blogPosts[0], image: { src: oldCover.url, alt: "old" } };
    await admin.api.put("/api/admin/content/blogPosts", { data: [post, ...DEFAULT_SITE_DATA.blogPosts.slice(1)] });

    await page.goto(`/admin/blog/${post.slug}`);
    await page.locator('input[type="file"]').setInputFiles({ name: "new-cover.jpg", mimeType: "image/jpeg", buffer: CAR_IMAGE });
    await expect.poll(async () => (await objects(admin.api)).some((k) => k.includes("new-cover"))).toBe(true);
    await page.getByRole("button", { name: "Update Post" }).click();
    await expect(page).toHaveURL(/\/admin$/, { timeout: 15_000 });

    await expectGone(admin.api, oldCover.key);
    const remaining = await objects(admin.api);
    expect(remaining.some((k) => k.includes("new-cover"))).toBe(true);
  });

  test("Reset Defaults deletes uploads the default content doesn't use", async ({ page, admin }) => {
    const a = await upload(admin.api, "reset-me.jpg");
    await createCar(admin.api, [a]);
    await gotoDashboard(page);
    await openTab(page, "Settings");
    await page.getByRole("button", { name: "Reset Defaults" }).click();
    await expect(page.getByText("Restored default website content")).toBeVisible();
    await expectGone(admin.api, a.key);
  });

  test("saves that don't drop images delete nothing", async ({ admin, request }) => {
    const a = await upload(admin.api, "keep.jpg");
    const car = await createCar(admin.api, [a]);
    await admin.api.put("/api/admin/content/routes", { data: ["Only Route"] });
    const renamed = { ...car, name: `${car.name} Renamed` };
    await admin.api.put("/api/admin/content/cars", { data: [...DEFAULT_SITE_DATA.cars, renamed] });
    await new Promise((r) => setTimeout(r, 1500));
    expect(await (await request.get(`${MOCK_URL}/__test/deletes`)).json()).toEqual([]);
  });
});
