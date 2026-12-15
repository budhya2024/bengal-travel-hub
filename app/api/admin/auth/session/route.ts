import { adminRoute } from "@/lib/server/adminRoute";
import { json } from "@/lib/server/http";

/** 200 with the admin email when signed in, otherwise 401. */
export const GET = adminRoute(async (_request, _context, session) => json({ email: session.email }));
