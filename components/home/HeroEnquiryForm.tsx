"use client";

import React, { useId, useState } from "react";
import { Calendar, CarFront, Check, MapPin, Phone, User } from "lucide-react";
import { errorMessage, submitEnquiry, useSiteData } from "@/lib/adminStore";
import {
  hasText,
  isValidPhone,
  openDatePicker,
  sanitizePhoneInput,
} from "@/lib/validation";
import { ArrowRightIcon, CheckIcon } from "@/components/shared/Icons";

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
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedCar = cars.find((car) => car.slug === form.carSlug) ?? cars[0];
  const selectedCarName = selectedCar?.name ?? "Any available car";

  const isNameOk = hasText(form.fullName);
  const isPhoneOk = isValidPhone(form.phone);
  const isDateOk = Boolean(form.pickupDate);
  const isLocationOk = hasText(form.pickupLocation);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!isNameOk || !isPhoneOk || !isDateOk || !isLocationOk) {
      setError(
        "Please enter your name, a valid 10-digit phone number, pickup date, and pickup location."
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
      setSubmittedRef(id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="mx-auto max-w-6xl rounded-sm bg-white p-1.5 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)] sm:rounded-md sm:bg-white/15 sm:p-2 sm:shadow-2xl sm:backdrop-blur-md">
        <div className="flex flex-col items-start justify-between gap-4 rounded-sm bg-white px-5 py-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-950 text-red-400">
              <CheckIcon className="h-5 w-5" />
            </span>
            <p className="text-left text-sm text-slate-700">
              Enquiry{" "}
              <span className="font-mono font-semibold text-blue-950">
                {submittedRef}
              </span>{" "}
              received for{" "}
              <span className="font-semibold text-blue-950">
                {selectedCarName}
              </span>{" "}
              from{" "}
              <span className="font-semibold text-blue-950">
                {form.pickupLocation}
              </span>{" "}
              on{" "}
              <span className="font-semibold text-blue-950">
                {form.pickupDate}
              </span>
              . Thank you,{" "}
              <span className="font-semibold text-blue-950">
                {form.fullName}
              </span>
              —our desk will call{" "}
              <span className="font-semibold text-blue-950">{form.phone}</span>{" "}
              shortly.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCarSelected(false);
              setForm({ ...INITIAL_FORM, carSlug: defaultCarSlug });
              setSubmittedRef(null);
            }}
            className="shrink-0 rounded-sm bg-blue-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-900 cursor-pointer"
          >
            New Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl rounded-sm bg-white p-1.5 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.08)] sm:rounded-md sm:bg-white/15 sm:p-2 sm:shadow-2xl sm:backdrop-blur-md">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 items-stretch divide-y divide-slate-200 rounded-sm bg-white sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-12 lg:divide-x"
      >
        <div
          className={`px-3.5 pt-2.5 text-left lg:col-span-2 ${
            isNameOk ? "border-b-2 border-b-green-600" : ""
          }`}
        >
          <label htmlFor={`${uid}-name`} className={LABEL_CLASS}>
            <User className="h-3.5 w-3.5 text-slate-400" />
            <span>Full Name</span>
          </label>
          <input
            id={`${uid}-name`}
            type="text"
            required
            placeholder="Your name"
            value={form.fullName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, fullName: e.target.value }))
            }
            className="h-[44px] w-full bg-transparent text-sm font-medium text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div
          className={`px-3.5 pt-2.5 text-left lg:col-span-2 ${
            isPhoneOk ? "border-b-2 border-b-green-600" : ""
          }`}
        >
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

        <div
          className={`px-3.5 pt-2.5 text-left lg:col-span-2 ${
            carSelected ? "border-b-2 border-b-green-600" : ""
          }`}
        >
          <label htmlFor={`${uid}-car`} className={LABEL_CLASS}>
            <CarFront className="h-3.5 w-3.5 text-slate-400" />
            <span>Select Car</span>
          </label>
          <select
            id={`${uid}-car`}
            value={form.carSlug}
            onChange={(e) => {
              setCarSelected(true);
              setForm((prev) => ({ ...prev, carSlug: e.target.value }));
            }}
            className="h-[44px] w-full bg-transparent text-sm font-medium text-slate-700 focus:text-blue-950 focus:outline-none cursor-pointer"
          >
            {cars.map((car) => (
              <option key={car.slug} value={car.slug}>
                {car.name}
              </option>
            ))}
          </select>
        </div>

        <div
          className={`px-3.5 pt-2.5 text-left lg:col-span-2 ${
            isDateOk ? "border-b-2 border-b-green-600" : ""
          }`}
        >
          <label htmlFor={`${uid}-date`} className={LABEL_CLASS}>
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Pickup Date</span>
          </label>
          <div className="relative">
            <input
              id={`${uid}-date`}
              type="date"
              required
              value={form.pickupDate}
              onClick={(e) => openDatePicker(e.currentTarget)}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, pickupDate: e.target.value }))
              }
              className={`date-input-clean h-[44px] w-full bg-transparent text-left text-sm font-medium focus:outline-none ${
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
          </div>
        </div>

        <div
          className={`px-3.5 pt-2.5 text-left sm:col-span-2 lg:col-span-2 ${
            isLocationOk ? "border-b-2 border-b-green-600" : ""
          }`}
        >
          <label htmlFor={`${uid}-location`} className={LABEL_CLASS}>
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span>Pickup Location</span>
          </label>
          <input
            id={`${uid}-location`}
            type="text"
            required
            placeholder="Airport / Salt Lake"
            value={form.pickupLocation}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, pickupLocation: e.target.value }))
            }
            className="h-[44px] w-full bg-transparent text-sm font-medium text-slate-800 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        <div className="p-2 sm:col-span-2 lg:col-span-2">
          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="inline-flex h-full min-h-[46px] w-full items-center justify-center gap-1.5 rounded-sm bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none cursor-pointer disabled:cursor-wait disabled:opacity-70"
          >
            <span>{submitting ? "Sending..." : "Send Enquiry"}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-2 rounded-sm bg-red-50 px-3 py-1.5 text-center text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
