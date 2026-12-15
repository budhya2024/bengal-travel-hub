import "server-only";
import type { NextRequest } from "next/server";
import { requireAdmin, type AdminSession } from "@/lib/server/auth";
import { assertSameOrigin, route } from "@/lib/server/http";
import { RATE_LIMITS, rateLimit } from "@/lib/server/rateLimit";

type AdminHandler<C> = (request: NextRequest, context: C, session: AdminSession) => Promise<Response>;

/**
 * Route wrapper for admin APIs: validates the session cookie against the
 * database, blocks cross-site writes and rate limits mutations.
 */
export function adminRoute<C = unknown>(handler: AdminHandler<C>) {
  return route<C>(async (request, context) => {
    const isWrite = request.method !== "GET" && request.method !== "HEAD";
    if (isWrite) assertSameOrigin(request);
    const session = await requireAdmin(request);
    if (isWrite) rateLimit(`admin-write:${session.userId}`, RATE_LIMITS.adminWrite);
    return handler(request, context, session);
  });
}
