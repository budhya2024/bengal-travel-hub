import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

export interface DbOptions {
  url: string;
  ssl?: boolean;
  max?: number;
}

/** Creates a pooled Drizzle client. Used by the app and by CLI scripts. */
export function createDb({ url, ssl = false, max = 10 }: DbOptions): { db: Database; pool: Pool } {
  const pool = new Pool({
    connectionString: url,
    max,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
    ssl: ssl ? { rejectUnauthorized: false } : undefined,
  });
  pool.on("error", (err) => {
    // An idle client errored (e.g. DB restart). The pool replaces it; just log.
    console.error("[db] idle client error:", err.message);
  });
  return { db: drizzle(pool, { schema }), pool };
}
