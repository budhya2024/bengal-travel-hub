import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { Resend } from "resend";
import { getEnv, getMailProvider, isEmailEnabled } from "@/lib/server/env";
import type { ContactMessageRecord, EnquiryRecord } from "@/lib/siteData";

/*
 * Transactional email via Resend (RESEND_API_KEY) or any SMTP server.
 * Delivery is ON only when NODE_ENV=production; in development/test, messages
 * are logged to the console instead so local form testing never emails anyone.
 */

const globalForMail = globalThis as unknown as { __bthMailer?: Transporter; __bthResend?: Resend };

function getResend(): Resend {
  globalForMail.__bthResend ??= new Resend(getEnv().RESEND_API_KEY);
  return globalForMail.__bthResend;
}

function getTransport(): Transporter {
  if (!globalForMail.__bthMailer) {
    const env = getEnv();
    globalForMail.__bthMailer = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      pool: true,
      maxConnections: 3,
      connectionTimeout: 15_000,
      socketTimeout: 20_000,
    });
  }
  return globalForMail.__bthMailer;
}

export interface Mail {
  to: string | string[];
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

/**
 * Delivers one email through the configured provider. Throws on failure.
 * Ignores the production-only rule, so use it only for explicit sends
 * (e.g. the email:test script); lead notifications go through send().
 */
export async function deliver(mail: Mail): Promise<{ id?: string }> {
  const env = getEnv();
  if (!env.MAIL_FROM) throw new Error("MAIL_FROM is not set.");
  if (getMailProvider() === "resend") {
    const { data, error } = await getResend().emails.send({
      from: env.MAIL_FROM,
      to: [mail.to].flat(),
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      ...(mail.replyTo ? { replyTo: mail.replyTo } : {}),
    });
    if (error) throw new Error(`Resend: ${error.name}: ${error.message}`);
    return { id: data?.id };
  }
  const info = await getTransport().sendMail({ from: env.MAIL_FROM, ...mail });
  return { id: info.messageId };
}

async function send(mail: Mail): Promise<void> {
  if (!isEmailEnabled()) {
    console.info(`[mail:dev] Email delivery disabled outside production. Would send "${mail.subject}" to ${[mail.to].flat().join(", ")}`);
    return;
  }
  try {
    await deliver(mail);
  } catch (err) {
    // Never fail the user's request because of email; the lead is already saved.
    console.error(`[mail] Failed to send "${mail.subject}":`, err);
  }
}

function adminRecipients(): string[] {
  return (getEnv().ADMIN_NOTIFY_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Strip CR/LF so user input can never inject email headers via the subject. */
const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

function table(rows: [string, string][]): { text: string; html: string } {
  return {
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
    html: `<table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="color:#64748b;vertical-align:top;white-space:nowrap"><strong>${escapeHtml(k)}</strong></td><td style="color:#0f172a;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`
      )
      .join("")}</table>`,
  };
}

function layout(title: string, body: string): string {
  return `<div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;color:#0f172a">
  <div style="background:#172554;color:#fff;padding:16px 20px;font-size:16px;font-weight:bold">Bengal Traveller Hub</div>
  <div style="padding:20px;border:1px solid #e2e8f0;border-top:0">
    <h2 style="margin:0 0 12px;font-size:18px">${escapeHtml(title)}</h2>
    ${body}
  </div>
</div>`;
}

const adminLink = () => `${getEnv().SITE_URL.replace(/\/$/, "")}/admin`;

export async function notifyNewEnquiry(enquiry: EnquiryRecord): Promise<void> {
  const to = adminRecipients();
  if (!to.length && isEmailEnabled()) return;
  const t = table([
    ["Reference", enquiry.id],
    ["Name", enquiry.fullName],
    ["Phone", enquiry.phone],
    ["Car", enquiry.carName],
    ["Pickup date", enquiry.pickupDate],
    ["Pickup location", enquiry.pickupLocation],
    ["Source", enquiry.source],
  ]);
  await send({
    to,
    subject: oneLine(`New booking enquiry ${enquiry.id} — ${enquiry.carName}`),
    text: `New booking enquiry received.\n\n${t.text}\n\nOpen admin: ${adminLink()}`,
    html: layout("New booking enquiry", `${t.html}<p style="margin-top:16px"><a href="${adminLink()}">Open admin panel</a></p>`),
  });
}

export async function notifyNewContactMessage(msg: ContactMessageRecord): Promise<void> {
  const to = adminRecipients();
  const t = table([
    ["Reference", msg.id],
    ["Name", msg.fullName],
    ["Phone", msg.phone],
    ["Email", msg.email || "—"],
    ["Subject", msg.subject || "—"],
    ["Message", msg.message],
  ]);
  const jobs: Promise<void>[] = [];
  if (to.length || !isEmailEnabled()) {
    jobs.push(
      send({
        to,
        replyTo: msg.email || undefined,
        subject: oneLine(`New contact message ${msg.id}${msg.subject ? ` — ${msg.subject}` : ""}`),
        text: `New contact message received.\n\n${t.text}\n\nOpen admin: ${adminLink()}`,
        html: layout("New contact message", `${t.html}<p style="margin-top:16px"><a href="${adminLink()}">Open admin panel</a></p>`),
      })
    );
  }
  if (msg.email) {
    jobs.push(
      send({
        to: msg.email,
        subject: oneLine(`We received your message (${msg.id}) — Bengal Traveller Hub`),
        text: `Hi ${msg.fullName},\n\nThank you for contacting Bengal Traveller Hub. Our Kolkata travel desk has received your message (reference ${msg.id}) and will get back to you shortly.\n\n— Bengal Traveller Hub`,
        html: layout(
          "We received your message",
          `<p>Hi ${escapeHtml(msg.fullName)},</p><p>Thank you for contacting Bengal Traveller Hub. Our Kolkata travel desk has received your message (reference <strong>${escapeHtml(msg.id)}</strong>) and will get back to you shortly.</p><p>— Bengal Traveller Hub</p>`
        ),
      })
    );
  }
  await Promise.all(jobs);
}

/** Emails a password reset link to an admin. Outside production the link is logged instead. */
export async function sendPasswordResetEmail(to: string, link: string, minutes: number): Promise<void> {
  if (!isEmailEnabled()) {
    console.info(`[mail:dev] Password reset link for ${to} (valid ${minutes} min): ${link}`);
    return;
  }
  const safeLink = escapeHtml(link);
  await send({
    to,
    subject: "Reset your admin password — Bengal Traveller Hub",
    text: `Someone asked to reset the password for the Bengal Traveller Hub admin account ${to}.\n\nSet a new password here (the link works once and expires in ${minutes} minutes):\n${link}\n\nIf this wasn't you, ignore this email — your password stays the same.`,
    html: layout(
      "Reset your admin password",
      `<p>Someone asked to reset the password for the admin account <strong>${escapeHtml(to)}</strong>.</p>
<p style="margin:20px 0"><a href="${safeLink}" style="background:#fbbf24;color:#0a0a0a;padding:10px 18px;text-decoration:none;font-weight:bold;border-radius:4px">Set a new password</a></p>
<p style="color:#64748b;font-size:13px">The link works once and expires in ${minutes} minutes. If the button doesn't work, copy this address into your browser:<br>${safeLink}</p>
<p style="color:#64748b;font-size:13px">If this wasn't you, ignore this email — your password stays the same.</p>`
    ),
  });
}
