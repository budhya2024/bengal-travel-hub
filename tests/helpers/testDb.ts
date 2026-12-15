import { loadEnvConfig } from "@next/env";

/**
 * Test database URL: TEST_DATABASE_URL if set, otherwise the app's
 * DATABASE_URL with "_test" appended to the database name. Tests never touch
 * the development database.
 */
export function getTestDatabaseUrl(): string {
  // @next/env skips .env.local when NODE_ENV=test, so read it in development mode.
  const env = process.env as Record<string, string | undefined>;
  const previous = env.NODE_ENV;
  env.NODE_ENV = "development";
  loadEnvConfig(process.cwd(), true, { info: () => {}, error: console.error }, true);
  if (previous === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = previous;
  if (process.env.TEST_DATABASE_URL) return process.env.TEST_DATABASE_URL;
  const base = process.env.DATABASE_URL;
  if (!base) throw new Error("Set TEST_DATABASE_URL or DATABASE_URL to run integration tests.");
  const url = new URL(base);
  const name = url.pathname.replace(/^\//, "");
  if (!name.endsWith("_test")) url.pathname = `/${name}_test`;
  return url.toString();
}
