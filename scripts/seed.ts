/**
 * Seeds the database.
 *
 *   npm run db:seed
 *       → seeds website content (only if empty) and creates the admin from
 *         ADMIN_EMAIL / ADMIN_PASSWORD in the env, if set.
 *   npm run db:seed -- --email admin@example.com --password 'secret-pass'
 *       → same, with the admin credentials given on the command line
 *         (these take priority over the env).
 *   npm run db:seed -- --email admin@example.com --password 'new-pass' --reset-admin-password
 *       → resets that admin's password.
 *   npm run db:seed -- --reset-content
 *       → overwrites ALL website content with defaults (leads are never touched).
 *
 * Note the `--` after `db:seed`: without it npm swallows the options.
 */
import { loadEnvConfig } from "@next/env";
import { eq } from "drizzle-orm";
import { createDb } from "../lib/server/db/client";
import { adminSessions, adminUsers } from "../lib/server/db/schema";
import { isContentEmpty, loadContent, resetAllContent } from "../lib/server/contentStore";
import { hashPassword } from "../lib/server/password";
import { referencedImageUrls } from "../lib/server/imageCleanup";

// Same env files and precedence as Next.js.
loadEnvConfig(process.cwd());

const args = process.argv.slice(2);

/** Reads `--name value` or `--name=value`. */
function option(name: string): string | undefined {
  const flag = `--${name}`;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === flag) {
      const value = args[i + 1];
      if (value === undefined || value.startsWith("--")) throw new Error(`${flag} needs a value.`);
      return value;
    }
    if (args[i].startsWith(`${flag}=`)) return args[i].slice(flag.length + 1);
  }
  return undefined;
}

const KNOWN = new Set(["--email", "--password", "--reset-content", "--reset-admin-password", "--help"]);

function usage() {
  console.log(`Usage: npm run db:seed -- [options]

  --email <email>          Admin email (default: ADMIN_EMAIL from the env)
  --password <password>    Admin password, min 8 chars (default: ADMIN_PASSWORD)
  --reset-admin-password   Set a new password for an existing admin
  --reset-content          Overwrite all website content with defaults
  --help                   Show this help`);
}

async function main() {
  if (args.includes("--help")) return usage();
  const unknown = args.filter((a, i) => a.startsWith("--") && !KNOWN.has(a.split("=")[0]) && !["--email", "--password"].includes(args[i - 1]));
  if (unknown.length) {
    usage();
    throw new Error(`Unknown option: ${unknown.join(", ")}`);
  }
  const email = (option("email") ?? process.env.ADMIN_EMAIL)?.trim().toLowerCase();
  const password = option("password") ?? process.env.ADMIN_PASSWORD;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error(`"${email}" is not a valid email address.`);
  if (password !== undefined && password.length < 8) throw new Error("The admin password must be at least 8 characters.");
  if (Boolean(email) !== Boolean(password)) {
    throw new Error("Give both the admin email and password (--email and --password), or neither.");
  }

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set (.env.local or environment).");
  const ssl = ["true", "1", "yes"].includes(process.env.DATABASE_SSL ?? "");
  const { db, pool } = createDb({ url, ssl, max: 2 });

  try {
    const resetContent = args.includes("--reset-content");
    if (resetContent || (await isContentEmpty(db))) {
      const imagesBefore = referencedImageUrls(await loadContent(db));
      await resetAllContent(db);
      if (resetContent && imagesBefore.size) {
        // Uploaded images the default content doesn't use are deleted from storage.
        const { deleteUnreferencedImages } = await import("../lib/server/imageCleanup");
        const deleted = await deleteUnreferencedImages(imagesBefore, db);
        if (deleted) console.log(`✔ Deleted ${deleted} uploaded image(s) no longer used.`);
      }
      console.log(resetContent ? "✔ Website content reset to defaults." : "✔ Website content seeded.");
    } else {
      console.log("• Website content already present — skipped (use --reset-content to overwrite).");
    }

    if (!email || !password) {
      console.log("• No admin credentials given (--email/--password or ADMIN_EMAIL/ADMIN_PASSWORD) — admin user not created/updated.");
    } else {
      const [existing] = await db.select().from(adminUsers).where(eq(adminUsers.email, email)).limit(1);
      if (existing) {
        if (args.includes("--reset-admin-password")) {
          await db.update(adminUsers).set({ passwordHash: await hashPassword(password) }).where(eq(adminUsers.id, existing.id));
          // Sign out every existing session for this admin.
          await db.delete(adminSessions).where(eq(adminSessions.userId, existing.id));
          console.log(`✔ Admin password reset for ${email}.`);
        } else {
          console.log(`• Admin ${email} already exists — password unchanged (use --reset-admin-password to reset).`);
        }
      } else {
        await db.insert(adminUsers).values({ email, passwordHash: await hashPassword(password) });
        console.log(`✔ Admin user ${email} created.`);
      }
    }
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("✖ Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
