"use client";

import { useState } from "react";
import { useSiteData } from "@/lib/adminStore";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQS: FaqItem[] = [
  {
    id: "response-time",
    question: "How quickly do you confirm a booking enquiry?",
    answer:
      "Our Kolkata travel desk reviews every enquiry promptly during support hours (7:00 AM – 10:00 PM IST) and contacts you by phone or WhatsApp to confirm vehicle availability.",
  },
  {
    id: "included-features",
    question: "Are AC, GPS navigation, and Bluetooth included in every car?",
    answer:
      "Yes. Every car in our fleet—from 5-seater sedans and electric SUVs to 7-seater MPVs—comes equipped with cooling AC, GPS navigation, Bluetooth audio, and a clean, spacious cabin.",
  },
  {
    id: "seating-options",
    question: "Which seating capacities are available for families and groups?",
    answer:
      "We offer both 5-seater models (Honda City, MG ZS EV, Hyundai Creta) for city commutes or smaller families, and roomy 7-seater vehicles (Toyota Innova Crysta, Toyota Fortuner, Maruti Suzuki Ertiga) for larger groups and extra luggage.",
  },
  {
    id: "outstation-trips",
    question: "Can I enquire for outstation trips like Darjeeling, Dooars, or Digha?",
    answer:
      "Yes. You can request vehicles for multi-day hill journeys to Darjeeling, Kurseong, and Kalimpong, forest circuits in Dooars, or coastal getaways to Digha, Mandarmani, and Shantiniketan.",
  },
  {
    id: "airport-transfers",
    question: "Do you support Kolkata Airport pickups and drop-offs?",
    answer:
      "Yes. Simply mention Netaji Subhas Chandra Bose International Airport as your pickup location along with your arrival or departure date in the enquiry form.",
  },
  {
    id: "no-advance-payment",
    question: "Do I need to pay online while submitting a booking enquiry?",
    answer:
      "No online payment is needed to send an enquiry. Choose your preferred car, enter your travel dates and contact number, and our travel coordinator will get in touch to confirm your trip.",
  },
];

interface FaqSectionProps {
  variant?: "home" | "contact";
}

export default function FaqSection({ variant = "home" }: FaqSectionProps) {
  const [data] = useSiteData();
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const isHome = variant === "home";

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className={`py-8 sm:py-14 ${isHome ? "bg-[#F8FAFC]" : "bg-white"
        }`}
    >
      <div className="container">
        {/* Left Intro Column */}
        <div className="max-w-xl mx-auto text-center mb-8">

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
          {data.faqs.map((item) => {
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
                        isOpen ? "text-blue-700" : "text-blue-950"
                      }`}
                    >
                      {item.question}
                    </span>
                    <svg
                      viewBox="0 0 12 8"
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 fill-current transition-transform duration-200 ${
                        isOpen
                          ? "rotate-180 text-blue-700"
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
