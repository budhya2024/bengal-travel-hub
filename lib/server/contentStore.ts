import { asc, notInArray, sql } from "drizzle-orm";
import type { Database } from "@/lib/server/db/client";
import * as t from "@/lib/server/db/schema";
import type { BlogPost } from "@/lib/blog";
import type { Car } from "@/lib/cars";
import {
  DEFAULT_SITE_DATA,
  type ContentSection,
  type DynamicAboutData,
  type DynamicContactData,
  type DynamicPoliciesData,
  type SiteContent,
} from "@/lib/siteData";
import { withPointsInText } from "@/lib/richText";

/*
 * Pure data-access layer for admin-editable content. It has no Next.js
 * imports, so CLI scripts (seed) can use it too. Cached reads for pages live
 * in `lib/server/content.ts`.
 */

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
type Executor = Database | Tx;

type SettingsKey = "about" | "contact" | "policies";

function rowToCar(row: typeof t.cars.$inferSelect): Car {
  return {
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    seatingCapacity: row.seatingCapacity,
    fuelType: row.fuelType,
    transmission: row.transmission,
    keyFeatures: row.keyFeatures,
    allFeatures: row.allFeatures,
    ...(row.whyChoose ? { whyChoose: row.whyChoose } : {}),
    description: row.description,
    images: row.images,
    isActive: row.isActive,
    isPopular: row.isPopular,
  };
}

function rowToPost(row: typeof t.blogPosts.$inferSelect): BlogPost {
  return {
    slug: row.slug,
    title: row.title,
    category: row.category,
    publishedAt: row.publishedAt,
    readTime: row.readTime,
    excerpt: row.excerpt,
    tags: row.tags,
    ...(row.metaTitle ? { metaTitle: row.metaTitle } : {}),
    ...(row.metaDescription ? { metaDescription: row.metaDescription } : {}),
    status: row.status,
    image: row.image,
    sections: row.sections,
  };
}

/** Loads every content section (including inactive cars and draft posts). */
export async function loadContent(db: Database): Promise<SiteContent> {
  const [carRows, postRows, serviceRows, stepRows, routeRows, statRows, faqRows, settingRows] =
    await Promise.all([
      db.select().from(t.cars).orderBy(asc(t.cars.position), asc(t.cars.id)),
      db.select().from(t.blogPosts).orderBy(asc(t.blogPosts.position), asc(t.blogPosts.id)),
      db.select().from(t.services).orderBy(asc(t.services.position)),
      db.select().from(t.processSteps).orderBy(asc(t.processSteps.position), asc(t.processSteps.id)),
      db.select().from(t.routes).orderBy(asc(t.routes.position), asc(t.routes.id)),
      db.select().from(t.trustStats).orderBy(asc(t.trustStats.position), asc(t.trustStats.id)),
      db.select().from(t.faqs).orderBy(asc(t.faqs.position)),
      db.select().from(t.siteSettings),
    ]);

  const settings = new Map(settingRows.map((r) => [r.key, r.value]));
  const about = settings.get("about") as Partial<DynamicAboutData> | undefined;
  const contact = settings.get("contact") as Partial<DynamicContactData> | undefined;
  const policies = settings.get("policies") as Partial<DynamicPoliciesData> | undefined;

  return {
    cars: carRows.map(rowToCar),
    blogPosts: postRows.map(rowToPost),
    services: serviceRows.map((r) => ({ id: r.id, title: r.title, description: r.description })),
    processSteps: stepRows.map((r) => ({ step: r.step, title: r.title, description: r.description })),
    routes: routeRows.map((r) => r.name),
    trustStats: statRows.map((r) => ({ value: r.value, label: r.label })),
    faqs: faqRows.map((r) => ({ id: r.id, question: r.question, answer: r.answer })),
    // Merge with defaults so newly added fields always have a value.
    about: { ...DEFAULT_SITE_DATA.about, ...(about ?? {}) },
    contact: { ...DEFAULT_SITE_DATA.contact, ...(contact ?? {}) },
    policies: normalisePolicies({ ...DEFAULT_SITE_DATA.policies, ...(policies ?? {}) }),
  };
}

function normalisePolicies(p: DynamicPoliciesData): DynamicPoliciesData {
  return {
    pages: p.pages,
    privacy: p.privacy.map(withPointsInText),
    terms: p.terms.map(withPointsInText),
    payment: p.payment.map(withPointsInText),
  };
}

async function upsertSetting(tx: Executor, key: SettingsKey, value: unknown) {
  await tx
    .insert(t.siteSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: t.siteSettings.key, set: { value, updatedAt: new Date() } });
}

/**
 * Replaces one content section with the given (already validated) value.
 * Keyed collections (cars, posts, services, FAQs) are upserted so row
 * metadata such as `created_at` survives edits; rows no longer present are
 * deleted. Runs inside the caller's transaction.
 */
