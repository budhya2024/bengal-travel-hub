"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Phone } from "lucide-react";
import BookingEnquiryModal from "@/components/shared/BookingEnquiryModal";
import { useSiteData } from "@/lib/adminStore";
import { toTelHref } from "@/lib/validation";
import { CarBrandIcon, CloseIcon, MenuIcon } from "@/components/shared/Icons";

interface HeaderProps {
  onOpenEnquiry?: () => void;
}

const NAV_LINKS = [
  { href: "/", label: "Home", matchExact: true },
  { href: "/about", label: "About Us", matchPrefix: "/about" },
  { href: "/blog", label: "Blog", matchPrefix: "/blog" },
  { href: "/contact", label: "Contact Us", matchPrefix: "/contact" },
];

export default function Header({ onOpenEnquiry }: HeaderProps) {
  const pathname = usePathname();
  const [siteData] = useSiteData();
  const phone = siteData.contact.phone;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [localEnquiryOpen, setLocalEnquiryOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleOpenEnquiry = () => {
    setMobileMenuOpen(false);
    if (onOpenEnquiry) {
      onOpenEnquiry();
    } else {
      setLocalEnquiryOpen(true);
    }
  };

  const isLinkActive = (item: (typeof NAV_LINKS)[number]) => {
    if (item.matchExact) return pathname === "/";
    if (item.matchPrefix) return pathname.startsWith(item.matchPrefix);
    return false;
  };

  return (
    <>
      <header className="sticky top-0 z-30 bg-gradient-to-r from-[#0a1d3e] via-blue-950 to-[#0a1d3e] text-white shadow-[0_6px_24px_-8px_rgba(2,6,23,0.45)]">
        <div className="container flex h-16 items-stretch justify-between sm:h-[70px]">
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-3.5 py-2 focus:outline-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow-sm ring-1 ring-white/15 transition-transform duration-200 group-hover:scale-[1.03]">
              <CarBrandIcon className="h-5 w-5 text-white" />
            </span>
            <div className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-white sm:text-[17px]">
                Bengal Traveller Hub
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-blue-200/80">
                Curated Car Rentals
              </span>
            </div>
          </Link>

          {/* Desktop Navigation & Right Actions */}
          <div className="hidden items-stretch md:flex">
            <nav
              aria-label="Primary navigation"
              className="flex items-stretch gap-1"
            >
              {NAV_LINKS.map((item) => {
                const active = isLinkActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative inline-flex items-center px-4 text-sm font-medium tracking-wide transition-colors ${active
                      ? "bg-blue-900/90 font-semibold text-white"
                      : "text-blue-100/90 hover:bg-blue-900/60 hover:text-white"
                      }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="ml-4 flex items-stretch">
              <a
                href={toTelHref(phone)}
                className="hidden items-center gap-2 border-l border-blue-800/80 px-4 text-xs font-semibold tracking-wide text-blue-100 transition-colors hover:text-white xl:inline-flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-600">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <span>{phone}</span>
              </a>

              <button
                type="button"
                onClick={handleOpenEnquiry}
                className="inline-flex h-full items-center justify-center gap-2 bg-red-600 px-6 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-red-700 cursor-pointer"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Booking Enquiry</span>
              </button>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex items-center justify-center rounded-full border border-blue-800 bg-blue-900/80 p-2 text-white transition-colors hover:bg-blue-800 cursor-pointer"
            >
              {mobileMenuOpen ? (
                <CloseIcon className="h-5 w-5" />
              ) : (
                <MenuIcon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Left-Side Mobile Slide Drawer */}
      <div
        aria-hidden={!mobileMenuOpen}
        className={`fixed inset-0 z-50 md:hidden ${mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
          }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={`fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 ${mobileMenuOpen ? "opacity-100" : "opacity-0"
            }`}
        />

        {/* Drawer Panel Sliding from Left */}
        <aside
          role="dialog"
          aria-modal={mobileMenuOpen}
          aria-label="Mobile navigation"
          className={`relative flex h-full w-[290px] max-w-[85vw] flex-col border-r border-blue-900 bg-blue-950 text-white shadow-2xl transition-transform duration-300 ease-out ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-blue-900 px-4 py-4">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 focus:outline-none"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white">
                <CarBrandIcon className="h-4 w-4 text-white" />
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-bold tracking-tight text-white">
                  Bengal Traveller Hub
                </span>
                <span className="text-[10px] font-medium uppercase tracking-widest text-blue-200/80">
                  Curated Car Rentals
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation drawer"
              className="rounded-sm p-1.5 text-blue-200 transition-colors hover:bg-blue-900 hover:text-white cursor-pointer"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-sm px-3.5 py-3 text-sm font-medium transition-colors ${active
                    ? "bg-blue-900 font-semibold text-white"
                    : "text-blue-100 hover:bg-blue-900/70 hover:text-white"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Drawer Footer CTA */}
          <div className="border-t border-blue-900 bg-white p-4">
            <a
              href={toTelHref(phone)}
              className="mb-3 flex items-center gap-2 px-1 text-xs font-semibold text-blue-200 hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-red-700" />
              <span>{phone}</span>
            </a>
            <button
              type="button"
              onClick={handleOpenEnquiry}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-red-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-700 cursor-pointer"
            >
              <CalendarCheck className="h-4 w-4" />
              <span>Booking Enquiry</span>
            </button>
          </div>
        </aside>
      </div>

      {!onOpenEnquiry && (
        <BookingEnquiryModal
          car={null}
          isOpen={localEnquiryOpen}
          onClose={() => setLocalEnquiryOpen(false)}
        />
      )}
    </>
  );
}
