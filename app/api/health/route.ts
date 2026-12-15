import { sql } from "drizzle-orm";
import { connection } from "next/server";
import { getDb } from "@/lib/server/db";
import { json, route } from "@/lib/server/http";

/** Liveness + database check for uptime monitors / load balancers. */
export const GET = route(async () => {
  await connection(); // always evaluate at request time, never prerender
  try {
    await getDb().execute(sql`select 1`);
    return json({ status: "ok", database: "ok" });
  } catch (err) {
    console.error("[health] database check failed:", err);
    return json({ status: "error", database: "unreachable" }, { status: 503 });
  }
});
