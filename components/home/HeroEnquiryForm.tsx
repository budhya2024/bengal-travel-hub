"use client";

import React, { useId, useState } from "react";
import { Calendar, CarFront, Check, MapPin, Phone, User } from "lucide-react";
import { errorMessage, submitEnquiry, useSiteData } from "@/lib/adminStore";
import {
  getTodayDateString,
  hasText,
  isValidPhone,
  openDatePicker,
  sanitizePhoneInput,
} from "@/lib/validation";
import { ArrowRightIcon } from "@/components/shared/Icons";
import ThankYouModal from "@/components/shared/ThankYouModal";

interface HeroFormState {
  fullName: string;
  phone: string;
  carSlug: string;
  pickupDate: string;
  pickupLocation: string;
}

const INITIAL_FORM: HeroFormState = {
  fullName: "",
  phone: "",
  carSlug: "",
  pickupDate: "",
  pickupLocation: "",
};

const LABEL_CLASS =
  "flex items-center gap-1.5 text-xs font-medium text-slate-500";

export default function HeroEnquiryForm() {
  const uid = useId();
  const [siteData] = useSiteData();
  const cars = siteData.cars;
  const defaultCarSlug = cars[0]?.slug ?? "";
  const [form, setForm] = useState<HeroFormState>(() => ({
    ...INITIAL_FORM,
    carSlug: defaultCarSlug,
  }));
  const [carSelected, setCarSelected] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    id: string;
    carName: string;
    pickupDate: string;
    phone: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [today] = useState(() =>
    typeof window === "undefined" ? "" : getTodayDateString()
  );

  const selectedCar = cars.find((car) => car.slug === form.carSlug) ?? cars[0];
  const selectedCarName = selectedCar?.name ?? "Any available car";

  const isNameOk = hasText(form.fullName);
  const isPhoneOk = isValidPhone(form.phone);
  const isDateOk = Boolean(form.pickupDate) && (!today || form.pickupDate >= today);
  const isLocationOk = hasText(form.pickupLocation);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!isNameOk || !isPhoneOk || !isDateOk || !isLocationOk) {
      setError(
        "Please enter your name, a valid 10-digit phone number, today or a future pickup date, and pickup location."
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const { id } = await submitEnquiry({
        source: "Hero",
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        carSlug: selectedCar?.slug ?? "",
        pickupDate: form.pickupDate,
        pickupLocation: form.pickupLocation.trim(),
      });
      setSubmittedInfo({
        id,
        carName: selectedCarName,
        pickupDate: form.pickupDate,
        phone: form.phone.trim(),
      });
      setCarSelected(false);
      setForm({ ...INITIAL_FORM, carSlug: defaultCarSlug });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl rounded-sm bg-white p-1.5 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)] sm:rounded-md sm:bg-white/15 sm:p-2 sm:shadow-2xl sm:backdrop-blur-md">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-stretch divide-y divide-slate-200 rounded-sm bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-12 lg:divide-x"
      >
        <div className="px-3.5 pt-2.5 text-left lg:col-span-2">
          <label htmlFor={`${uid}-name`} className={LABEL_CLASS}>
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span>Full Name</span>
          </label>
          <div className="relative">
            <input
              id={`${uid}-name`}
              type="text"
              required
              placeholder="Your name"
              value={form.fullName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, fullName: e.target.value }))
              }
              className="h-[44px] w-full bg-transparent pr-7 text-sm font-medium text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
            />
            {isNameOk && (
              <span
                aria-label="Valid name"
                className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>

        <div className="px-3.5 pt-2.5 text-left lg:col-span-2">
          <label htmlFor={`${uid}-phone`} className={LABEL_CLASS}>
            <Phone className="h-3.5 w-3.5 text-slate-400" />
            <span>Phone Number</span>
          </label>
          <div className="relative">
            <input
              id={`${uid}-phone`}
              type="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              required
              placeholder="9830012345"
              value={form.phone}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  phone: sanitizePhoneInput(e.target.value),
                }))
              }
              className="h-[44px] w-full bg-transparent pr-7 text-sm font-medium text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
            />
            {isPhoneOk && (
              <span
                aria-label="Valid phone number"
                className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>

        <div className="px-3.5 pt-2.5 text-left lg:col-span-2">
          <label htmlFor={`${uid}-car`} className={LABEL_CLASS}>
            <CarFront className="h-3.5 w-3.5 text-slate-400" />
            <span>Select Car</span>
          </label>
          <div className="relative">
            <select
              id={`${uid}-car`}
              value={form.carSlug}
              onChange={(e) => {
                setCarSelected(true);
                setForm((prev) => ({ ...prev, carSlug: e.target.value }));
              }}
              className="h-[44px] w-full bg-transparent pr-7 text-sm font-medium text-slate-700 focus:text-neutral-950 focus:outline-none cursor-pointer"
            >
              {cars.map((car) => (
                <option key={car.slug} value={car.slug}>
                  {car.name}
                </option>
              ))}
            </select>
            {carSelected && (
              <span
                aria-label="Car selected"
                className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>

        <div className="px-3.5 pt-2.5 text-left lg:col-span-2">
          <label htmlFor={`${uid}-date`} className={LABEL_CLASS}>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Pickup Date</span>
          </label>
          <div className="relative">
            <input
              id={`${uid}-date`}
              type="date"
              required
              min={today || undefined}
              value={form.pickupDate}
              onClick={(e) => openDatePicker(e.currentTarget)}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, pickupDate: e.target.value }))
              }
              className={`date-input-clean h-[44px] w-full bg-transparent pr-7 text-left text-sm font-medium focus:outline-none ${
                form.pickupDate
                  ? "text-slate-800"
                  : "text-transparent [&::-webkit-datetime-edit]:opacity-0"
              }`}
            />
            {!form.pickupDate && (
              <span className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-sm font-normal text-slate-400">
                dd-mm-yyyy
              </span>
            )}
            {isDateOk && (
              <span
                aria-label="Valid pickup date"
                className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>

        <div className="px-3.5 pt-2.5 text-left sm:col-span-2 lg:col-span-2">
          <label htmlFor={`${uid}-location`} className={LABEL_CLASS}>
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span>Pickup Location</span>
          </label>
          <div className="relative">
            <input
              id={`${uid}-location`}
              type="text"
              required
              placeholder="Airport / Salt Lake"
              value={form.pickupLocation}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, pickupLocation: e.target.value }))
              }
              className="h-[44px] w-full bg-transparent pr-7 text-sm font-medium text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
            />
            {isLocationOk && (
              <span
                aria-label="Valid pickup location"
                className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
        </div>

        <div className="p-2 sm:col-span-2 lg:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="inline-flex h-full min-h-[46px] w-full items-center justify-center gap-1.5 rounded-sm bg-amber-400 px-4 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-300 focus:outline-none cursor-pointer disabled:cursor-wait disabled:opacity-70"
          >
            <span>{submitting ? "Sending..." : "Send Enquiry"}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-2 rounded-sm bg-amber-50 px-3 py-1.5 text-center text-xs font-medium text-amber-800">
          {error}
        </p>
      )}

      <ThankYouModal
        isOpen={Boolean(submittedInfo)}
        onClose={() => setSubmittedInfo(null)}
        referenceId={submittedInfo?.id ?? ""}
        carName={submittedInfo?.carName ?? ""}
        pickupDate={submittedInfo?.pickupDate ?? ""}
        phone={submittedInfo?.phone ?? ""}
      />
    </div>
  );
}
