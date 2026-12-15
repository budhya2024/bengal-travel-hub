import { adminRoute } from "@/lib/server/adminRoute";
import { loadContent } from "@/lib/server/contentStore";
import { getDb } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { listLeads } from "@/lib/server/leads";
import type { SiteData } from "@/lib/siteData";

/** Full, uncached site data for the admin panel (all content + leads). */
export const GET = adminRoute(async () => {
  const [content, leads] = await Promise.all([loadContent(getDb()), listLeads()]);
  const data: SiteData = { ...content, ...leads };
  return json(data);
});
