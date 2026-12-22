import { isResetTokenValid, resetPasswordWithToken } from "@/lib/server/auth";
import { assertSameOrigin, getClientIp, HttpError, json, readJson, route } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { resetPasswordSchema } from "@/lib/server/validation";

const INVALID = "This reset link is invalid, already used or expired. Please request a new one.";

/**
 * With only { token }: checks the link still works (for the reset page).
 * With { token, password }: sets the new password and signs out every session.
 */
export const POST = route(async (request) => {
  assertSameOrigin(request);
  rateLimit(`reset-ip:${getClientIp(request)}`, { limit: 20, windowSec: 900 });
  const { token, password } = await readJson(request, resetPasswordSchema, 2 * 1024);

  if (password === undefined) {
    if (!(await isResetTokenValid(token))) throw new HttpError(400, INVALID);
    return json({ ok: true });
  }
  if (!(await resetPasswordWithToken(token, password))) throw new HttpError(400, INVALID);
  return json({ ok: true });
});
