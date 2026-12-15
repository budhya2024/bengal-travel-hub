import { after } from "next/server";
import { getClientIp, json, readJson, route } from "@/lib/server/http";
import { createContactMessage } from "@/lib/server/leads";
import { notifyNewContactMessage } from "@/lib/server/mailer";
import { RATE_LIMITS, rateLimit } from "@/lib/server/rateLimit";
import { contactSubmissionSchema } from "@/lib/server/validation";

/** Public: contact page form. */
export const POST = route(async (request) => {
  const ip = getClientIp(request);
  rateLimit(`contact:${ip}`, RATE_LIMITS.publicForm);
  rateLimit(`contact-h:${ip}`, RATE_LIMITS.publicFormHourly);

  const input = await readJson(request, contactSubmissionSchema, 32 * 1024);
  const message = await createContactMessage(input);

  after(() => notifyNewContactMessage(message));
  return json({ id: message.id }, { status: 201 });
});
