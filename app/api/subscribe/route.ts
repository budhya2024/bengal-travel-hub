import { getClientIp, json, readJson, route } from "@/lib/server/http";
import { upsertSubscriber } from "@/lib/server/leads";
import { RATE_LIMITS, rateLimit } from "@/lib/server/rateLimit";
import { subscribeSchema } from "@/lib/server/validation";

/** Public: newsletter subscription (footer + blog sidebar). Idempotent per email. */
export const POST = route(async (request) => {
  const ip = getClientIp(request);
  rateLimit(`subscribe:${ip}`, RATE_LIMITS.publicForm);
  rateLimit(`subscribe-h:${ip}`, RATE_LIMITS.publicFormHourly);

  const input = await readJson(request, subscribeSchema, 4 * 1024);
  await upsertSubscriber(input.email, input.source);
  return json({ ok: true }, { status: 201 });
});
