import { beforeEach, describe, expect, it } from "vitest";
import {
  createContactMessage,
  createEnquiry,
  deleteLeads,
  listLeads,
  updateLeadStatus,
  upsertSubscriber,
} from "@/lib/server/leads";
import { truncateAll } from "../helpers/db";

const enquiryInput = {
  source: "Hero" as const,
  fullName: "Ananya",
  phone: "9830012345",
  carName: "Honda City",
  carSlug: "honda-city",
  pickupDate: "2026-12-20",
  pickupLocation: "Airport",
};
const contactInput = { fullName: "Dev", phone: "9830012345", email: "d@x.co", subject: "Hi", message: "Hello" };

beforeEach(async () => {
  await truncateAll();
});

describe("leads", () => {
  it("createEnquiry returns a BTH ref, status New and ISO createdAt", async () => {
    const e = await createEnquiry(enquiryInput);
    expect(e.id).toMatch(/^BTH-\d{6}$/);
    expect(e.status).toBe("New");
    expect(new Date(e.createdAt).toISOString()).toBe(e.createdAt);
    expect(e).toMatchObject({ fullName: "Ananya", carSlug: "honda-city" });
  });

  it("createContactMessage returns an MSG ref", async () => {
    const m = await createContactMessage(contactInput);
    expect(m.id).toMatch(/^MSG-\d{6}$/);
    expect(m.status).toBe("New");
  });

  it("refs are unique across many inserts", async () => {
    const refs = await Promise.all(Array.from({ length: 40 }, () => createEnquiry(enquiryInput).then((e) => e.id)));
    expect(new Set(refs).size).toBe(40);
  });

  it("upsertSubscriber is idempotent and reactivates unsubscribed emails", async () => {
    const first = await upsertSubscriber("a@x.co", "Footer");
    const again = await upsertSubscriber("a@x.co", "Blog");
    expect(first.isNew).toBe(true);
    expect(again.isNew).toBe(false);
    expect(again.record.id).toBe(first.record.id);
    expect(first.record.id).toMatch(/^SUB-\d{6}$/);
    await updateLeadStatus("subscribers", first.record.id, "Unsubscribed");
    const back = await upsertSubscriber("a@x.co", "Footer");
    expect(back.record.status).toBe("Subscribed");
    expect((await listLeads()).subscribers).toHaveLength(1);
  });

  it("concurrent subscribes for the same email create one row", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => upsertSubscriber("race@x.co", "Footer")));
    expect(new Set(results.map((r) => r.record.id)).size).toBe(1);
    expect((await listLeads()).subscribers).toHaveLength(1);
  });

  it("listLeads returns newest first for each kind", async () => {
    const a = await createEnquiry(enquiryInput);
    await new Promise((r) => setTimeout(r, 5));
    const b = await createEnquiry({ ...enquiryInput, fullName: "Second" });
    await createContactMessage(contactInput);
    const leads = await listLeads();
    expect(leads.enquiries.map((e) => e.id)).toEqual([b.id, a.id]);
    expect(leads.contactMessages).toHaveLength(1);
  });

  it("updateLeadStatus updates existing and reports missing refs", async () => {
    const e = await createEnquiry(enquiryInput);
    expect(await updateLeadStatus("enquiries", e.id, "Confirmed")).toBe(true);
    expect((await listLeads()).enquiries[0].status).toBe("Confirmed");
    expect(await updateLeadStatus("enquiries", "BTH-000000", "Confirmed")).toBe(false);
  });

  it("deleteLeads removes only the listed refs of that kind", async () => {
    const [a, b, c] = await Promise.all([createEnquiry(enquiryInput), createEnquiry(enquiryInput), createEnquiry(enquiryInput)]);
    const m = await createContactMessage(contactInput);
    expect(await deleteLeads("enquiries", [a.id, b.id, "BTH-000000", m.id])).toBe(2);
    const leads = await listLeads();
    expect(leads.enquiries.map((e) => e.id)).toEqual([c.id]);
    expect(leads.contactMessages).toHaveLength(1);
  });
});
