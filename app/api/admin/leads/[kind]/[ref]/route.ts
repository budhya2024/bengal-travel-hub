import { adminRoute } from "@/lib/server/adminRoute";
import { HttpError, json, readJson } from "@/lib/server/http";
import { deleteLeads, updateLeadStatus } from "@/lib/server/leads";
import { leadStatusSchemas } from "@/lib/server/validation";
import { LEAD_KINDS, type LeadKind } from "@/lib/siteData";

type Ctx = RouteContext<"/api/admin/leads/[kind]/[ref]">;

async function resolve(context: Ctx): Promise<{ kind: LeadKind; ref: string }> {
  const { kind, ref } = await context.params;
  if (!(LEAD_KINDS as readonly string[]).includes(kind)) throw new HttpError(404, "Unknown lead type.");
  return { kind: kind as LeadKind, ref: decodeURIComponent(ref) };
}

export const PATCH = adminRoute<Ctx>(async (request, context) => {
  const { kind, ref } = await resolve(context);
  const { status } = await readJson(request, leadStatusSchemas[kind], 1024);
  if (!(await updateLeadStatus(kind, ref, status))) throw new HttpError(404, "Lead not found.");
  return json({ ok: true });
});

export const DELETE = adminRoute<Ctx>(async (_request, context) => {
  const { kind, ref } = await resolve(context);
  await deleteLeads(kind, [ref]);
  return json({ ok: true });
});
