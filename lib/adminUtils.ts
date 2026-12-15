import type { BlogPost } from "@/lib/blog";

/*
 * Pure helpers used by the admin UI (kept here so they can be unit tested).
 */

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const BLOCK_TAGS = new Set([
  "P", "DIV", "LI", "UL", "OL", "BLOCKQUOTE", "PRE", "SECTION", "ARTICLE", "TABLE", "TBODY", "TR", "TD",
]);

/**
 * Converts the editor's HTML into article sections: every heading (h1–h6)
 * starts a new section, block elements become paragraphs. Content is stored
 * as plain text and rendered escaped on the public site.
 */
export function htmlToSections(html: string): BlogPost["sections"] {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const sections: BlogPost["sections"] = [];
  let current: BlogPost["sections"][number] = { paragraphs: [] };
  const clean = (text: string | null) => (text ?? "").replace(/\s+/g, " ").trim();

  const walk = (node: Node) => {
    let buffer = "";
    const flush = () => {
      const text = clean(buffer);
      if (text) current.paragraphs.push(text);
      buffer = "";
    };
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        buffer += child.textContent ?? "";
        return;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const tag = (child as Element).tagName;
      if (tag === "BR") {
        flush();
      } else if (/^H[1-6]$/.test(tag)) {
        flush();
        const heading = clean(child.textContent);
        if (!heading) return;
        if (current.heading || current.paragraphs.length) sections.push(current);
        current = { heading, paragraphs: [] };
      } else if (BLOCK_TAGS.has(tag)) {
        flush();
        walk(child);
      } else {
        buffer += child.textContent ?? "";
      }
    });
    flush();
  };

  walk(doc.body.firstChild ?? doc.body);
  if (current.heading || current.paragraphs.length) sections.push(current);
  return sections;
}


export type LeadPoint = { label: string; bookings: number; contacts: number };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const monthKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}`;

/** Buckets real lead timestamps (ISO strings) for the overview chart. */
export function buildLeadSeries(
  range: "month" | "day" | "custom",
  bookingDates: string[],
  contactDates: string[],
  customStart: string,
  customEnd: string
): LeadPoint[] {
  const toDates = (list: string[]) =>
    list.map((v) => new Date(v)).filter((d) => !Number.isNaN(d.getTime()));
  const bookings = toDates(bookingDates);
  const contacts = toDates(contactDates);
  const count = (dates: Date[], key: (d: Date) => string, target: string) =>
    dates.filter((d) => key(d) === target).length;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (range === "month") {
    const year = today.getFullYear();
    return MONTHS.map((label, month) => {
      const target = `${year}-${month}`;
      return {
        label,
        bookings: count(bookings, monthKey, target),
        contacts: count(contacts, monthKey, target),
      };
    });
  }

  if (range === "day") {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (6 - i));
      const target = dayKey(d);
      return {
        label: WEEKDAYS[d.getDay()],
        bookings: count(bookings, dayKey, target),
        contacts: count(contacts, dayKey, target),
      };
    });
  }

  // Custom range: daily buckets up to 31 days, monthly buckets beyond that.
  let start = new Date(`${customStart}T00:00:00`);
  let end = new Date(`${customEnd}T00:00:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];
  if (start > end) [start, end] = [end, start];
  const spanDays = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;

  if (spanDays <= 31) {
    return Array.from({ length: spanDays }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const target = dayKey(d);
      return {
        label: `${d.getDate()} ${MONTHS[d.getMonth()]}`,
        bookings: count(bookings, dayKey, target),
        contacts: count(contacts, dayKey, target),
      };
    });
  }

  const points: LeadPoint[] = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  while (cursor <= end && points.length < 36) {
    const target = monthKey(cursor);
    points.push({
      label: `${MONTHS[cursor.getMonth()]} ${String(cursor.getFullYear()).slice(2)}`,
      bookings: count(bookings, monthKey, target),
      contacts: count(contacts, monthKey, target),
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return points;
}
