"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Phone } from "lucide-react";
import BookingEnquiryModal from "@/components/shared/BookingEnquiryModal";
import { useSiteData } from "@/lib/adminStore";
import { toTelHref } from "@/lib/validation";
import { CloseIcon, MenuIcon } from "@/components/shared/Icons";
import Image from "next/image";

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
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
      <header className="sticky top-0 z-30 bg-gradient-to-r from-black via-neutral-950 to-black text-white shadow-[0_6px_24px_-8px_rgba(2,6,23,0.45)]">
        <div className="container flex h-16 items-stretch justify-between sm:h-[70px]">
          {/* Brand Logo */}
          <Link
            href="/"
            className="group flex items-center gap-1 py-2 focus:outline-none"
          >

            <Image
              src="/assets/images/iconlogo.png"
              height={100}
              width={100}
              alt="Bengal Traveller Hub"
              priority
              className={`shrink-0 rounded-full   object-contain transition-all duration-300 ${isScrolled
                ? "h-11 w-11 translate-y-0 sm:h-15 sm:w-15"
                : "h-20 w-20 translate-y-3 drop-shadow-lg sm:h-24 sm:w-24 sm:translate-y-4"
                }`}
            />
            <Image
              src="/assets/images/text-logo.png"
              height={48}
              width={180}
              alt="Bengal Traveller Hub"
              priority
              className=" h-14 sm:h-18 w-auto shrink-0 object-contain"
            />
          </Link>

          {/* Desktop Navigation & Right Actions */}
          <div className="hidden items-stretch lg:flex">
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
                    className={`relative inline-flex items-center px-4 text-sm font-medium uppercase tracking-wide transition-colors ${active
                      ? "bg-neutral-900/90 font-semibold text-white"
                      : "text-zinc-200/90 hover:bg-neutral-900/60 hover:text-white"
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
                className="hidden items-center gap-2 border-l border-neutral-800/80 px-4 text-sm font-semibold tracking-wide text-zinc-200 transition-colors hover:text-white xl:inline-flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-amber-600">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <span>{phone}</span>
              </a>

              <button
                type="button"
                onClick={handleOpenEnquiry}
                className="inline-flex h-full items-center justify-center gap-2 bg-amber-400 px-6 text-sm font-semibold tracking-wide text-neutral-950 transition-colors hover:bg-amber-300 cursor-pointer"
              >
                <CalendarCheck className="h-4 w-4" />
                <span>Booking Enquiry</span>
              </button>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex items-center justify-center rounded-full border border-neutral-800 bg-neutral-900/80 p-2 text-white transition-colors hover:bg-blue-800 cursor-pointer"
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
        className={`fixed inset-0 z-50 lg:hidden ${mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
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
          className={`relative flex h-full w-[290px] max-w-[85vw] flex-col border-r border-neutral-800 bg-neutral-950 text-white shadow-2xl transition-transform duration-300 ease-out ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-4">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-1 focus:outline-none"
            >
              <Image
                src="/assets/images/iconlogo.png"
                height={40}
                width={40}
                alt="Bengal Traveller Hub"
                className="h-9 w-9 shrink-0 rounded-full object-contain"
              />
              <Image
                src="/assets/images/text-logo.png"
                height={32}
                width={140}
                alt="Bengal Traveller Hub"
                className="h-7 w-auto shrink-0 object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation drawer"
              className="rounded-sm p-1.5 text-zinc-300 transition-colors hover:bg-neutral-900 hover:text-white cursor-pointer"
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
                    ? "bg-neutral-900 font-semibold text-white"
                    : "text-zinc-200 hover:bg-neutral-900/70 hover:text-white"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Drawer Footer CTA */}
          <div className="border-t border-neutral-800 bg-white p-4">
            <a
              href={toTelHref(phone)}
              className="mb-3 flex items-center gap-2 px-1 text-xs font-semibold text-black"
            >
              <Phone className="h-3.5 w-3.5 text-black" />
              <span>{phone}</span>
            </a>
            <button
              type="button"
              onClick={handleOpenEnquiry}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-amber-400 px-4 py-3 text-sm font-semibold text-neutral-950 shadow-sm transition-colors hover:bg-amber-300 cursor-pointer"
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
