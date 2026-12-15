import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

// Same env files and precedence as Next.js (.env.production.local, .env.local,
// .env.production, .env), so migrations use the app's DATABASE_URL.
loadEnvConfig(process.cwd());

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to .env.local or the environment.");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL },
  strict: true,
  verbose: true,
});
