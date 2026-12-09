"use client";

import React, { useState } from "react";
import {
  Calendar,
  CarFront,
  Check,
  Clock,
  Mail,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { CARS, Car } from "@/lib/cars";
import {
  getValidationBorderClass,
  hasText,
  isValidEmail,
  isValidPhone,
  sanitizePhoneInput,
  sanitizePositiveDaysInput,
} from "@/lib/validation";
import { ArrowRightIcon, CheckIcon } from "./Icons";

export interface BookingEnquiryFormProps {
  car: Car | null;
  onCancel?: () => void;
  onDone?: () => void;
  doneLabel?: string;
  submitLabel?: string;
}

interface EnquiryFormState {
  carSlug: string;
  fullName: string;
  email: string;
  phone: string;
  pickupDate: string;
  rentalDays: string;
  pickupLocation: string;
  dropLocation: string;
}

const LABEL_CLASS =
  "flex items-center gap-1.5 text-xs font-medium text-slate-500";

const INPUT_BASE_CLASS =
  "mt-1.5 w-full rounded-sm border bg-white px-3 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:outline-none focus:ring-0";

export default function BookingEnquiryForm({
  car,
  onCancel,
  onDone,
  doneLabel = "New Enquiry",
  submitLabel = "Send Enquiry",
}: BookingEnquiryFormProps) {
  const [form, setForm] = useState<EnquiryFormState>({
    carSlug: car?.slug ?? CARS[0].slug,
    fullName: "",
    email: "",
    phone: "",
    pickupDate: "",
    rentalDays: "",
    pickupLocation: "",
    dropLocation: "",
  });
  const [carSelected, setCarSelected] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedCar =
    CARS.find((item) => item.slug === form.carSlug) ?? car ?? CARS[0];

  const isNameValid = hasText(form.fullName);
  const isEmailOk = isValidEmail(form.email);
  const isPhoneOk = isValidPhone(form.phone);
  const isDateOk = Boolean(form.pickupDate);
  const isDaysOk = Number(form.rentalDays) >= 1;
  const isPickupOk = hasText(form.pickupLocation);
  const isDropOk = hasText(form.dropLocation);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !isNameValid ||
      !isEmailOk ||
      !isPhoneOk ||
      !isDateOk ||
      !isDaysOk ||
      !isPickupOk ||
      !isDropOk
    ) {
      setError(
        "Please complete all required fields with a valid email and 10-digit contact number."
      );
      return;
    }

    setError(null);
    setSubmittedRef(`BTH-${Math.floor(100000 + Math.random() * 900000)}`);
  };

  const handleDone = () => {
    if (onDone) {
      onDone();
      return;
    }

    setSubmittedRef(null);
    setError(null);
    setCarSelected(false);
    setForm({
      carSlug: car?.slug ?? CARS[0].slug,
      fullName: "",
      email: "",
      phone: "",
      pickupDate: "",
      rentalDays: "",
      pickupLocation: "",
      dropLocation: "",
    });
  };

  if (submittedRef) {
    return (
      <div className="py-4 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-950 text-red-400">
          <CheckIcon className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold tracking-tight text-blue-950">
          Enquiry Received
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Reference{" "}
          <span className="font-mono font-semibold text-blue-950">
            {submittedRef}
          </span>{" "}
          for{" "}
          <span className="font-semibold text-blue-950">{selectedCar.name}</span>{" "}
          ({form.rentalDays}{" "}
          {Number(form.rentalDays) === 1 ? "day" : "days"}). We will contact{" "}
          <span className="font-semibold text-blue-950">{form.phone}</span> and{" "}
          <span className="font-semibold text-blue-950">{form.email}</span>{" "}
          shortly.
        </p>
        <button
          type="button"
          onClick={handleDone}
          className="mt-5 w-full rounded-sm bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none cursor-pointer"
        >
          {doneLabel}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {!car && (
        <div>
          <label htmlFor="enquiry-car" className={LABEL_CLASS}>
            <CarFront className="h-3.5 w-3.5 text-slate-400" />
            <span>Select Car</span>
          </label>
          <select
            id="enquiry-car"
            value={form.carSlug}
            onChange={(e) => {
              setCarSelected(true);
              setForm((prev) => ({ ...prev, carSlug: e.target.value }));
            }}
            className={`${INPUT_BASE_CLASS} ${getValidationBorderClass(carSelected)}`}
          >
            {CARS.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name} ({item.seatingCapacity})
              </option>
            ))}
          </select>
        </div>
      )}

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
          className={`${INPUT_BASE_CLASS} ${getValidationBorderClass(isNameValid)}`}
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="enquiry-email" className={LABEL_CLASS}>
            <Mail className="h-3.5 w-3.5 text-slate-400" />
            <span>Email *</span>
          </label>
          <div className="relative mt-1.5">
            <input
              id="enquiry-email"
              type="email"
              required
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, email: e.target.value }))
              }
              className={`${INPUT_BASE_CLASS} mt-0 pr-9 ${getValidationBorderClass(isEmailOk)}`}
            />
            {isEmailOk && (
              <span
                aria-label="Valid email"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>
        <div>
          <label htmlFor="enquiry-phone" className={LABEL_CLASS}>
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            <span>Contact Number *</span>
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
              className={`${INPUT_BASE_CLASS} mt-0 pr-9 ${getValidationBorderClass(isPhoneOk)}`}
            />
            {isPhoneOk && (
              <span
                aria-label="Valid contact number"
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
              value={form.pickupDate}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  pickupDate: e.target.value,
                }))
              }
              className={`${INPUT_BASE_CLASS} mt-0 min-h-[46px] pr-9 text-left sm:pr-3 ${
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
            <Calendar className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 sm:hidden" />
          </div>
        </div>
        <div>
          <label htmlFor="enquiry-days" className={LABEL_CLASS}>
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            <span>Number of Days *</span>
          </label>
          <input
            id="enquiry-days"
            type="text"
            inputMode="numeric"
            maxLength={2}
            required
            placeholder="e.g. 3 (1–90)"
            value={form.rentalDays}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                rentalDays: sanitizePositiveDaysInput(e.target.value),
              }))
            }
            className={`${INPUT_BASE_CLASS} ${getValidationBorderClass(isDaysOk)}`}
          />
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
            placeholder="Kolkata Airport / City"
            value={form.pickupLocation}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                pickupLocation: e.target.value,
              }))
            }
            className={`${INPUT_BASE_CLASS} ${getValidationBorderClass(isPickupOk)}`}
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
              setForm((prev) => ({
                ...prev,
                dropLocation: e.target.value,
              }))
            }
            className={`${INPUT_BASE_CLASS} ${getValidationBorderClass(isDropOk)}`}
          />
        </div>
      </div>

      {error && (
        <p className="rounded-sm bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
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
          className={`inline-flex items-center justify-center gap-2 rounded-sm bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none cursor-pointer ${
            onCancel ? "" : "w-full"
          }`}
        >
          <span>{submitLabel}</span>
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
