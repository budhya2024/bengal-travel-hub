import "server-only";
import { HttpError } from "@/lib/server/http";

/*
 * Fixed-window, in-memory rate limiter. The app runs as a single `next start`
 * process on the VPS, so process memory is the shared store. (If you ever run
 * several instances, swap this for Redis.)
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const globalStore = globalThis as unknown as { __bthRateLimit?: Map<string, Bucket>; __bthRateLimitSweep?: NodeJS.Timeout };
const store = (globalStore.__bthRateLimit ??= new Map());

if (!globalStore.__bthRateLimitSweep) {
  globalStore.__bthRateLimitSweep = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of store) if (bucket.resetAt <= now) store.delete(key);
  }, 60_000);
  globalStore.__bthRateLimitSweep.unref?.();
}

export interface RateLimitRule {
  /** Max requests per window. */
  limit: number;
  /** Window size in seconds. */
  windowSec: number;
}

export const RATE_LIMITS = {
  publicForm: { limit: 5, windowSec: 60 },
  publicFormHourly: { limit: 30, windowSec: 3600 },
  login: { limit: 5, windowSec: 300 },
  adminWrite: { limit: 240, windowSec: 60 },
  upload: { limit: 30, windowSec: 60 },
} satisfies Record<string, RateLimitRule>;

/** Throws a 429 HttpError when `key` exceeded the rule. */
export function rateLimit(key: string, rule: RateLimitRule): void {
  const now = Date.now();
  const bucket = store.get(key);
  if (!bucket || bucket.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + rule.windowSec * 1000 });
    return;
  }
  bucket.count += 1;
  if (bucket.count > rule.limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    throw new HttpError(429, "Too many requests. Please wait a moment and try again.", {
      "Retry-After": String(retryAfter),
    });
  }
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}
