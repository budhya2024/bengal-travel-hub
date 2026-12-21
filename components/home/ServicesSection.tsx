"use client";

import { useState } from "react";
import {
  Briefcase,
  Building2,
  CalendarClock,
  CarFront,
  Gem,
  Plane,
  Route,
  UserCheck,
} from "lucide-react";
import { useSiteData } from "@/lib/adminStore";

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "car-rental-with-driver": UserCheck,
  "business-car-rental": Briefcase,
  "airport-transfer": Plane,
  "chauffeur-service": CarFront,
  "one-way-rentals": Route,
  "long-term-rentals": CalendarClock,
  "luxury-car-rental": Gem,
  "corporate-solutions": Building2,
};

export default function ServicesSection() {
  const [siteData] = useSiteData();
  const serviceList = siteData.services;
  const [activeId, setActiveId] = useState<string>(serviceList[0]?.id ?? "");

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="bg-white py-8 sm:py-14"
    >
      <div className="container">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>

            <h2
              id="services-heading"
              className="section-heading sm:text-4xl sm:leading-[1.15]"
            >
              Flexible rental solutions
              <span className="block font-normal italic text-slate-500">
                for every journey
              </span>
            </h2>
          </div>


        </div>

        {/* 8-Card Service Grid */}
        <div className="mt-8 grid grid-cols-2 gap-2.5 sm:mt-10 sm:gap-4 md:gap-5 lg:grid-cols-4">
          {serviceList.map((service) => {
            const Icon = SERVICE_ICONS[service.id] ?? CarFront;
            const isActive = service.id === activeId;

            return (
              <div
                key={service.id}
                onMouseEnter={() => setActiveId(service.id)}
                onClick={() => setActiveId(service.id)}
                className={`group flex flex-col justify-between rounded-xl border p-3.5 transition-all duration-300 cursor-pointer sm:p-6 ${isActive
                  ? "border-amber-400 bg-amber-400 text-neutral-950 shadow-[0_12px_28px_-8px_rgba(220,38,38,0.32)]"
                  : "border-slate-200/80 bg-[#F8FAFC] text-neutral-950 hover:border-neutral-950/20 hover:bg-white hover:shadow-[0_10px_24px_-8px_rgba(11,30,61,0.12)]"
                  }`}
              >
                <div>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors sm:h-11 sm:w-11 ${isActive
                      ? "bg-white text-amber-600 shadow-xs"
                      : "border border-slate-200/80 bg-white text-neutral-950"
                      }`}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>

                  <h3
                    className={`mt-3 text-sm font-semibold leading-snug tracking-tight sm:mt-6 sm:text-lg ${isActive ? "text-white" : "text-neutral-950"
                      }`}
                  >
                    {service.title}
                  </h3>

                  <p
                    className={`mt-1.5 text-xs leading-relaxed sm:mt-2 sm:text-sm ${isActive ? "text-red-50/95" : "text-slate-600"
                      }`}
                  >
                    {service.description}
                  </p>
                </div>


              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
