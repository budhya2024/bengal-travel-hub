import { after } from "next/server";
import { adminRoute } from "@/lib/server/adminRoute";
import { invalidateContent } from "@/lib/server/content";
import { loadContent, resetAllContent } from "@/lib/server/contentStore";
import { getDb } from "@/lib/server/db";
import { json } from "@/lib/server/http";
import { deleteUnreferencedImages, referencedImageUrls } from "@/lib/server/imageCleanup";

/** Restores all website content to factory defaults. Leads are not touched. */
export const POST = adminRoute(async () => {
  const db = getDb();
  const imagesBefore = referencedImageUrls(await loadContent(db));
  await resetAllContent(db);
  invalidateContent();
  // Uploaded images the default content doesn't use are deleted from storage.
  after(() => deleteUnreferencedImages(imagesBefore));
  return json(await loadContent(db));
});
