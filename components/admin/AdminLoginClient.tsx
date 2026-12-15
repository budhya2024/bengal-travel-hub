"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck } from "lucide-react";
import { adminLogin, errorMessage, getAdminSession } from "@/lib/adminStore";

export default function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
  const headingText = darkMode ? "text-white" : "text-blue-950";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const inputCls = darkMode
    ? "w-full rounded-[4px] border border-[#24324B] bg-[#0B1221] py-2.5 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-red-500 focus:outline-none"
    : "w-full rounded-[4px] border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-950 focus:outline-none";

  return (
    <div
      className={`flex min-h-screen items-center justify-center px-4 py-10 ${shellBg}`}
    >
      <div className={`w-full max-w-md rounded-[4px] border p-6 shadow-sm sm:p-8 ${surface}`}>
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-red-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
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
            <label className={`mb-1.5 block text-xs font-medium ${mutedText}`}>
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          {error && (
            <p className="rounded-[4px] bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="w-full rounded-[4px] bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 cursor-pointer disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? "Signing In..." : "Sign In to Admin"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className={`text-xs font-medium hover:underline ${mutedText}`}
          >
            ← Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
