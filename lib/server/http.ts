import "server-only";
import { unstable_rethrow } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getEnv } from "@/lib/server/env";
import { firstIssue } from "@/lib/server/validation";

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly headers?: Record<string, string>
  ) {
    super(message);
  }
}

const NO_STORE = { "Cache-Control": "no-store" };

export function json<T>(data: T, init?: { status?: number; headers?: Record<string, string> }) {
  return NextResponse.json(data, { status: init?.status ?? 200, headers: { ...NO_STORE, ...init?.headers } });
}

export function errorResponse(status: number, message: string, headers?: Record<string, string>) {
  return json({ error: message }, { status, headers });
}

type Handler<C> = (request: NextRequest, context: C) => Promise<Response>;

/** Wraps a route handler with consistent error handling and JSON error bodies. */
export function route<C = unknown>(handler: Handler<C>): Handler<C> {
  return async (request, context) => {
    try {
      return await handler(request, context);
    } catch (err) {
      // Let Next.js internal control-flow errors (e.g. prerender bail-out) through.
      unstable_rethrow(err);
      if (err instanceof HttpError) return errorResponse(err.status, err.message, err.headers);
      if (err instanceof z.ZodError) return errorResponse(400, firstIssue(err));
      console.error(`[api] ${request.method} ${request.nextUrl.pathname} failed:`, err);
      return errorResponse(500, "Something went wrong on our side. Please try again.");
    }
  };
}

/** Reads and validates a JSON body, enforcing a size limit. */
export async function readJson<S extends z.ZodType>(
  request: NextRequest,
  schema: S,
  maxBytes = 256 * 1024
): Promise<z.output<S>> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new HttpError(413, "Request is too large.");
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    throw new HttpError(400, "Could not read request body.");
  }
  if (Buffer.byteLength(raw) > maxBytes) throw new HttpError(413, "Request is too large.");
  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : {};
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new HttpError(400, firstIssue(parsed.error));
  return parsed.data;
}

/**
 * CSRF defence for cookie-authenticated, state-changing requests: the browser
 * must report the request as same-origin. (Session cookies are also
 * SameSite=Lax.)
 */
export function assertSameOrigin(request: NextRequest): void {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    throw new HttpError(403, "Cross-site request blocked.");
  }
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new HttpError(403, "Cross-site request blocked.");
  }
  if (!host || originHost !== host.split(",")[0].trim()) {
    throw new HttpError(403, "Cross-site request blocked.");
  }
}

export function getClientIp(request: NextRequest): string {
  if (getEnv().TRUST_PROXY) {
    const forwarded = request.headers.get("x-forwarded-for");
    if (forwarded) return forwarded.split(",")[0].trim();
    const real = request.headers.get("x-real-ip");
    if (real) return real.trim();
  }
  return "unknown";
}
