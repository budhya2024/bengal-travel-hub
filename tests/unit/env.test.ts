import { describe, expect, it } from "vitest";
import { withEnv } from "../helpers/env";

const PROD_OK = {
  NODE_ENV: "production",
  IMAGE_PROVIDER: "imagekit",
  IMAGEKIT_PRIVATE_KEY: "k",
  IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/x",
  SMTP_HOST: "smtp.example.com",
  SMTP_USER: "u",
  SMTP_PASS: "p",
  MAIL_FROM: "a@b.co",
  ADMIN_NOTIFY_EMAIL: "ops@b.co",
};

describe("getEnv", () => {
  it("applies defaults in development/test", async () => {
    withEnv({});
    const { getEnv, isEmailEnabled, isSecureCookie } = await import("@/lib/server/env");
    const env = getEnv();
    expect(env.SMTP_PORT).toBe(587);
    expect(env.MAX_UPLOAD_MB).toBe(5);
    expect(env.TRUST_PROXY).toBe(true);
    expect(env.SITE_URL).toBe("https://bengaltravellerhub.com");
    expect(isEmailEnabled()).toBe(false);
    expect(isSecureCookie()).toBe(false);
  });

  it("rejects a non-postgres DATABASE_URL", async () => {
    const original = process.env.DATABASE_URL;
    withEnv({ DATABASE_URL: "mysql://x" });
    const { getEnv } = await import("@/lib/server/env");
    expect(() => getEnv()).toThrow(/postgres/);
    process.env.DATABASE_URL = original;
  });

  it("requires provider credentials for the selected provider", async () => {
    withEnv({ IMAGE_PROVIDER: "r2", R2_BUCKET: "b" });
    const { getEnv } = await import("@/lib/server/env");
    expect(() => getEnv()).toThrow(/R2_ACCOUNT_ID is required when IMAGE_PROVIDER=r2/);
  });

  it("requires SMTP + provider in production and enables email + secure cookies", async () => {
    withEnv({ NODE_ENV: "production" });
    let mod = await import("@/lib/server/env");
    expect(() => mod.getEnv()).toThrow(/SMTP_HOST is required in production/);

    withEnv(PROD_OK);
    mod = await import("@/lib/server/env");
    expect(mod.getEnv().NODE_ENV).toBe("production");
    expect(mod.isEmailEnabled()).toBe(true);
    expect(mod.isSecureCookie()).toBe(true);
  });

  it("production with Resend needs no SMTP settings", async () => {
    const { SMTP_HOST: _h, SMTP_USER: _u, SMTP_PASS: _p, ...rest } = PROD_OK;
    void _h; void _u; void _p;
    withEnv({ ...rest, RESEND_API_KEY: "re_x" });
    const mod = await import("@/lib/server/env");
    expect(mod.getEnv().NODE_ENV).toBe("production");
    expect(mod.getMailProvider()).toBe("resend");
  });

  it("rejects placeholder or malformed email settings", async () => {
    withEnv({ ADMIN_NOTIFY_EMAIL: "<inbox that should receive enquiry alerts>" });
    let mod = await import("@/lib/server/env");
    expect(() => mod.getEnv()).toThrow(/ADMIN_NOTIFY_EMAIL must be email addresses/);
    withEnv({ MAIL_FROM: "Bengal Traveller Hub" });
    mod = await import("@/lib/server/env");
    expect(() => mod.getEnv()).toThrow(/MAIL_FROM must be/);
    withEnv({ ADMIN_NOTIFY_EMAIL: "a@x.co, b@y.co", MAIL_FROM: "Hub <no-reply@x.co>" });
    mod = await import("@/lib/server/env");
    expect(mod.getEnv().ADMIN_NOTIFY_EMAIL).toBe("a@x.co, b@y.co");
  });

  it("MAIL_PROVIDER=resend requires the API key", async () => {
    withEnv({ MAIL_PROVIDER: "resend" });
    const { getEnv } = await import("@/lib/server/env");
    expect(() => getEnv()).toThrow(/RESEND_API_KEY is required/);
  });

  it("COOKIE_SECURE=false overrides production default", async () => {
    withEnv({ ...PROD_OK, COOKIE_SECURE: "false" });
    const { isSecureCookie } = await import("@/lib/server/env");
    expect(isSecureCookie()).toBe(false);
  });

  it("getDatabaseEnv only needs DATABASE_URL (safe during next build)", async () => {
    withEnv({ NODE_ENV: "production" }); // no SMTP etc.
    const { getDatabaseEnv } = await import("@/lib/server/env");
    expect(getDatabaseEnv().DATABASE_URL).toMatch(/^postgres/);
  });

  it("parses booleans", async () => {
    withEnv({ TRUST_PROXY: "false", SMTP_SECURE: "1" });
    const { getEnv } = await import("@/lib/server/env");
    expect(getEnv().TRUST_PROXY).toBe(false);
    expect(getEnv().SMTP_SECURE).toBe(true);
  });
});
