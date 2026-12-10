"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, ShieldCheck } from "lucide-react";

const ADMIN_EMAIL = "admin@bengaltravellerhub.com";
const ADMIN_PASS = "admin123";

export default function AdminLoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [darkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem("bth_admin_theme") === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (window.localStorage.getItem("bth_admin_auth") === "true") {
        router.replace("/admin");
      }
    } catch {
      // Ignore
    }
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    let expectedPass = ADMIN_PASS;
    try {
      const savedPass = window.localStorage.getItem("bth_admin_password");
      if (savedPass) expectedPass = savedPass;
    } catch {
      // Ignore
    }

    if (
      email.trim().toLowerCase() === ADMIN_EMAIL &&
      password === expectedPass
    ) {
      try {
        window.localStorage.setItem("bth_admin_auth", "true");
      } catch {
        // Ignore
      }
      setError(null);
      router.push("/admin");
      return;
    }
    setError("Invalid email or password.");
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
            className="w-full rounded-[4px] bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 cursor-pointer"
          >
            Sign In to Admin
          </button>
        </form>

        <div
          className={`mt-5 rounded-[4px] border p-3 text-xs ${
            darkMode
              ? "border-[#24324B] bg-[#0F172A] text-slate-300"
              : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          <p className="font-semibold">Demo Credentials:</p>
          <p className="mt-0.5 font-mono">
            {ADMIN_EMAIL} / {ADMIN_PASS}
          </p>
        </div>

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
