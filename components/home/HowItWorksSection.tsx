"use client";

import { Calendar, CarFront, CheckCircle2, KeyRound } from "lucide-react";
import type { DynamicProcessStep } from "@/lib/adminStore";

const STEP_ICONS = [CarFront, Calendar, KeyRound, CheckCircle2];

const DEFAULT_STEPS: DynamicProcessStep[] = [
  {
    step: "Step 1",
    title: "Find Your Car",
    description: "Browse our curated fleet and pick the right ride.",
  },
  {
    step: "Step 2",
    title: "Book",
    description: "Send your booking enquiry in minutes.",
  },
  {
    step: "Step 3",
    title: "Pick Up",
    description: "Meet your car at Kolkata Airport or city pickup.",
  },
  {
    step: "Step 4",
    title: "Enjoy the Ride",
    description: "Travel with comfort and peace of mind.",
  },
];

interface HowItWorksSectionProps {
  steps?: DynamicProcessStep[];
}

export default function HowItWorksSection({ steps }: HowItWorksSectionProps) {
  const list = steps && steps.length > 0 ? steps : DEFAULT_STEPS;

  return (
    <section className="bg-neutral-950 py-8 text-white sm:py-14">
      <div className="container">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-yellow-400">
            How It Works
          </p>
          <h2 className="section-heading-light">Renting a Car is Easy</h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between lg:gap-0">
          {list.map((item, idx) => {
            const Icon = STEP_ICONS[idx % STEP_ICONS.length];
            return (
              <div
                key={`${item.step}-${idx}`}
                className={`contents lg:flex lg:items-center ${
                  idx < list.length - 1 ? "lg:flex-1" : "lg:shrink-0"
                }`}
              >
                <div className="flex items-start gap-4 lg:max-w-[260px]">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white shadow-sm">
                    <Icon
                      className="h-6 w-6 text-white"
                      strokeWidth={1.75}
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white/90">
                      {item.step}
                    </p>
                    <h3 className="mt-0.5 text-base font-bold tracking-tight text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-snug text-white/85">
                      {item.description}
                    </p>
                  </div>
                </div>

                {idx < list.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="mx-4 hidden flex-1 border-t-2 border-dotted border-white/35 lg:block"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
