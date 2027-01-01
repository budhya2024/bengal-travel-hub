import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { getDb } from "@/lib/server/db";
import { loadContent } from "@/lib/server/contentStore";
import { loadGoogleReviews } from "@/lib/server/googleReviews";
import type { GoogleReviewsData } from "@/lib/reviews";
import type { BlogPost } from "@/lib/blog";
import type { Car } from "@/lib/cars";
import type { SiteContent, SiteData } from "@/lib/siteData";

/*
 * Cached content reads for public pages.
 *
 * All public content is small, so it is loaded in one query batch, cached
 * with `use cache` (part of the prerendered static shell) and tagged. Admin
 * writes call `invalidateContent()` which expires the tag immediately, so the
 * next visitor gets fresh data.
 */

export const CONTENT_TAG = "site-content";

export async function getSiteContent(): Promise<SiteContent> {
  "use cache";
  cacheTag(CONTENT_TAG);
  cacheLife("max");
  return loadContent(getDb());
}

/** Expire cached content right away (call after any admin content write). */
export function invalidateContent(): void {
  revalidateTag(CONTENT_TAG, { expire: 0 });
}

const isPublished = (post: BlogPost) => (post.status ?? "Published") === "Published";
const isActive = (car: Car) => car.isActive !== false;

export async function getActiveCars(): Promise<Car[]> {
  return (await getSiteContent()).cars.filter(isActive);
}

export async function getActiveCarBySlug(slug: string): Promise<Car | undefined> {
  return (await getActiveCars()).find((car) => car.slug === slug);
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
  return (await getSiteContent()).blogPosts.filter(isPublished);
}

export async function getPublishedPostBySlug(slug: string): Promise<BlogPost | undefined> {
  return (await getPublishedPosts()).find((post) => post.slug === slug);
}

/**
 * Data handed to client components via <SiteDataProvider>. Only public data:
 * inactive cars and drafts are removed, blog bodies are stripped (pages that
 * need them read them on the server) and lead collections are empty.
 */
export async function getPublicSiteData(): Promise<SiteData> {
  const content = await getSiteContent();
  return {
    ...content,
    cars: content.cars.filter(isActive),
    blogPosts: content.blogPosts.filter(isPublished).map((post) => ({ ...post, sections: [] })),
    enquiries: [],
    contactMessages: [],
    subscribers: [],
  };
}

// ── Google reviews (Featurable) ──────────────────────────────────────────────

export const REVIEWS_TAG = "google-reviews";

/** Real Google reviews for the reviews section, refreshed about hourly; null = not set up. */
export async function getGoogleReviews(): Promise<GoogleReviewsData | null> {
  "use cache";
  cacheTag(REVIEWS_TAG);
  cacheLife("hours");
  try {
    return await loadGoogleReviews(getDb());
  } catch (err) {
    console.error("[reviews] Could not load reviews:", err);
    return null;
  }
}

/** Show newly saved review settings right away. */
export function invalidateReviews(): void {
  revalidateTag(REVIEWS_TAG, { expire: 0 });
}
