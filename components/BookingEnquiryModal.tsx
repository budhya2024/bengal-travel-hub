"use client";

import { useEffect } from "react";
import { Car } from "@/lib/cars";
import BookingEnquiryForm from "./BookingEnquiryForm";
import { CloseIcon } from "./Icons";

interface BookingEnquiryModalProps {
  car: Car | null;
  isOpen: boolean;
  onClose: () => void;
}

function BookingEnquiryDialogContent({
  car,
  onClose,
}: {
  car: Car | null;
  onClose: () => void;
}) {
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
            <p className="text-[11px] font-semibold uppercase tracking-widest text-red-600">
              {car ? `${car.name} · ${car.seatingCapacity}` : "Quick Reservation"}
            </p>
            <h2
              id="enquiry-modal-title"
              className="mt-1 text-xl font-bold tracking-tight text-blue-950"
            >
              Booking Enquiry
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Share your trip details below and our Kolkata desk will reach out
              shortly to confirm availability.
            </p>
          </div>
        </div>

        {/* Form Content */}
        <div className="p-5 sm:p-6">
          <BookingEnquiryForm
            car={car}
            onDone={onClose}
            doneLabel="Done"
            submitLabel="Send Enquiry"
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
}: BookingEnquiryModalProps) {
  if (!isOpen) return null;

  return (
    <BookingEnquiryDialogContent
      key={car?.slug ?? "general"}
      car={car}
      onClose={onClose}
    />
  );
}
