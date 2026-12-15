import { E2E_ADMIN } from "./support/constants";
import { expect, isoDay, test, trackPageErrors, uid } from "./support/fixtures";
import { gotoDashboard, openTab } from "./support/admin";

test.describe("admin sign-in", () => {
  test("protected pages redirect to the login page", async ({ page }) => {
    for (const path of ["/admin", "/admin/notifications", "/admin/cars/new", "/admin/blog/new"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/login$/);
    }
  });

  test("wrong password shows an error; right password opens the dashboard", async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.goto("/admin/login");
    await page.getByPlaceholder("admin@bengaltravellerhub.com").fill(E2E_ADMIN.email);
    await page.getByPlaceholder("Enter password").fill("wrong-password");
    await page.getByRole("button", { name: /Sign In/ }).click();
    await expect(page.getByText("Invalid email or password.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login$/);

    await page.getByPlaceholder("Enter password").fill(E2E_ADMIN.password);
    await page.getByRole("button", { name: /Sign In/ }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator("aside").getByRole("button", { name: "Overview", exact: true })).toBeVisible();
    expect(errors.filter((e) => !e.includes("401"))).toEqual([]);
  });

  test("email is case-insensitive", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByPlaceholder("admin@bengaltravellerhub.com").fill(`  ${E2E_ADMIN.email.toUpperCase()} `);
    await page.getByPlaceholder("Enter password").fill(E2E_ADMIN.password);
    await page.getByRole("button", { name: /Sign In/ }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("a signed-in admin visiting /admin/login goes straight to the dashboard", async ({ page, admin }) => {
    await admin.login();
    await page.goto("/admin/login");
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("logout ends the session everywhere", async ({ page, admin }) => {
    await admin.login();
    await gotoDashboard(page);
    await page.getByRole("button", { name: "Logout" }).first().click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    expect((await page.request.get("/api/admin/data")).status()).toBe(401);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  test("an expired/revoked session sends the admin back to login", async ({ page, admin, context }) => {
    await admin.login();
    await gotoDashboard(page);
    await context.clearCookies();
    await openTab(page, "Contact Us");
    await page.locator("label", { hasText: "Support Hours" }).locator("xpath=following-sibling::input[1]").fill("Mon–Sun");
    await expect(page).toHaveURL(/\/admin\/login$/, { timeout: 15_000 });
  });
});

test.describe("change password", () => {
  test("validates, changes it, and the new password works", async ({ page, admin, browser }) => {
    const newPassword = `New-pass-${uid()}`;
    await admin.login();
    await gotoDashboard(page);
    await openTab(page, "Settings");
    const form = page.locator("form").filter({ has: page.getByPlaceholder("Current Password") });

    await form.getByPlaceholder("Current Password").fill(E2E_ADMIN.password);
    await form.getByPlaceholder("New Password", { exact: true }).fill("short");
    await form.getByPlaceholder("Confirm New Password").fill("short");
    await form.getByRole("button", { name: "Update Password" }).click();
    await expect(page.getByText("New password must be at least 8 characters.")).toBeVisible();

    await form.getByPlaceholder("New Password", { exact: true }).fill(newPassword);
    await form.getByPlaceholder("Confirm New Password").fill(`${newPassword}x`);
    await form.getByRole("button", { name: "Update Password" }).click();
    await expect(page.getByText("New passwords do not match.")).toBeVisible();

    await form.getByPlaceholder("Current Password").fill("not-the-password");
    await form.getByPlaceholder("Confirm New Password").fill(newPassword);
    await form.getByRole("button", { name: "Update Password" }).click();
    await expect(page.getByText(/current password is incorrect/i)).toBeVisible();

    await form.getByPlaceholder("Current Password").fill(E2E_ADMIN.password);
    await form.getByRole("button", { name: "Update Password" }).click();
    await expect(page.getByText("Admin password updated")).toBeVisible();

    try {
      // Other sessions (the fixture's API client) were signed out; this one stays.
      expect((await admin.api.get("/api/admin/data")).status()).toBe(401);
      expect((await page.request.get("/api/admin/data")).status()).toBe(200);

      const other = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `10.250.${Math.floor(Math.random() * 250)}.9` } });
      const res = await other.request.post("/api/admin/auth/login", { data: { email: E2E_ADMIN.email, password: newPassword } });
      expect(res.status()).toBe(200);
      await other.close();
    } finally {
      // Restore the original password for the remaining tests.
      const restore = await page.request.post("/api/admin/auth/password", {
        data: { currentPassword: newPassword, newPassword: E2E_ADMIN.password },
      });
      expect(restore.status()).toBe(200);
    }
  });
});

test.describe("notifications page", () => {
  test("lists new leads, newest first", async ({ page, admin, request }) => {
    const first = `Notif A ${uid()}`;
    const second = `Notif B ${uid()}`;
    for (const fullName of [first, second]) {
      await request.post("/api/enquiries", {
        data: { source: "Hero", fullName, phone: "9830012345", carSlug: "", pickupDate: isoDay(4), pickupLocation: "Airport" },
      });
      await page.waitForTimeout(20);
    }
    await admin.login();
    await page.goto("/admin/notifications");
    await expect(page.getByText(/Notifications \(\d+\)/)).toBeVisible();
    const body = await page.locator("main").textContent();
    expect(body).toContain(first);
    expect(body!.indexOf(second)).toBeLessThan(body!.indexOf(first));
  });
});
