import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SITE_DATA, type SiteData } from "@/lib/siteData";

type Call = { url: string; method: string; body: unknown };

const leadsData = (): SiteData => ({
  ...structuredClone(DEFAULT_SITE_DATA),
  enquiries: [
    { id: "BTH-1", source: "Hero", fullName: "A", phone: "1", carName: "c", pickupDate: "d", pickupLocation: "l", status: "New", createdAt: "" },
    { id: "BTH-2", source: "Hero", fullName: "B", phone: "1", carName: "c", pickupDate: "d", pickupLocation: "l", status: "New", createdAt: "" },
    { id: "BTH-3", source: "Hero", fullName: "C", phone: "1", carName: "c", pickupDate: "d", pickupLocation: "l", status: "New", createdAt: "" },
  ],
});

let calls: Call[];
let responder: (call: Call) => Response;

async function setup() {
  vi.resetModules();
  calls = [];
  responder = (call) =>
    call.url === "/api/admin/data" ? Response.json(leadsData()) : Response.json({ ok: true });
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      const call = { url, method: init.method ?? "GET", body: init.body ? JSON.parse(String(init.body)) : undefined };
      calls.push(call);
      return responder(call);
    })
  );
  const { adminStore } = await import("@/lib/adminStore");
  await adminStore.load(true);
  calls = [];
  return adminStore;
}

const writes = () => calls.filter((c) => c.method !== "GET");

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("adminStore", () => {
  it("loads admin data", async () => {
    const store = await setup();
    expect(store.getSnapshot().status).toBe("ready");
    expect(store.getSnapshot().data?.enquiries).toHaveLength(3);
  });

  it("debounces content edits into one PUT with the latest value", async () => {
    const store = await setup();
    let data = store.getSnapshot().data!;
    const results: Promise<boolean>[] = [];
    for (const title of ["T", "Ti", "Title"]) {
      data = { ...data, services: data.services.map((s, i) => (i === 0 ? { ...s, title } : s)) };
      results.push(store.setData(data));
    }
    expect(writes()).toHaveLength(0); // nothing sent while typing
    expect(store.getSnapshot().saving).toBe(true);
    await vi.advanceTimersByTimeAsync(700);
    expect(writes()).toEqual([
      { url: "/api/admin/content/services", method: "PUT", body: expect.arrayContaining([expect.objectContaining({ title: "Title" })]) },
    ]);
    expect(await Promise.all(results)).toEqual([true, true, true]);
    expect(store.getSnapshot().saving).toBe(false);
  });

  it("only saves sections that actually changed", async () => {
    const store = await setup();
    const data = store.getSnapshot().data!;
    void store.setData({ ...data, routes: [...data.routes, "Puri"], contact: { ...data.contact, phone: "1" } });
    await vi.advanceTimersByTimeAsync(700);
    expect(writes().map((c) => c.url).sort()).toEqual(["/api/admin/content/contact", "/api/admin/content/routes"]);
  });

  it("deletes a single lead by reference", async () => {
    const store = await setup();
    const data = store.getSnapshot().data!;
    expect(await store.setData({ ...data, enquiries: data.enquiries.filter((e) => e.id !== "BTH-2") })).toBe(true);
    expect(writes()).toEqual([{ url: "/api/admin/leads/enquiries/BTH-2", method: "DELETE", body: undefined }]);
  });

  it("bulk-deletes only the leads the admin saw (clear all)", async () => {
    const store = await setup();
    const data = store.getSnapshot().data!;
    await store.setData({ ...data, enquiries: [] });
    expect(writes()).toEqual([
      { url: "/api/admin/leads/enquiries", method: "DELETE", body: { refs: ["BTH-1", "BTH-2", "BTH-3"] } },
    ]);
  });

  it("PATCHes lead status changes", async () => {
    const store = await setup();
    const data = store.getSnapshot().data!;
    await store.setData({ ...data, enquiries: data.enquiries.map((e) => (e.id === "BTH-3" ? { ...e, status: "Confirmed" } : e)) });
    expect(writes()).toEqual([{ url: "/api/admin/leads/enquiries/BTH-3", method: "PATCH", body: { status: "Confirmed" } }]);
  });

  it("reports failures, resolves false and re-syncs from the server", async () => {
    const store = await setup();
    responder = (call) =>
      call.method === "PUT"
        ? Response.json({ error: "Duplicate car slug" }, { status: 400 })
        : Response.json(leadsData());
    const data = store.getSnapshot().data!;
    const result = store.setData({ ...data, cars: [...data.cars, { ...data.cars[0] }] });
    await vi.advanceTimersByTimeAsync(700);
    expect(await result).toBe(false);
    expect(store.getSnapshot().error).toBe("Could not save changes: Duplicate car slug");
    await vi.advanceTimersByTimeAsync(0);
    expect(calls.some((c) => c.url === "/api/admin/data")).toBe(true); // reloaded
    await vi.advanceTimersByTimeAsync(5000);
    expect(store.getSnapshot().error).toBeNull(); // transient
  });

  it("marks the session unauthorized on 401", async () => {
    const store = await setup();
    responder = () => Response.json({ error: "expired" }, { status: 401 });
    const data = store.getSnapshot().data!;
    await store.setData({ ...data, enquiries: [] });
    expect(store.getSnapshot().status).toBe("unauthorized");
  });

  it("flushAll sends pending edits immediately", async () => {
    const store = await setup();
    const data = store.getSnapshot().data!;
    void store.setData({ ...data, routes: ["Only"] });
    await store.flushAll();
    expect(writes()).toEqual([{ url: "/api/admin/content/routes", method: "PUT", body: ["Only"] }]);
  });

  it("resetContent drops queued edits and applies server defaults", async () => {
    const store = await setup();
    const data = store.getSnapshot().data!;
    const pending = store.setData({ ...data, routes: ["Will be discarded"] });
    responder = (call) => (call.url === "/api/admin/content/reset" ? Response.json({ ...DEFAULT_SITE_DATA, routes: ["Default"] }) : Response.json({}));
    expect(await store.resetContent()).toBe(true);
    expect(await pending).toBe(false);
    await vi.advanceTimersByTimeAsync(1000);
    expect(writes().map((c) => c.url)).toEqual(["/api/admin/content/reset"]);
    expect(store.getSnapshot().data?.routes).toEqual(["Default"]);
    expect(store.getSnapshot().data?.enquiries).toHaveLength(3); // leads untouched
  });

  it("a background reload keeps unsaved local edits", async () => {
    const store = await setup();
    const data = store.getSnapshot().data!;
    void store.setData({ ...data, routes: ["Typing…"] });
    await store.load(true); // e.g. tab became visible again
    expect(store.getSnapshot().data?.routes).toEqual(["Typing…"]);
  });

  it("clear() resets state (logout)", async () => {
    const store = await setup();
    store.clear();
    expect(store.getSnapshot()).toMatchObject({ data: null, status: "idle" });
  });
});
