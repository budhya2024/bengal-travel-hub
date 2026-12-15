/**
 * Deletes uploaded images that no website content uses, e.g. photos uploaded
 * in an editor that was then closed without saving.
 *
 *   npm run images:cleanup              → delete unused uploads older than 24 h
 *   npm run images:cleanup -- --dry-run → only list them
 *   npm run images:cleanup -- --min-age-hours 1
 *
 * Only files inside this site's upload folders (cars/, blog/) are considered.
 * Recent uploads are kept so an editor that is still open is never affected.
 */
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

function option(name: string): string | undefined {
  const args = process.argv.slice(2);
  const i = args.indexOf(`--${name}`);
  if (i !== -1) return args[i + 1];
  return args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1];
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const minAgeHours = Number(option("min-age-hours") ?? 24);
  if (!Number.isFinite(minAgeHours) || minAgeHours < 0) throw new Error("--min-age-hours must be a number ≥ 0.");

  const { getEnv } = await import("../lib/server/env");
  const { createDb } = await import("../lib/server/db/client");
  const { loadContent } = await import("../lib/server/contentStore");
  const { unusedImages } = await import("../lib/server/imageCleanup");
  const { deleteImages, listUploadedImages } = await import("../lib/server/storage");

  const env = getEnv();
  if (!env.IMAGE_PROVIDER) throw new Error("IMAGE_PROVIDER is not set.");
  const { db, pool } = createDb({ url: env.DATABASE_URL, ssl: env.DATABASE_SSL, max: 2 });
  try {
    const content = await loadContent(db);
    const uploaded = await listUploadedImages();
    const cutoff = Date.now() - minAgeHours * 3_600_000;
    const unusedUrls = new Set(unusedImages(uploaded.map((f) => f.url), content));
    const unused = uploaded.filter((f) => unusedUrls.has(f.url));
    const old = unused.filter((f) => f.createdAt.getTime() <= cutoff);

    console.log(`${uploaded.length} uploaded image(s) on ${env.IMAGE_PROVIDER}, ${uploaded.length - unused.length} in use.`);
    if (unused.length > old.length) console.log(`${unused.length - old.length} unused image(s) newer than ${minAgeHours} h kept.`);
    if (old.length === 0) return console.log("Nothing to delete.");
    for (const f of old) console.log(`  ${dryRun ? "•" : "✗"} ${f.url}`);
    if (dryRun) return console.log(`${old.length} unused image(s) would be deleted (dry run).`);
    const deleted = await deleteImages(old.map((f) => f.url));
    console.log(`Deleted ${deleted} of ${old.length} unused image(s).`);
    if (deleted < old.length) process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
