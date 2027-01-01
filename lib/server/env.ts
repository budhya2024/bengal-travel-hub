import "server-only";
import { z } from "zod";

/**
 * Centralised, validated server environment.
 *
 * - Validation is lazy (first call to `getEnv()`), so `next build` does not
 *   require runtime-only secrets such as SMTP or storage credentials.
 * - `instrumentation.ts` calls `getEnv()` on server start, so a misconfigured
 *   production server fails fast with a readable error instead of at the
 *   first request.
 */

const bool = (fallback: boolean) =>
  z
    .enum(["true", "false", "1", "0", "yes", "no"])
    .optional()
    .transform((v) => (v === undefined ? fallback : ["true", "1", "yes"].includes(v)));

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? v : undefined));

const BaseEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),

  // ── Database ────────────────────────────────────────────────────────────
  DATABASE_URL: z
    .string()
    .trim()
    .min(1, "DATABASE_URL is required")
    .refine((v) => /^postgres(ql)?:\/\//.test(v), {
      message: "DATABASE_URL must be a postgres:// or postgresql:// connection string",
    }),
  DATABASE_SSL: bool(false),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(10),

  // ── Public site ─────────────────────────────────────────────────────────
  SITE_URL: z.url().default("https://bengaltravellerhub.com"),

  // ── Admin auth ──────────────────────────────────────────────────────────
  /** Days an admin session stays valid. */
  ADMIN_SESSION_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  /** Set to false only when serving production over plain HTTP (not recommended). */
  COOKIE_SECURE: optionalString,
  /** Behind nginx/Caddy: trust X-Forwarded-For / X-Real-IP for client IPs. */
  TRUST_PROXY: bool(true),

  // ── Image storage ───────────────────────────────────────────────────────
  IMAGE_PROVIDER: z.enum(["imagekit", "r2"]).optional(),
  MAX_UPLOAD_MB: z.coerce.number().min(1).max(25).default(5),

  IMAGEKIT_PRIVATE_KEY: optionalString,
  IMAGEKIT_URL_ENDPOINT: optionalString,
  IMAGEKIT_FOLDER: z.string().trim().default("/bengal-traveller-hub"),

  R2_ACCOUNT_ID: optionalString,
  R2_ACCESS_KEY_ID: optionalString,
  R2_SECRET_ACCESS_KEY: optionalString,
  R2_BUCKET: optionalString,
  R2_PUBLIC_URL: optionalString,
  R2_KEY_PREFIX: z.string().trim().default("uploads"),
  /** Optional S3 endpoint override, e.g. https://<account>.eu.r2.cloudflarestorage.com for EU buckets. */
  R2_ENDPOINT: optionalString,

  /** Featurable API base URL (Google reviews). Only changed for tests. */
  FEATURABLE_API_URL: z.url().default("https://api.featurable.com/v2"),

  // ── Email (only sent when NODE_ENV=production) ──────────────────────────
  /** "resend" or "smtp". Default: resend when RESEND_API_KEY is set, else smtp. */
  MAIL_PROVIDER: z.enum(["resend", "smtp"]).optional(),
  RESEND_API_KEY: optionalString,
  SMTP_HOST: optionalString,
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: bool(false),
  SMTP_USER: optionalString,
  SMTP_PASS: optionalString,
  MAIL_FROM: optionalString,
  /** Comma separated list of addresses that receive lead notifications. */
  ADMIN_NOTIFY_EMAIL: optionalString,
});

const EnvSchema = BaseEnvSchema.superRefine((env, ctx) => {
  const require = (keys: (keyof typeof env)[], reason: string) => {
    for (const key of keys) {
      if (!env[key]) {
        ctx.addIssue({ code: "custom", path: [key], message: `${String(key)} is required ${reason}` });
      }
    }
  };

  if (env.IMAGE_PROVIDER === "imagekit") {
    require(["IMAGEKIT_PRIVATE_KEY", "IMAGEKIT_URL_ENDPOINT"], "when IMAGE_PROVIDER=imagekit");
  }
  if (env.IMAGE_PROVIDER === "r2") {
    require(
      ["R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET", "R2_PUBLIC_URL"],
      "when IMAGE_PROVIDER=r2"
    );
  }
  // Catch placeholders/typos at startup instead of failing silently per email.
  const EMAIL = /^[^\s@<>,]+@[^\s@<>,]+\.[^\s@<>,]+$/;
  if (env.ADMIN_NOTIFY_EMAIL) {
    const bad = env.ADMIN_NOTIFY_EMAIL.split(",").map((e) => e.trim()).filter((e) => !EMAIL.test(e));
    if (bad.length) {
      ctx.addIssue({ code: "custom", path: ["ADMIN_NOTIFY_EMAIL"], message: `ADMIN_NOTIFY_EMAIL must be email addresses separated by commas (invalid: ${bad.join(", ")})` });
    }
  }
  if (env.MAIL_FROM) {
    const address = /<([^>]+)>\s*$/.exec(env.MAIL_FROM)?.[1] ?? env.MAIL_FROM.trim();
    if (!EMAIL.test(address)) {
      ctx.addIssue({ code: "custom", path: ["MAIL_FROM"], message: 'MAIL_FROM must be an email address or "Name <email@domain>"' });
    }
  }

  const mailProvider = env.MAIL_PROVIDER ?? (env.RESEND_API_KEY ? "resend" : "smtp");
  if (env.MAIL_PROVIDER === "resend") require(["RESEND_API_KEY"], "when MAIL_PROVIDER=resend");
  if (env.NODE_ENV === "production") {
    require(["IMAGE_PROVIDER"], "in production");
    const reason = "in production (lead notification emails are enabled in production)";
    require(["MAIL_FROM", "ADMIN_NOTIFY_EMAIL"], reason);
    if (mailProvider === "smtp") require(["SMTP_HOST", "SMTP_USER", "SMTP_PASS"], `${reason} when not using Resend`);
  }
});

export type Env = z.infer<typeof EnvSchema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  • ${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("\n");
    throw new Error(`Invalid environment configuration:\n${details}\nSee .env.example for reference.`);
  }
  cached = parsed.data;
  return cached;
}

/**
 * Database-only settings. Used by the DB layer so `next build` (which
 * prerenders pages from the database) needs DATABASE_URL but not runtime-only
 * secrets such as SMTP or storage keys. Full validation runs at server start.
 */
export function getDatabaseEnv(): Pick<Env, "DATABASE_URL" | "DATABASE_SSL" | "DATABASE_POOL_MAX"> {
  if (cached) return cached;
  const parsed = BaseEnvSchema
    .pick({ DATABASE_URL: true, DATABASE_SSL: true, DATABASE_POOL_MAX: true })
    .safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `  • ${issue.path.join(".")}: ${issue.message}`).join("\n");
    throw new Error(`Invalid database configuration:\n${details}`);
  }
  return parsed.data;
}

export const isProduction = () => getEnv().NODE_ENV === "production";

/** Which service delivers email: Resend (API) or any SMTP server. */
export const getMailProvider = (): "resend" | "smtp" => {
  const env = getEnv();
  return env.MAIL_PROVIDER ?? (env.RESEND_API_KEY ? "resend" : "smtp");
};

/** Emails are only delivered in production; in development they are logged. */
export const isEmailEnabled = () => isProduction();

export function isSecureCookie(): boolean {
  const env = getEnv();
  if (env.COOKIE_SECURE !== undefined) return env.COOKIE_SECURE === "true";
  return env.NODE_ENV === "production";
}
