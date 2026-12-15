import { afterEach, describe, expect, it, vi } from "vitest";
import { HttpError } from "@/lib/server/http";
import { rateLimit, resetRateLimit } from "@/lib/server/rateLimit";

const rule = { limit: 3, windowSec: 60 };

describe("rateLimit", () => {
  afterEach(() => vi.useRealTimers());

  it("allows up to the limit, then throws 429 with Retry-After", () => {
    const key = `t-${Math.random()}`;
    for (let i = 0; i < 3; i++) expect(() => rateLimit(key, rule)).not.toThrow();
    try {
      rateLimit(key, rule);
      expect.unreachable();
    } catch (err) {
      expect(err).toBeInstanceOf(HttpError);
      expect((err as HttpError).status).toBe(429);
      expect(Number((err as HttpError).headers?.["Retry-After"])).toBeGreaterThan(0);
    }
  });

  it("keys are independent", () => {
    const a = `a-${Math.random()}`;
    const b = `b-${Math.random()}`;
    for (let i = 0; i < 3; i++) rateLimit(a, rule);
    expect(() => rateLimit(b, rule)).not.toThrow();
  });

  it("window resets after it expires", () => {
    vi.useFakeTimers();
    const key = `w-${Math.random()}`;
    for (let i = 0; i < 3; i++) rateLimit(key, rule);
    expect(() => rateLimit(key, rule)).toThrow();
    vi.advanceTimersByTime(61_000);
    expect(() => rateLimit(key, rule)).not.toThrow();
  });

  it("resetRateLimit clears a key", () => {
    const key = `r-${Math.random()}`;
    for (let i = 0; i < 3; i++) rateLimit(key, rule);
    resetRateLimit(key);
    expect(() => rateLimit(key, rule)).not.toThrow();
  });
});
