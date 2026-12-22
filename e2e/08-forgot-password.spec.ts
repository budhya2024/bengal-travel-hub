import type { CapturedMail } from "./support/fixtures";
import { E2E_ADMIN } from "./support/constants";
import { expect, test, uid } from "./support/fixtures";

/** The reset link from a captured email (decoding quoted-printable). */
function resetLink(mail: CapturedMail): string {
  const decoded = mail.raw.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  const match = decoded.match(/https?:\/\/[^\s"<>]+\/admin\/reset-password#token=[A-Za-z0-9_-]+/);
  if (!match) throw new Error("No reset link in the email");
  return match[0];
}

test.describe.configure({ mode: "serial" });

test.describe("forgot password", () => {
  test("unknown email: same answer, no email sent", async ({ page, mailbox }) => {
    const email = `nobody-${uid()}@hub.test`;
    await page.goto("/admin/login");
    await page.getByRole("button", { name: "Forgot Password?" }).click();
    await page.getByLabel("Email for password reset").fill(email);
    await page.getByRole("button", { name: "Send Reset Link" }).click();
    await expect(page.getByRole("status")).toContainText("If that email belongs to an admin account, a reset link is on its way.");
    await page.waitForTimeout(1500);
    expect((await mailbox.all()).filter((m) => m.to.includes(email))).toHaveLength(0);
  });

  test("email link → new password → old sessions signed out → sign in with it", async ({ page, admin, mailbox, browser }) => {
    const newPassword = `Reset-pass-${uid()}`;
    const before = (await mailbox.all()).length;

    // The login email is copied into the reset box.
    await page.goto("/admin/login");
    await page.getByPlaceholder("admin@bengaltravellerhub.com").first().fill(E2E_ADMIN.email.toUpperCase());
    await page.getByRole("button", { name: "Forgot Password?" }).click();
    await expect(page.getByLabel("Email for password reset")).toHaveValue(E2E_ADMIN.email.toUpperCase());
    await page.getByLabel("Email for password reset").press("Enter"); // Enter sends the link, not the login form
    await expect(page.getByRole("status")).toContainText("a reset link is on its way");
    await expect(page).toHaveURL(/\/admin\/login$/);

    await expect.poll(async () => (await mailbox.all()).length, { timeout: 15_000 }).toBeGreaterThan(before);
    const mail = await mailbox.waitFor((m) => m.to.includes(E2E_ADMIN.email) && m.subject.includes("Reset your admin password"), "reset email");
    const link = resetLink(mail);
    expect(link).toContain("/admin/reset-password#token=");

    // Open the link: the token leaves the address bar.
    await page.goto(link);
    await expect(page.getByLabel("New Password", { exact: true })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/reset-password$/);

    await page.getByLabel("New Password", { exact: true }).fill("short");
    await page.getByLabel("Confirm New Password").fill("short");
    await page.getByRole("button", { name: "Set New Password" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "at least 8 characters" })).toHaveText("New password must be at least 8 characters.");
    await page.getByLabel("New Password", { exact: true }).fill(newPassword);
    await page.getByLabel("Confirm New Password").fill(`${newPassword}x`);
    await page.getByRole("button", { name: "Set New Password" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "don't match" })).toHaveText("The two passwords don't match.");
    await page.getByLabel("Confirm New Password").fill(newPassword);
    await page.getByRole("button", { name: "Set New Password" }).click();
    await expect(page.getByRole("status")).toContainText("Your password has been changed.");

    try {
      // Every existing session is signed out; the old password stops working.
      expect((await admin.api.get("/api/admin/data")).status()).toBe(401);
      const other = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `10.251.${Math.floor(Math.random() * 250)}.7` } });
      expect((await other.request.post("/api/admin/auth/login", { data: E2E_ADMIN })).status()).toBe(401);
      await other.close();

      // The link works only once.
      await page.goto(link);
      await expect(page.getByRole("alert").filter({ hasText: "invalid, already used or expired" })).toBeVisible();
      await page.getByRole("link", { name: "Back to Sign In" }).click();

      // Sign in with the new password through the normal form.
      await page.getByPlaceholder("admin@bengaltravellerhub.com").first().fill(E2E_ADMIN.email);
      await page.getByPlaceholder("Enter password").fill(newPassword);
      await page.getByRole("button", { name: "Sign In to Admin" }).click();
      await expect(page).toHaveURL(/\/admin$/);
    } finally {
      // Restore the shared e2e admin password.
      const login = await page.request.post("/api/admin/auth/login", { data: { email: E2E_ADMIN.email, password: newPassword } });
      expect(login.status()).toBe(200);
      const restore = await page.request.post("/api/admin/auth/password", {
        data: { currentPassword: newPassword, newPassword: E2E_ADMIN.password },
      });
      expect(restore.status()).toBe(200);
    }
  });

  test("a missing or made-up link shows a clear message", async ({ page }) => {
    await page.goto("/admin/reset-password");
    await expect(page.getByRole("alert").filter({ hasText: "This reset link is incomplete" })).toBeVisible();
    await page.goto(`/admin/reset-password#token=${"x".repeat(43)}`);
    await expect(page.getByRole("alert").filter({ hasText: "invalid, already used or expired" })).toBeVisible();
  });

  test("the request form is rate limited", async ({ request }) => {
    const email = `limit-${uid()}@hub.test`;
    const statuses: number[] = [];
    for (let i = 0; i < 4; i++) {
      statuses.push((await request.post("/api/admin/auth/forgot-password", { data: { email } })).status());
    }
    expect(statuses.slice(0, 3)).toEqual([200, 200, 200]);
    expect(statuses[3]).toBe(429);
  });
});
