"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { CarBrandIcon } from "@/components/shared/Icons";
import { adminLogin, errorMessage, getAdminSession, requestPasswordReset } from "@/lib/adminStore";

export default function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetSending, setResetSending] = useState(false);
  const [resetResult, setResetResult] = useState<{ ok: boolean; text: string } | null>(null);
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

  // Already signed in (valid server session)? Go straight to the dashboard.
  useEffect(() => {
    let cancelled = false;
    getAdminSession()
      .then(() => {
        if (!cancelled) router.replace("/admin");
      })
      .catch(() => {
        // Not signed in — stay on the login page.
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleResetRequest = async () => {
    const target = resetEmail.trim().toLowerCase();
    if (!target || resetSending) return;
    setResetSending(true);
    setResetResult(null);
    try {
      const { message } = await requestPasswordReset(target);
      setResetResult({ ok: true, text: message });
    } catch (err) {
      setResetResult({ ok: false, text: errorMessage(err) });
    } finally {
      setResetSending(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await adminLogin(email.trim().toLowerCase(), password);
      setPassword("");
      router.replace("/admin");
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  };

  const shellBg = darkMode
    ? "bg-[#090F1D] text-slate-100"
    : "bg-[#F8FAFC] text-slate-900";
  const surface = darkMode
    ? "bg-[#131C31] border-[#24324B]"
    : "bg-white border-slate-200";
  const headingText = darkMode ? "text-white" : "text-neutral-950";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const inputCls = darkMode
    ? "w-full rounded-[4px] border border-[#24324B] bg-[#0B1221] py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
    : "w-full rounded-[4px] border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none";

  return (
    <div
      className={`flex min-h-screen items-center justify-center px-4 py-10 ${shellBg}`}
    >
      <div className={`w-full max-w-md rounded-[4px] border p-6 shadow-sm sm:p-8 ${surface}`}>
        <div className="flex items-center gap-3">
          <img
            src="/assets/images/logo.png"
            alt="Bengal Traveller Hub"
            className="h-12 w-12 shrink-0 rounded-full object-contain"
          />
          <div>
            <h1 className={`text-lg font-bold ${headingText}`}>
              Bengal Traveller Hub
            </h1>
            <p className={`text-xs ${mutedText}`}>Admin Panel Sign In</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className={`mb-1.5 block text-xs font-medium ${mutedText}`}>
              Admin Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="admin@bengaltravellerhub.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className={`block text-xs font-medium ${mutedText}`}>
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setShowForgot((prev) => !prev);
                  setResetEmail((prev) => prev || email.trim());
                  setResetResult(null);
                }}
                aria-expanded={showForgot}
                className="text-xs font-semibold text-amber-600 hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputCls} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {showForgot && (
            <div
              className={`rounded-[4px] border p-3 text-xs ${darkMode
                ? "border-[#24324B] bg-[#0F172A] text-slate-300"
                : "border-amber-200 bg-amber-50 text-neutral-900"
                }`}
            >
              <p className="font-semibold">Reset your password</p>
              <p className="mt-1">
                Enter your admin email and we&apos;ll send you a link to set a new password.
              </p>
              {/* Not a nested <form>: Enter here sends the link instead of signing in. */}
              <div className="mt-2.5 flex gap-2">
                <input
                  type="email"
                  aria-label="Email for password reset"
                  autoComplete="username"
                  placeholder="admin@bengaltravellerhub.com"
                  value={resetEmail}
                  maxLength={254}
                  onChange={(e) => setResetEmail(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleResetRequest();
                    }
                  }}
                  className={`min-w-0 flex-1 rounded-[4px] border px-2.5 py-1.5 text-xs focus:outline-none ${darkMode
                    ? "border-[#24324B] bg-[#0B1221] text-slate-100 placeholder:text-slate-500 focus:border-amber-500"
                    : "border-amber-200 bg-white text-slate-800 placeholder:text-slate-400 focus:border-neutral-950"
                    }`}
                />
                <button
                  type="button"
                  onClick={() => void handleResetRequest()}
                  disabled={resetSending || !resetEmail.trim()}
                  className="shrink-0 rounded-[4px] bg-amber-400 px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {resetSending ? "Sending..." : "Send Reset Link"}
                </button>
              </div>
              {resetResult && (
                <p
                  role={resetResult.ok ? "status" : "alert"}
                  className={`mt-2 font-medium ${resetResult.ok ? "text-green-700" : "text-red-600"}`}
                >
                  {resetResult.text}
                </p>
              )}
            </div>
          )}

          {error && (
            <p className="rounded-[4px] bg-red-50 px-3 py-2 text-xs font-medium text-amber-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="w-full rounded-[4px] bg-amber-400 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-300 cursor-pointer disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? "Signing In..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="mt-5 text-center">

        </div>
      </div>
    </div>
  );
}
