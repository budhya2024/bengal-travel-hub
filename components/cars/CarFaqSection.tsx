"use client";

import { useState } from "react";
import { useSiteData } from "@/lib/adminStore";

interface CarFaqSectionProps {
  carFaqs?: { id: string; question: string; answer: string }[];
}

export default function CarFaqSection({ carFaqs }: CarFaqSectionProps) {
  const [data] = useSiteData();
  const faqList =
    carFaqs && carFaqs.length > 0 ? carFaqs : (data.carFaqs ?? data.faqs);
  const [openId, setOpenId] = useState<string>(faqList[0]?.id ?? "");

  const toggle = (id: string) => {
    setOpenId((prev) => (prev === id ? "" : id));
  };

  return (
    <section
      id="car-faq"
      aria-labelledby="car-faq-heading"
      className="bg-white py-8 sm:py-14"
    >
      <div className="container">
        <div className="mb-8 max-w-xl">
          <h2 id="car-faq-heading" className="section-heading">
            Car Rental FAQs
          </h2>


        </div>

        <div className="max-w-4xl space-y-3">
          {faqList.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `car-faq-panel-${item.id}`;
            const buttonId = `car-faq-button-${item.id}`;

            return (
              <div
                key={item.id}
                className={`overflow-hidden rounded-md transition-all duration-200 ${isOpen
                  ? "bg-white shadow-[0_10px_30px_-8px_rgba(15,23,42,0.12)]"
                  : "bg-[#F8FAFC] hover:bg-slate-100/80"
                  }`}
              >
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(item.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5 focus:outline-none"
                >
                  <span
                    className={`text-sm font-semibold transition-colors sm:text-[15px] ${isOpen ? "text-neutral-950" : "text-neutral-950"
                      }`}
                  >
                    {item.question}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`shrink-0 transition-transform duration-200 ${isOpen
                      ? "rotate-180 text-neutral-950"
                      : "text-neutral-950"
                      }`}
                  >
                    <svg
                      viewBox="0 0 12 8"
                      fill="currentColor"
                      className="h-2.5 w-2.5"
                    >
                      <path d="M6 7.4 0.6 2 2 0.6 6 4.6 10 0.6 11.4 2Z" />
                    </svg>
                  </span>
                </button>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-all duration-200 ease-out ${isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                    }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-5 pt-0 text-sm leading-relaxed text-slate-600 sm:px-6 sm:pb-6">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
