import { NextResponse, type NextRequest } from "next/server";

/*
 * First line of defence for the admin area: requests without a session
 * cookie never reach admin pages or admin APIs. The session itself is
 * verified against the database inside every admin API route
 * (`lib/server/adminRoute.ts`), so a forged/expired cookie gets a 401 there.
 */

const SESSION_COOKIE = "bth_admin_session";
const PUBLIC_ADMIN_API = new Set(["/api/admin/auth/login", "/api/admin/auth/logout"]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/api/admin")) {
    if (!hasSession && !PUBLIC_ADMIN_API.has(pathname)) {
      return NextResponse.json(
        { error: "Your session has expired. Please sign in again." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }
    return NextResponse.next();
  }

  if (pathname === "/admin/login") return NextResponse.next();

  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
