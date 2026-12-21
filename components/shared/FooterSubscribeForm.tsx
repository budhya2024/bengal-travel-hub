"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { errorMessage, subscribeEmail } from "@/lib/adminStore";
import { getValidationBorderClass, isValidEmail } from "@/lib/validation";

export default function FooterSubscribeForm() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isEmailOk = isValidEmail(email);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!isEmailOk) {
      setError("Please enter a valid email address.");
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await subscribeEmail(email.trim(), "Footer");
      setSubscribed(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (subscribed) {
    return (
      <div className="flex flex-wrap items-center gap-2.5 rounded-sm border border-neutral-800 bg-neutral-900/70 px-4 py-2.5 text-sm text-white">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400 text-neutral-950">
          <Check className="h-3.5 w-3.5" />
        </span>
        <span className="min-w-0 break-words">
          Subscribed! Updates will go to{" "}
          <span className="font-semibold break-all">{email}</span>.
        </span>
        <button
          type="button"
          onClick={() => {
            setEmail("");
            setSubscribed(false);
          }}
          className="ml-auto text-xs font-semibold text-yellow-300 hover:text-yellow-200 cursor-pointer"
        >
          Change
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 sm:relative sm:block"
      >
        <label htmlFor="footer-subscribe-email" className="sr-only">
          Email address
        </label>
        <div className="relative w-full">
          <input
            id="footer-subscribe-email"
            type="email"
            required
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`w-full rounded-full border bg-white py-3 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-0 ${
              isEmailOk ? "pr-10 sm:pr-44" : "pr-4 sm:pr-36"
            } ${getValidationBorderClass(
              isEmailOk,
              "border-neutral-800 focus:border-amber-500"
            )}`}
          />
          {isEmailOk && (
            <span
              aria-label="Valid email address"
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600 sm:right-38"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
            </span>
          )}
        </div>
        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-neutral-950 shadow-sm transition-colors hover:bg-amber-300 cursor-pointer disabled:cursor-wait disabled:opacity-70 sm:w-36 sm:absolute sm:right-0 sm:bottom-0 sm:top-0"
        >
          <span>Subscribe</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-yellow-300">{error}</p>
      )}
    </div>
  );
}
