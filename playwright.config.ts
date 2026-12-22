import { defineConfig, devices } from "@playwright/test";
import { getTestDatabaseUrl } from "./tests/helpers/testDb";
import { APP_PORT, BASE_URL, MOCK_URL, NOTIFY_EMAIL } from "./e2e/support/constants";

/**
 * End-to-end tests: a real production build (`next build` + `next start`)
 * against the *_test database, with local fakes for Cloudflare R2 and SMTP.
 * Build output goes to .next-e2e so the normal .next folder is untouched.
 */
/** Separate from the Vitest database so both suites can run at the same time. */
function getE2eDatabaseUrl() {
  if (process.env.E2E_DATABASE_URL) return process.env.E2E_DATABASE_URL;
  const url = new URL(getTestDatabaseUrl());
  url.pathname = url.pathname.replace(/_test$/, "_e2e_test");
  return url.toString();
}

const appEnv = {
  NODE_ENV: "production",
  NEXT_DIST_DIR: ".next-e2e",
  DATABASE_URL: getE2eDatabaseUrl(),
  SITE_URL: BASE_URL,
  COOKIE_SECURE: "false",
  TRUST_PROXY: "true",
  IMAGE_PROVIDER: "r2",
  R2_ACCOUNT_ID: "e2e",
  R2_ACCESS_KEY_ID: "e2e-key",
  R2_SECRET_ACCESS_KEY: "e2e-secret",
  R2_BUCKET: "e2e-bucket",
  R2_ENDPOINT: MOCK_URL,
  R2_PUBLIC_URL: `${MOCK_URL}/public`,
  R2_KEY_PREFIX: "uploads",
  FEATURABLE_API_URL: `${MOCK_URL}/featurable`,
  // Always the local fake SMTP server, even if RESEND_API_KEY is in .env.local.
  MAIL_PROVIDER: "smtp",
  SMTP_HOST: "127.0.0.1",
  SMTP_PORT: "2526",
  SMTP_SECURE: "false",
  SMTP_USER: "e2e",
  SMTP_PASS: "e2e",
  MAIL_FROM: "Bengal Traveller Hub <no-reply@hub.test>",
  ADMIN_NOTIFY_EMAIL: NOTIFY_EMAIL,
};

export default defineConfig({
  testDir: "./e2e",
  // Tests share one database and server: run them one at a time, in order.
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npx tsx e2e/support/mock-services.ts",
      url: `${MOCK_URL}/__test/mails`,
      reuseExistingServer: false,
      stdout: "ignore",
    },
    {
      command: `npx tsx e2e/support/prepare-db.ts && npx next build && npx next start -p ${APP_PORT}`,
      url: `${BASE_URL}/api/health`,
      env: appEnv,
      reuseExistingServer: false,
      timeout: 300_000,
      stdout: "pipe",
      stderr: "pipe",
    },
  ],
});
