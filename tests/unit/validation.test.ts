import { describe, expect, it } from "vitest";
import {
  blogPostSchema,
  bulkDeleteSchema,
  carSchema,
  changePasswordSchema,
  contactSubmissionSchema,
  contentSchemas,
  enquirySubmissionSchema,
  firstIssue,
  leadStatusSchemas,
  loginSchema,
  subscribeSchema,
} from "@/lib/server/validation";
import { CONTENT_SECTIONS, DEFAULT_SITE_DATA } from "@/lib/siteData";
import { defaultContent } from "@/lib/server/contentStore";

const isoDay = (offsetDays: number) => new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10);

const validEnquiry = {
  source: "Hero",
  fullName: "  Ananya Roy ",
  phone: "9830012345",
  carSlug: "honda-city",
  pickupDate: isoDay(3),
  pickupLocation: "Kolkata Airport",
};

const baseCar = {
  slug: "test-car",
  name: "Test Car",
  subtitle: "",
  seatingCapacity: "5 Seater",
  fuelType: "Petrol",
  transmission: "Manual",
  keyFeatures: ["AC"],
  allFeatures: ["AC"],
  description: "",
  images: [{ src: "/images/cars/honda-city-1.jpg", alt: "", label: "" }],
};

describe("enquirySubmissionSchema", () => {
  it("accepts a valid enquiry and trims text", () => {
    const parsed = enquirySubmissionSchema.parse(validEnquiry);
    expect(parsed.fullName).toBe("Ananya Roy");
    expect(parsed.carSlug).toBe("honda-city");
  });

  it("defaults carSlug to empty string", () => {
    const rest: Partial<typeof validEnquiry> = { ...validEnquiry };
    delete rest.carSlug;
    expect(enquirySubmissionSchema.parse(rest).carSlug).toBe("");
  });

  it.each([
    ["phone too short", { phone: "12345" }],
    ["phone with letters", { phone: "98300abcde" }],
    ["phone 11 digits", { phone: "98300123456" }],
    ["empty name", { fullName: "   " }],
    ["name too long", { fullName: "x".repeat(101) }],
    ["empty location", { pickupLocation: "" }],
    ["unknown source", { source: "Spam" }],
    ["bad date format", { pickupDate: "13-12-2026" }],
    ["impossible date", { pickupDate: "2026-02-30" }],
    ["past date", { pickupDate: "2020-01-01" }],
    ["too far in future", { pickupDate: isoDay(800) }],
  ])("rejects %s", (_label, patch) => {
    expect(enquirySubmissionSchema.safeParse({ ...validEnquiry, ...patch }).success).toBe(false);
  });

  it("accepts today", () => {
    expect(enquirySubmissionSchema.safeParse({ ...validEnquiry, pickupDate: isoDay(0) }).success).toBe(true);
  });
});

describe("contactSubmissionSchema", () => {
  const valid = { fullName: "Dev", phone: "9830012345", email: "dev@example.com", subject: "Hi", message: "Hello" };

  it("accepts valid input and lowercases email", () => {
    expect(contactSubmissionSchema.parse({ ...valid, email: "Dev@Example.COM" }).email).toBe("dev@example.com");
  });
  it("allows blank or missing email and subject", () => {
    expect(contactSubmissionSchema.parse({ ...valid, email: "" }).email).toBe("");
    const rest: Partial<typeof valid> = { ...valid };
    delete rest.email;
    delete rest.subject;
    expect(contactSubmissionSchema.parse(rest)).toMatchObject({ email: "", subject: "" });
  });
  it.each([
    ["invalid email", { email: "not-an-email" }],
    ["empty message", { message: "  " }],
    ["message too long", { message: "x".repeat(3001) }],
    ["subject too long", { subject: "x".repeat(151) }],
    ["bad phone", { phone: "123" }],
  ])("rejects %s", (_l, patch) => {
    expect(contactSubmissionSchema.safeParse({ ...valid, ...patch }).success).toBe(false);
  });
});

describe("subscribeSchema", () => {
  it("normalises email and defaults source", () => {
    expect(subscribeSchema.parse({ email: "  A@B.co " })).toEqual({ email: "a@b.co", source: "Footer" });
  });
  it("rejects invalid email / source", () => {
    expect(subscribeSchema.safeParse({ email: "a@b" }).success).toBe(false);
    expect(subscribeSchema.safeParse({ email: "a@b.co", source: "Other" }).success).toBe(false);
  });
});

