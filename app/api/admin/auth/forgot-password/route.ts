import { after } from "next/server";
import { createPasswordReset, RESET_LINK_MINUTES } from "@/lib/server/auth";
import { getEnv } from "@/lib/server/env";
import { assertSameOrigin, getClientIp, json, readJson, route } from "@/lib/server/http";
import { sendPasswordResetEmail } from "@/lib/server/mailer";
import { rateLimit } from "@/lib/server/rateLimit";
import { forgotPasswordSchema } from "@/lib/server/validation";

/** Same answer whether or not the email belongs to an admin. */
const SENT = {
  ok: true,
  message: `If that email belongs to an admin account, a reset link is on its way. It expires in ${RESET_LINK_MINUTES} minutes.`,
};

/** Emails a one-time password reset link to an admin. */
export const POST = route(async (request) => {
  assertSameOrigin(request);
  const ip = getClientIp(request);
  rateLimit(`forgot-ip:${ip}`, { limit: 5, windowSec: 900 });
  const { email } = await readJson(request, forgotPasswordSchema, 2 * 1024);
  rateLimit(`forgot-email:${email}`, { limit: 3, windowSec: 3600 });

  const reset = await createPasswordReset(email, ip);
  if (reset) {
    // The token goes after "#", so browsers never send it to the server (or its logs).
    const link = `${getEnv().SITE_URL.replace(/\/$/, "")}/admin/reset-password#token=${reset.token}`;
    // Send after responding, so the response time doesn't reveal whether the account exists.
    after(() => sendPasswordResetEmail(reset.email, link, RESET_LINK_MINUTES));
  }
  return json(SENT);
});
