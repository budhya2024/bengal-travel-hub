import { DEFAULT_SITE_DATA } from "@/lib/siteData";
import { NOTIFY_EMAIL } from "./support/constants";
import { expect, isoDay, test, trackPageErrors, uid } from "./support/fixtures";

const car = DEFAULT_SITE_DATA.cars[0];
const otherCar = DEFAULT_SITE_DATA.cars[2];

test.describe("hero enquiry form (home page)", () => {
  test("submits, shows the reference, saves the lead and emails the desk", async ({ page, admin, mailbox }) => {
    const errors = trackPageErrors(page);
    const name = `Hero Tester ${uid()}`;
    await page.goto("/");
    const form = page.locator("form").filter({ has: page.getByPlaceholder("Your name") }).first();
    await form.getByPlaceholder("Your name").fill(name);
    await form.getByPlaceholder("9830012345").fill("9830012345");
    await form.locator("select").selectOption(car.slug);
    await form.locator('input[type="date"]').fill(isoDay(5));
    await form.getByPlaceholder("Airport / Salt Lake").fill("Salt Lake Sector V");
    await form.getByRole("button", { name: /Send Enquiry/ }).click();

    const success = page.getByText(/received for/);
    await expect(success).toBeVisible();
    const ref = (await success.textContent())!.match(/BTH-\d{6}/)![0];
    await expect(success).toContainText(car.name);

    // Saved in the database with the car resolved by the server.
    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.enquiries.find((e: { id: string }) => e.id === ref)).toMatchObject({
      fullName: name,
      phone: "9830012345",
      carName: car.name,
      carSlug: car.slug,
      source: "Hero",
      pickupLocation: "Salt Lake Sector V",
      status: "New",
    });

    // Desk notification email.
    const mail = await mailbox.waitFor((m) => m.subject.includes(ref), "enquiry email");
    expect(mail.to).toEqual([NOTIFY_EMAIL]);
    expect(mail.subject).toBe(`New booking enquiry ${ref} — ${car.name}`);
    expect(mail.raw).toContain(name);

    // "New Enquiry" resets the form.
    await page.getByRole("button", { name: "New Enquiry" }).click();
    await expect(form.getByPlaceholder("Your name")).toHaveValue("");
    expect(errors).toEqual([]);
  });

  test("client-side validation blocks a bad phone number", async ({ page }) => {
    let posted = false;
    page.on("request", (r) => {
      if (r.url().includes("/api/enquiries")) posted = true;
    });
    await page.goto("/");
    const form = page.locator("form").filter({ has: page.getByPlaceholder("Your name") }).first();
    await form.getByPlaceholder("Your name").fill("Short Phone");
    await form.getByPlaceholder("9830012345").fill("98300");
    await form.locator('input[type="date"]').fill(isoDay(2));
    await form.getByPlaceholder("Airport / Salt Lake").fill("Howrah");
    await form.getByRole("button", { name: /Send Enquiry/ }).click();
    await expect(page.getByText(/received for/)).toHaveCount(0);
    expect(posted).toBe(false);
  });

  test("shows the server's error message and keeps the input", async ({ page }) => {
    await page.route("**/api/enquiries", (route) =>
      route.fulfill({ status: 429, contentType: "application/json", body: JSON.stringify({ error: "Too many requests. Please try again in a minute." }) })
    );
    await page.goto("/");
    const form = page.locator("form").filter({ has: page.getByPlaceholder("Your name") }).first();
    await form.getByPlaceholder("Your name").fill("Rate Limited");
    await form.getByPlaceholder("9830012345").fill("9830012345");
    await form.locator('input[type="date"]').fill(isoDay(2));
    await form.getByPlaceholder("Airport / Salt Lake").fill("Howrah");
    await form.getByRole("button", { name: /Send Enquiry/ }).click();
    await expect(page.getByText("Too many requests. Please try again in a minute.")).toBeVisible();
    await expect(form.getByPlaceholder("Your name")).toHaveValue("Rate Limited");
    await expect(form.getByRole("button", { name: /Send Enquiry/ })).toBeEnabled();
  });
});

test.describe("booking form on a car page", () => {
  test("books the car shown on the page", async ({ page, admin, mailbox }) => {
    const name = `Car Page ${uid()}`;
    await page.goto(`/cars/${otherCar.slug}`);
    await page.locator("#enquiry-name").fill(name);
    await page.locator("#enquiry-phone").fill("9123456780");
    await page.locator("#enquiry-date").fill(isoDay(10));
    await page.locator("#enquiry-pickup-location").fill("Kolkata Airport");
    await page.getByRole("button", { name: "Send Booking Enquiry" }).click();
    await expect(page.getByRole("button", { name: "Send Another Enquiry" })).toBeVisible();
    const ref = (await page.locator("body").textContent())!.match(/BTH-\d{6}/)![0];

    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.enquiries.find((e: { id: string }) => e.id === ref)).toMatchObject({
      fullName: name,
      carSlug: otherCar.slug,
      carName: otherCar.name,
    });
    await mailbox.waitFor((m) => m.subject.includes(ref), "car page enquiry email");
  });

  test("'Book Now' on the home page opens the modal for that car", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Book Now" }).first().click();
    const dialog = page.locator("#enquiry-name");
    await expect(dialog).toBeVisible();
    await expect(page.locator("#enquiry-car")).toHaveValue(DEFAULT_SITE_DATA.cars[0].slug);
  });
});

