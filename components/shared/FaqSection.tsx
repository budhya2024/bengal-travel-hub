"use client";

import { useState } from "react";
import { useSiteData } from "@/lib/adminStore";

interface FaqSectionProps {
  variant?: "home" | "contact" | "car";
}

export default function FaqSection({ variant = "home" }: FaqSectionProps) {
  const [data] = useSiteData();
  const [openId, setOpenId] = useState<string | null>(data.faqs[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const isHome = variant === "home";
  const faqList = variant === "car" ? (data.carFaqs ?? data.faqs) : data.faqs;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className={`py-8 sm:py-14 ${isHome ? "bg-[#F8FAFC]" : "bg-white"
        }`}
    >
      <div className="container">
        {/* Intro Column */}
        <div className="mx-auto mb-8 max-w-xl text-center">

          <h2 id="faq-heading" className="section-heading sm:text-4xl sm:leading-[1.15]">
            Frequently Asked Questions
          </h2>

          <p className="section-description mt-4">
            Quick answers about seating capacities, standard cabin features,
            Kolkata airport pickups, and outstation enquiries across Bengal.
          </p>


        </div>

        {/* Accordion Dropdown List */}
        <div className="mx-auto max-w-4xl space-y-3">
          {faqList.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;
            const buttonId = `faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-md transition-all duration-200 ${
                  isOpen
                    ? "bg-white shadow-[0_10px_30px_-8px_rgba(15,23,42,0.12)]"
                    : isHome
                      ? "bg-slate-200/55 hover:bg-slate-200/80"
                      : "bg-slate-100 hover:bg-slate-200/70"
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer sm:px-7 sm:py-5"
                  >
                    <span
                      className={`text-sm font-semibold tracking-tight sm:text-base ${
                        isOpen ? "text-neutral-950" : "text-neutral-950"
                      }`}
                    >
                      {item.question}
                    </span>
                    <svg
                      viewBox="0 0 12 8"
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 fill-current transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 text-neutral-950"
                          : "text-slate-700"
                      }`}
                    >
                      <path d="M6 8L0 0h12L6 8z" />
                    </svg>
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="px-5 pb-5 pt-0 text-sm leading-relaxed text-slate-600 sm:px-7 sm:pb-6"
                  >
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
