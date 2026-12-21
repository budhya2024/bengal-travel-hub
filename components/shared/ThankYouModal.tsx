"use client";

import { useEffect } from "react";
import { CheckIcon, CloseIcon } from "@/components/shared/Icons";

interface ThankYouModalProps {
  isOpen: boolean;
  onClose: () => void;
  referenceId: string;
  carName: string;
  pickupDate: string;
  phone: string;
}

export default function ThankYouModal({
  isOpen,
  onClose,
  referenceId,
  carName,
  pickupDate,
  phone,
}: ThankYouModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="thank-you-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-sm border border-slate-200 bg-white p-6 text-center shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close thank you dialog"
          className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <CloseIcon className="h-5 w-5" />
        </button>

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
          <CheckIcon className="h-7 w-7" />
        </div>

        <h2
          id="thank-you-title"
          className="text-2xl font-bold tracking-tight text-neutral-950"
        >
          Thank You!
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
          Your booking enquiry{" "}
          <span className="font-mono font-semibold text-neutral-950">
            {referenceId}
          </span>{" "}
          for{" "}
          <span className="font-semibold text-neutral-950">{carName}</span> on{" "}
          <span className="font-semibold text-neutral-950">{pickupDate}</span>{" "}
          has been received. Our Kolkata desk will call{" "}
          <span className="font-semibold text-neutral-950">{phone}</span>{" "}
          shortly.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-sm bg-green-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700 cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
