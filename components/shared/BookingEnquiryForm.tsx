"use client";

import React, { useState } from "react";
import {
  Calendar,
  CarFront,
  Check,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import type { Car } from "@/lib/cars";
import { errorMessage, submitEnquiry, useSiteData } from "@/lib/adminStore";
import {
  getTodayDateString,
  getValidationBorderClass,
  hasText,
  isValidPhone,
  openDatePicker,
  sanitizePhoneInput,
} from "@/lib/validation";
import { ArrowRightIcon, CheckIcon } from "@/components/shared/Icons";

export interface BookingEnquiryFormProps {
  car: Car | null;
  onCancel?: () => void;
  onDone?: () => void;
  doneLabel?: string;
  submitLabel?: string;
}

interface EnquiryFormState {
  fullName: string;
  phone: string;
  carSlug: string;
  pickupDate: string;
  pickupLocation: string;
  dropLocation: string;
}

const LABEL_CLASS =
  "flex items-center gap-1.5 text-xs font-medium text-slate-500";

const INPUT_BASE_CLASS =
  "h-[46px] w-full rounded-sm border bg-white px-3 text-sm leading-normal text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:outline-none focus:ring-0";

export default function BookingEnquiryForm({
  car,
  onCancel,
  onDone,
  doneLabel = "New Enquiry",
  submitLabel = "Send Enquiry",
}: BookingEnquiryFormProps) {
  const [siteData] = useSiteData();
  const cars = siteData.cars;
  const defaultCarSlug = car?.slug ?? cars[0]?.slug ?? "";
  const [form, setForm] = useState<EnquiryFormState>({
    fullName: "",
    phone: "",
    carSlug: defaultCarSlug,
    pickupDate: "",
    pickupLocation: "",
    dropLocation: "",
  });
  const [carSelected, setCarSelected] = useState(Boolean(car));
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedCar =
    cars.find((item) => item.slug === form.carSlug) ?? car ?? cars[0];
  const selectedCarName = selectedCar?.name ?? "Any available car";

  const [today] = useState(() =>
    typeof window === "undefined" ? "" : getTodayDateString()
  );

  const isNameValid = hasText(form.fullName);
  const isPhoneOk = isValidPhone(form.phone);
  const isDateOk = Boolean(form.pickupDate) && (!today || form.pickupDate >= today);
  const isPickupOk = hasText(form.pickupLocation);
  const isDropOk = hasText(form.dropLocation);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!isNameValid || !isPhoneOk || !isDateOk || !isPickupOk || !isDropOk) {
      setError(
        "Please enter your full name, a valid 10-digit phone number, today or a future pickup date, pickup location, and drop location."
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const { id } = await submitEnquiry({
        source: car ? "Car Details" : "Modal",
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        carSlug: selectedCar?.slug ?? "",
        pickupDate: form.pickupDate,
        pickupLocation: `${form.pickupLocation.trim()} → ${form.dropLocation.trim()}`,
      });
      setSubmittedRef(id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDone = () => {
    if (onDone) {
      onDone();
      return;
    }

    setSubmittedRef(null);
    setError(null);
    setCarSelected(Boolean(car));
    setForm({
      fullName: "",
      phone: "",
      carSlug: defaultCarSlug,
      pickupDate: "",
      pickupLocation: "",
      dropLocation: "",
    });
  };

  if (submittedRef) {
    return (
      <div className="py-4 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-950 text-yellow-400">
          <CheckIcon className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold tracking-tight text-neutral-950">
          Enquiry Received
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Reference{" "}
          <span className="font-mono font-semibold text-neutral-950">
            {submittedRef}
          </span>{" "}
          for{" "}
          <span className="font-semibold text-neutral-950">{selectedCarName}</span>{" "}
          from{" "}
          <span className="font-semibold text-neutral-950">
            {form.pickupLocation}
          </span>{" "}
          on{" "}
          <span className="font-semibold text-neutral-950">{form.pickupDate}</span>
          . Thank you,{" "}
          <span className="font-semibold text-neutral-950">{form.fullName}</span>
          —we will contact{" "}
          <span className="font-semibold text-neutral-950">{form.phone}</span>{" "}
          shortly.
        </p>
        <button
          type="button"
          onClick={handleDone}
          className="mt-5 w-full rounded-sm bg-amber-400 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-300 focus:outline-none cursor-pointer"
        >
          {doneLabel}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-name" className={LABEL_CLASS}>
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span>Full Name *</span>
          </label>
          <input
            id="enquiry-name"
            type="text"
            required
            placeholder="Enter your full name"
            value={form.fullName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, fullName: e.target.value }))
            }
            className={`mt-1.5 ${INPUT_BASE_CLASS} ${getValidationBorderClass(isNameValid)}`}
          />
        </div>

        <div>
          <label htmlFor="enquiry-phone" className={LABEL_CLASS}>
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            <span>Phone Number *</span>
          </label>
          <div className="relative mt-1.5">
            <input
              id="enquiry-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              required
              placeholder="e.g. 9830012345"
              value={form.phone}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  phone: sanitizePhoneInput(e.target.value),
                }))
              }
              className={`${INPUT_BASE_CLASS} pr-9 ${getValidationBorderClass(isPhoneOk)}`}
            />
            {isPhoneOk && (
              <span
                aria-label="Valid phone number"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-3.5 ${!car ? "sm:grid-cols-2" : ""}`}>
        {!car && (
          <div>
            <label htmlFor="enquiry-car" className={LABEL_CLASS}>
              <CarFront className="h-3.5 w-3.5 text-slate-400" />
              <span>Select Car *</span>
            </label>
            <select
              id="enquiry-car"
              value={form.carSlug}
              onChange={(e) => {
                setCarSelected(true);
                setForm((prev) => ({ ...prev, carSlug: e.target.value }));
              }}
              className={`mt-1.5 ${INPUT_BASE_CLASS} ${getValidationBorderClass(carSelected)}`}
            >
              {cars.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name} ({item.seatingCapacity})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="enquiry-date" className={LABEL_CLASS}>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Pickup Date *</span>
          </label>
          <div className="relative mt-1.5">
            <input
              id="enquiry-date"
              type="date"
              required
              min={today || undefined}
              value={form.pickupDate}
              onClick={(e) => openDatePicker(e.currentTarget)}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  pickupDate: e.target.value,
                }))
              }
              className={`date-input-clean ${INPUT_BASE_CLASS} text-left ${
                form.pickupDate
                  ? "text-slate-800"
                  : "text-transparent [&::-webkit-datetime-edit]:opacity-0"
              } ${getValidationBorderClass(isDateOk)}`}
            />
            {!form.pickupDate && (
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-normal text-slate-400">
                dd-mm-yyyy
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-pickup-location" className={LABEL_CLASS}>
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span>Pickup Location *</span>
          </label>
          <input
            id="enquiry-pickup-location"
            type="text"
            required
            placeholder="Kolkata Airport / Salt Lake"
            value={form.pickupLocation}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, pickupLocation: e.target.value }))
            }
            className={`mt-1.5 ${INPUT_BASE_CLASS} ${getValidationBorderClass(isPickupOk)}`}
          />
        </div>
        <div>
          <label htmlFor="enquiry-drop-location" className={LABEL_CLASS}>
            <Navigation className="h-3.5 w-3.5 text-slate-400" />
            <span>Drop Location *</span>
          </label>
          <input
            id="enquiry-drop-location"
            type="text"
            required
            placeholder="Darjeeling / Digha"
            value={form.dropLocation}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, dropLocation: e.target.value }))
            }
            className={`mt-1.5 ${INPUT_BASE_CLASS} ${getValidationBorderClass(isDropOk)}`}
          />
        </div>
      </div>

      {error && (
        <p className="rounded-sm bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-sm border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className={`inline-flex items-center justify-center gap-2 rounded-sm bg-amber-400 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-300 focus:outline-none cursor-pointer disabled:cursor-wait disabled:opacity-70 ${
            onCancel ? "" : "w-full"
          }`}
        >
          <span>{submitting ? "Sending..." : submitLabel}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </div>

      <p className="flex items-center justify-center gap-1.5 pt-0.5 text-[11px] font-medium text-slate-500">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        <span>Instant Kolkata desk review · No online payment required</span>
      </p>
    </form>
  );
}
