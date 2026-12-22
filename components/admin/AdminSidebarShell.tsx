"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CarFront,
  ExternalLink,
  FileText,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PhoneCall,
  Settings,
  Users,
  X,
} from "lucide-react";
import { CarBrandIcon } from "@/components/shared/Icons";
import { adminLogout } from "@/lib/adminStore";

const SIDEBAR_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, href: "/admin" },
  { id: "leads", label: "Leads / Enquiries", icon: Inbox, href: "/admin" },
  { id: "notifications", label: "Notifications", icon: Bell, href: "/admin/notifications" },
  { id: "home", label: "Home Page", icon: Home, href: "/admin" },
  { id: "cars", label: "Add Car", icon: CarFront, href: "/admin" },
  { id: "blog", label: "Blog Posts", icon: FileText, href: "/admin" },
  { id: "about", label: "About Us", icon: Users, href: "/admin" },
  { id: "contact", label: "Contact Us", icon: PhoneCall, href: "/admin" },
  { id: "policies", label: "Policy Pages", icon: FileText, href: "/admin" },
  { id: "settings", label: "Settings", icon: Settings, href: "/admin" },
] as const;

interface AdminSidebarShellProps {
  activeSection: "overview" | "blog" | "cars" | "notifications";
  darkMode: boolean;
  children: React.ReactNode;
}

export default function AdminSidebarShell({
  activeSection,
  darkMode,
  children,
}: AdminSidebarShellProps) {
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const shellBg = darkMode
    ? "bg-[#090F1D] text-slate-100"
    : "bg-[#F8FAFC] text-slate-900";
  const surface = darkMode
    ? "bg-[#131C31] border-[#24324B]"
    : "bg-white border-slate-200";
  const headingText = darkMode ? "text-white" : "text-neutral-950";
  const mutedText = darkMode ? "text-slate-400" : "text-slate-500";

  const handleLogout = async () => {
    try {
      await adminLogout();
    } catch {
      // Session is cleared locally either way.
    }
    router.replace("/admin/login");
  };

  return (
    <div className={`min-h-screen flex ${shellBg}`}>
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      )}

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
              className="h-12 w-12 shrink-0 rounded-full object-contain"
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
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeSection;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className={`flex w-full items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-sm font-medium transition-colors ${active
                  ? "bg-amber-400 text-neutral-950"
                  : darkMode
                    ? "text-slate-300 hover:bg-[#1B2742] hover:text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-neutral-950"
                  }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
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

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 px-4 pt-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-[4px] border px-3 py-1.5 text-xs font-semibold ${darkMode
              ? "border-[#24324B] bg-[#131C31] text-slate-200"
              : "border-slate-200 bg-white text-neutral-950"
              }`}
          >
            <Menu className="h-4 w-4" />
            <span>Admin Menu</span>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
