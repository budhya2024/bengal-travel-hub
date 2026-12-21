"use client";

import { CarFront, Headset, Smile, Star } from "lucide-react";
import type { DynamicTrustStat } from "@/lib/adminStore";

const TRUST_ICONS = [Smile, CarFront, Headset, Star];

const DEFAULT_TRUST_STATS: DynamicTrustStat[] = [
  { value: "10K+", label: "Happy Travellers" },
  { value: "50+", label: "Routes Across Bengal" },
  { value: "24/7", label: "Customer Support" },
  { value: "4.9", label: "Average Rating" },
];

interface TrustStatsSectionProps {
  stats?: DynamicTrustStat[];
}

export default function TrustStatsSection({ stats }: TrustStatsSectionProps) {
  const list = stats && stats.length > 0 ? stats : DEFAULT_TRUST_STATS;

  return (
    <section aria-label="Trusted by travellers" className="pt-8 sm:pt-10">
      <div className="container">
        <div className="rounded-md border border-slate-200/90 bg-white px-6 py-7 shadow-[0_2px_16px_-6px_rgba(15,23,42,0.05)] sm:px-10 sm:py-8">
          <h2 className="text-center section-heading">
            Trusted by Travellers
          </h2>

          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-0 md:divide-x md:divide-slate-200/80">
            {list.map((stat, idx) => {
              const Icon = TRUST_ICONS[idx % TRUST_ICONS.length];
              return (
                <div
                  key={`${stat.label}-${idx}`}
                  className="flex items-center justify-start gap-2.5 px-1 sm:justify-center sm:gap-3.5 sm:px-5"
                >
                  <Icon
                    className="h-7 w-7 shrink-0 text-neutral-800 sm:h-9 sm:w-9"
                    strokeWidth={1.6}
                  />
                  <div className="min-w-0">
                    <p className="text-lg font-bold leading-none tracking-tight text-neutral-950 sm:text-2xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-slate-500 sm:text-xs">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
