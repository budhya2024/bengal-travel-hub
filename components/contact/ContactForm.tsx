"use client";

import React, { useState } from "react";
import { Check, Mail, MessageSquare, Phone, Tag, User } from "lucide-react";
import { errorMessage, submitContactMessage } from "@/lib/adminStore";
import {
  getValidationBorderClass,
  hasText,
  isValidEmail,
  isValidPhone,
  sanitizePhoneInput,
} from "@/lib/validation";
import { ArrowRightIcon, CheckIcon } from "@/components/shared/Icons";

interface ContactFormState {
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
}

const INITIAL_STATE: ContactFormState = {
  fullName: "",
  phone: "",
  email: "",
  subject: "",
  message: "",
};

const CONTACT_LABEL_CLASS =
  "flex items-center gap-1.5 text-xs font-medium text-slate-500";

const CONTACT_INPUT_BASE =
  "h-[46px] w-full rounded-sm border bg-white px-3.5 text-sm leading-normal text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:outline-none focus:ring-0";

export default function ContactForm() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_STATE);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isNameOk = hasText(form.fullName);
  const isPhoneOk = isValidPhone(form.phone);
  const isEmailOk = isValidEmail(form.email);
  const isSubjectOk = hasText(form.subject);
  const isMessageOk = hasText(form.message);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!isNameOk || !isPhoneOk || !isMessageOk) {
      setError(
        "Please enter your name, a valid 10-digit phone number, and your message."
      );
      return;
    }

    if (hasText(form.email) && !isEmailOk) {
      setError("Please enter a valid email address or leave it blank.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const { id } = await submitContactMessage({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      setSubmittedRef(id);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_STATE);
    setSubmittedRef(null);
    setError(null);
  };

  if (submittedRef) {
    return (
      <div className="rounded-xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_4px_24px_-6px_rgba(15,23,42,0.07)] sm:p-10">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <CheckIcon className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-blue-950">
          Message Sent Successfully
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Thank you,{" "}
          <span className="font-medium text-slate-900">{form.fullName}</span>.
          Our Kolkata travel desk has received your enquiry (Reference{" "}
          <span className="font-mono font-semibold text-blue-950">
            {submittedRef}
          </span>
          ) and will reach out to{" "}
          <span className="font-medium text-slate-900">{form.phone}</span>{" "}
          shortly.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-6 rounded-lg bg-red-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700 cursor-pointer"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-sm border border-slate-200 bg-white shadow-[0_4px_24px_-6px_rgba(15,23,42,0.06)]">
      <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-5 sm:px-8">

        <h2 className="mt-1 text-xl font-bold tracking-tight text-blue-950">
          Send Us a Message
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-500">
          Tell us about your travel dates, seating preference, or route
          questions.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-white p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className={CONTACT_LABEL_CLASS}>
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span>Full Name *</span>
            </label>
            <input
              id="contact-name"
              type="text"
              required
              placeholder="e.g. Soham Chatterjee"
              value={form.fullName}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, fullName: e.target.value }))
              }
              className={`mt-1.5 ${CONTACT_INPUT_BASE} ${getValidationBorderClass(isNameOk)}`}
            />
          </div>
          <div>
            <label htmlFor="contact-phone" className={CONTACT_LABEL_CLASS}>
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <span>Phone Number *</span>
            </label>
            <div className="relative mt-1.5">
              <input
                id="contact-phone"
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
                className={`${CONTACT_INPUT_BASE} pr-9 ${getValidationBorderClass(isPhoneOk)}`}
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-email" className={CONTACT_LABEL_CLASS}>
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>Email Address</span>
            </label>
            <div className="relative mt-1.5">
              <input
                id="contact-email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                className={`${CONTACT_INPUT_BASE} pr-9 ${getValidationBorderClass(isEmailOk)}`}
              />
              {isEmailOk && (
                <span
                  aria-label="Valid email address"
                  className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
                >
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                </span>
              )}
            </div>
          </div>
          <div>
            <label htmlFor="contact-subject" className={CONTACT_LABEL_CLASS}>
              <Tag className="h-3.5 w-3.5 text-slate-400" />
              <span>Subject</span>
            </label>
            <input
              id="contact-subject"
              type="text"
              placeholder="e.g. Weekend trip to Darjeeling"
              value={form.subject}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, subject: e.target.value }))
              }
              className={`mt-1.5 ${CONTACT_INPUT_BASE} ${getValidationBorderClass(isSubjectOk)}`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className={CONTACT_LABEL_CLASS}>
            <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
            <span>Message *</span>
          </label>
          <textarea
            id="contact-message"
            rows={4}
            required
            placeholder="Share your destination, preferred car or seating capacity, and travel dates..."
            value={form.message}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, message: e.target.value }))
            }
            className={`mt-1.5 w-full rounded-sm border bg-white px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:outline-none focus:ring-0 ${getValidationBorderClass(isMessageOk)}`}
          />
        </div>

        {error && (
          <p className="rounded-sm bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-red-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none cursor-pointer disabled:cursor-wait disabled:opacity-70 sm:w-auto"
        >
          <span>{submitting ? "Submitting..." : "Submit Enquiry"}</span>
          <ArrowRightIcon className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
