import { sql } from "drizzle-orm";
import { getDb } from "@/lib/server/db";

/** Empties every table (fast, resets serial ids). */
export async function truncateAll(): Promise<void> {
  await getDb().execute(sql`
    TRUNCATE admin_sessions, admin_users, enquiries, contact_messages, subscribers,
             cars, blog_posts, services, process_steps, routes, trust_stats, faqs, site_settings, uploaded_images
    RESTART IDENTITY CASCADE
  `);
}
