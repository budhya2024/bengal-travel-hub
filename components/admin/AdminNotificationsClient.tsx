"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, CheckCheck, Inbox } from "lucide-react";
import { useSiteData } from "@/lib/adminStore";
import AdminSidebarShell from "@/components/admin/AdminSidebarShell";

export default function AdminNotificationsClient() {
  const [data] = useSiteData();
  const [darkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem("bth_admin_theme") === "dark";
    } catch {
      return false;
    }
  });
  const [readIds, setReadIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem("bth_admin_read_notifications");
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const notifications = [
    ...data.enquiries.map((item) => ({
      id: item.id,
      title: `New Booking Enquiry — ${item.carName}`,
      detail: `${item.fullName} (${item.phone}) · Pickup: ${item.pickupLocation} on ${item.pickupDate}`,
      source: item.source,
      time: item.createdAt,
    })),
    ...data.contactMessages.map((msg) => ({
      id: msg.id,
      title: `New Contact Message${msg.subject ? `: ${msg.subject}` : ""}`,
      detail: `${msg.fullName} (${msg.phone}) — ${msg.message}`,
      source: "Contact",
      time: msg.createdAt,
    })),
  ]
    // Newest first across both lead types.
    .sort((a, b) => Date.parse(b.time) - Date.parse(a.time));

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? iso
      : d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  };

  const shellBg = darkMode
    ? "bg-[#090F1D] text-slate-100"
    : "bg-[#F8FAFC] text-slate-900";
  const surface = darkMode
    ? "bg-[#131C31] border-[#24324B]"
    : "bg-white border-slate-200";
  const headingText = darkMode ? "text-white" : "text-neutral-950";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const handleMarkAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadIds(allIds);
    try {
      window.localStorage.setItem(
        "bth_admin_read_notifications",
        JSON.stringify(allIds)
      );
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <AdminSidebarShell activeSection="notifications" darkMode={darkMode}>
      <div className={`min-h-screen ${shellBg}`}>
        <header className={`sticky top-0 z-30 border-b px-4 py-3.5 sm:px-6 ${surface}`}>
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold ${
                  darkMode
                    ? "border-[#24324B] bg-[#0F172A] text-slate-200 hover:bg-[#1B2742]"
                    : "border-slate-200 bg-slate-50 text-neutral-950 hover:bg-slate-100"
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Admin</span>
              </Link>
              <h1 className={`flex items-center gap-2 text-base font-bold sm:text-lg ${headingText}`}>
                <Bell className="h-4 w-4 text-amber-600" />
                <span>
                  Notifications ({notifications.length})
                  {unreadCount > 0 ? ` · ${unreadCount} unread` : ""}
                </span>
              </h1>
            </div>

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={unreadCount === 0}
                className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                  unreadCount === 0
                    ? darkMode
                      ? "cursor-not-allowed bg-[#0F172A] text-slate-500"
                      : "cursor-not-allowed bg-slate-100 text-slate-400"
                    : "cursor-pointer bg-amber-400 text-neutral-950 hover:bg-amber-300"
                }`}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>{unreadCount === 0 ? "All Read" : "Mark all as read"}</span>
              </button>
            )}
          </div>
        </header>

        <main className="p-4 sm:p-6">
          <div className={`rounded-[4px] border p-5 ${surface}`}>
            {notifications.length === 0 ? (
              <div className="py-10 text-center">
                <Inbox className={`mx-auto h-8 w-8 ${mutedText}`} />
                <p className={`mt-2 text-sm font-medium ${headingText}`}>
                  No new notifications
                </p>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  New booking enquiries and contact messages will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`flex flex-col justify-between gap-2 rounded-[4px] border p-4 sm:flex-row sm:items-center ${
                      darkMode
                        ? "border-[#24324B] bg-[#0F172A]"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-[4px] bg-amber-400 px-2 py-0.5 text-[10px] font-semibold text-neutral-950">
                          {n.source}
                        </span>
                        <span className={`text-sm font-bold ${headingText}`}>
                          {n.title}
                        </span>
                      </div>
                      <p className={`mt-1 text-xs ${mutedText}`}>{n.detail}</p>
                    </div>
                    <span className={`shrink-0 text-[11px] ${mutedText}`}>
                      {formatTime(n.time)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </AdminSidebarShell>
  );
}
