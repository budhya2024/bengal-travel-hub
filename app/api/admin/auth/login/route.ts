import { NextResponse } from "next/server";
import { authenticate, createSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/auth";
import { assertSameOrigin, getClientIp, HttpError, readJson, route } from "@/lib/server/http";
import { RATE_LIMITS, rateLimit, resetRateLimit } from "@/lib/server/rateLimit";
import { loginSchema } from "@/lib/server/validation";

export const POST = route(async (request) => {
  assertSameOrigin(request);
  const ip = getClientIp(request);
  const { email, password } = await readJson(request, loginSchema, 4 * 1024);

  // Throttle per IP and per account to slow down password guessing.
  rateLimit(`login-ip:${ip}`, RATE_LIMITS.login);
  rateLimit(`login-user:${email}`, { limit: 10, windowSec: 900 });

  const user = await authenticate(email, password);
  if (!user) throw new HttpError(401, "Invalid email or password.");

  resetRateLimit(`login-ip:${ip}`);
  resetRateLimit(`login-user:${email}`);

  const { token, maxAge } = await createSession(user.id, {
    userAgent: request.headers.get("user-agent"),
    ip,
  });
  const res = NextResponse.json({ email: user.email }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(maxAge));
  return res;
});