describe("carSchema / content schemas", () => {
  it("accepts every default content section", () => {
    const content = defaultContent();
    for (const section of CONTENT_SECTIONS) {
      const result = contentSchemas[section].safeParse(content[section]);
      expect(result.success, `${section}: ${result.success ? "" : firstIssue(result.error)}`).toBe(true);
    }
  });

  it("accepts https and site-relative image URLs", () => {
    expect(carSchema.safeParse({ ...baseCar, images: [{ src: "https://ik.imagekit.io/x/a.jpg", alt: "", label: "" }] }).success).toBe(true);
  });

  it.each([
    ["data: URL", "data:image/png;base64,AAAA"],
    ["javascript: URL", "javascript:alert(1)"],
    ["protocol-relative URL", "//evil.example/a.png"],
    ["relative without slash", "images/a.png"],
  ])("rejects %s images", (_l, src) => {
    expect(carSchema.safeParse({ ...baseCar, images: [{ src, alt: "", label: "" }] }).success).toBe(false);
  });

  it.each([["UPPER"], ["with space"], ["trailing-"], ["-leading"], ["a--b"], [""]])("rejects slug %j", (slug) => {
    expect(carSchema.safeParse({ ...baseCar, slug }).success).toBe(false);
  });

  it("rejects unknown fuel/transmission and empty name", () => {
    expect(carSchema.safeParse({ ...baseCar, fuelType: "Hydrogen" }).success).toBe(false);
    expect(carSchema.safeParse({ ...baseCar, transmission: "CVT" }).success).toBe(false);
    expect(carSchema.safeParse({ ...baseCar, name: " " }).success).toBe(false);
  });

  it("rejects duplicate slugs / ids in collections", () => {
    expect(contentSchemas.cars.safeParse([baseCar, baseCar]).success).toBe(false);
    const faq = { id: "a", question: "q", answer: "a" };
    expect(contentSchemas.faqs.safeParse([faq, faq]).success).toBe(false);
    const svc = { id: "s", title: "t", description: "d" };
    expect(contentSchemas.services.safeParse([svc, svc]).success).toBe(false);
  });

  it("allows empty text while the admin is typing (auto-save)", () => {
    expect(contentSchemas.services.safeParse([{ id: "s", title: "", description: "" }]).success).toBe(true);
    expect(contentSchemas.contact.safeParse({ ...DEFAULT_SITE_DATA.contact, phone: "" }).success).toBe(true);
  });

  it("enforces size limits", () => {
    expect(contentSchemas.routes.safeParse(Array(301).fill("x")).success).toBe(false);
    expect(contentSchemas.routes.safeParse(["x".repeat(101)]).success).toBe(false);
  });

  it("strips unknown keys (mass-assignment safe)", () => {
    const parsed = carSchema.parse({ ...baseCar, id: 99, createdAt: "x" }) as Record<string, unknown>;
    expect(parsed.id).toBeUndefined();
    expect(parsed.createdAt).toBeUndefined();
  });

  it("validates blog post structure", () => {
    const post = DEFAULT_SITE_DATA.blogPosts[0];
    expect(blogPostSchema.safeParse(post).success).toBe(true);
    expect(blogPostSchema.safeParse({ ...post, status: "Archived" }).success).toBe(false);
    expect(blogPostSchema.safeParse({ ...post, image: { src: "data:x", alt: "" } }).success).toBe(false);
  });
});

describe("admin schemas", () => {
  it("login normalises email", () => {
    expect(loginSchema.parse({ email: " Admin@X.com ", password: "p" }).email).toBe("admin@x.com");
    expect(loginSchema.safeParse({ email: "a", password: "" }).success).toBe(false);
  });
  it("password change enforces minimum length", () => {
    expect(changePasswordSchema.safeParse({ currentPassword: "x", newPassword: "short" }).success).toBe(false);
    expect(changePasswordSchema.safeParse({ currentPassword: "x", newPassword: "long-enough" }).success).toBe(true);
  });
  it("lead status per kind", () => {
    expect(leadStatusSchemas.enquiries.safeParse({ status: "Confirmed" }).success).toBe(true);
    expect(leadStatusSchemas.enquiries.safeParse({ status: "Replied" }).success).toBe(false);
    expect(leadStatusSchemas.contactMessages.safeParse({ status: "Replied" }).success).toBe(true);
    expect(leadStatusSchemas.subscribers.safeParse({ status: "Unsubscribed" }).success).toBe(true);
  });
  it("bulk delete requires 1..5000 refs", () => {
    expect(bulkDeleteSchema.safeParse({ refs: [] }).success).toBe(false);
    expect(bulkDeleteSchema.safeParse({ refs: ["BTH-1"] }).success).toBe(true);
  });
  it("firstIssue returns a readable message", () => {
    const r = enquirySubmissionSchema.safeParse({ ...validEnquiry, phone: "1" });
    expect(r.success).toBe(false);
    if (!r.success) expect(firstIssue(r.error)).toBe("Enter a valid 10-digit phone number");
  });
  it("firstIssue names the field for generic messages", () => {
    const car = DEFAULT_SITE_DATA.cars[0];
    const issue = (value: unknown) => {
      const r = contentSchemas.cars.safeParse(value);
      expect(r.success).toBe(false);
      return r.success ? "" : firstIssue(r.error);
    };
    expect(issue([car, { ...car, slug: "x", seatingCapacity: "a".repeat(41) }])).toBe("Seating: Must be at most 40 characters");
    expect(issue([{ ...car, keyFeatures: ["ok", "b".repeat(81)] }])).toBe("Key features 2: Must be at most 80 characters");
    expect(issue([{ ...car, images: [car.images[0], { ...car.images[1], alt: "c".repeat(301) }] }])).toBe("Images 2 › Alt text: Must be at most 300 characters");
    // Messages that already name the field are left alone.
    expect(issue([{ ...car, name: " " }])).toBe("Car name is required");
  });
});
