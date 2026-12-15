/**
 * Sends one real test email through the configured provider (Resend or SMTP),
 * so you can check delivery before going live. Works in development too.
 *
 *   npm run email:test                       → to ADMIN_NOTIFY_EMAIL
 *   npm run email:test -- --to you@example.com
 */
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const args = process.argv.slice(2);
  const i = args.indexOf("--to");
  const { getEnv, getMailProvider } = await import("../lib/server/env");
  const { deliver } = await import("../lib/server/mailer");
  const env = getEnv();
  const to = (i !== -1 ? args[i + 1] : env.ADMIN_NOTIFY_EMAIL)?.split(",").map((s) => s.trim()).filter(Boolean) ?? [];
  if (!to.length) throw new Error("No recipient: pass --to <email> or set ADMIN_NOTIFY_EMAIL.");
  if (!env.MAIL_FROM) throw new Error("MAIL_FROM is not set (e.g. Bengal Traveller Hub <no-reply@yourdomain.com>).");

  const provider = getMailProvider();
  console.log(`Sending a test email via ${provider} from ${env.MAIL_FROM} to ${to.join(", ")}…`);
  const { id } = await deliver({
    to,
    subject: "Test email — Bengal Traveller Hub",
    text: `This is a test email from the Bengal Traveller Hub website (${provider}). If you can read this, email delivery works.`,
    html: `<p>This is a test email from the Bengal Traveller Hub website (<strong>${provider}</strong>).</p><p>If you can read this, email delivery works.</p>`,
  });
  console.log(`✔ Sent${id ? ` (id ${id})` : ""}. Check the inbox (and spam folder).`);
}

main().catch((err) => {
  console.error("✖", err instanceof Error ? err.message : err);
  process.exit(1);
});
