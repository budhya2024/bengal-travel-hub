import { vi } from "vitest";

const MANAGED = [
  "IMAGE_PROVIDER", "MAX_UPLOAD_MB", "IMAGEKIT_PRIVATE_KEY", "IMAGEKIT_URL_ENDPOINT", "IMAGEKIT_FOLDER",
  "R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_PUBLIC_URL", "R2_KEY_PREFIX", "R2_ENDPOINT",
  "MAIL_PROVIDER", "RESEND_API_KEY", "SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS", "MAIL_FROM", "ADMIN_NOTIFY_EMAIL",
  "SITE_URL", "COOKIE_SECURE", "TRUST_PROXY", "NODE_ENV", "FEATURABLE_API_URL",
];

/**
 * Replaces the env vars the app reads and resets the module registry so
 * the cached `getEnv()` result is recomputed on next import.
 */
export function withEnv(vars: Record<string, string | undefined>): void {
  const env = process.env as Record<string, string | undefined>;
  for (const key of MANAGED) delete env[key];
  env.NODE_ENV = "test";
  for (const [k, v] of Object.entries(vars)) {
    if (v === undefined) delete env[k];
    else env[k] = v;
  }
  // Drop per-process singletons (S3 client, SMTP transport) built from old env.
  const g = globalThis as Record<string, unknown>;
  delete g.__bthR2;
  delete g.__bthMailer;
  delete g.__bthResend;
  vi.resetModules();
}
