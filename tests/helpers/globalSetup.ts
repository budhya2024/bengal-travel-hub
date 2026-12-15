import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { getTestDatabaseUrl } from "./testDb";

/** Applies all migrations to the test database once per test run. */
export default async function setup() {
  const pool = new Pool({ connectionString: getTestDatabaseUrl() });
  try {
    await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  } finally {
    await pool.end();
  }
}
