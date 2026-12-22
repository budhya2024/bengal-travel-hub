import { beforeEach, describe, expect, it, vi } from "vitest";
import { getDb } from "@/lib/server/db";
import {
  clearReviewSettings,
  getReviewSnapshot,
  loadGoogleReviews,
  saveReviewSettings,
  toSnapshot,
} from "@/lib/server/googleReviews";
import { truncateAll } from "../helpers/db";

const db = () => getDb();
const settings = { widgetId: "widget-0001", apiKey: "key-12345678" };
const widget = (name: string) => ({
  isExampleReviews: false,
  reviews: [{ id: name, author: { name }, text: `Review by ${name}`, rating: { value: 5, max: 5 }, publishedAt: new Date().toISOString() }],
});
const ok = (body: unknown) => vi.fn(async () => Response.json({ success: true, widget: body })) as unknown as typeof fetch;
const down = vi.fn(async () => {
  throw new TypeError("fetch failed");
}) as unknown as typeof fetch;

beforeEach(async () => {
  await truncateAll();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("loadGoogleReviews", () => {
  it("not configured → null (section shows samples), without calling Featurable", async () => {
    const fetchImpl = ok(widget("A"));
    expect(await loadGoogleReviews(db(), fetchImpl)).toBeNull();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fetches fresh reviews and saves them as the fallback snapshot", async () => {
    await saveReviewSettings(db(), settings, toSnapshot(widget("Old")));
    const data = await loadGoogleReviews(db(), ok(widget("Fresh")));
    expect(data?.reviews.map((r) => r.name)).toEqual(["Fresh"]);
    expect((await getReviewSnapshot(db()))?.reviews.map((r) => r.name)).toEqual(["Fresh"]);
  });

  it("works with a widget ID and no API key", async () => {
    await saveReviewSettings(db(), { widgetId: "widget-0002" }, toSnapshot(widget("Old")));
    const fetchImpl = ok(widget("Keyless"));
    expect((await loadGoogleReviews(db(), fetchImpl))?.reviews[0].name).toBe("Keyless");
  });

  it("Featurable down → last saved reviews", async () => {
    await saveReviewSettings(db(), settings, toSnapshot(widget("Saved")));
    const data = await loadGoogleReviews(db(), down);
    expect(data?.reviews.map((r) => r.name)).toEqual(["Saved"]);
  });

  it("example reviews or an empty widget never replace real ones", async () => {
    await saveReviewSettings(db(), settings, toSnapshot(widget("Real")));
    expect((await loadGoogleReviews(db(), ok({ ...widget("[EXAMPLE]"), isExampleReviews: true })))?.reviews[0].name).toBe("Real");
    expect((await loadGoogleReviews(db(), ok({ reviews: [] })))?.reviews[0].name).toBe("Real");
    expect((await getReviewSnapshot(db()))?.reviews[0].name).toBe("Real");
  });

  it("turning off removes settings and the snapshot", async () => {
    await saveReviewSettings(db(), settings, toSnapshot(widget("A")));
    await clearReviewSettings(db());
    expect(await loadGoogleReviews(db(), down)).toBeNull();
    expect(await getReviewSnapshot(db())).toBeNull();
  });
});
