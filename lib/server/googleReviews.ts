import "server-only";
import { eq } from "drizzle-orm";
import type { Database } from "@/lib/server/db";
import * as t from "@/lib/server/db/schema";
import { getEnv } from "@/lib/server/env";
import type { GoogleReviewCard, GoogleReviewsData } from "@/lib/reviews";

/*
 * Real Google reviews via Featurable (https://featurable.com).
 *
 * The admin saves a Featurable widget ID, plus an API key if their account
 * needs one (stored in site_settings; the key never leaves the server).
 * Featurable serves a widget's reviews by its ID alone. Public pages read getGoogleReviews(),
 * (lib/server/content.ts), cached for about an hour. Every successful fetch is also saved as
 * a snapshot, so if Featurable is unreachable the last good reviews are shown.
 * With no widget configured the section keeps its built-in sample reviews.
 */

const SETTINGS_KEY = "googleReviews";
const SNAPSHOT_KEY = "googleReviewsSnapshot";
const MAX_REVIEWS = 30;
const MAX_TEXT = 280;

export interface ReviewSettings {
  widgetId: string;
  /** Optional: Featurable serves widgets without a key. */
  apiKey?: string;
}

/** Stored review, without the relative time (computed when shown). */
type StoredReview = Omit<GoogleReviewCard, "timeAgo"> & { publishedAt: string };

export interface ReviewSnapshot {
  fetchedAt: string;
  reviews: StoredReview[];
  writeReviewUrl: string | null;
}

// ── Featurable API ───────────────────────────────────────────────────────────

/** The parts of Featurable's widget response we use (GET /widgets/{uuid}). */
interface FeaturableWidget {
  isExampleReviews?: boolean;
  reviews?: {
    id: string;
    author?: { name?: string; avatarUrl?: string | null };
    text?: string | null;
    rating?: { value?: number; max?: number };
    publishedAt?: string;
  }[];
  gbpLocationSummary?: { writeAReviewUri?: string | null } | null;
}

export class ReviewsError extends Error {}

export async function fetchFeaturableWidget(
  settings: ReviewSettings,
  fetchImpl: typeof fetch = fetch
): Promise<FeaturableWidget> {
  const url = `${getEnv().FEATURABLE_API_URL.replace(/\/+$/, "")}/widgets/${encodeURIComponent(settings.widgetId)}`;
  let res: Response;
  try {
    res = await fetchImpl(url, {
      headers: { Accept: "application/json", ...(settings.apiKey ? { "X-API-Key": settings.apiKey } : {}) },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
  } catch {
    throw new ReviewsError("Could not reach Featurable. Please try again in a moment.");
  }
  if (res.status === 401 || res.status === 403) {
    throw new ReviewsError(
      settings.apiKey
        ? "Featurable rejected the API key. Check the key in Featurable → Settings → Developer, or remove it."
        : "Featurable needs an API key for this widget. Add the key from Featurable → Settings → Developer."
    );
  }
  if (res.status === 404) throw new ReviewsError("No Featurable widget was found with this ID.");
  if (!res.ok) throw new ReviewsError(`Featurable returned an error (HTTP ${res.status}). Please try again later.`);
  const body = (await res.json().catch(() => null)) as { widget?: FeaturableWidget } | null;
  if (!body?.widget) throw new ReviewsError("Featurable sent an unexpected response.");
  return body.widget;
}

// ── Mapping ──────────────────────────────────────────────────────────────────

export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter((w) => /\p{L}|\p{N}/u.test(w));
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map((w) => [...w][0]).join("").toUpperCase() || "G";
}

/** Google-style relative time: "a week ago", "3 months ago". */
export function timeAgo(iso: string, now = Date.now()): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "";
  const days = Math.max(0, Math.floor((now - then) / 86_400_000));
  const unit = (n: number, word: string) => (n === 1 ? `a ${word} ago` : `${n} ${word}s ago`);
  if (days < 1) return "today";
  if (days < 7) return unit(days, "day");
  if (days < 30) return unit(Math.floor(days / 7), "week");
  if (days < 365) return unit(Math.floor(days / 30), "month");
  return unit(Math.floor(days / 365), "year");
}