test.describe("contact form", () => {
  test("with email: saves, emails the desk (reply-to customer) and acknowledges the customer", async ({ page, admin, mailbox }) => {
    const name = `Contact ${uid()}`;
    const email = `${uid()}@customer.test`;
    await page.goto("/contact");
    await page.locator("#contact-name").fill(name);
    await page.locator("#contact-phone").fill("9830099999");
    await page.locator("#contact-email").fill(email);
    await page.locator("#contact-subject").fill("Darjeeling weekend");
    await page.locator("#contact-message").fill("Need an Innova for 4 people.");
    await page.getByRole("button", { name: /Submit|Send/ }).click();
    await expect(page.getByRole("button", { name: "Send Another Message" })).toBeVisible();
    const ref = (await page.locator("body").textContent())!.match(/MSG-\d{6}/)![0];

    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.contactMessages.find((m: { id: string }) => m.id === ref)).toMatchObject({
      fullName: name,
      email,
      subject: "Darjeeling weekend",
      message: "Need an Innova for 4 people.",
    });
    const desk = await mailbox.waitFor((m) => m.to.includes(NOTIFY_EMAIL) && m.raw.includes(ref), "desk email");
    expect(desk.raw).toMatch(new RegExp(`Reply-To: .*${email.replace(".", "\\.")}`, "i"));
    const ack = await mailbox.waitFor((m) => m.to.includes(email), "customer acknowledgement");
    expect(ack.subject).toContain(ref);
  });

  test("without email: only the desk is notified", async ({ page, mailbox }) => {
    await page.goto("/contact");
    await page.locator("#contact-name").fill(`No Email ${uid()}`);
    await page.locator("#contact-phone").fill("9830099998");
    await page.locator("#contact-message").fill("Call me back please.");
    await page.getByRole("button", { name: /Submit|Send/ }).click();
    await expect(page.getByRole("button", { name: "Send Another Message" })).toBeVisible();
    const ref = (await page.locator("body").textContent())!.match(/MSG-\d{6}/)![0];
    await mailbox.waitFor((m) => m.raw.includes(ref), "desk email");
    await page.waitForTimeout(500);
    expect((await mailbox.all()).filter((m) => m.raw.includes(ref))).toHaveLength(1);
  });

  test("rejects an invalid email before sending", async ({ page }) => {
    await page.goto("/contact");
    await page.locator("#contact-name").fill("Bad Email");
    await page.locator("#contact-phone").fill("9830099997");
    await page.locator("#contact-email").fill("not-an-email");
    await page.locator("#contact-message").fill("Hello");
    let posted = false;
    page.on("request", (r) => {
      if (r.url().includes("/api/contact")) posted = true;
    });
    await page.getByRole("button", { name: /Submit|Send/ }).click();
    // The browser's own email validation stops the submit.
    expect(await page.locator("#contact-email").evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
    await expect(page.getByRole("button", { name: "Send Another Message" })).toHaveCount(0);
    expect(posted).toBe(false);
  });
});

test.describe("newsletter subscribe", () => {
  test("footer form subscribes; repeating is harmless", async ({ page, admin }) => {
    const email = `foot-${uid()}@reader.test`;
    for (let i = 0; i < 2; i++) {
      await page.goto("/about");
      await page.locator("#footer-subscribe-email").fill(email.toUpperCase());
      await page.locator("footer").getByRole("button", { name: /Subscribe/ }).click();
      await expect(page.getByText("Subscribed! Updates will go to")).toBeVisible();
    }
    const data = await (await admin.api.get("/api/admin/data")).json();
    const rows = data.subscribers.filter((s: { email: string }) => s.email === email);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ source: "Footer", status: "Subscribed" });
  });

  test("blog sidebar form subscribes with its own source", async ({ page, admin }) => {
    const email = `blog-${uid()}@reader.test`;
    await page.goto(`/blog/${DEFAULT_SITE_DATA.blogPosts[0].slug}`);
    await page.locator("#blog-newsletter-email").fill(email);
    await page.locator("#blog-newsletter-email").press("Enter");
    await expect(page.getByText("You're subscribed!")).toBeVisible();
    const data = await (await admin.api.get("/api/admin/data")).json();
    expect(data.subscribers.find((s: { email: string }) => s.email === email)).toMatchObject({ source: "Blog" });
  });
});
