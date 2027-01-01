import { afterEach, describe, expect, it, vi } from "vitest";
import { withEnv } from "../helpers/env";
import type { ContactMessageRecord, EnquiryRecord } from "@/lib/siteData";

const PROD = {
  NODE_ENV: "production",
  IMAGE_PROVIDER: "imagekit",
  IMAGEKIT_PRIVATE_KEY: "k",
  IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/x",
  SMTP_HOST: "smtp.example.com",
  SMTP_PORT: "465",
  SMTP_SECURE: "true",
  SMTP_USER: "user",
  SMTP_PASS: "pass",
  MAIL_FROM: "Hub <no-reply@hub.test>",
  ADMIN_NOTIFY_EMAIL: "ops@hub.test, owner@hub.test",
  SITE_URL: "https://hub.test/",
};

const enquiry: EnquiryRecord = {
  id: "BTH-123456",
  source: "Hero",
  fullName: "Riya <script>alert(1)</script>",
  phone: "9830012345",
  carName: "Honda City",
  pickupDate: "2026-12-20",
  pickupLocation: "Airport\r\nBcc: victim@evil.test",
  createdAt: new Date().toISOString(),
};

const message: ContactMessageRecord = {
  id: "MSG-654321",
  fullName: "Dev",
  phone: "9830012345",
  email: "dev@customer.test",
  subject: "Hello\r\nBcc: victim@evil.test",
  message: "Need a 7 seater",
  createdAt: new Date().toISOString(),
};

async function loadMailer(env: Record<string, string>, sendImpl?: () => Promise<unknown>) {
  withEnv(env);
  const sendMail = vi.fn<(mail: Record<string, unknown>) => Promise<unknown>>(sendImpl ?? (async () => ({ messageId: "x" })));
  const createTransport = vi.fn(() => ({ sendMail }));
  vi.doMock("nodemailer", () => ({ default: { createTransport } }));
  const mailer = await import("@/lib/server/mailer");
  return { mailer, sendMail, createTransport };
}

afterEach(() => {
  vi.doUnmock("nodemailer");
  vi.doUnmock("resend");
});

async function loadResendMailer(env: Record<string, string>, result: { data?: unknown; error?: unknown } = { data: { id: "em_1" } }) {
  withEnv(env);
  const sendEmail = vi.fn<(payload: Record<string, unknown>) => Promise<unknown>>(async () => ({ data: null, error: null, ...result }));
  const keys: string[] = [];
  vi.doMock("resend", () => ({
    Resend: class {
      emails = { send: sendEmail };
      constructor(key: string) {
        keys.push(key);
      }
    },
  }));
  const createTransport = vi.fn();
  vi.doMock("nodemailer", () => ({ default: { createTransport } }));
  const mailer = await import("@/lib/server/mailer");
  return { mailer, sendEmail, keys, createTransport };
}

const RESEND_PROD = {
  NODE_ENV: "production",
  IMAGE_PROVIDER: "imagekit",
  IMAGEKIT_PRIVATE_KEY: "k",
  IMAGEKIT_URL_ENDPOINT: "https://ik.imagekit.io/x",
  RESEND_API_KEY: "re_test_key",
  MAIL_FROM: "Hub <no-reply@hub.test>",
  ADMIN_NOTIFY_EMAIL: "ops@hub.test",
};

describe("mailer via Resend", () => {
  it("uses Resend when RESEND_API_KEY is set (no SMTP needed)", async () => {
    const { mailer, sendEmail, keys, createTransport } = await loadResendMailer(RESEND_PROD);
    await mailer.notifyNewEnquiry(enquiry);
    expect(keys).toEqual(["re_test_key"]);
    expect(createTransport).not.toHaveBeenCalled();
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "Hub <no-reply@hub.test>",
        to: ["ops@hub.test"],
        subject: "New booking enquiry BTH-123456 — Honda City",
        html: expect.stringContaining("&lt;script&gt;"),
        text: expect.stringContaining("Pickup location"),
      })
    );
  });

  it("passes reply-to and sends the customer acknowledgement", async () => {
    const { mailer, sendEmail } = await loadResendMailer(RESEND_PROD);
    await mailer.notifyNewContactMessage(message);
    expect(sendEmail).toHaveBeenCalledTimes(2);
    const [desk, customer] = sendEmail.mock.calls.map((c) => c[0]);
    expect(desk.replyTo).toBe("dev@customer.test");
    expect(customer.to).toEqual(["dev@customer.test"]);
  });

  it("logs Resend API errors without throwing", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { mailer } = await loadResendMailer(RESEND_PROD, { data: null, error: { name: "validation_error", message: "domain not verified" } });
    await expect(mailer.notifyNewEnquiry(enquiry)).resolves.toBeUndefined();
    expect(String(error.mock.calls[0][1])).toContain("domain not verified");
  });

  it("MAIL_PROVIDER=smtp overrides a present Resend key", async () => {
    const { mailer, sendEmail, createTransport } = await loadResendMailer({
      ...RESEND_PROD,
      MAIL_PROVIDER: "smtp",
      SMTP_HOST: "smtp.example.com",
      SMTP_USER: "u",
      SMTP_PASS: "p",
    });
    createTransport.mockReturnValue({ sendMail: vi.fn(async () => ({ messageId: "x" })) });
    await mailer.notifyNewEnquiry(enquiry);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(createTransport).toHaveBeenCalled();
  });

  it("is still off in development", async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const { mailer, sendEmail } = await loadResendMailer({ ...RESEND_PROD, NODE_ENV: "development" });
    await mailer.notifyNewEnquiry(enquiry);
    expect(sendEmail).not.toHaveBeenCalled();
  });
});

