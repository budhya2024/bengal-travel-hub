import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { CarImage, FuelType, TransmissionType } from "@/lib/cars";
import type { BlogPost } from "@/lib/blog";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ── Content ──────────────────────────────────────────────────────────────────

export const cars = pgTable(
  "cars",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    position: integer("position").notNull().default(0),
    name: text("name").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    seatingCapacity: text("seating_capacity").notNull(),
    fuelType: text("fuel_type").$type<FuelType>().notNull(),
    transmission: text("transmission").$type<TransmissionType>().notNull(),
    keyFeatures: jsonb("key_features").$type<string[]>().notNull().default([]),
    allFeatures: jsonb("all_features").$type<string[]>().notNull().default([]),
    whyChoose: jsonb("why_choose").$type<{ title: string; description: string }[]>(),
    description: text("description").notNull().default(""),
    images: jsonb("images").$type<CarImage[]>().notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    isPopular: boolean("is_popular").notNull().default(false),
    ...timestamps,
  },
  (t) => [uniqueIndex("cars_slug_idx").on(t.slug)]
);

export const blogPosts = pgTable(
  "blog_posts",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    position: integer("position").notNull().default(0),
    title: text("title").notNull(),
    category: text("category").notNull(),
    publishedAt: text("published_at").notNull(),
    readTime: text("read_time").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),
    status: text("status").$type<"Published" | "Draft">().notNull().default("Published"),
    image: jsonb("image").$type<BlogPost["image"]>().notNull(),
    sections: jsonb("sections").$type<BlogPost["sections"]>().notNull().default([]),
    ...timestamps,
  },
  (t) => [uniqueIndex("blog_posts_slug_idx").on(t.slug), index("blog_posts_status_idx").on(t.status)]
);

export const services = pgTable("services", {
  id: text("id").primaryKey(),
  position: integer("position").notNull().default(0),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
});

export const processSteps = pgTable("process_steps", {
  id: serial("id").primaryKey(),
  position: integer("position").notNull().default(0),
  step: text("step").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
});

export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  position: integer("position").notNull().default(0),
  name: text("name").notNull(),
});

export const trustStats = pgTable("trust_stats", {
  id: serial("id").primaryKey(),
  position: integer("position").notNull().default(0),
  value: text("value").notNull(),
  label: text("label").notNull(),
});

export const faqs = pgTable("faqs", {
  id: text("id").primaryKey(),
  position: integer("position").notNull().default(0),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
});

/** Singleton documents: "about", "contact", "policies". */
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

// ── Leads ────────────────────────────────────────────────────────────────────

export const enquiries = pgTable(
  "enquiries",
  {
    id: serial("id").primaryKey(),
    ref: text("ref").notNull(),
    source: text("source").$type<"Hero" | "Modal" | "Car Details">().notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    carSlug: text("car_slug"),
    carName: text("car_name").notNull(),
    pickupDate: text("pickup_date").notNull(),
    pickupLocation: text("pickup_location").notNull(),
    status: text("status").$type<"New" | "Contacted" | "Confirmed">().notNull().default("New"),
    ...timestamps,
  },
  (t) => [uniqueIndex("enquiries_ref_idx").on(t.ref), index("enquiries_created_idx").on(t.createdAt)]
);

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: serial("id").primaryKey(),
    ref: text("ref").notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    email: text("email").notNull().default(""),
    subject: text("subject").notNull().default(""),
    message: text("message").notNull(),
    status: text("status").$type<"New" | "Replied">().notNull().default("New"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("contact_messages_ref_idx").on(t.ref),
    index("contact_messages_created_idx").on(t.createdAt),
  ]
);

export const subscribers = pgTable(
  "subscribers",
  {
    id: serial("id").primaryKey(),
    ref: text("ref").notNull(),
    email: text("email").notNull(),
    source: text("source").$type<"Footer" | "Blog">().notNull(),
    status: text("status").$type<"Subscribed" | "Unsubscribed">().notNull().default("Subscribed"),
    ...timestamps,
  },
  (t) => [uniqueIndex("subscribers_ref_idx").on(t.ref), uniqueIndex("subscribers_email_idx").on(t.email)]
);

// ── Uploaded images ──────────────────────────────────────────────────────────

/**
 * One row per image uploaded to the storage provider. Keeps the provider's file
 * id (ImageKit) / object key (R2) so the file can be deleted reliably when the
 * content stops using it.
 */
export const uploadedImages = pgTable(
  "uploaded_images",
  {
    id: serial("id").primaryKey(),
    url: text("url").notNull(),
    provider: text("provider").$type<"imagekit" | "r2">().notNull(),
    fileKey: text("file_key").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("uploaded_images_url_idx").on(t.url)]
);

// ── Admin auth ───────────────────────────────────────────────────────────────

export const adminUsers = pgTable(
  "admin_users",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    ...timestamps,
  },
  (t) => [uniqueIndex("admin_users_email_idx").on(t.email)]
);

/** One-time password reset links. Only the SHA-256 of the token is stored. */
export const adminPasswordResets = pgTable(
  "admin_password_resets",
  {
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    ip: text("ip"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("admin_password_resets_user_idx").on(t.userId)]
);

export const adminSessions = pgTable(
  "admin_sessions",
  {
    /** SHA-256 of the session token; the raw token only lives in the cookie. */
    id: text("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    userAgent: text("user_agent"),
    ip: text("ip"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("admin_sessions_user_idx").on(t.userId), index("admin_sessions_expires_idx").on(t.expiresAt)]
);
