import { z } from "zod";
import type { ContentSection } from "@/lib/siteData";
import { MIN_PASSWORD_LENGTH } from "@/lib/validation";

/*
 * Request validation for every API route.
 *
 * Content schemas are intentionally lenient about *empty* strings: the admin
 * dashboard auto-saves while the admin is typing, so a field can be briefly
 * empty. They are strict about structure, types, sizes and unsafe URLs.
 */

const text = (max: number) => z.string().max(max, `Must be at most ${max} characters`);
const requiredText = (max: number, label = "This field") =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} must be at most ${max} characters`);

const slug = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers and dashes");

/** Images must be site-relative paths or http(s) URLs; data:/javascript: URLs are rejected. */
const imageSrc = z
  .string()
  .trim()
  .min(1, "Image URL is required")
  .max(2048)
  .refine((v) => (v.startsWith("/") && !v.startsWith("//")) || /^https?:\/\//i.test(v), {
    message: "Image must be an uploaded image URL or a site path",
  });

const titleDesc = z.object({ title: text(200), description: text(2000) });

// ── Content sections ─────────────────────────────────────────────────────────

export const carSchema = z.object({
  slug,
  name: requiredText(120, "Car name"),
  subtitle: text(160),
  seatingCapacity: text(40),
  fuelType: z.enum(["Petrol", "Diesel", "Electric"]),
  transmission: z.enum(["Automatic", "Manual"]),
  keyFeatures: z.array(text(80)).max(30),
  allFeatures: z.array(text(120)).max(60),
  whyChoose: z.array(titleDesc).max(20).optional(),
  description: text(5000),
  images: z.array(z.object({ src: imageSrc, alt: text(300), label: text(100) })).max(20),
  isActive: z.boolean().optional(),
  isPopular: z.boolean().optional(),
});

export const blogPostSchema = z.object({
  slug,
  title: requiredText(200, "Title"),
  category: text(80),
  publishedAt: text(60),
  readTime: text(40),
  excerpt: text(1000),
  tags: z.array(text(60)).max(30).optional(),
  metaTitle: text(200).optional(),
  metaDescription: text(400).optional(),
  status: z.enum(["Published", "Draft"]).optional(),
  image: z.object({ src: imageSrc, alt: text(300) }),
  sections: z
    .array(z.object({ heading: text(200).optional(), paragraphs: z.array(text(20000)).max(200) }))
    .max(100),
});

const uniqueBy = <T>(key: (item: T) => string, label: string) => (list: T[], ctx: z.RefinementCtx) => {
  const seen = new Set<string>();
  for (const item of list) {
    const k = key(item);
    if (seen.has(k)) {
      ctx.addIssue({ code: "custom", message: `Duplicate ${label} "${k}"` });
      return;
    }
    seen.add(k);
  }
};

const policyPage = z.object({ title: text(200), description: text(1000), updatedAt: text(40) });

const policySection = z.object({
  id: requiredText(120),
  title: text(300),
  description: text(20000),
  points: z.array(text(2000)).max(50).optional(),
});

export const contentSchemas = {
  cars: z.array(carSchema).max(200).superRefine(uniqueBy((c) => c.slug, "car slug")),
  blogPosts: z.array(blogPostSchema).max(500).superRefine(uniqueBy((p) => p.slug, "post slug")),
  services: z
    .array(z.object({ id: requiredText(120), title: text(200), description: text(1000) }))
    .max(50)
    .superRefine(uniqueBy((s) => s.id, "service id")),
  processSteps: z.array(z.object({ step: text(40), title: text(200), description: text(1000) })).max(20),
  routes: z.array(text(100)).max(300),
  trustStats: z.array(z.object({ value: text(20), label: text(80) })).max(20),
  faqs: z
    .array(z.object({ id: requiredText(120), question: text(500), answer: text(5000) }))
    .max(100)
    .superRefine(uniqueBy((f) => f.id, "FAQ id")),
  about: z.object({
    tagline: text(120),
    heading: text(300),
    paragraph1: text(3000),
    paragraph2: text(3000),
    pillarsHeading: text(300),
    pillarsDescription: text(1000),
    pillars: z.array(titleDesc).max(12),
    whyChooseTagline: text(120),
    whyChooseHeading: text(300),
    whyChooseDescription: text(1000),
    whyChooseItems: z.array(titleDesc).max(12),
  }),
  contact: z.object({
    tagline: text(120),
    heading: text(300),
    description: text(1000),
    address: text(300),
    phone: text(40),
    email: text(200),
    supportHours: text(120),
    mapQuery: text(300),
  }),
  policies: z.object({
    pages: z.object({ privacy: policyPage, terms: policyPage, payment: policyPage }),
    privacy: z.array(policySection).max(50),
    terms: z.array(policySection).max(50),
    payment: z.array(policySection).max(50),
  }),
} satisfies Record<ContentSection, z.ZodType>;

// ── Public submissions ───────────────────────────────────────────────────────

const phone = z
  .string()
  .trim()
  .regex(/^\d{10}$/, "Enter a valid 10-digit phone number");

const email = z.string().trim().toLowerCase().max(254).email("Enter a valid email address");

const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Pickup date must be a valid date")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v) return false;
    const now = Date.now();
    const dayMs = 86_400_000;
    // Allow "today" in any timezone (−1 day slack) up to two years ahead.
    return d.getTime() >= now - 2 * dayMs && d.getTime() <= now + 730 * dayMs;
  }, "Pickup date must be today or a future date");

export const enquirySubmissionSchema = z.object({
  source: z.enum(["Hero", "Modal", "Car Details"]),
  fullName: requiredText(100, "Full name"),
  phone,
  carSlug: z.string().trim().max(120).optional().default(""),
  pickupDate: isoDate,
  pickupLocation: requiredText(200, "Pickup location"),
});

export const contactSubmissionSchema = z.object({
  fullName: requiredText(100, "Full name"),
  phone,
  email: z.union([z.literal(""), email]).optional().default(""),
  subject: z.string().trim().max(150).optional().default(""),
  message: requiredText(3000, "Message"),
});

export const subscribeSchema = z.object({
  email,
  source: z.enum(["Footer", "Blog"]).default("Footer"),
});

// ── Admin ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254),
  password: z.string().min(1).max(200),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address")),
});

const resetToken = z.string().trim().min(20, "This reset link is invalid.").max(200, "This reset link is invalid.");

/** Without a password: only checks that the link still works. */
export const resetPasswordSchema = z.object({
  token: resetToken,
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
    .max(200)
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required").max(200),
  newPassword: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
    .max(200),
});

export const leadStatusSchemas = {
  enquiries: z.object({ status: z.enum(["New", "Contacted", "Confirmed"]) }),
  contactMessages: z.object({ status: z.enum(["New", "Replied"]) }),
  subscribers: z.object({ status: z.enum(["Subscribed", "Unsubscribed"]) }),
} as const;

/** Featurable settings: empty widgetId turns real reviews off; apiKey is optional (empty keeps the saved one). */
export const reviewSettingsSchema = z.object({
  widgetId: z
    .string()
    .trim()
    .max(64)
    .refine((v) => v === "" || /^[A-Za-z0-9-]{8,64}$/.test(v), "Enter the widget ID from Featurable (letters, numbers and dashes)"),
  apiKey: z
    .string()
    .trim()
    .max(256)
    .refine((v) => v === "" || /^\S{8,256}$/.test(v), "Enter the API key from Featurable, or leave it empty")
    .optional(),
  removeApiKey: z.boolean().optional(),
});

export const bulkDeleteSchema = z.object({
  refs: z.array(z.string().trim().min(1).max(40)).min(1).max(5000),
});

const FIELD_LABELS: Record<string, string> = {
  seatingCapacity: "Seating",
  keyFeatures: "Key features",
  allFeatures: "All features",
  whyChoose: "Why choose",
  src: "Image",
  alt: "Alt text",
};

/** "images.2.alt" → "Images 3 › Alt text"; a leading list index is dropped (the item is the one being edited). */
function fieldLabel(path: readonly PropertyKey[]): string {
  const parts: string[] = [];
  path.forEach((key, i) => {
    if (typeof key === "number") {
      if (i > 0 && parts.length) parts[parts.length - 1] += ` ${key + 1}`;
      return;
    }
    const name = String(key);
    const label = FIELD_LABELS[name] ?? name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
    parts.push(label.charAt(0).toUpperCase() + label.slice(1));
  });
  return parts.join(" › ");
}

/** First human-readable message from a Zod error, naming the field when the message doesn't. */
export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "Invalid request";
  const label = fieldLabel(issue.path);
  const generic = /^(Invalid|Must |Too (big|small)|Expected)/.test(issue.message);
  return label && generic ? `${label}: ${issue.message}` : issue.message;
}
