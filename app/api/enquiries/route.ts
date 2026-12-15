import { after } from "next/server";
import { getActiveCars } from "@/lib/server/content";
import { HttpError, getClientIp, json, readJson, route } from "@/lib/server/http";
import { createEnquiry } from "@/lib/server/leads";
import { notifyNewEnquiry } from "@/lib/server/mailer";
import { RATE_LIMITS, rateLimit } from "@/lib/server/rateLimit";
import { enquirySubmissionSchema } from "@/lib/server/validation";

/** Public: booking enquiry from the hero form, booking modal or car details page. */
export const POST = route(async (request) => {
  const ip = getClientIp(request);
  rateLimit(`enquiry:${ip}`, RATE_LIMITS.publicForm);
  rateLimit(`enquiry-h:${ip}`, RATE_LIMITS.publicFormHourly);

  const input = await readJson(request, enquirySubmissionSchema, 16 * 1024);

  // Resolve the car name on the server; never trust a client-sent name.
  let carName = "Any available car";
  if (input.carSlug) {
    const car = (await getActiveCars()).find((c) => c.slug === input.carSlug);
    if (!car) throw new HttpError(400, "The selected car is no longer available. Please choose another car.");
    carName = car.name;
  }

  const enquiry = await createEnquiry({
    source: input.source,
    fullName: input.fullName,
    phone: input.phone,
    carSlug: input.carSlug || undefined,
    carName,
    pickupDate: input.pickupDate,
    pickupLocation: input.pickupLocation,
  });

  after(() => notifyNewEnquiry(enquiry));
  return json({ id: enquiry.id, carName: enquiry.carName }, { status: 201 });
});
