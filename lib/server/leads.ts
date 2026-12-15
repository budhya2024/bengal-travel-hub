import "server-only";
import { randomInt } from "node:crypto";
import { desc, eq, inArray } from "drizzle-orm";
import { getDb, tables as t } from "@/lib/server/db";
import type {
  ContactMessageRecord,
  EnquiryRecord,
  LeadKind,
  SubscriberRecord,
} from "@/lib/siteData";

const UNIQUE_VIOLATION = "23505";

function isUniqueViolation(err: unknown, constraint?: string): boolean {
  const e = err as { code?: string; constraint?: string; cause?: { code?: string; constraint?: string } };
  const code = e?.code ?? e?.cause?.code;
  const name = e?.constraint ?? e?.cause?.constraint;
  return code === UNIQUE_VIOLATION && (!constraint || name === constraint);
}

const makeRef = (prefix: string) => `${prefix}-${randomInt(100000, 1000000)}`;

/** Inserts with a fresh human-friendly reference, retrying on the rare collision. */
async function withUniqueRef<T>(prefix: string, refConstraint: string, insert: (ref: string) => Promise<T>): Promise<T> {
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      return await insert(makeRef(prefix));
    } catch (err) {
      if (!isUniqueViolation(err, refConstraint)) throw err;
    }
  }
  // Extremely unlikely: widen the reference space.
  return insert(`${prefix}-${Date.now().toString(36).toUpperCase()}`);
}

// ── Mapping ──────────────────────────────────────────────────────────────────

const toEnquiry = (r: typeof t.enquiries.$inferSelect): EnquiryRecord => ({
  id: r.ref,
  source: r.source,
  fullName: r.fullName,
  phone: r.phone,
  carSlug: r.carSlug ?? undefined,
  carName: r.carName,
  pickupDate: r.pickupDate,
  pickupLocation: r.pickupLocation,
  status: r.status,
  createdAt: r.createdAt.toISOString(),
});

const toContact = (r: typeof t.contactMessages.$inferSelect): ContactMessageRecord => ({
  id: r.ref,
  fullName: r.fullName,
  phone: r.phone,
  email: r.email,
  subject: r.subject,
  message: r.message,
  status: r.status,
  createdAt: r.createdAt.toISOString(),
});

const toSubscriber = (r: typeof t.subscribers.$inferSelect): SubscriberRecord => ({
  id: r.ref,
  email: r.email,
  source: r.source,
  status: r.status,
  createdAt: r.createdAt.toISOString(),
});

// ── Create (public) ──────────────────────────────────────────────────────────

export async function createEnquiry(
  input: Omit<EnquiryRecord, "id" | "status" | "createdAt">
): Promise<EnquiryRecord> {
  const db = getDb();
  const row = await withUniqueRef("BTH", "enquiries_ref_idx", async (ref) => {
    const [inserted] = await db
      .insert(t.enquiries)
      .values({ ref, ...input, carSlug: input.carSlug || null })
      .returning();
    return inserted;
  });
  return toEnquiry(row);
}

export async function createContactMessage(
  input: Omit<ContactMessageRecord, "id" | "status" | "createdAt">
): Promise<ContactMessageRecord> {
  const db = getDb();
  const row = await withUniqueRef("MSG", "contact_messages_ref_idx", async (ref) => {
    const [inserted] = await db.insert(t.contactMessages).values({ ref, ...input }).returning();
    return inserted;
  });
  return toContact(row);
}

/**
 * Subscribes an email. Idempotent: an existing address is re-activated
 * instead of failing, so the response never reveals whether it existed.
 */
export async function upsertSubscriber(
  email: string,
  source: SubscriberRecord["source"]
): Promise<{ record: SubscriberRecord; isNew: boolean }> {
  const db = getDb();
  const existing = await db.select().from(t.subscribers).where(eq(t.subscribers.email, email)).limit(1);
  if (existing[0]) {
    const [updated] = await db
      .update(t.subscribers)
      .set({ status: "Subscribed" })
      .where(eq(t.subscribers.id, existing[0].id))
      .returning();
    return { record: toSubscriber(updated), isNew: false };
  }
  try {
    const row = await withUniqueRef("SUB", "subscribers_ref_idx", async (ref) => {
      const [inserted] = await db.insert(t.subscribers).values({ ref, email, source }).returning();
      return inserted;
    });
    return { record: toSubscriber(row), isNew: true };
  } catch (err) {
    // Two concurrent requests for the same email: the other one won.
    if (isUniqueViolation(err, "subscribers_email_idx")) return upsertSubscriber(email, source);
    throw err;
  }
}

// ── Admin ────────────────────────────────────────────────────────────────────

export async function listLeads(): Promise<{
  enquiries: EnquiryRecord[];
  contactMessages: ContactMessageRecord[];
  subscribers: SubscriberRecord[];
}> {
  const db = getDb();
  const [enq, msgs, subs] = await Promise.all([
    db.select().from(t.enquiries).orderBy(desc(t.enquiries.createdAt), desc(t.enquiries.id)),
    db.select().from(t.contactMessages).orderBy(desc(t.contactMessages.createdAt), desc(t.contactMessages.id)),
    db.select().from(t.subscribers).orderBy(desc(t.subscribers.createdAt), desc(t.subscribers.id)),
  ]);
  return { enquiries: enq.map(toEnquiry), contactMessages: msgs.map(toContact), subscribers: subs.map(toSubscriber) };
}

const leadTables = {
  enquiries: t.enquiries,
  contactMessages: t.contactMessages,
  subscribers: t.subscribers,
} as const;

/** Returns false when the lead does not exist. */
export async function updateLeadStatus(kind: LeadKind, ref: string, status: string): Promise<boolean> {
  const db = getDb();
  const table = leadTables[kind];
  const rows = await db
    .update(table)
    // Status values are validated per kind by the route before reaching here.
    .set({ status } as never)
    .where(eq(table.ref, ref))
    .returning({ ref: table.ref });
  return rows.length > 0;
}

export async function deleteLeads(kind: LeadKind, refs: string[]): Promise<number> {
  if (refs.length === 0) return 0;
  const db = getDb();
  const table = leadTables[kind];
  const rows = await db.delete(table).where(inArray(table.ref, refs)).returning({ ref: table.ref });
  return rows.length;
}
