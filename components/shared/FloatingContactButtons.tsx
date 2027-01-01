"use client";

import { usePathname } from "next/navigation";
import { PhoneCall } from "lucide-react";
import { useSiteData } from "@/lib/adminStore";
import { toTelHref, toWhatsAppNumber } from "@/lib/validation";

const WHATSAPP_MESSAGE =
  "Hello%20Bengal%20Traveller%20Hub%2C%20I%20would%20like%20to%20enquire%20about%20a%20car%20booking.";

export default function FloatingContactButtons() {
  const pathname = usePathname();
  const [siteData] = useSiteData();
  const phone = siteData.contact.phone;
  const whatsappUrl = `https://wa.me/${toWhatsAppNumber(phone)}?text=${WHATSAPP_MESSAGE}`;
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div
      aria-label="Quick contact actions"
      className="fixed bottom-16 right-4 z-40 flex flex-col items-center gap-3 sm:bottom-20 sm:right-6 sm:gap-3.5"
    >
      {/* WhatsApp Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        title="Chat on WhatsApp"
        className="group relative flex h-12 w-12 items-center justify-center transition-transform duration-200 hover:scale-105 focus:outline-none sm:h-13 sm:w-13"
      >
        <svg
          viewBox="0 0 48 48"
          className="h-12 w-12 drop-shadow-[0_6px_14px_rgba(22,163,74,0.35)] sm:h-13 sm:w-13"
          aria-hidden="true"
        >
          <path
            fill="#ffffff"
            d="M24 3C12.42 3 3 12.17 3 23.47c0 3.92 1.13 7.6 3.09 10.74L3.8 44.2a1 1 0 0 0 1.21 1.19l10.22-2.42A21.2 21.2 0 0 0 24 44.94c11.58 0 21-9.17 21-20.47C45 12.17 35.58 3 24 3Z"
          />
          <path
            fill="#25D366"
            d="M24 5.5c-10.2 0-18.5 8.05-18.5 17.97 0 3.49 1.04 6.76 2.84 9.52l-1.91 8.32 8.53-2.02A18.7 18.7 0 0 0 24 41.44c10.2 0 18.5-8.05 18.5-17.97S34.2 5.5 24 5.5Z"
          />
          <path
            fill="#ffffff"
            d="M32.45 27.62c-.46-.23-2.73-1.35-3.15-1.5-.42-.16-.73-.23-1.04.23-.31.47-1.19 1.5-1.46 1.81-.27.31-.54.35-1 .12-.46-.23-1.95-.72-3.71-2.29-1.37-1.22-2.3-2.73-2.57-3.19-.27-.47-.03-.72.2-.95.21-.21.46-.54.69-.81.23-.27.31-.47.46-.78.15-.31.08-.58-.04-.81-.12-.23-1.04-2.5-1.42-3.42-.38-.9-.76-.78-1.04-.79h-.89c-.31 0-.81.12-1.23.58-.42.47-1.62 1.58-1.62 3.85s1.66 4.47 1.89 4.78c.23.31 3.26 4.98 7.91 6.98 1.11.48 1.97.76 2.64.98 1.11.35 2.12.3 2.92.18.89-.13 2.73-1.12 3.12-2.2.38-1.08.38-2.01.27-2.2-.12-.19-.42-.31-.88-.54Z"
          />
        </svg>
      </a>

      {/* Call Now Button with Concentric White & Soft Red Rings */}
      <a
        href={toTelHref(phone)}
        aria-label={`Call ${phone}`}
        title={`Call ${phone}`}
        className="group relative flex items-center justify-center rounded-full bg-amber-400/12 p-2 transition-transform duration-200 hover:scale-105 focus:outline-none sm:p-2.5"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full bg-amber-400/15 motion-safe:animate-ping"
        />
        <span className="relative flex items-center justify-center rounded-full bg-white p-1.5 shadow-[0_8px_22px_-4px_rgba(220,38,38,0.35)]">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-400 text-neutral-950 transition-colors group-hover:bg-amber-300 sm:h-12 sm:w-12">
            <PhoneCall className="h-5 w-5 sm:h-5.5 sm:w-5.5" strokeWidth={2.2} />
          </span>
        </span>
      </a>
    </div>
  );
}
