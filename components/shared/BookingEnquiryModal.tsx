"use client";

import { useEffect } from "react";
import { Car } from "@/lib/cars";
import BookingEnquiryForm from "@/components/shared/BookingEnquiryForm";
import { CloseIcon } from "@/components/shared/Icons";

interface BookingEnquiryModalProps {
  car: Car | null;
  isOpen: boolean;
  onClose: () => void;
  intent?: "booking" | "callback";
}

function BookingEnquiryDialogContent({
  car,
  onClose,
  intent = "booking",
}: {
  car: Car | null;
  onClose: () => void;
  intent?: "booking" | "callback";
}) {
  const isCallback = intent === "callback";
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/60 p-4 py-6 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enquiry-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-sm border border-slate-200 bg-white shadow-2xl">
        {/* Light Clean Modal Header */}
        <div className="relative border-b border-slate-200 bg-slate-50/70 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry dialog"
            className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-200/70 hover:text-slate-700 focus:outline-none cursor-pointer"
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          <div className="pr-8">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-600">
              {car ? `${car.name} · ${car.seatingCapacity}` : ""}
            </p>
            <h2
              id="enquiry-modal-title"
              className="mt-1 text-xl font-bold tracking-tight text-neutral-950"
            >
              {isCallback ? "Request a Call Back" : "Booking Enquiry"}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">
              {isCallback ? (
                <>
                  Share your details below for a quick callback, or call{" "}
                  <a
                    href="tel:+919830045678"
                    className="font-semibold text-neutral-950 underline hover:text-amber-600"
                  >
                    +91 98300 45678
                  </a>
                  .
                </>
              ) : (
                "Share your trip details below and our Kolkata desk will reach out shortly to confirm availability."
              )}
            </p>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-5 sm:p-6">
          <BookingEnquiryForm
            car={car}
            onDone={onClose}
            doneLabel="Done"
            submitLabel={isCallback ? "Request Call Back" : "Send Enquiry"}
          />
        </div>
      </div>
    </div>
  );
}

export default function BookingEnquiryModal({
  car,
  isOpen,
  onClose,
  intent = "booking",
}: BookingEnquiryModalProps) {
  if (!isOpen) return null;

  return (
    <BookingEnquiryDialogContent
      key={`${car?.slug ?? "general"}-${intent}`}
      car={car}
      onClose={onClose}
      intent={intent}
    />
  );
}
