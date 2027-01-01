"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CarFront,
  CheckCircle2,
  ExternalLink,
  FileText,
  HelpCircle,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Pencil,
  PhoneCall,
  Plus,
  RotateCcw,
  Settings,
  Sun,
  Trash2,
  Users,
  X,
} from "lucide-react";
import AdminReviewsSettings from "@/components/admin/AdminReviewsSettings";
import PolicyTextEditor from "@/components/admin/PolicyTextEditor";
import { CarBrandIcon } from "@/components/shared/Icons";
import {
  adminLogout,
  changeAdminPassword,
  errorMessage,
  SiteData,
  useAdminSync,
  useSiteData,
} from "@/lib/adminStore";
import { MIN_PASSWORD_LENGTH } from "@/lib/validation";
import { buildLeadSeries } from "@/lib/adminUtils";
import { BlogPost } from "@/lib/blog";

type AdminTab =
  | "overview"
  | "leads"
  | "home"
  | "cars"
  | "blog"
  | "about"
  | "contact"
  | "faq"
  | "policies"
  | "settings";

const NAV_ITEMS: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "leads", label: "Leads / Enquiries", icon: Inbox },
    { id: "home", label: "Home Page", icon: Home },
    { id: "cars", label: "Add Car", icon: CarFront },
    { id: "blog", label: "Blog Posts", icon: BookOpen },
    { id: "about", label: "About Us", icon: Users },
    { id: "contact", label: "Contact Us", icon: PhoneCall },
    { id: "faq", label: "FAQ", icon: HelpCircle },
    { id: "policies", label: "Policy Pages", icon: FileText },
    { id: "settings", label: "Settings", icon: Settings },
  ];

