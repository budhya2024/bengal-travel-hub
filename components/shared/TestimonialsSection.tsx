import { PenLine } from "lucide-react";
import { StarIcon } from "@/components/shared/Icons";
import ReviewAvatar from "@/components/shared/ReviewAvatar";
import type { GoogleReviewsData } from "@/lib/reviews";

/** One card in the slider: a real Google review, or a built-in sample. */
interface ReviewCard {
  id: string;
  name: string;
  initials: string;
  photoUrl?: string | null;
  timeAgo: string;
  rating: number;
  quote: string;
  carName?: string;
  route?: string;
}

const WRITE_REVIEW_URL = "https://maps.app.goo.gl/ThVQuh7cLAyBLHz86?g_st=awb";
/** Seconds per card; matches the original 38 s loop for 6 cards. */
const SECONDS_PER_CARD = 38 / 6;

interface SampleReview {
  id: string;
  name: string;
  initials: string;
  timeAgo: string;
  carName: string;
  route: string;
  quote: string;
}

/** Shown until real reviews are connected in Admin → Home Page → Google Reviews. */
const SAMPLE_REVIEWS: SampleReview[] = [
  {
    id: "roy-darjeeling",
    name: "Ananya & Subhajit Roy",
    initials: "AR",
    timeAgo: "2 weeks ago",
    carName: "Toyota Innova Crysta",
    route: "Kolkata → Darjeeling",
    quote:
      "The Innova Crysta arrived spotless, the captain seats made our five-day Darjeeling family trip effortless, and the rear AC kept everyone comfortable.",
  },
  {
    id: "mukherjee-airport",
    name: "Dr. Debashish Mukherjee",
    initials: "DM",
    timeAgo: "3 weeks ago",
    carName: "Honda City",
    route: "Kolkata Airport",
    quote:
      "Booked for visiting relatives arriving at Kolkata Airport. Impeccably clean interior, smooth Bluetooth audio, and generous rear legroom.",
  },
  {
    id: "chatterjee-coast",
    name: "Rituja Chatterjee",
    initials: "RC",
    timeAgo: "1 month ago",
    carName: "MG ZS EV",
    route: "Kolkata → Mandarmani",
    quote:
      "Whisper-quiet electric drive to the coast. No engine noise, cool cabin AC, and a very quick enquiry confirmation from the Kolkata desk.",
  },
  {
    id: "banerjee-dooars",
    name: "Sourav Banerjee",
    initials: "SB",
    timeAgo: "1 month ago",
    carName: "Toyota Fortuner",
    route: "Siliguri → Dooars",
    quote:
      "Six of us toured Gorumara and Lataguri with plenty of luggage. Comfortable three-row seating and zero stress on rural forest roads.",
  },
  {
    id: "saha-shantiniketan",
    name: "Pradip Kumar Saha",
    initials: "PS",
    timeAgo: "2 months ago",
    carName: "Maruti Suzuki Ertiga",
    route: "Kolkata → Shantiniketan",
    quote:
      "Wide doors and flexible 7-seat space made our weekend trip to Bolpur super easy for my grandparents. Simple enquiry process.",
  },
  {
    id: "sen-digha",
    name: "Moupia Sen",
    initials: "MS",
    timeAgo: "2 months ago",
    carName: "Hyundai Creta",
    route: "Kolkata → Digha",
    quote:
      "Clean cabin, helpful GPS navigation, and super comfortable rear seats for our weekend family getaway to Digha.",
  },
];

function GoogleBadgeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export default function TestimonialsSection({ google }: { google?: GoogleReviewsData | null }) {
  const real = google?.reviews.length ? google : null;
  const cards: ReviewCard[] = real
    ? real.reviews.map((r) => ({ ...r, quote: r.text }))
    : SAMPLE_REVIEWS.map((r) => ({ ...r, rating: 5 }));
  const sliderItems = [...cards, ...cards];
  const writeReviewUrl = real?.writeReviewUrl ?? WRITE_REVIEW_URL;

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-[#F8FAFC] py-8 sm:py-14"
    >
      <div className="container">
        {/* Header + Google Rating Summary */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-tagline">Google Reviews</p>
            <h2 id="testimonials-heading" className="section-heading">
              Real journeys, told by Bengal travellers
            </h2>
          </div>


        </div>

        {/* Simple Single-Row Auto Slider */}
        <div className="relative mt-8 overflow-hidden">
          {/* Soft Edge Fades */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#F8FAFC] to-transparent sm:w-12"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#F8FAFC] to-transparent sm:w-12"
          />

          <div
            className="flex w-max gap-5 py-1 animate-reviews-marquee hover:[animation-play-state:paused]"
            style={{ animationDuration: `${Math.round(cards.length * SECONDS_PER_CARD)}s` }}
          >
            {sliderItems.map((review, index) => (
              <article
                key={`${review.id}-${index}`}
                aria-hidden={index >= cards.length}
                className="flex w-[310px] shrink-0 flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_2px_14px_-4px_rgba(15,23,42,0.06)] sm:w-[350px]"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ReviewAvatar
                        photoUrl={review.photoUrl}
                        initials={review.initials}
                        name={review.name}
                      />
                      <div>
                        <p className="text-sm font-semibold text-neutral-950">
                          {review.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {review.timeAgo}
                        </p>
                      </div>
                    </div>
                    <GoogleBadgeIcon className="h-4 w-4 shrink-0" />
                  </div>

                  <div
                    className="mt-3 flex items-center gap-0.5 text-[#FBBC05]"
                    role="img"
                    aria-label={`Rated ${review.rating} out of 5`}
                  >
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <StarIcon
                        key={starIdx}
                        className={`h-3.5 w-3.5 ${starIdx < review.rating ? "" : "text-slate-200"}`}
                      />
                    ))}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {review.quote}
                  </p>
                </div>

                {review.carName && (
                  <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-medium text-neutral-950">
                    {review.carName}{" "}
                    <span className="text-slate-400">·</span>{" "}
                    <span className="text-amber-600">{review.route}</span>
                  </p>
                )}
              </article>
            ))}
          </div>
        </div>

        {/* Write a Review Button */}
        <div className="mt-7 flex justify-center">
          <a
            href={writeReviewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-sm bg-amber-400 px-5 py-2.5 text-sm font-semibold text-neutral-950 shadow-sm transition-colors hover:bg-amber-300"
          >
            <PenLine className="h-4 w-4" />
            <span>Write a Review</span>
          </a>
        </div>

      </div>
    </section>
  );
}
