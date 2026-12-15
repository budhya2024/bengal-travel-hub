import { beforeEach, describe, expect, it } from "vitest";
import { getDb, tables as t } from "@/lib/server/db";
import { defaultContent, isContentEmpty, loadContent, resetAllContent, writeSection } from "@/lib/server/contentStore";
import { truncateAll } from "../helpers/db";

const db = () => getDb();

beforeEach(async () => {
  await truncateAll();
});

describe("contentStore", () => {
  it("empty DB → isContentEmpty, and loadContent falls back to defaults for settings", async () => {
    expect(await isContentEmpty(db())).toBe(true);
    const content = await loadContent(db());
    expect(content.cars).toEqual([]);
    expect(content.contact).toEqual(defaultContent().contact);
    expect(content.policies).toEqual(defaultContent().policies);
  });

  it("resetAllContent seeds every section and round-trips exactly", async () => {
    await resetAllContent(db());
    expect(await isContentEmpty(db())).toBe(false);
    const content = await loadContent(db());
    const defaults = defaultContent();
    for (const key of Object.keys(defaults) as (keyof typeof defaults)[]) {
      // Posts without tags come back with an empty tags array.
      const expected = key === "blogPosts" ? defaults.blogPosts.map((p) => ({ tags: [], ...p })) : defaults[key];
      expect(content[key], key).toEqual(expected);
    }
  });

  it("writeSection(cars) upserts, preserves order, and deletes removed cars", async () => {
    await resetAllContent(db());
    const cars = (await loadContent(db())).cars;
    const [first, second, ...rest] = cars;
    const edited = [{ ...second, name: "Renamed" }, ...rest.slice(1)]; // first + rest[0] removed, order changed
    await db().transaction((tx) => writeSection(tx, "cars", edited));

    const after = (await loadContent(db())).cars;
    expect(after.map((c) => c.slug)).toEqual(edited.map((c) => c.slug));
    expect(after[0].name).toBe("Renamed");
    expect(after.find((c) => c.slug === first.slug)).toBeUndefined();
  });

  it("isActive defaults to true and persists false", async () => {
    await resetAllContent(db());
    const cars = (await loadContent(db())).cars;
    expect(cars.every((c) => c.isActive === true)).toBe(true);
    await db().transaction((tx) => writeSection(tx, "cars", cars.map((c, i) => (i === 0 ? { ...c, isActive: false } : c))));
    expect((await loadContent(db())).cars[0].isActive).toBe(false);
  });

  it("writeSection(blogPosts) keeps status, sections and tags", async () => {
    await resetAllContent(db());
    const posts = (await loadContent(db())).blogPosts;
    const draft = { ...posts[0], status: "Draft" as const, tags: ["a", "b"], sections: [{ heading: "H", paragraphs: ["P"] }] };
    await db().transaction((tx) => writeSection(tx, "blogPosts", [draft, ...posts.slice(1)]));
    const stored = (await loadContent(db())).blogPosts[0];
    expect(stored).toMatchObject({ status: "Draft", tags: ["a", "b"], sections: [{ heading: "H", paragraphs: ["P"] }] });
  });

  it("list sections (routes, steps, stats, services, faqs) are replaced", async () => {
    await resetAllContent(db());
    await db().transaction(async (tx) => {
      await writeSection(tx, "routes", ["Puri", "Digha"]);
      await writeSection(tx, "trustStats", [{ value: "1", label: "x" }]);
      await writeSection(tx, "processSteps", []);
      await writeSection(tx, "faqs", [{ id: "f1", question: "Q?", answer: "A" }]);
      await writeSection(tx, "services", [{ id: "s1", title: "Only", description: "d" }]);
    });
    const c = await loadContent(db());
    expect(c.routes).toEqual(["Puri", "Digha"]);
    expect(c.trustStats).toEqual([{ value: "1", label: "x" }]);
    expect(c.processSteps).toEqual([]);
    expect(c.faqs).toEqual([{ id: "f1", question: "Q?", answer: "A" }]);
    expect(c.services).toEqual([{ id: "s1", title: "Only", description: "d" }]);
  });

  it("settings sections (contact/about/policies) upsert", async () => {
    const contact = { ...defaultContent().contact, phone: "+91 90000 00000" };
    await db().transaction((tx) => writeSection(tx, "contact", contact));
    await db().transaction((tx) => writeSection(tx, "contact", { ...contact, email: "new@x.co" }));
    const c = await loadContent(db());
    expect(c.contact.phone).toBe("+91 90000 00000");
    expect(c.contact.email).toBe("new@x.co");
    expect(await db().$count(t.siteSettings)).toBe(1);
  });

  it("a failing write inside a transaction rolls back", async () => {
    await resetAllContent(db());
    const before = await loadContent(db());
    await expect(
      db().transaction(async (tx) => {
        await writeSection(tx, "routes", ["Changed"]);
        throw new Error("boom");
      })
    ).rejects.toThrow("boom");
    expect((await loadContent(db())).routes).toEqual(before.routes);
  });
});