function clip(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_TEXT) return clean;
  const cut = clean.slice(0, MAX_TEXT);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 200 ? cut.lastIndexOf(" ") : MAX_TEXT).replace(/[\s,.;:!-]+$/, "")}…`;
}

const httpsUrl = (value: unknown): string | null =>
  typeof value === "string" && /^https?:\/\//i.test(value) ? value : null;

/** Keeps reviews that have text, newest first, in the shape the section needs. */
export function toSnapshot(widget: FeaturableWidget, fetchedAt = new Date()): ReviewSnapshot {
  const reviews: StoredReview[] = (widget.reviews ?? [])
    .filter((r) => r.text?.trim() && r.author?.name?.trim())
    .map((r) => {
      const max = r.rating?.max || 5;
      const rating = Math.min(5, Math.max(1, Math.round(((r.rating?.value ?? 5) / max) * 5)));
      const name = r.author!.name!.trim();
      return {
        id: String(r.id),
        name,
        photoUrl: httpsUrl(r.author?.avatarUrl),
        initials: initialsOf(name),
        rating,
        text: clip(r.text!),
        publishedAt: r.publishedAt ?? fetchedAt.toISOString(),
      };
    })
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, MAX_REVIEWS);
  return {
    fetchedAt: fetchedAt.toISOString(),
    reviews,
    writeReviewUrl: httpsUrl(widget.gbpLocationSummary?.writeAReviewUri),
  };
}

export function toPublicData(snapshot: ReviewSnapshot, now = Date.now()): GoogleReviewsData {
  return {
    reviews: snapshot.reviews.map(({ publishedAt, ...review }) => ({ ...review, timeAgo: timeAgo(publishedAt, now) })),
    writeReviewUrl: snapshot.writeReviewUrl,
  };
}

// ── Storage ──────────────────────────────────────────────────────────────────

type Executor = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];

async function readSetting<T>(db: Executor, key: string): Promise<T | null> {
  const [row] = await db.select({ value: t.siteSettings.value }).from(t.siteSettings).where(eq(t.siteSettings.key, key));
  return (row?.value as T | undefined) ?? null;
}

async function writeSetting(db: Executor, key: string, value: unknown): Promise<void> {
  await db
    .insert(t.siteSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: t.siteSettings.key, set: { value, updatedAt: new Date() } });
}

export const getReviewSettings = (db: Database) => readSetting<ReviewSettings>(db, SETTINGS_KEY);
export const getReviewSnapshot = (db: Database) => readSetting<ReviewSnapshot>(db, SNAPSHOT_KEY);

export async function saveReviewSettings(db: Database, settings: ReviewSettings, snapshot: ReviewSnapshot): Promise<void> {
  await db.transaction(async (tx) => {
    await writeSetting(tx, SETTINGS_KEY, settings);
    await writeSetting(tx, SNAPSHOT_KEY, snapshot);
  });
}

export async function clearReviewSettings(db: Database): Promise<void> {
  await db.delete(t.siteSettings).where(eq(t.siteSettings.key, SETTINGS_KEY));
  await db.delete(t.siteSettings).where(eq(t.siteSettings.key, SNAPSHOT_KEY));
}

/** "••••1a2b" — enough for the admin to recognise the saved key. */
export const maskKey = (key: string) => `••••${key.slice(-4)}`;

/**
 * Fresh reviews when Featurable answers, else the last saved snapshot, else
 * null (not configured → the section shows its sample reviews).
 */
export async function loadGoogleReviews(db: Database, fetchImpl: typeof fetch = fetch): Promise<GoogleReviewsData | null> {
  const settings = await getReviewSettings(db);
  if (!settings) return null;
  try {
    const widget = await fetchFeaturableWidget(settings, fetchImpl);
    if (widget.isExampleReviews) throw new ReviewsError("Widget is showing example reviews");
    const snapshot = toSnapshot(widget);
    if (snapshot.reviews.length) {
      await writeSetting(db, SNAPSHOT_KEY, snapshot);
      return toPublicData(snapshot);
    }
  } catch (err) {
    console.error("[reviews] Using saved reviews:", err instanceof Error ? err.message : err);
  }
  const saved = await getReviewSnapshot(db);
  return saved?.reviews.length ? toPublicData(saved) : null;
}
