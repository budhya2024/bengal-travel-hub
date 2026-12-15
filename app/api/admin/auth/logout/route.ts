import { NextResponse } from "next/server";
import { deleteSessionByToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/auth";
import { assertSameOrigin, route } from "@/lib/server/http";

export const POST = route(async (request) => {
  assertSameOrigin(request);
  await deleteSessionByToken(request.cookies.get(SESSION_COOKIE)?.value);
  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  res.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return res;
});
