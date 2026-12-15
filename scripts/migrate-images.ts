/**
 * Moves content images that still point at local files (/images/...) to the
 * configured image provider (IMAGE_PROVIDER: imagekit or r2) and updates the
 * database to use the hosted URLs.
 *
 *   npm run images:migrate              → upload + update the database
 *   npm run images:migrate -- --dry-run → only list what would be uploaded
 *
 * Covers car photos and blog cover images (the admin-managed images). Images
 * already hosted elsewhere are skipped, so the script is safe to run again.
 * Each local file is uploaded once, even if several records use it.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

const isLocal = (src: string) => src.startsWith("/") && !src.startsWith("//");

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  // Imported after the env is loaded.
  const { createDb } = await import("../lib/server/db/client");
  const { loadContent, writeSection } = await import("../lib/server/contentStore");
  const { storeImage } = await import("../lib/server/storage");
  const { getEnv } = await import("../lib/server/env");

  const env = getEnv();
  if (!env.IMAGE_PROVIDER) throw new Error("IMAGE_PROVIDER is not set.");

  const { db, pool } = createDb({ url: env.DATABASE_URL, ssl: env.DATABASE_SSL, max: 2 });
  try {
    const content = await loadContent(db);

    // Local file → folder it belongs to (first use wins).
    const wanted = new Map<string, "cars" | "blog">();
    for (const car of content.cars) {
      for (const img of car.images) if (isLocal(img.src) && !wanted.has(img.src)) wanted.set(img.src, "cars");
    }
    for (const post of content.blogPosts) {
      if (isLocal(post.image.src) && !wanted.has(post.image.src)) wanted.set(post.image.src, "blog");
    }

    if (wanted.size === 0) {
      console.log("Nothing to do: every car and blog image is already hosted.");
      return;
    }
    console.log(`${wanted.size} local image(s) to upload to ${env.IMAGE_PROVIDER}${dryRun ? " (dry run)" : ""}:`);

    const uploaded = new Map<string, string>();
    let failed = 0;
    for (const [src, folder] of wanted) {
      const file = path.join(process.cwd(), "public", decodeURIComponent(src));
      if (dryRun) {
        console.log(`  • ${src} → ${folder}/`);
        continue;
      }
      try {
        const bytes = await readFile(file);
        const ext = path.extname(file).toLowerCase();
        const result = await storeImage(
          new File([new Uint8Array(bytes)], path.basename(file), { type: MIME[ext] ?? "application/octet-stream" }),
          folder
        );
        uploaded.set(src, result.url);
        console.log(`  ✓ ${src} → ${result.url}`);
      } catch (err) {
        failed += 1;
        console.error(`  ✗ ${src}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
    if (dryRun || uploaded.size === 0) return;

    const swap = (src: string) => uploaded.get(src) ?? src;
    const cars = content.cars.map((car) => ({
      ...car,
      images: car.images.map((img) => ({ ...img, src: swap(img.src) })),
    }));
    const blogPosts = content.blogPosts.map((post) => ({ ...post, image: { ...post.image, src: swap(post.image.src) } }));

    await db.transaction(async (tx) => {
      await writeSection(tx, "cars", cars);
      await writeSection(tx, "blogPosts", blogPosts);
    });
    console.log(`\nUpdated the database: ${uploaded.size} image(s) now served from ${env.IMAGE_PROVIDER}.`);
    if (failed > 0) {
      console.log(`${failed} image(s) failed and still use local files; run the script again to retry them.`);
      process.exitCode = 1;
    }
    console.log("Restart the Next.js server (dev or production) so pages pick up the new URLs.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
