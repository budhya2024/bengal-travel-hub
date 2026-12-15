import "server-only";
import { loadContent } from "@/lib/server/contentStore";
import { getDb, type Database } from "@/lib/server/db";
import { deleteImages, imageIdentity } from "@/lib/server/storage";
import type { SiteContent } from "@/lib/siteData";

/** Sections whose records carry uploaded images. */
export const IMAGE_SECTIONS = ["cars", "blogPosts"] as const;

/** Every image URL the website content currently uses. */
export function referencedImageUrls(content: Pick<SiteContent, "cars" | "blogPosts">): Set<string> {
  const urls = new Set<string>();
  for (const car of content.cars) for (const img of car.images) urls.add(img.src);
  for (const post of content.blogPosts) if (post.image?.src) urls.add(post.image.src);
  return urls;
}

/** The images among `urls` that `content` no longer uses (compared by stored file, not URL text). */
export function unusedImages(urls: Iterable<string>, content: Pick<SiteContent, "cars" | "blogPosts">): string[] {
  const inUse = new Set([...referencedImageUrls(content)].map(imageIdentity));
  const seen = new Set<string>();
  return [...urls].filter((url) => {
    const id = imageIdentity(url);
    if (inUse.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

/**
 * Deletes the given images from storage unless the content still uses them
 * (checked against the database *now*, so an image shared by two records, or
 * re-added meanwhile, is kept). Only this site's uploads are ever deleted.
 */
export async function deleteUnreferencedImages(candidates: Iterable<string>, db: Database = getDb()): Promise<number> {
  try {
    const unused = unusedImages(candidates, await loadContent(db));
    return unused.length ? await deleteImages(unused) : 0;
  } catch (err) {
    console.error("[images] cleanup failed:", err instanceof Error ? err.message : err);
    return 0;
  }
}
