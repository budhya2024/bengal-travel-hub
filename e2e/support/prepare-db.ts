/**
 * Prepares the e2e database before the app is built: applies migrations,
 * empties every table, seeds default content and creates the test admin.
 * Refuses to run against a database whose name does not end in "_test".
 */
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { createDb } from "../../lib/server/db/client";
import { adminUsers } from "../../lib/server/db/schema";
import { resetAllContent } from "../../lib/server/contentStore";
import { hashPassword } from "../../lib/server/password";
import { E2E_ADMIN } from "./constants";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL missing");
  const dbName = new URL(url).pathname.slice(1);
  if (!dbName.endsWith("_test")) throw new Error(`Refusing to reset non-test database "${dbName}"`);

  const { db, pool } = createDb({ url, ssl: false, max: 2 });
  try {
    await migrate(db, { migrationsFolder: "./drizzle" });
    await db.execute(sql`
      TRUNCATE admin_sessions, admin_users, enquiries, contact_messages, subscribers,
               cars, blog_posts, services, process_steps, routes, trust_stats, faqs, site_settings, uploaded_images
      RESTART IDENTITY CASCADE
    `);
    await resetAllContent(db);
    await db.insert(adminUsers).values({ email: E2E_ADMIN.email, passwordHash: await hashPassword(E2E_ADMIN.password) });
    console.log(`[e2e] prepared ${dbName}`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
