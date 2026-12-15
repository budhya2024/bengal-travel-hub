import { adminRoute } from "@/lib/server/adminRoute";
import { changePassword } from "@/lib/server/auth";
import { HttpError, json, readJson } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { changePasswordSchema } from "@/lib/server/validation";

export const POST = adminRoute(async (request, _context, session) => {
  rateLimit(`password:${session.userId}`, { limit: 5, windowSec: 300 });
  const { currentPassword, newPassword } = await readJson(request, changePasswordSchema, 4 * 1024);
  if (currentPassword === newPassword) {
    throw new HttpError(400, "New password must be different from the current password.");
  }
  const ok = await changePassword(session, currentPassword, newPassword);
  if (!ok) throw new HttpError(400, "Current password is incorrect.");
  return json({ ok: true });
});
