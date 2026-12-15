import "server-only";
import { getDatabaseEnv } from "@/lib/server/env";
import { createDb, type Database } from "./client";

export * as tables from "./schema";
export type { Database };

// Reuse one pool across hot reloads in development and across all requests in
// production (a single long-running `next start` process on the VPS).
const globalForDb = globalThis as unknown as { __bthDb?: Database };

export function getDb(): Database {
  if (!globalForDb.__bthDb) {
    const env = getDatabaseEnv();
    globalForDb.__bthDb = createDb({
      url: env.DATABASE_URL,
      ssl: env.DATABASE_SSL,
      max: env.DATABASE_POOL_MAX,
    }).db;
  }
  return globalForDb.__bthDb;
}
