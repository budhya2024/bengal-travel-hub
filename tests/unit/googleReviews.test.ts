import { afterEach, describe, expect, it, vi } from "vitest";
import { withEnv } from "../helpers/env";

const load = async () => {
  withEnv({});
  return import("@/lib/server/googleReviews");
};

const NOW = Date.parse("2026-12-20T12:00:00Z");
const daysAgo = (d: number) => new Date(NOW - d * 86_400_000).toISOString();

const widget = {
  isExampleReviews: false,
  gbpLocationSummary: { writeAReviewUri: "https://search.google.com/local/writereview?placeid=abc" },
  reviews: [
    { id: "old", author: { name: "Rina Das", avatarUrl: "https://lh3.googleusercontent.com/a/rina" }, text: "Lovely trip.", rating: { value: 4, max: 5 }, publishedAt: daysAgo(40) },
    { id: "new", author: { name: "amit kumar sen", avatarUrl: null }, text: "  Great   driver,\n on time. ", rating: { value: 5, max: 5 }, publishedAt: daysAgo(3) },
    { id: "no-text", author: { name: "Silent" }, text: "", rating: { value: 5, max: 5 }, publishedAt: daysAgo(1) },
    { id: "bad-photo", author: { name: "X", avatarUrl: "javascript:alert(1)" }, text: "Ok", rating: { value: 3, max: 5 }, publishedAt: daysAgo(400) },
  ],
};

afterEach(() => vi.restoreAllMocks());

describe("Google reviews mapping", () => {
  it("keeps reviews with text, newest first, with initials, ratings and safe photos", async () => {
    const { toSnapshot, toPublicData } = await load();
    const data = toPublicData(toSnapshot(widget, new Date(NOW)), NOW);
    expect(data.writeReviewUrl).toBe(widget.gbpLocationSummary.writeAReviewUri);
    expect(data.reviews.map((r) => r.id)).toEqual(["new", "old", "bad-photo"]);
    expect(data.reviews[0]).toEqual({
      id: "new",
      name: "amit kumar sen",
      photoUrl: null,
      initials: "AS",
      rating: 5,
      text: "Great driver, on time.",
      timeAgo: "3 days ago",
    });
    expect(data.reviews[1]).toMatchObject({ photoUrl: "https://lh3.googleusercontent.com/a/rina", initials: "RD", rating: 4, timeAgo: "a month ago" });
    expect(data.reviews[2]).toMatchObject({ photoUrl: null, timeAgo: "a year ago" });
  });

  it("shortens long reviews on a word boundary", async () => {
    const { toSnapshot } = await load();
    const text = "word ".repeat(100);
    const [review] = toSnapshot({ reviews: [{ id: "1", author: { name: "A" }, text, rating: { value: 5, max: 5 } }] }).reviews;
    expect(review.text.length).toBeLessThanOrEqual(281);
    expect(review.text.endsWith("word…")).toBe(true);
  });

  it("relative times match Google's style", async () => {
    const { timeAgo } = await load();
    expect(timeAgo(daysAgo(0), NOW)).toBe("today");
    expect(timeAgo(daysAgo(1), NOW)).toBe("a day ago");
    expect(timeAgo(daysAgo(8), NOW)).toBe("a week ago");
    expect(timeAgo(daysAgo(21), NOW)).toBe("3 weeks ago");
    expect(timeAgo(daysAgo(95), NOW)).toBe("3 months ago");
    expect(timeAgo(daysAgo(800), NOW)).toBe("2 years ago");
    expect(timeAgo("not a date", NOW)).toBe("");
  });

  it("masks the API key", async () => {
    const { maskKey } = await load();
    expect(maskKey("fk_live_abcdef1234")).toBe("••••1234");
  });
});

describe("Featurable API", () => {
  const settings = { widgetId: "4b3f8c1e-aaaa-bbbb", apiKey: "secret-key-123" };

  it("calls GET /widgets/{id} with the X-API-Key header", async () => {
    const { fetchFeaturableWidget } = await load();
    const fetchImpl = vi.fn(async () => Response.json({ success: true, widget }));
    await expect(fetchFeaturableWidget(settings, fetchImpl as unknown as typeof fetch)).resolves.toEqual(widget);
    const [url, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.featurable.com/v2/widgets/4b3f8c1e-aaaa-bbbb");
    expect((init.headers as Record<string, string>)["X-API-Key"]).toBe("secret-key-123");
  });

  it("works with the widget ID alone (no key header sent)", async () => {
    const { fetchFeaturableWidget } = await load();
    const fetchImpl = vi.fn(async () => Response.json({ success: true, widget }));
    await fetchFeaturableWidget({ widgetId: "4b3f8c1e-aaaa-bbbb" }, fetchImpl as unknown as typeof fetch);
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.headers).not.toHaveProperty("X-API-Key");
  });

  it("401 without a key → asks for one", async () => {
    const { fetchFeaturableWidget } = await load();
    const fetchImpl = vi.fn(async () => new Response("{}", { status: 401 }));
    await expect(fetchFeaturableWidget({ widgetId: "4b3f8c1e-aaaa-bbbb" }, fetchImpl as unknown as typeof fetch)).rejects.toThrow(/needs an API key/);
  });

  it.each([
    [401, /rejected the API key/],
    [403, /rejected the API key/],
    [404, /No Featurable widget/],
    [500, /HTTP 500/],
  ])("HTTP %i → a clear message", async (status, message) => {
    const { fetchFeaturableWidget } = await load();
    const fetchImpl = vi.fn(async () => new Response("{}", { status }));
    await expect(fetchFeaturableWidget(settings, fetchImpl as unknown as typeof fetch)).rejects.toThrow(message);
  });

  it("network failure → a clear message", async () => {
    const { fetchFeaturableWidget } = await load();
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(fetchFeaturableWidget(settings, fetchImpl as unknown as typeof fetch)).rejects.toThrow(/Could not reach Featurable/);
  });
});
