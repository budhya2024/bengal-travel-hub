import { after } from "next/server";
import { adminRoute } from "@/lib/server/adminRoute";
import { invalidateContent } from "@/lib/server/content";
import { loadContent, writeSection } from "@/lib/server/contentStore";
import { getDb } from "@/lib/server/db";
import { HttpError, json, readJson } from "@/lib/server/http";
import { deleteUnreferencedImages, IMAGE_SECTIONS, referencedImageUrls } from "@/lib/server/imageCleanup";
import { contentSchemas } from "@/lib/server/validation";
import { CONTENT_SECTIONS, type ContentSection, type SiteContent } from "@/lib/siteData";

const isSection = (value: string): value is ContentSection =>
  (CONTENT_SECTIONS as readonly string[]).includes(value);

/** Replaces one content section (cars, blogPosts, services, …) and refreshes the public site. */
export const PUT = adminRoute<RouteContext<"/api/admin/content/[section]">>(async (request, context) => {
  const { section } = await context.params;
  if (!isSection(section)) throw new HttpError(404, "Unknown content section.");

  // Blog posts carry article bodies, so allow a larger payload for them.
  const maxBytes = section === "blogPosts" ? 4 * 1024 * 1024 : 1024 * 1024;
  const value = (await readJson(request, contentSchemas[section], maxBytes)) as SiteContent[typeof section];

  const db = getDb();
  // Images in use before the change: any that are no longer used afterwards
  // (deleted car/post, removed photo, replaced cover) are deleted from storage.
  const hasImages = (IMAGE_SECTIONS as readonly string[]).includes(section);
  const imagesBefore = hasImages ? referencedImageUrls(await loadContent(db)) : null;

  await db.transaction((tx) => writeSection(tx, section, value));
  invalidateContent();
  if (imagesBefore?.size) after(() => deleteUnreferencedImages(imagesBefore));
  return json({ ok: true });
});
