"use client";

import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";

interface TrustedPartnerSectionProps {
  onBookNow: () => void;
}

const HIGHLIGHTS = [
  {
    title: "Easy Booking Experience",
    description:
      "We've simplified the enquiry steps so you can choose a car, set your dates, and send your booking request in just a few clicks.",
  },
  {
    title: "Convenient Pick-Up & Return",
    description:
      "Flexible pick-up and drop-off options across Kolkata and Bengal to match your schedule and make every trip effortless.",
  },
];

export default function TrustedPartnerSection({
  onBookNow,
}: TrustedPartnerSectionProps) {
  return (
    <section
      aria-labelledby="trusted-partner-heading"
      className="bg-[#F8FAFC] py-14 sm:py-20"
    >
      <div className="container grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Featured Image Card with Bottom Callout Overlay */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-900 shadow-[0_16px_36px_-14px_rgba(11,30,61,0.22)]">
            <Image
              src="/images/cars/fortuner-1.jpg"
              alt="Toyota Fortuner SUV from Bengal Traveller Hub"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />

            {/* Bottom Gradient Overlay */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/95 via-neutral-950/65 to-transparent"
            />

            {/* Overlay Text & Phone Pill */}
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-end sm:p-8">
              <p className="max-w-xs text-sm font-medium leading-relaxed text-white sm:text-base">
                No matter the situation, Bengal Traveller Hub is always just a
                call away.
              </p>
              <a
                href="tel:+919830045678"
                className="shrink-0 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 shadow-md transition-colors hover:bg-amber-50 hover:text-amber-700"
              >
                +91 98300 45678
              </a>
            </div>
          </div>
        </div>

        {/* Right: Heading, Copy, Checkmarks & Book Now Pill */}
        <div className="lg:col-span-6">
          <h2
            id="trusted-partner-heading"
            className="text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl sm:leading-[1.15]"
          >
            Your trusted partner in
            <span className="block italic text-amber-600">
              reliable car rental
            </span>
          </h2>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            We take pride in our fleet and customer experience. Travel with
            confidence, knowing we&apos;re here to support every step of your
            trip.
          </p>

          <div className="mt-7 space-y-6">
            {HIGHLIGHTS.map((item) => (
              <div key={item.title} className="flex items-start gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400 text-neutral-950 shadow-xs">
                  <Check className="h-4 w-4 stroke-[2.5]" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-tight text-neutral-950">
                    {item.title}
                  </h3>
                  <p className="mt-1 max-w-lg text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9">
            <button
              type="button"
              onClick={onBookNow}
              className="inline-flex items-center gap-2.5 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-neutral-950 shadow-sm transition-colors hover:bg-amber-300 cursor-pointer"
            >
              <span>Book Now</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
