import { adminRoute } from "@/lib/server/adminRoute";
import { HttpError, json, readJson } from "@/lib/server/http";
import { deleteLeads } from "@/lib/server/leads";
import { bulkDeleteSchema } from "@/lib/server/validation";
import { LEAD_KINDS, type LeadKind } from "@/lib/siteData";

const isLeadKind = (v: string): v is LeadKind => (LEAD_KINDS as readonly string[]).includes(v);

/** Bulk delete: only the listed references are removed (never "everything"). */
export const DELETE = adminRoute<RouteContext<"/api/admin/leads/[kind]">>(async (request, context) => {
  const { kind } = await context.params;
  if (!isLeadKind(kind)) throw new HttpError(404, "Unknown lead type.");
  const { refs } = await readJson(request, bulkDeleteSchema, 256 * 1024);
  const deleted = await deleteLeads(kind, refs);
  return json({ deleted });
});
