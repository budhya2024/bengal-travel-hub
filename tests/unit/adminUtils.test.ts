// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildLeadSeries, escapeHtml, htmlToSections } from "@/lib/adminUtils";
import {
  getValidationBorderClass,
  hasText,
  isValidEmail,
  isValidPhone,
  sanitizePhoneInput,
  sanitizePositiveDaysInput,
  toTelHref,
  toWhatsAppNumber,
} from "@/lib/validation";

describe("htmlToSections (blog editor → article)", () => {
  it("splits on headings and keeps paragraphs", () => {
    const html = "<p>Intro one.</p><p>Intro two.</p><h2>Route Overview</h2><p>Leave early.</p><h3>Packing</h3><ul><li>Jacket</li><li>Water</li></ul>";
    expect(htmlToSections(html)).toEqual([
      { paragraphs: ["Intro one.", "Intro two."] },
      { heading: "Route Overview", paragraphs: ["Leave early."] },
      { heading: "Packing", paragraphs: ["Jacket", "Water"] },
    ]);
  });

  it("keeps inline formatting text together and splits on <br>", () => {
    expect(htmlToSections("Hello <b>bold</b> world<br>Second line<div>Third <a href='#'>link</a></div>")).toEqual([
      { paragraphs: ["Hello bold world", "Second line", "Third link"] },
    ]);
  });

  it("ignores empty headings/paragraphs and collapses whitespace", () => {
    expect(htmlToSections("<h2> </h2><p>   </p><p>a\n\n   b</p>")).toEqual([{ paragraphs: ["a b"] }]);
    expect(htmlToSections("")).toEqual([]);
  });

  it("stores text only — markup can never reach the public page", () => {
    const sections = htmlToSections('<p>Hi <img src=x onerror="alert(1)"><script>alert(2)</script></p>');
    expect(JSON.stringify(sections)).not.toContain("<");
  });

  it("round-trips with escapeHtml (what the editor loads)", () => {
    const original = [{ heading: "A <b> & C", paragraphs: ['x < y & "z"'] }];
    const html = original.map((s) => `<h2>${escapeHtml(s.heading)}</h2>${s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}`).join("");
    expect(htmlToSections(html)).toEqual(original);
  });
});

describe("buildLeadSeries (overview chart)", () => {
  afterEach(() => vi.useRealTimers());

  it("month view counts the current year's leads per month", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 13, 12));
    const series = buildLeadSeries(
      "month",
      [new Date(2026, 0, 5).toISOString(), new Date(2026, 11, 1).toISOString(), new Date(2025, 11, 1).toISOString()],
      [new Date(2026, 11, 10).toISOString()],
      "",
      ""
    );
    expect(series).toHaveLength(12);
    expect(series[0]).toEqual({ label: "Jan", bookings: 1, contacts: 0 });
    expect(series[11]).toEqual({ label: "Dec", bookings: 1, contacts: 1 }); // 2025 lead excluded
  });

  it("day view covers the last 7 days ending today", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 13, 12)); // Sunday
    const series = buildLeadSeries("day", [new Date(2026, 11, 13, 9).toISOString(), new Date(2026, 11, 6, 9).toISOString()], [], "", "");
    expect(series.map((p) => p.label)).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(series[6].bookings).toBe(1);
    expect(series.reduce((n, p) => n + p.bookings, 0)).toBe(1); // 6 Dec is outside the 7–13 Dec window
  });

  it("custom range uses daily buckets up to 31 days (and swaps reversed dates)", () => {
    const series = buildLeadSeries("custom", [new Date(2026, 11, 2, 10).toISOString()], [], "2026-12-03", "2026-12-01");
    expect(series.map((p) => p.label)).toEqual(["1 Dec", "2 Dec", "3 Dec"]);
    expect(series[1].bookings).toBe(1);
  });

  it("custom range longer than 31 days uses monthly buckets", () => {
    const series = buildLeadSeries("custom", [], [new Date(2026, 1, 14).toISOString()], "2026-01-01", "2026-04-30");
    expect(series.map((p) => p.label)).toEqual(["Jan 26", "Feb 26", "Mar 26", "Apr 26"]);
    expect(series[1].contacts).toBe(1);
  });

  it("invalid custom dates and invalid timestamps are ignored", () => {
    expect(buildLeadSeries("custom", [], [], "", "2026-01-01")).toEqual([]);
    const s = buildLeadSeries("custom", ["garbage"], [], "2026-01-01", "2026-01-02");
    expect(s.every((p) => p.bookings === 0)).toBe(true);
  });
});

describe("client form helpers", () => {
  it("phone helpers", () => {
    expect(sanitizePhoneInput("+91 98300-45678 99")).toBe("9198300456");
    expect(isValidPhone("9830045678")).toBe(true);
    expect(isValidPhone("983004567")).toBe(false);
    expect(toTelHref("+91 98300 45678")).toBe("tel:+919830045678");
    expect(toTelHref("033 2222 3333")).toBe("tel:03322223333");
    expect(toWhatsAppNumber("+91 98300 45678")).toBe("919830045678");
    expect(toWhatsAppNumber("98300 45678")).toBe("919830045678");
  });
  it("email/text helpers", () => {
    expect(isValidEmail("a@b.co")).toBe(true);
    expect(isValidEmail("a@b")).toBe(false);
    expect(hasText("  ")).toBe(false);
    expect(sanitizePositiveDaysInput("0120")).toBe("90");
    expect(sanitizePositiveDaysInput("007")).toBe("7");
    expect(sanitizePositiveDaysInput("abc")).toBe("");
    expect(getValidationBorderClass(true)).toContain("green");
  });
});
