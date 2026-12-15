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

afterEach(() => vi.doUnmock("nodemailer"));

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