describe("mailer in development", () => {
  it("never sends; logs instead", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const { mailer, createTransport, sendMail } = await loadMailer({ NODE_ENV: "development" });
    await mailer.notifyNewEnquiry(enquiry);
    await mailer.notifyNewContactMessage(message);
    expect(createTransport).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(expect.stringContaining("Email delivery disabled outside production"));
  });
});

describe("mailer in production", () => {
  it("configures SMTP from env", async () => {
    const { mailer, createTransport } = await loadMailer(PROD);
    await mailer.notifyNewEnquiry(enquiry);
    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ host: "smtp.example.com", port: 465, secure: true, auth: { user: "user", pass: "pass" } })
    );
  });

  it("emails the travel desk about a new enquiry, safely escaped", async () => {
    const { mailer, sendMail } = await loadMailer(PROD);
    await mailer.notifyNewEnquiry(enquiry);
    expect(sendMail).toHaveBeenCalledTimes(1);
    const mail = sendMail.mock.calls[0][0] as Record<string, string | string[]>;
    expect(mail.to).toEqual(["ops@hub.test", "owner@hub.test"]);
    expect(mail.from).toBe("Hub <no-reply@hub.test>");
    expect(mail.subject).toBe("New booking enquiry BTH-123456 — Honda City");
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&lt;script&gt;");
    expect(mail.text).toContain("Pickup location: Airport");
    expect(mail.html).toContain('href="https://hub.test/admin"');
  });

  it("sends the desk notification + a customer acknowledgement for contact messages", async () => {
    const { mailer, sendMail } = await loadMailer(PROD);
    await mailer.notifyNewContactMessage(message);
    expect(sendMail).toHaveBeenCalledTimes(2);
    const [admin, customer] = sendMail.mock.calls.map((c) => c[0] as Record<string, unknown>);
    expect(admin.replyTo).toBe("dev@customer.test");
    expect(String(admin.subject)).not.toMatch(/[\r\n]/); // no header injection
    expect(customer.to).toBe("dev@customer.test");
    expect(String(customer.subject)).toContain("MSG-654321");
  });

  it("skips the customer acknowledgement when no email was given", async () => {
    const { mailer, sendMail } = await loadMailer(PROD);
    await mailer.notifyNewContactMessage({ ...message, email: "" });
    expect(sendMail).toHaveBeenCalledTimes(1);
  });

  it("never throws when SMTP fails (lead is already saved)", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { mailer } = await loadMailer(PROD, async () => Promise.reject(new Error("ECONNREFUSED")));
    await expect(mailer.notifyNewEnquiry(enquiry)).resolves.toBeUndefined();
    expect(error).toHaveBeenCalledWith(expect.stringContaining("[mail] Failed to send"), expect.any(Error));
  });
});

describe("password reset email", () => {
  it("development: logs the link instead of sending", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const { mailer, sendEmail } = await loadResendMailer({ ...RESEND_PROD, NODE_ENV: "development" });
    await mailer.sendPasswordResetEmail("owner@hub.test", "https://hub.test/admin/reset-password#token=abc", 30);
    expect(sendEmail).not.toHaveBeenCalled();
    expect(String(info.mock.calls[0][0])).toContain("#token=abc");
  });

  it("production: sends the link to the admin", async () => {
    const { mailer, sendEmail } = await loadResendMailer(RESEND_PROD);
    await mailer.sendPasswordResetEmail("owner@hub.test", "https://hub.test/admin/reset-password#token=abc", 30);
    expect(sendEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: ["owner@hub.test"],
        subject: "Reset your admin password — Bengal Traveller Hub",
        text: expect.stringContaining("https://hub.test/admin/reset-password#token=abc"),
        html: expect.stringContaining('href="https://hub.test/admin/reset-password#token=abc"'),
      })
    );
  });
});
