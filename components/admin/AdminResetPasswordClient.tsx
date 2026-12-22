"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, EyeOff, Lock } from "lucide-react";
import { checkResetToken, errorMessage, resetPassword } from "@/lib/adminStore";
import { MIN_PASSWORD_LENGTH } from "@/lib/validation";

type Stage = "checking" | "invalid" | "form" | "done";

/** Reads the token from "#token=…" (never sent to the server in the page request). */
function readToken(): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.hash.slice(1)).get("token") ?? "";
}

export default function AdminResetPasswordClient() {
  const [token, setToken] = useState("");
  const [stage, setStage] = useState<Stage>("checking");
  const [invalidMessage, setInvalidMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [darkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem("bth_admin_theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    let run = 0;
    const check = () => {
      const current = ++run;
      const found = readToken();
      // Drop the token from the address bar (and so from history and screenshots).
      if (found) window.history.replaceState(null, "", window.location.pathname);
      const fail = (message: string) => {
        if (current !== run) return;
        setInvalidMessage(message);
        setStage("invalid");
      };
      if (!found) {
        Promise.resolve().then(() => fail("This reset link is incomplete. Please open the link from the email again, or request a new one."));
        return;
      }
      setStage("checking");
      setError(null);
      checkResetToken(found)
        .then(() => {
          if (current !== run) return;
          setToken(found);
          setStage("form");
        })
        .catch((err) => fail(errorMessage(err)));
    };
    // Pasting another link into this tab only changes the "#token=…" part, which doesn't reload the page.
    const onHashChange = () => {
      if (readToken()) check();
    };
    Promise.resolve().then(check);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      run = -1;
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`New password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await resetPassword(token, password);
      setPassword("");
      setConfirm("");
      setStage("done");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const shellBg = darkMode ? "bg-[#090F1D] text-slate-100" : "bg-[#F8FAFC] text-slate-900";
  const surface = darkMode ? "bg-[#131C31] border-[#24324B]" : "bg-white border-slate-200";
  const headingText = darkMode ? "text-white" : "text-neutral-950";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const inputCls = darkMode
    ? "w-full rounded-[4px] border border-[#24324B] bg-[#0B1221] py-2.5 pl-9 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
    : "w-full rounded-[4px] border border-slate-200 bg-white py-2.5 pl-9 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none";
  const primaryBtn =
    "block w-full rounded-[4px] bg-amber-400 px-4 py-2.5 text-center text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-300 cursor-pointer disabled:cursor-wait disabled:opacity-70";

  return (
    <div className={`flex min-h-screen items-center justify-center px-4 py-10 ${shellBg}`}>
      <div className={`w-full max-w-md rounded-[4px] border p-6 shadow-sm sm:p-8 ${surface}`}>
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/images/logo.png" alt="Bengal Traveller Hub" className="h-12 w-12 shrink-0 rounded-full object-contain" />
          <div>
            <h1 className={`text-lg font-bold ${headingText}`}>Bengal Traveller Hub</h1>
            <p className={`text-xs ${mutedText}`}>Reset Admin Password</p>
          </div>
        </div>

        {stage === "checking" && <p className={`mt-6 text-sm ${mutedText}`}>Checking your reset link…</p>}

        {stage === "invalid" && (
          <div className="mt-6 space-y-4">
            <p role="alert" className="rounded-[4px] bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {invalidMessage}
            </p>
            <Link href="/admin/login" className={primaryBtn}>
              Back to Sign In
            </Link>
          </div>
        )}

        {stage === "form" && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {(
              [
                ["new-password", "New Password", password, setPassword, `At least ${MIN_PASSWORD_LENGTH} characters`],
                ["confirm-password", "Confirm New Password", confirm, setConfirm, "Type it again"],
              ] as const
            ).map(([id, label, value, setValue, placeholder]) => (
              <div key={id}>
                <label htmlFor={id} className={`mb-1.5 block text-xs font-medium ${mutedText}`}>
                  {label}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id={id}
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    placeholder={placeholder}
                    value={value}
                    maxLength={200}
                    onChange={(e) => setValue(e.target.value)}
                    className={inputCls}
                  />
                  {id === "new-password" && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {error && (
              <p role="alert" className="rounded-[4px] bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} aria-busy={submitting} className={primaryBtn}>
              {submitting ? "Saving..." : "Set New Password"}
            </button>
            <p className={`text-center text-xs ${mutedText}`}>
              You&apos;ll be signed out on every device and can sign in with the new password.
            </p>
          </form>
        )}

        {stage === "done" && (
          <div className="mt-6 space-y-4">
            <p role="status" className="flex items-center gap-2 rounded-[4px] bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Your password has been changed. Please sign in with the new password.
            </p>
            <Link href="/admin/login" className={primaryBtn}>
              Go to Sign In
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