export async function writeSection<S extends ContentSection>(
  tx: Executor,
  section: S,
  value: SiteContent[S]
): Promise<void> {
  switch (section) {
    case "cars": {
      const list = value as SiteContent["cars"];
      const slugs = list.map((c) => c.slug);
      await tx.delete(t.cars).where(slugs.length ? notInArray(t.cars.slug, slugs) : sql`true`);
      for (const [position, car] of list.entries()) {
        const row = {
          slug: car.slug,
          position,
          name: car.name,
          subtitle: car.subtitle,
          seatingCapacity: car.seatingCapacity,
          fuelType: car.fuelType,
          transmission: car.transmission,
          keyFeatures: car.keyFeatures,
          allFeatures: car.allFeatures,
          whyChoose: car.whyChoose ?? null,
          description: car.description,
          images: car.images,
          isActive: car.isActive ?? true,
          isPopular: car.isPopular ?? false,
        };
        await tx.insert(t.cars).values(row).onConflictDoUpdate({ target: t.cars.slug, set: row });
      }
      return;
    }
    case "blogPosts": {
      const list = value as SiteContent["blogPosts"];
      const slugs = list.map((p) => p.slug);
      await tx.delete(t.blogPosts).where(slugs.length ? notInArray(t.blogPosts.slug, slugs) : sql`true`);
      for (const [position, post] of list.entries()) {
        const row = {
          slug: post.slug,
          position,
          title: post.title,
          category: post.category,
          publishedAt: post.publishedAt,
          readTime: post.readTime,
          excerpt: post.excerpt,
          tags: post.tags ?? [],
          metaTitle: post.metaTitle ?? null,
          metaDescription: post.metaDescription ?? null,
          status: post.status ?? "Published",
          image: post.image,
          sections: post.sections,
        };
        await tx.insert(t.blogPosts).values(row).onConflictDoUpdate({ target: t.blogPosts.slug, set: row });
      }
      return;
    }
    case "services": {
      const list = value as SiteContent["services"];
      const ids = list.map((s) => s.id);
      await tx.delete(t.services).where(ids.length ? notInArray(t.services.id, ids) : sql`true`);
      for (const [position, s] of list.entries()) {
        const row = { id: s.id, position, title: s.title, description: s.description };
        await tx.insert(t.services).values(row).onConflictDoUpdate({ target: t.services.id, set: row });
      }
      return;
    }
    case "faqs": {
      const list = value as SiteContent["faqs"];
      const ids = list.map((f) => f.id);
      await tx.delete(t.faqs).where(ids.length ? notInArray(t.faqs.id, ids) : sql`true`);
      for (const [position, f] of list.entries()) {
        const row = { id: f.id, position, question: f.question, answer: f.answer };
        await tx.insert(t.faqs).values(row).onConflictDoUpdate({ target: t.faqs.id, set: row });
      }
      return;
    }
    case "processSteps": {
      const list = value as SiteContent["processSteps"];
      await tx.delete(t.processSteps);
      if (list.length) await tx.insert(t.processSteps).values(list.map((s, position) => ({ ...s, position })));
      return;
    }
    case "routes": {
      const list = value as SiteContent["routes"];
      await tx.delete(t.routes);
      if (list.length) await tx.insert(t.routes).values(list.map((name, position) => ({ name, position })));
      return;
    }
    case "trustStats": {
      const list = value as SiteContent["trustStats"];
      await tx.delete(t.trustStats);
      if (list.length) await tx.insert(t.trustStats).values(list.map((s, position) => ({ ...s, position })));
      return;
    }
    case "about":
    case "contact":
    case "policies":
      await upsertSetting(tx, section as SettingsKey, value);
      return;
    default: {
      const never: never = section as never;
      throw new Error(`Unknown content section: ${String(never)}`);
    }
  }
}

/** Default content used for seeding and "Reset Defaults". */
export function defaultContent(): SiteContent {
  const d = DEFAULT_SITE_DATA;
  return {
    cars: d.cars.map((c) => ({ ...c, isActive: c.isActive ?? true, isPopular: c.isPopular ?? false })),
    blogPosts: d.blogPosts.map((p) => ({ ...p, status: p.status ?? "Published" })),
    services: d.services,
    processSteps: d.processSteps,
    routes: d.routes,
    trustStats: d.trustStats,
    faqs: d.faqs,
    about: d.about,
    contact: d.contact,
    policies: normalisePolicies(d.policies),
  };
}

/** Overwrites all content sections with the factory defaults. */
export async function resetAllContent(db: Database): Promise<void> {
  const content = defaultContent();
  await db.transaction(async (tx) => {
    for (const section of Object.keys(content) as ContentSection[]) {
      await writeSection(tx, section, content[section]);
    }
  });
}

/** True when no content has been seeded yet. */
export async function isContentEmpty(db: Database): Promise<boolean> {
  const [cars, settings] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(t.cars),
    db.select({ n: sql<number>`count(*)::int` }).from(t.siteSettings),
  ]);
  return (cars[0]?.n ?? 0) === 0 && (settings[0]?.n ?? 0) === 0;
}