export default function AdminDashboard() {
  const router = useRouter();
  const [data, setData] = useSiteData();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [faqScope, setFaqScope] = useState<"home" | "car">("home");
  const adminSync = useAdminSync();

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch {
      // Session is cleared locally either way.
    }
    router.replace("/admin/login");
  };
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem("bth_admin_theme") === "dark";
    } catch {
      return false;
    }
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [policyTab, setPolicyTab] = useState<"privacy" | "terms" | "payment">(
    "privacy"
  );
  const [homeTab, setHomeTab] = useState<
    "services" | "process" | "routes" | "stats" | "faqs" | "reviews"
  >("services");
  const [newRoute, setNewRoute] = useState("");
  const [chartRange, setChartRange] = useState<"month" | "day" | "custom">(
    "month"
  );
  const [chartStyle, setChartStyle] = useState<"area" | "bars">("area");
  const [customStartDate, setCustomStartDate] = useState("2026-12-01");
  const [customEndDate, setCustomEndDate] = useState("2026-12-10");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [leadFilter, setLeadFilter] = useState<
    "all" | "booking" | "contact" | "subscribe"
  >("all");
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const [editingPostIndex, setEditingPostIndex] = useState<number | null>(null);
  const [blogFormOpen, setBlogFormOpen] = useState(false);
  const [blogDraft, setBlogDraft] = useState<{
    title: string;
    category: string;
    readTime: string;
    publishedAt: string;
    excerpt: string;
    status: "Published" | "Draft";
  }>({
    title: "",
    category: "Travel Guide",
    readTime: "4 min read",
    publishedAt: "December 10, 2026",
    excerpt: "",
    status: "Published",
  });

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("bth_admin_theme", next ? "dark" : "light");
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  /** Current data with one policy changed and its "Last Updated" month refreshed. */
  const withPolicy = (patch: {
    sections?: SiteData["policies"]["privacy"];
    page?: Partial<SiteData["policies"]["pages"]["privacy"]>;
  }): SiteData => ({
    ...data,
    policies: {
      ...data.policies,
      [policyTab]: patch.sections ?? data.policies[policyTab],
      pages: {
        ...data.policies.pages,
        [policyTab]: {
          ...data.policies.pages[policyTab],
          ...patch.page,
          updatedAt: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        },
      },
    },
  });

  const saveAndNotify = (next: SiteData, msg = "Changes saved") => {
    setData(next);
    notify(msg);
  };

  const handleReset = async () => {
    if (await adminSync.resetContent()) {
      notify("Restored default website content");
    }
  };

  // Background save errors (auto-cleared by the store) take over the toast.
  const toastMessage = adminSync.error ?? toast;

  // Theme classes (all boxes strictly rounded-[4px])
  const shellBg = darkMode
    ? "bg-[#090F1D] text-slate-100"
    : "bg-[#F8FAFC] text-slate-900";
  const surface = darkMode
    ? "bg-[#131C31] border-[#24324B]"
    : "bg-white border-slate-200";
  const subSurface = darkMode
    ? "bg-[#0F172A] border-[#24324B]"
    : "bg-slate-50 border-slate-200";
  const headingText = darkMode ? "text-white" : "text-neutral-950";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";
  const inputCls = darkMode
    ? "w-full rounded-[4px] border border-[#24324B] bg-[#0B1221] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
    : "w-full rounded-[4px] border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-neutral-950 focus:outline-none";

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? "Admin Panel";

  const renderStatusToggle = (
    checked: boolean,
    label: string,
    onToggle: () => void
  ) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="inline-flex items-center gap-2 cursor-pointer"
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${checked
          ? "bg-green-600"
          : darkMode
            ? "bg-slate-600"
            : "bg-slate-300"
          }`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${checked ? "translate-x-4" : "translate-x-1"
            }`}
        />
      </span>
      <span
        className={`text-[11px] font-semibold ${checked ? "text-green-600" : mutedText
          }`}
      >
        {label}
      </span>
    </button>
  );

  return (
    <div className={`min-h-screen flex ${shellBg} transition-colors duration-200`}>
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${surface} ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div
          className={`flex items-center justify-between border-b px-5 py-4 ${darkMode ? "border-[#24324B]" : "border-slate-200"
            }`}
        >
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/images/logo.png"
              alt="Bengal Traveller Hub"
              className="h-8 w-8 shrink-0 rounded-full object-contain"
            />
            <div>
              <p className={`text-sm font-bold leading-tight ${headingText}`}>
                BTH Admin
              </p>
              <p className={`text-[11px] ${mutedText}`}>Content Manager</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className={`rounded-[4px] p-1 lg:hidden ${mutedText}`}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${active
                  ? "bg-amber-400 text-neutral-950"
                  : darkMode
                    ? "text-slate-300 hover:bg-[#1B2742] hover:text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-neutral-950"
                  }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
                {item.id === "leads" &&
                  data.enquiries.length + data.contactMessages.length > 0 && (
                    <span
                      className={`rounded-[4px] px-1.5 py-0.5 text-[10px] font-bold ${active
                        ? "bg-white/20 text-white"
                        : "bg-amber-400 text-neutral-950"
                        }`}
                    >
                      {data.enquiries.length + data.contactMessages.length}
                    </span>
                  )}
              </button>
            );
          })}
          <Link
            href="/admin/notifications"
            onClick={() => setMobileNavOpen(false)}
            className={`flex w-full items-center justify-between gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-sm font-medium transition-colors ${darkMode
                ? "text-slate-300 hover:bg-[#1B2742] hover:text-white"
                : "text-slate-700 hover:bg-slate-100 hover:text-neutral-950"
              }`}
          >
            <span className="flex items-center gap-2.5">
              <Bell className="h-4 w-4 shrink-0" />
              <span>Notifications</span>
            </span>
          </Link>
        </nav>

        <div
          className={`space-y-2 border-t p-3 ${darkMode ? "border-[#24324B]" : "border-slate-200"
            }`}
        >

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-amber-400 px-3 py-2 text-xs font-semibold text-neutral-950 transition-colors hover:bg-amber-300 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header
          className={`sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 ${surface}`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className={`rounded-[4px] border p-2 lg:hidden ${darkMode
                ? "border-[#24324B] text-slate-200"
                : "border-slate-200 text-neutral-950"
                }`}
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className={`text-base font-bold sm:text-lg ${headingText}`}>
                {activeNavLabel}
              </h1>
              <p className={`text-xs ${mutedText}`}>
                Manage dynamic sections across all pages (live synced)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {toastMessage && (
              <span
                role="status"
                className={`inline-flex items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-semibold text-white ${adminSync.error ? "bg-amber-400" : "bg-green-600"
                  }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {toastMessage}
              </span>
            )}

            <Link
              href="/admin/notifications"
              aria-label="View notifications"
              title="Notifications"
              className={`relative flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${darkMode
                ? "border-[#24324B] bg-[#0F172A] text-slate-200 hover:bg-[#1B2742]"
                : "border-slate-200 bg-slate-50 text-neutral-950 hover:bg-slate-100"
                }`}
            >
              <Bell className="h-4 w-4" />
              {data.enquiries.length + data.contactMessages.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-bold text-neutral-950">
                  {data.enquiries.length + data.contactMessages.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark or light mode"
              className={` items-center gap-1.5 rounded-full border h-9 w-9 flex justify-center text-xs font-semibold transition-colors cursor-pointer ${darkMode
                ? "border-[#24324B] bg-[#0F172A] text-amber-300 hover:bg-[#1B2742]"
                : "border-slate-200 bg-slate-50 text-neutral-950 hover:bg-slate-100"
                }`}
            >
              {darkMode ? (
                <>
                  <Sun className="h-3.5 w-3.5" />

                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />

                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className={` items-center gap-1.5 rounded-full border h-9 w-9 flex justify-center text-xs font-semibold transition-colors cursor-pointer ${darkMode
                ? "border-[#24324B] bg-[#0F172A] text-slate-300 hover:bg-[#1B2742]"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />

            </button>
          </div>
        </header>

        {/* Tab Body */}
        <main className="flex-1 p-4 sm:p-6">
          {/* 1. OVERVIEW & INBOX */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  { label: "Cars", value: data.cars.length },
                  { label: "Services", value: data.services.length },
                  { label: "Routes", value: data.routes.length },
                  { label: "FAQs", value: data.faqs.length },
                  { label: "Blog Posts", value: data.blogPosts.length },
                  {
                    label: "Enquiries",
                    value: data.enquiries.length + data.contactMessages.length,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`rounded-[4px] border p-4 ${surface}`}
                  >
                    <p className={`text-xs font-medium ${mutedText}`}>
                      {stat.label}
                    </p>
                    <p className={`mt-1 text-2xl font-bold ${headingText}`}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Lead & Enquiry Graph (Month / Day / Custom Range) */}
              {(() => {
                const chartSeries = buildLeadSeries(
                  chartRange,
                  data.enquiries.map((item) => item.createdAt),
                  data.contactMessages.map((msg) => msg.createdAt),
                  customStartDate,
                  customEndDate
                );

                const maxTotal = Math.max(
                  ...chartSeries.map((d) => d.bookings + d.contacts),
                  1
                );

                return (
                  <div className={`rounded-[4px] border p-5 ${surface}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className={`text-base font-bold ${headingText}`}>
                          Lead &amp; Enquiry Analytics
                        </h2>
                        <p className={`text-xs ${mutedText}`}>
                          Booking &amp; contact enquiries by{" "}
                          {chartRange === "month"
                            ? "month"
                            : chartRange === "day"
                              ? "day"
                              : "custom range"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label="Filter analytics range"
                          value={chartRange}
                          onChange={(e) =>
                            setChartRange(
                              e.target.value as "month" | "day" | "custom"
                            )
                          }
                          className={`rounded-[4px] border px-3 py-1.5 text-xs font-semibold focus:outline-none cursor-pointer ${darkMode
                              ? "border-[#24324B] bg-[#0F172A] text-slate-200"
                              : "border-slate-200 bg-white text-neutral-950"
                            }`}
                        >
                          <option value="day">Daily (Last 7 Days)</option>
                          <option value="month">Monthly (Jan – Dec)</option>
                          <option value="custom">Custom Date Range</option>
                        </select>

                        <div
                          className={`inline-flex rounded-[4px] border p-0.5 ${darkMode
                              ? "border-[#24324B] bg-[#0F172A]"
                              : "border-slate-200 bg-slate-50"
                            }`}
                        >
                          {(
                            [
                              { id: "area", label: "Area" },
                              { id: "bars", label: "Bars" },
                            ] as const
                          ).map((st) => (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => setChartStyle(st.id)}
                              className={`rounded-[4px] px-2.5 py-1 text-xs font-semibold cursor-pointer ${chartStyle === st.id
                                  ? "bg-amber-400 text-neutral-950"
                                  : mutedText
                                }`}
                            >
                              {st.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {chartRange === "custom" && (
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div>
                          <label
                            className={`mb-1 block text-[11px] font-medium ${mutedText}`}
                          >
                            Start Date
                          </label>
                          <input
                            type="date"
                            value={customStartDate}
                            onChange={(e) => setCustomStartDate(e.target.value)}
                            className={`${inputCls} py-1.5 text-xs`}
                          />
                        </div>
                        <div>
                          <label
                            className={`mb-1 block text-[11px] font-medium ${mutedText}`}
                          >
                            End Date
                          </label>
                          <input
                            type="date"
                            value={customEndDate}
                            onChange={(e) => setCustomEndDate(e.target.value)}
                            className={`${inputCls} py-1.5 text-xs`}
                          />
                        </div>
                      </div>
                    )}

                    {/* Legend */}
                    <div className="mt-4 flex items-center gap-4 text-xs">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-[4px] bg-amber-400" />
                        <span className={mutedText}>Booking Leads</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={`h-2.5 w-2.5 rounded-[4px] ${darkMode ? "bg-blue-500" : "bg-blue-950"
                            }`}
                        />
                        <span className={mutedText}>Contact Leads</span>
                      </span>
                    </div>

                    {/* Chart Body: Smooth Area Line or Grouped Bars */}
                    {chartStyle === "area" ? (
                      <div className="mt-5">
                        <svg
                          viewBox="0 0 600 180"
                          className="h-48 w-full overflow-visible"
                          preserveAspectRatio="none"
                        >
                          <defs>
                            <linearGradient
                              id="bthBookingGrad"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#dc2626"
                                stopOpacity="0.28"
                              />
                              <stop
                                offset="100%"
                                stopColor="#dc2626"
                                stopOpacity="0"
                              />
                            </linearGradient>
                          </defs>
                          {[0.25, 0.5, 0.75, 1].map((line) => (
                            <line
                              key={line}
                              x1="0"
                              y1={160 - line * 140}
                              x2="600"
                              y2={160 - line * 140}
                              stroke={darkMode ? "#24324B" : "#e2e8f0"}
                              strokeDasharray="4 4"
                            />
                          ))}
                          {(() => {
                            const stepX =
                              chartSeries.length > 1
                                ? 600 / (chartSeries.length - 1)
                                : 600;
                            const bookingPts = chartSeries.map((d, i) => {
                              const x = i * stepX;
                              const y = 160 - (d.bookings / maxTotal) * 140;
                              return `${x},${y}`;
                            });
                            const contactPts = chartSeries.map((d, i) => {
                              const x = i * stepX;
                              const y = 160 - (d.contacts / maxTotal) * 140;
                              return `${x},${y}`;
                            });
                            return (
                              <>
                                <polygon
                                  points={`0,160 ${bookingPts.join(" ")} 600,160`}
                                  fill="url(#bthBookingGrad)"
                                />
                                <polyline
                                  fill="none"
                                  stroke="#dc2626"
                                  strokeWidth="2.5"
                                  points={bookingPts.join(" ")}
                                />
                                <polyline
                                  fill="none"
                                  stroke={darkMode ? "#3b82f6" : "#0b1e3d"}
                                  strokeWidth="2.2"
                                  points={contactPts.join(" ")}
                                />
                                {chartSeries.map((d, i) => {
                                  const x = i * stepX;
                                  const yB =
                                    160 - (d.bookings / maxTotal) * 140;
                                  return (
                                    <circle
                                      key={d.label}
                                      cx={x}
                                      cy={yB}
                                      r="3.5"
                                      fill="#dc2626"
                                    />
                                  );
                                })}
                              </>
                            );
                          })()}
                        </svg>
                        <div className="mt-2 flex justify-between text-[10px] font-medium">
                          {chartSeries.map((d) => (
                            <span key={d.label} className={mutedText}>
                              {d.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="mt-5 flex h-48 items-end gap-2 sm:gap-3">
                        {chartSeries.map((bar) => {
                          const bookingPct = Math.round(
                            (bar.bookings / maxTotal) * 100
                          );
                          const contactPct = Math.round(
                            (bar.contacts / maxTotal) * 100
                          );
                          return (
                            <div
                              key={bar.label}
                              className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                            >
                              <span
                                className={`text-[10px] font-semibold ${mutedText}`}
                              >
                                {bar.bookings + bar.contacts}
                              </span>
                              <div className="flex h-full w-full items-end justify-center gap-1">
                                <div
                                  title={`Bookings: ${bar.bookings}`}
                                  style={{ height: `${bookingPct}%` }}
                                  className="w-3 rounded-t-[4px] bg-amber-400 transition-all"
                                />
                                <div
                                  title={`Contacts: ${bar.contacts}`}
                                  style={{ height: `${contactPct}%` }}
                                  className={`w-3 rounded-t-[4px] transition-all ${darkMode ? "bg-blue-500" : "bg-blue-950"
                                    }`}
                                />
                              </div>
                              <span
                                className={`truncate text-[10px] font-medium ${mutedText}`}
                              >
                                {bar.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Booking Enquiries */}
                <div className={`rounded-[4px] border p-5 ${surface}`}>
                  <h2 className={`text-base font-bold ${headingText}`}>
                    Recent Booking Enquiries ({data.enquiries.length})
                  </h2>
                  {data.enquiries.length === 0 ? (
                    <p className={`mt-3 text-sm ${mutedText}`}>
                      No enquiries submitted yet in this browser. Submit any
                      booking form on the site to see it here.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {data.enquiries.map((item) => (
                        <div
                          key={item.id}
                          className={`rounded-[4px] border p-3 text-xs ${subSurface}`}
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span className={headingText}>
                              {item.fullName} · {item.phone}
                            </span>
                            <span className="rounded-[4px] bg-amber-400 px-2 py-0.5 text-[10px] text-neutral-950">
                              {item.source}
                            </span>
                          </div>
                          <p className={`mt-1 ${mutedText}`}>
                            {item.carName} · {item.pickupLocation} ·{" "}
                            {item.pickupDate}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Contact Messages */}
                <div className={`rounded-[4px] border p-5 ${surface}`}>
                  <h2 className={`text-base font-bold ${headingText}`}>
                    Contact Messages ({data.contactMessages.length})
                  </h2>
                  {data.contactMessages.length === 0 ? (
                    <p className={`mt-3 text-sm ${mutedText}`}>
                      No contact messages submitted yet in this browser.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {data.contactMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`rounded-[4px] border p-3 text-xs ${subSurface}`}
                        >
                          <p className={`font-semibold ${headingText}`}>
                            {msg.fullName} · {msg.phone}
                          </p>
                          {msg.subject && (
                            <p className="mt-0.5 font-medium text-amber-600">
                              {msg.subject}
                            </p>
                          )}
                          <p className={`mt-1 ${mutedText}`}>{msg.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. LEADS / ENQUIRIES (UNIFIED TABLE + FILTER TABS) */}
          {activeTab === "leads" && (() => {
            const unifiedLeads = [
              ...data.enquiries.map((item, idx) => ({
                kind: "booking" as const,
                idx,
                id: item.id,
                fullName: item.fullName,
                phone: item.phone,
                source: item.source,
                details: `${item.carName} · ${item.pickupLocation} · ${item.pickupDate}`,
                checked: item.status === "Confirmed",
                statusLabel: item.status ?? "New",
              })),
              ...data.contactMessages.map((msg, idx) => ({
                kind: "contact" as const,
                idx,
                id: msg.id,
                fullName: msg.fullName,
                phone: msg.phone,
                source: "Contact" as const,
                details: `${msg.subject ? `${msg.subject}: ` : ""}${msg.message}`,
                checked: msg.status === "Replied",
                statusLabel: msg.status ?? "New",
              })),
              ...data.subscribers.map((sub, idx) => ({
                kind: "subscribe" as const,
                idx,
                id: sub.id,
                fullName: sub.email,
                phone: "—",
                source: `Subscribe (${sub.source})`,
                details: `Newsletter Email: ${sub.email}`,
                checked: (sub.status ?? "Subscribed") === "Subscribed",
                statusLabel: sub.status ?? "Subscribed",
              })),
            ];

            const filteredLeads = unifiedLeads.filter((lead) =>
              leadFilter === "all" ? true : lead.kind === leadFilter
            );

            return (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Filter Tabs */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        {
                          id: "all",
                          label: `All (${unifiedLeads.length})`,
                        },
                        {
                          id: "booking",
                          label: `Booking Leads (${data.enquiries.length})`,
                        },
                        {
                          id: "contact",
                          label: `Contact Leads (${data.contactMessages.length})`,
                        },
                        {
                          id: "subscribe",
                          label: `Subscribe Leads (${data.subscribers.length})`,
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setLeadFilter(tab.id)}
                        className={`rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${leadFilter === tab.id
                          ? "border-amber-400 bg-amber-400 text-neutral-950"
                          : darkMode
                            ? "border-[#24324B] bg-[#131C31] text-slate-300 hover:bg-[#1B2742]"
                            : "border-slate-200 bg-white text-neutral-950 hover:bg-slate-50"
                          }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {unifiedLeads.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDialog({
                          title: "Clear All Leads",
                          message:
                            "Are you sure you want to delete all booking and contact leads?",
                          onConfirm: () =>
                            saveAndNotify(
                              { ...data, enquiries: [], contactMessages: [] },
                              "Cleared all leads"
                            ),
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold cursor-pointer ${darkMode
                        ? "border-[#24324B] bg-[#131C31] text-yellow-400 hover:bg-[#1B2742]"
                        : "border-slate-200 bg-white text-amber-600 hover:bg-red-50"
                        }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Clear All Leads</span>
                    </button>
                  )}
                </div>

                {/* Unified Leads Table */}
                <div className={`rounded-[4px] border ${surface}`}>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[780px] text-left text-xs">
                      <thead
                        className={`border-b uppercase tracking-wider ${darkMode
                          ? "border-[#24324B] bg-[#0F172A] text-slate-400"
                          : "border-slate-200 bg-slate-50 text-slate-500"
                          }`}
                      >
                        <tr>
                          <th className="px-4 py-3 font-semibold">SL</th>
                          <th className="px-4 py-3 font-semibold">Ref</th>
                          <th className="px-4 py-3 font-semibold">Name</th>
                          <th className="px-4 py-3 font-semibold">Phone</th>
                          <th className="px-4 py-3 font-semibold">Source</th>
                          <th className="px-4 py-3 font-semibold">Details</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3 text-right font-semibold">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody
                        className={`divide-y ${darkMode ? "divide-[#24324B]" : "divide-slate-200"
                          }`}
                      >
                        {filteredLeads.length === 0 ? (
                          <tr>
                            <td
                              colSpan={8}
                              className={`px-4 py-8 text-center text-sm ${mutedText}`}
                            >
                              No leads found for this filter.
                            </td>
                          </tr>
                        ) : (
                          filteredLeads.map((lead, rowIndex) => (
                            <tr key={`${lead.kind}-${lead.id}`}>
                              <td className={`px-4 py-3 font-mono ${mutedText}`}>
                                {rowIndex + 1}
                              </td>
                              <td className="px-4 py-3 font-mono font-semibold text-amber-600">
                                {lead.id}
                              </td>
                              <td
                                className={`px-4 py-3 font-semibold ${headingText}`}
                              >
                                {lead.fullName}
                              </td>
                              <td className={`px-4 py-3 ${mutedText}`}>
                                {lead.phone}
                              </td>
                              <td className={`px-4 py-3 font-medium ${headingText}`}>
                                {lead.source}
                              </td>
                              <td
                                className={`max-w-[280px] truncate px-4 py-3 ${mutedText}`}
                                title={lead.details}
                              >
                                {lead.details}
                              </td>
                              <td className="px-4 py-3">
                                {lead.kind === "booking" ? (
                                  <select
                                    value={data.enquiries[lead.idx]?.status || "Pending"}
                                    onChange={(e) => {
                                      const next = [...data.enquiries];
                                      const item = next[lead.idx];
                                      next[lead.idx] = {
                                        ...item,
                                        status: e.target.value as
                                          | "New"
                                          | "Pending"
                                          | "Confirmed"
                                          | "Cancelled",
                                      };
                                      saveAndNotify(
                                        { ...data, enquiries: next },
                                        "Updated booking status"
                                      );
                                    }}
                                    className={`rounded-[4px] border px-2 py-1 text-xs font-semibold outline-none ${darkMode
                                        ? "border-[#24324B] bg-[#0F172A] text-slate-200"
                                        : "border-slate-200 bg-white text-neutral-950"
                                      }`}
                                  >
                                    <option value="New">New</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Cancelled">Cancelled</option>
                                  </select>
                                ) : (
                                  <span className={`text-xs font-medium ${mutedText}`}>
                                    {lead.statusLabel}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDialog({
                                      title: "Delete Lead",
                                      message: `Delete lead from "${lead.fullName}"?`,
                                      onConfirm: () => {
                                        if (lead.kind === "booking") {
                                          saveAndNotify(
                                            {
                                              ...data,
                                              enquiries: data.enquiries.filter(
                                                (_, i) => i !== lead.idx
                                              ),
                                            },
                                            "Removed lead"
                                          );
                                        } else if (lead.kind === "contact") {
                                          saveAndNotify(
                                            {
                                              ...data,
                                              contactMessages:
                                                data.contactMessages.filter(
                                                  (_, i) => i !== lead.idx
                                                ),
                                            },
                                            "Removed message"
                                          );
                                        } else {
                                          saveAndNotify(
                                            {
                                              ...data,
                                              subscribers:
                                                data.subscribers.filter(
                                                  (_, i) => i !== lead.idx
                                                ),
                                            },
                                            "Removed subscriber"
                                          );
                                        }
                                      },
                                    })
                                  }
                                  className="rounded-[4px] p-1.5 text-amber-600 hover:bg-red-500/10 cursor-pointer"
                                  aria-label={`Delete ${lead.fullName}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 3. Add Car (TABLE VIEW + ADD/EDIT PAGE) */}
          {activeTab === "cars" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={`text-sm ${mutedText}`}>
                  Manage fleet vehicles shown on Home and Car Details pages. The footer lists up to four Popular cars.
                </p>
                <Link
                  href="/admin/cars/new"
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-amber-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add New Car</span>
                </Link>
              </div>

              <div className={`rounded-[4px] border ${surface}`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] text-left text-xs">
                    <thead
                      className={`border-b uppercase tracking-wider ${darkMode
                        ? "border-[#24324B] bg-[#0F172A] text-slate-400"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                        }`}
                    >
                      <tr>
                        <th className="px-4 py-3 font-semibold">SL</th>
                        <th className="px-4 py-3 font-semibold">Image</th>
                        <th className="px-4 py-3 font-semibold">Car</th>
                        <th className="px-4 py-3 font-semibold">Seating</th>
                        <th className="px-4 py-3 font-semibold">Fuel</th>
                        <th className="px-4 py-3 font-semibold">Transmission</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold">Popular</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      className={`divide-y ${darkMode ? "divide-[#24324B]" : "divide-slate-200"
                        }`}
                    >
                      {data.cars.map((car, index) => {
                        const isCarActive = car.isActive !== false;
                        return (
                          <tr key={car.slug}>
                            <td className={`px-4 py-3 font-mono ${mutedText}`}>
                              {index + 1}
                            </td>
                            <td className="px-4 py-2.5">
                              <div className="relative h-12 w-20 overflow-hidden rounded-[4px] border border-slate-200 bg-slate-100">
                                <Image
                                  src={
                                    car.images[0]?.src ??
                                    "/images/cars/honda-city-1.jpg"
                                  }
                                  alt={car.name}
                                  fill
                                  sizes="80px"
                                  className="object-cover"
                                />
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <p className={`font-bold ${headingText}`}>
                                {car.name}
                              </p>
                              <p className={`text-[11px] ${mutedText}`}>
                                {car.subtitle}
                              </p>
                            </td>
                            <td className={`px-4 py-3 ${headingText}`}>
                              {car.seatingCapacity}
                            </td>
                            <td className={`px-4 py-3 ${mutedText}`}>
                              {car.fuelType}
                            </td>
                            <td className={`px-4 py-3 ${mutedText}`}>
                              {car.transmission}
                            </td>
                            <td className="px-4 py-3">
                              {renderStatusToggle(
                                isCarActive,
                                isCarActive ? "Active" : "Inactive",
                                () =>
                                  saveAndNotify(
                                    {
                                      ...data,
                                      cars: data.cars.map((c, i) =>
                                        i === index
                                          ? { ...c, isActive: !isCarActive }
                                          : c
                                      ),
                                    },
                                    isCarActive
                                      ? "Car hidden from website"
                                      : "Car is live on website"
                                  )
                              )}
                            </td>
                            <td className="px-4 py-3">
                              {renderStatusToggle(
                                car.isPopular === true,
                                car.isPopular ? "Popular" : "Off",
                                () =>
                                  saveAndNotify(
                                    {
                                      ...data,
                                      cars: data.cars.map((c, i) =>
                                        i === index
                                          ? { ...c, isPopular: !car.isPopular }
                                          : c
                                      ),
                                    },
                                    car.isPopular
                                      ? "Removed from popular vehicles"
                                      : "Marked as popular"
                                  )
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  href={`/admin/cars/${car.slug}`}
                                  className={`rounded-[4px] p-1.5 ${darkMode
                                    ? "text-slate-300 hover:bg-[#1B2742]"
                                    : "text-neutral-950 hover:bg-slate-100"
                                    }`}
                                  aria-label={`Edit ${car.name}`}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDialog({
                                      title: "Delete Vehicle",
                                      message: `Are you sure you want to remove "${car.name}" from the fleet?`,
                                      onConfirm: () =>
                                        saveAndNotify(
                                          {
                                            ...data,
                                            cars: data.cars.filter(
                                              (_, i) => i !== index
                                            ),
                                          },
                                          "Removed car"
                                        ),
                                    })
                                  }
                                  className="rounded-[4px] p-1.5 text-amber-600 hover:bg-red-500/10 cursor-pointer"
                                  aria-label={`Remove ${car.name}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* HOME PAGE SECTIONS */}
          {activeTab === "home" && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "services", label: "Services" },
                    { id: "process", label: "Process Steps" },
                    { id: "routes", label: "Routes We Serve" },
                    { id: "stats", label: "Trust Stats" },
                    { id: "faqs", label: "FAQs" },
                    { id: "reviews", label: "Google Reviews" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHomeTab(tab.id)}
                    className={`rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${homeTab === tab.id
                      ? "border-amber-400 bg-amber-400 text-neutral-950"
                      : darkMode
                        ? "border-[#24324B] bg-[#131C31] text-slate-300 hover:bg-[#1B2742]"
                        : "border-slate-200 bg-white text-neutral-950 hover:bg-slate-50"
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "home" && homeTab === "reviews" && (
            <AdminReviewsSettings
              surface={surface}
              inputCls={inputCls}
              headingText={headingText}
              mutedText={mutedText}
            />
          )}

          {/* 3. SERVICES */}
          {activeTab === "home" && homeTab === "services" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className={`text-sm ${mutedText}`}>
                  Manage the 8 service cards on the Home page.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    saveAndNotify(
                      {
                        ...data,
                        services: [
                          ...data.services,
                          {
                            id: `service-${Date.now()}`,
                            title: "New Service",
                            description: "Custom travel service across Bengal.",
                          },
                        ],
                      },
                      "Added service"
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-amber-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Service</span>
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {data.services.map((service, index) => (
                  <div
                    key={service.id}
                    className={`space-y-3 rounded-[4px] border p-4 ${surface}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-semibold ${mutedText}`}>
                        Service #{index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          saveAndNotify(
                            {
                              ...data,
                              services: data.services.filter(
                                (_, i) => i !== index
                              ),
                            },
                            "Removed service"
                          )
                        }
                        className="rounded-[4px] p-1 text-amber-600 hover:bg-red-500/10 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      className={inputCls}
                      value={service.title}
                      onChange={(e) => {
                        const next = [...data.services];
                        next[index] = { ...service, title: e.target.value };
                        setData({ ...data, services: next });
                      }}
                    />
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={service.description}
                      onChange={(e) => {
                        const next = [...data.services];
                        next[index] = {
                          ...service,
                          description: e.target.value,
                        };
                        setData({ ...data, services: next });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. PROCESS STEPS */}
          {activeTab === "home" && homeTab === "process" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {data.processSteps.map((step, index) => (
                <div
                  key={step.step}
                  className={`space-y-3 rounded-[4px] border p-4 ${surface}`}
                >
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-600">
                    {step.step}
                  </p>
                  <input
                    className={inputCls}
                    value={step.title}
                    onChange={(e) => {
                      const next = [...data.processSteps];
                      next[index] = { ...step, title: e.target.value };
                      setData({ ...data, processSteps: next });
                    }}
                  />
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={step.description}
                    onChange={(e) => {
                      const next = [...data.processSteps];
                      next[index] = { ...step, description: e.target.value };
                      setData({ ...data, processSteps: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* 5. ROUTES WE SERVE */}
          {activeTab === "home" && homeTab === "routes" && (
            <div className={`rounded-[4px] border p-5 ${surface}`}>
              <div className="flex flex-wrap gap-2">
                <input
                  className={`${inputCls} max-w-xs`}
                  placeholder="Add destination (e.g. Kalimpong)"
                  value={newRoute}
                  onChange={(e) => setNewRoute(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newRoute.trim()) return;
                    saveAndNotify(
                      { ...data, routes: [...data.routes, newRoute.trim()] },
                      "Added route"
                    );
                    setNewRoute("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-amber-400 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Place</span>
                </button>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {data.routes.map((place, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between gap-2 rounded-[4px] border px-2.5 py-1.5 text-xs font-medium ${subSurface}`}
                  >
                    <input
                      className={`min-w-0 flex-1 bg-transparent text-xs font-medium focus:outline-none ${headingText}`}
                      value={place}
                      aria-label={`Edit route ${place}`}
                      onChange={(e) => {
                        const next = [...data.routes];
                        next[index] = e.target.value;
                        setData({ ...data, routes: next });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDialog({
                          title: "Delete Route",
                          message: `Remove "${place}" from Routes We Serve?`,
                          onConfirm: () =>
                            saveAndNotify(
                              {
                                ...data,
                                routes: data.routes.filter(
                                  (_, i) => i !== index
                                ),
                              },
                              "Removed route"
                            ),
                        })
                      }
                      className="text-amber-600 hover:text-amber-600 cursor-pointer"
                      aria-label={`Remove ${place}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. TRUST STATS */}
          {activeTab === "home" && homeTab === "stats" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.trustStats.map((stat, index) => (
                <div
                  key={index}
                  className={`space-y-3 rounded-[4px] border p-4 ${surface}`}
                >
                  <p className={`text-xs font-semibold ${mutedText}`}>
                    Stat #{index + 1}
                  </p>
                  <input
                    className={inputCls}
                    value={stat.value}
                    placeholder="Value (e.g. 10K+)"
                    onChange={(e) => {
                      const next = [...data.trustStats];
                      next[index] = { ...stat, value: e.target.value };
                      setData({ ...data, trustStats: next });
                    }}
                  />
                  <input
                    className={inputCls}
                    value={stat.label}
                    placeholder="Label"
                    onChange={(e) => {
                      const next = [...data.trustStats];
                      next[index] = { ...stat, label: e.target.value };
                      setData({ ...data, trustStats: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* 7. FAQS */}
          {activeTab === "home" && homeTab === "faqs" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    saveAndNotify(
                      {
                        ...data,
                        faqs: [
                          ...data.faqs,
                          {
                            id: `faq-${Date.now()}`,
                            question: "New Frequently Asked Question?",
                            answer: "Detailed answer from our Kolkata desk.",
                          },
                        ],
                      },
                      "Added FAQ"
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-amber-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add FAQ</span>
                </button>
              </div>
              {data.faqs.map((faq, index) => (
                <div
                  key={faq.id}
                  className={`space-y-3 rounded-[4px] border p-4 ${surface}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${mutedText}`}>
                      FAQ #{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        saveAndNotify(
                          {
                            ...data,
                            faqs: data.faqs.filter((_, i) => i !== index),
                          },
                          "Removed FAQ"
                        )
                      }
                      className="rounded-[4px] p-1 text-amber-600 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <input
                    className={inputCls}
                    value={faq.question}
                    onChange={(e) => {
                      const next = [...data.faqs];
                      next[index] = { ...faq, question: e.target.value };
                      setData({ ...data, faqs: next });
                    }}
                  />
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={faq.answer}
                    onChange={(e) => {
                      const next = [...data.faqs];
                      next[index] = { ...faq, answer: e.target.value };
                      setData({ ...data, faqs: next });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* 8. BLOG POSTS (STATUS BAR + TABLE + ADD/EDIT FORM) */}
          {activeTab === "blog" && (
            <div className="space-y-5">
              {/* Blog Status Bar */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-[4px] border p-4 ${surface}`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-[4px] border px-3 py-1.5 text-xs font-semibold ${subSurface} ${headingText}`}
                  >
                    Total: {data.blogPosts.length}
                  </span>
                  <span className="rounded-[4px] bg-green-600/15 px-3 py-1.5 text-xs font-semibold text-green-600">
                    Published:{" "}
                    {
                      data.blogPosts.filter(
                        (p) => (p.status ?? "Published") === "Published"
                      ).length
                    }
                  </span>
                  <span className="rounded-[4px] bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-600">
                    Drafts:{" "}
                    {
                      data.blogPosts.filter(
                        (p) => p.status === "Draft"
                      ).length
                    }
                  </span>
                </div>

                <Link
                  href="/admin/blog/new"
                  className="inline-flex items-center gap-1.5 rounded-[4px] bg-amber-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Blog Post</span>
                </Link>
              </div>

              {/* Add / Edit Blog Form */}
              {blogFormOpen && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!blogDraft.title.trim()) return;
                    if (editingPostIndex !== null) {
                      const next = [...data.blogPosts];
                      const existing = next[editingPostIndex];
                      next[editingPostIndex] = {
                        ...existing,
                        title: blogDraft.title.trim(),
                        category: blogDraft.category.trim(),
                        readTime: blogDraft.readTime.trim(),
                        publishedAt: blogDraft.publishedAt.trim(),
                        excerpt: blogDraft.excerpt.trim(),
                        status: blogDraft.status,
                      };
                      saveAndNotify(
                        { ...data, blogPosts: next },
                        "Updated blog post"
                      );
                    } else {
                      const slug = `story-${Date.now()}`;
                      const post: BlogPost = {
                        slug,
                        title: blogDraft.title.trim(),
                        category: blogDraft.category.trim() || "Travel Guide",
                        readTime: blogDraft.readTime.trim() || "4 min read",
                        publishedAt:
                          blogDraft.publishedAt.trim() || "December 10, 2026",
                        excerpt:
                          blogDraft.excerpt.trim() ||
                          "Practical route tips and car recommendations for your next journey.",
                        image: data.blogPosts[0]?.image ?? {
                          src: "/images/blog/darjeeling-hills.jpg",
                          alt: "Bengal road trip",
                        },
                        status: blogDraft.status,
                        sections: [
                          {
                            heading: "Route Overview",
                            paragraphs: [
                              "Plan an early-morning departure for smooth highway driving.",
                            ],
                          },
                        ],
                      };
                      saveAndNotify(
                        { ...data, blogPosts: [post, ...data.blogPosts] },
                        "Added blog post"
                      );
                    }
                    setBlogFormOpen(false);
                    setEditingPostIndex(null);
                  }}
                  className={`space-y-4 rounded-[4px] border p-5 ${surface}`}
                >
                  <div className="flex items-center justify-between">
                    <h2 className={`text-sm font-bold ${headingText}`}>
                      {editingPostIndex !== null
                        ? "Edit Blog Post"
                        : "Add New Blog Post"}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setBlogFormOpen(false);
                        setEditingPostIndex(null);
                      }}
                      className={`rounded-[4px] p-1 ${mutedText}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      required
                      className={`sm:col-span-2 ${inputCls}`}
                      placeholder="Post Title"
                      value={blogDraft.title}
                      onChange={(e) =>
                        setBlogDraft((p) => ({ ...p, title: e.target.value }))
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Category"
                      value={blogDraft.category}
                      onChange={(e) =>
                        setBlogDraft((p) => ({
                          ...p,
                          category: e.target.value,
                        }))
                      }
                    />
                    <select
                      className={inputCls}
                      value={blogDraft.status}
                      onChange={(e) =>
                        setBlogDraft((p) => ({
                          ...p,
                          status: e.target.value as "Published" | "Draft",
                        }))
                      }
                    >
                      <option value="Published">Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      className={inputCls}
                      placeholder="Read Time (e.g. 4 min read)"
                      value={blogDraft.readTime}
                      onChange={(e) =>
                        setBlogDraft((p) => ({
                          ...p,
                          readTime: e.target.value,
                        }))
                      }
                    />
                    <input
                      className={inputCls}
                      placeholder="Published Date"
                      value={blogDraft.publishedAt}
                      onChange={(e) =>
                        setBlogDraft((p) => ({
                          ...p,
                          publishedAt: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    className={inputCls}
                    placeholder="Short excerpt..."
                    value={blogDraft.excerpt}
                    onChange={(e) =>
                      setBlogDraft((p) => ({ ...p, excerpt: e.target.value }))
                    }
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBlogFormOpen(false);
                        setEditingPostIndex(null);
                      }}
                      className={`rounded-[4px] border px-4 py-2 text-xs font-semibold cursor-pointer ${darkMode
                        ? "border-[#24324B] text-slate-300"
                        : "border-slate-200 text-slate-700"
                        }`}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-[4px] bg-amber-400 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
                    >
                      {editingPostIndex !== null ? "Save Changes" : "Publish Post"}
                    </button>
                  </div>
                </form>
              )}

              {/* Blog List Table */}
              <div className={`rounded-[4px] border ${surface}`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs">
                    <thead
                      className={`border-b uppercase tracking-wider ${darkMode
                        ? "border-[#24324B] bg-[#0F172A] text-slate-400"
                        : "border-slate-200 bg-slate-50 text-slate-500"
                        }`}
                    >
                      <tr>
                        <th className="px-4 py-3 font-semibold">SL</th>
                        <th className="px-4 py-3 font-semibold">Image</th>
                        <th className="px-4 py-3 font-semibold">Title</th>
                        <th className="px-4 py-3 font-semibold">Category</th>
                        <th className="px-4 py-3 font-semibold">Read Time</th>
                        <th className="px-4 py-3 font-semibold">Published</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody
                      className={`divide-y ${darkMode ? "divide-[#24324B]" : "divide-slate-200"
                        }`}
                    >
                      {data.blogPosts.map((post, index) => {
                        const status =
                          post.status ?? "Published";
                        return (
                          <tr key={post.slug}>
                            <td className={`px-4 py-3 font-mono ${mutedText}`}>
                              {index + 1}
                            </td>
                            <td className="px-4 py-2.5">
                              <div className="relative h-12 w-20 overflow-hidden rounded-[4px] border border-slate-200 bg-slate-100">
                                <Image
                                  src={
                                    post.image?.src ??
                                    "/images/blog/darjeeling-hills.jpg"
                                  }
                                  alt={post.title}
                                  fill
                                  sizes="80px"
                                  className="object-cover"
                                />
                              </div>
                            </td>
                            <td
                              className={`max-w-[260px] truncate px-4 py-3 font-semibold ${headingText}`}
                              title={post.title}
                            >
                              {post.title}
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-xs font-semibold">
                                {post.category}
                              </span>
                            </td>
                            <td className={`px-4 py-3 ${mutedText}`}>
                              {post.readTime}
                            </td>
                            <td className={`px-4 py-3 ${mutedText}`}>
                              {post.publishedAt}
                            </td>
                            <td className="px-4 py-3">
                              {renderStatusToggle(
                                status === "Published",
                                status,
                                () =>
                                  saveAndNotify(
                                    {
                                      ...data,
                                      blogPosts: data.blogPosts.map((p, i) =>
                                        i === index
                                          ? {
                                            ...p,
                                            status:
                                              status === "Published"
                                                ? "Draft"
                                                : "Published",
                                          }
                                          : p
                                      ),
                                    },
                                    status === "Published"
                                      ? "Post moved to drafts"
                                      : "Post published"
                                  )
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <Link
                                  href={`/admin/blog/${post.slug}`}
                                  className={`rounded-[4px] p-1.5 ${darkMode
                                    ? "text-slate-300 hover:bg-[#1B2742]"
                                    : "text-neutral-950 hover:bg-slate-100"
                                    }`}
                                  aria-label={`Edit ${post.title}`}
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmDialog({
                                      title: "Delete Blog Post",
                                      message: `Are you sure you want to delete "${post.title}"?`,
                                      onConfirm: () =>
                                        saveAndNotify(
                                          {
                                            ...data,
                                            blogPosts: data.blogPosts.filter(
                                              (_, i) => i !== index
                                            ),
                                          },
                                          "Removed post"
                                        ),
                                    })
                                  }
                                  className="rounded-[4px] p-1.5 text-amber-600 hover:bg-red-500/10 cursor-pointer"
                                  aria-label={`Delete ${post.title}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 9. ABOUT US */}
          {activeTab === "about" && (
            <div className="space-y-5">
              <div className={`space-y-3 rounded-[4px] border p-5 ${surface}`}>
                <h2 className={`text-base font-bold ${headingText}`}>
                  About Intro Content
                </h2>
                <input
                  className={inputCls}
                  value={data.about.heading}
                  onChange={(e) =>
                    setData({
                      ...data,
                      about: { ...data.about, heading: e.target.value },
                    })
                  }
                />
                <textarea
                  rows={2}
                  className={inputCls}
                  value={data.about.paragraph1}
                  onChange={(e) =>
                    setData({
                      ...data,
                      about: { ...data.about, paragraph1: e.target.value },
                    })
                  }
                />
                <textarea
                  rows={2}
                  className={inputCls}
                  value={data.about.paragraph2}
                  onChange={(e) =>
                    setData({
                      ...data,
                      about: { ...data.about, paragraph2: e.target.value },
                    })
                  }
                />
              </div>

              <div className={`space-y-3 rounded-[4px] border p-5 ${surface}`}>
                <h2 className={`text-base font-bold ${headingText}`}>
                  Why Choose Us Items
                </h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {data.about.whyChooseItems.map((item, idx) => (
                    <div
                      key={idx}
                      className={`space-y-2 rounded-[4px] border p-3.5 ${subSurface}`}
                    >
                      <input
                        className={inputCls}
                        value={item.title}
                        onChange={(e) => {
                          const next = [...data.about.whyChooseItems];
                          next[idx] = { ...item, title: e.target.value };
                          setData({
                            ...data,
                            about: { ...data.about, whyChooseItems: next },
                          });
                        }}
                      />
                      <textarea
                        rows={2}
                        className={inputCls}
                        value={item.description}
                        onChange={(e) => {
                          const next = [...data.about.whyChooseItems];
                          next[idx] = { ...item, description: e.target.value };
                          setData({
                            ...data,
                            about: { ...data.about, whyChooseItems: next },
                          });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 10. CONTACT US */}
          {activeTab === "contact" && (
            <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                    Phone Number
                  </label>
                  <input
                    className={inputCls}
                    value={data.contact.phone}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, phone: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                    Email Address
                  </label>
                  <input
                    className={inputCls}
                    value={data.contact.email}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, email: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                    Office Address
                  </label>
                  <input
                    className={inputCls}
                    value={data.contact.address}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: { ...data.contact, address: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                    Support Hours
                  </label>
                  <input
                    className={inputCls}
                    value={data.contact.supportHours}
                    onChange={(e) =>
                      setData({
                        ...data,
                        contact: {
                          ...data.contact,
                          supportHours: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                  Page Heading
                </label>
                <input
                  className={inputCls}
                  value={data.contact.heading}
                  onChange={(e) =>
                    setData({
                      ...data,
                      contact: { ...data.contact, heading: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                  Page Description
                </label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={data.contact.description}
                  onChange={(e) =>
                    setData({
                      ...data,
                      contact: { ...data.contact, description: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          )}

          {/* 11. POLICIES */}
          {activeTab === "faq" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className={`text-lg font-bold ${headingText}`}>
                    Frequently Asked Questions
                  </h2>
                  <p className={`text-xs ${mutedText}`}>
                    Manage Home/Contact FAQs and Car Details FAQs separately.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className={`inline-flex rounded-[4px] border p-0.5 ${darkMode ? "border-[#24324B] bg-[#0F172A]" : "border-slate-200 bg-slate-100"}`}>
                    <button
                      type="button"
                      onClick={() => setFaqScope("home")}
                      className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                        faqScope === "home"
                          ? "bg-amber-400 text-neutral-950"
                          : mutedText
                      }`}
                    >
                      Home &amp; Contact FAQs
                    </button>
                    <button
                      type="button"
                      onClick={() => setFaqScope("car")}
                      className={`cursor-pointer rounded-[4px] px-3 py-1.5 text-xs font-semibold transition-colors ${
                        faqScope === "car"
                          ? "bg-amber-400 text-neutral-950"
                          : mutedText
                      }`}
                    >
                      Car Details FAQs
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newFaq = {
                        id: `${faqScope}-faq-${Date.now()}`,
                        question: "New Question",
                        answer: "Enter answer here.",
                      };
                      if (faqScope === "car") {
                        const current = data.carFaqs ?? [];
                        saveAndNotify(
                          { ...data, carFaqs: [...current, newFaq] },
                          "Added new Car Details FAQ"
                        );
                      } else {
                        saveAndNotify(
                          { ...data, faqs: [...data.faqs, newFaq] },
                          "Added new FAQ"
                        );
                      }
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-amber-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 transition-colors hover:bg-amber-300"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add FAQ</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                {(faqScope === "car" ? (data.carFaqs ?? []) : data.faqs).map((faq, idx) => (
                  <div
                    key={faq.id}
                    className={`rounded-[4px] border p-4 ${surface}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className={`text-xs font-semibold ${mutedText}`}>
                        {faqScope === "car" ? "Car FAQ" : "FAQ"} #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDialog({
                            title: "Delete FAQ",
                            message: `Delete "${faq.question}"?`,
                            onConfirm: () => {
                              if (faqScope === "car") {
                                const next = (data.carFaqs ?? []).filter(
                                  (item) => item.id !== faq.id
                                );
                                saveAndNotify(
                                  { ...data, carFaqs: next },
                                  "Deleted Car Details FAQ"
                                );
                              } else {
                                const next = data.faqs.filter(
                                  (item) => item.id !== faq.id
                                );
                                saveAndNotify(
                                  { ...data, faqs: next },
                                  "Deleted FAQ"
                                );
                              }
                            },
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Delete</span>
                      </button>
                    </div>

                    <div className="mt-3 space-y-3">
                      <div>
                        <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                          Question
                        </label>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => {
                            if (faqScope === "car") {
                              const next = [...(data.carFaqs ?? [])];
                              next[idx] = { ...faq, question: e.target.value };
                              setData({ ...data, carFaqs: next });
                            } else {
                              const next = [...data.faqs];
                              next[idx] = { ...faq, question: e.target.value };
                              setData({ ...data, faqs: next });
                            }
                          }}
                          className={`w-full rounded-[4px] border px-3 py-2 text-sm outline-none ${darkMode ? "border-[#24324B] bg-[#0F172A] text-white" : "border-slate-200 bg-white text-neutral-950"}`}
                        />
                      </div>
                      <div>
                        <label className={`mb-1 block text-xs font-medium ${mutedText}`}>
                          Answer
                        </label>
                        <textarea
                          rows={3}
                          value={faq.answer}
                          onChange={(e) => {
                            if (faqScope === "car") {
                              const next = [...(data.carFaqs ?? [])];
                              next[idx] = { ...faq, answer: e.target.value };
                              setData({ ...data, carFaqs: next });
                            } else {
                              const next = [...data.faqs];
                              next[idx] = { ...faq, answer: e.target.value };
                              setData({ ...data, faqs: next });
                            }
                          }}
                          className={`w-full rounded-[4px] border px-3 py-2 text-sm outline-none ${darkMode ? "border-[#24324B] bg-[#0F172A] text-white" : "border-slate-200 bg-white text-neutral-950"}`}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => saveAndNotify(data, "Saved FAQ changes")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-amber-400 px-4 py-2 text-xs font-semibold text-neutral-950 transition-colors hover:bg-amber-300"
                >
                  <span>Save FAQs</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === "policies" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "privacy", label: "Privacy Policy" },
                    { id: "terms", label: "Terms & Conditions" },
                    { id: "payment", label: "Payment Policy" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPolicyTab(tab.id)}
                    className={`rounded-[4px] border px-4 py-2 text-xs font-semibold cursor-pointer ${policyTab === tab.id
                      ? "border-amber-400 bg-amber-400 text-neutral-950"
                      : darkMode
                        ? "border-[#24324B] bg-[#131C31] text-slate-300"
                        : "border-slate-200 bg-white text-neutral-950"
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className={`space-y-3 rounded-[4px] border p-4 ${surface}`}>
                <input
                  className={inputCls}
                  aria-label="Page heading"
                  value={data.policies.pages[policyTab].title}
                  onChange={(e) => setData(withPolicy({ page: { title: e.target.value } }))}
                />
                <textarea
                  rows={2}
                  className={inputCls}
                  aria-label="Page intro"
                  value={data.policies.pages[policyTab].description}
                  onChange={(e) => setData(withPolicy({ page: { description: e.target.value } }))}
                />
                <p className={`text-xs ${mutedText}`}>
                  Last updated: {data.policies.pages[policyTab].updatedAt}. The email and phone on this page come from Contact Us.
                </p>
              </div>

              <div className="space-y-4">
                {data.policies[policyTab].map((section, idx) => (
                  <div
                    key={`${policyTab}-${section.id}`}
                    className={`space-y-3 rounded-[4px] border p-4 ${surface}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-semibold ${mutedText}`}>
                        Section #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDialog({
                            title: "Delete Section",
                            message: `Remove "${section.title}" from this policy page?`,
                            onConfirm: () =>
                              saveAndNotify(
                                withPolicy({
                                  sections: data.policies[policyTab].filter((_, i) => i !== idx),
                                }),
                                "Removed section"
                              ),
                          })
                        }
                        className="rounded-[4px] p-1 text-amber-600 hover:bg-red-500/10 cursor-pointer"
                        aria-label={`Delete section ${idx + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      className={inputCls}
                      value={section.title}
                      onChange={(e) => {
                        const list = [...data.policies[policyTab]];
                        list[idx] = { ...section, title: e.target.value };
                        setData(withPolicy({ sections: list }));
                      }}
                    />
                    <PolicyTextEditor
                      className={inputCls}
                      label={`Description of section ${idx + 1}`}
                      value={section.description}
                      onChange={(description) => {
                        const list = [...data.policies[policyTab]];
                        list[idx] = { ...section, description };
                        setData(withPolicy({ sections: list }));
                      }}
                    />
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  saveAndNotify(
                    withPolicy({
                      sections: [
                        ...data.policies[policyTab],
                        {
                          id: `policy-${Date.now()}`,
                          title: "New Section",
                          description: "Describe this part of the policy.",
                        },
                      ],
                    }),
                    "Added section"
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-[4px] bg-amber-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Section</span>
              </button>
            </div>
          )}

          {/* 12. SETTINGS */}
          {activeTab === "settings" && (
            <div className="max-w-xl space-y-4">
              <div className={`space-y-4 rounded-[4px] border p-5 ${surface}`}>
                <h2 className={`text-base font-bold ${headingText}`}>
                  Admin Settings
                </h2>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-semibold ${headingText}`}>
                      Appearance Theme
                    </p>
                    <p className={`text-xs ${mutedText}`}>
                      Switch between Light Mode and Dark Mode.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="rounded-[4px] bg-amber-400 px-3.5 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
                  >
                    {darkMode ? "Switch to Light" : "Switch to Dark"}
                  </button>
                </div>
                <div
                  className={`flex items-center justify-between border-t pt-4 ${darkMode ? "border-[#24324B]" : "border-slate-200"
                    }`}
                >
                  <div>
                    <p className={`text-sm font-semibold ${headingText}`}>
                      Reset Website Content
                    </p>
                    <p className={`text-xs ${mutedText}`}>
                      Restore all sections and policies to factory defaults.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className={`rounded-[4px] border px-3.5 py-2 text-xs font-semibold cursor-pointer ${darkMode
                      ? "border-[#24324B] bg-[#0F172A] text-slate-200"
                      : "border-slate-200 bg-slate-50 text-neutral-950"
                      }`}
                  >
                    Reset Defaults
                  </button>
                </div>
              </div>

              {/* Change Admin Password */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (newPassword.length < MIN_PASSWORD_LENGTH) {
                    setPasswordMsg(
                      `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`
                    );
                    return;
                  }
                  if (newPassword !== confirmPassword) {
                    setPasswordMsg("New passwords do not match.");
                    return;
                  }
                  try {
                    await changeAdminPassword(currentPassword, newPassword);
                  } catch (err) {
                    setPasswordMsg(errorMessage(err));
                    return;
                  }
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setPasswordMsg(null);
                  notify("Admin password updated");
                }}
                className={`space-y-3 rounded-[4px] border p-5 ${surface}`}
              >
                <h2 className={`text-base font-bold ${headingText}`}>
                  Change Password
                </h2>
                <input
                  type="password"
                  required
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputCls}
                />
                <input
                  type="password"
                  required
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputCls}
                />
                <input
                  type="password"
                  required
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputCls}
                />
                {passwordMsg && (
                  <p className="rounded-[4px] bg-red-50 px-3 py-2 text-xs font-medium text-amber-600">
                    {passwordMsg}
                  </p>
                )}
                <button
                  type="submit"
                  className="rounded-[4px] bg-amber-400 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}


        </main>
      </div>

      {/* Custom Delete Confirmation Modal */}
      {confirmDialog && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDialog(null);
          }}
        >
          <div
            className={`w-full max-w-sm rounded-[4px] border p-5 shadow-xl ${surface}`}
          >
            <h3 className={`text-base font-bold ${headingText}`}>
              {confirmDialog.title}
            </h3>
            <p className={`mt-2 text-sm ${mutedText}`}>
              {confirmDialog.message}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className={`rounded-[4px] border px-4 py-2 text-xs font-semibold cursor-pointer ${darkMode
                  ? "border-[#24324B] bg-[#0F172A] text-slate-200 hover:bg-[#1B2742]"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                  }`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  confirmDialog.onConfirm();
                  setConfirmDialog(null);
                }}
                className="rounded-[4px] bg-amber-400 px-4 py-2 text-xs font-semibold text-neutral-950 hover:bg-amber-300 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
