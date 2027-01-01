"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSiteData } from "@/lib/adminStore";
import FooterSubscribeForm from "@/components/shared/FooterSubscribeForm";
import { CarBrandIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/shared/Icons";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61597644984598",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/bengaltravellerhub/",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
  {
    name: "Pinterest",
    href: "https://in.pinterest.com/bengaltravellerhub/",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M8 20l4 -9" />
        <path d="M10.7 14c.437 1.263 1.43 2 2.55 2c2.071 0 3.75 -1.554 3.75 -4a5 5 0 1 0 -9.7 1.7" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/channel/UCfAGt59QMcMnrsqSoHUI1Zw",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3v6z" />
      </svg>
    ),
  },
];

const POPULAR_VEHICLES = [
  { slug: "toyota-innova-crysta", label: "Toyota Innova Crysta (7 Seater)" },
  { slug: "honda-city", label: "Honda City (5 Seater)" },
  { slug: "mg-zs-ev", label: "MG ZS EV (Electric SUV)" },
  { slug: "toyota-fortuner", label: "Toyota Fortuner (7 Seater)" },
];

export default function Footer() {
  const yearRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (yearRef.current) {
      yearRef.current.textContent = String(new Date().getFullYear());
    }
  }, []);
  const [{ contact, cars }] = useSiteData();
  // Only link to cars that are live (an admin may hide, rename or delete them).
  const liveCarSlugs = new Set(cars.filter((car) => car.isActive !== false).map((car) => car.slug));
  return (
    <footer className="mt-auto border-t border-neutral-800/20 bg-neutral-950 text-zinc-200">
      <div className="container py-12 sm:py-14">
        {/* Newsletter Subscribe Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-neutral-800 pb-10 lg:flex-row lg:items-center">
          <div className="max-w-lg">

            <h2 className="section-heading-light sm:text-2xl">
              Get Bengal travel guides &amp; fleet updates
            </h2>
            <p className="section-description-light">
              Seasonal road-trip tips and new vehicle additions sent straight to
              your inbox.
            </p>
          </div>

          <FooterSubscribeForm />
        </div>

        {/* Main Footer Columns */}
        <div className="mt-10 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary & Social Media Icons */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">

              <Image
                src="/assets/images/logo-with-text.png"
                height={60}
                width={140}
                alt="Bengal Traveller Hub"
                className="h-12 sm:h-16 w-auto shrink-0 object-contain"
              />
            </Link>
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-zinc-300/90">
              A curated fleet of clean, spacious 5-seater and 7-seater vehicles
              ready for Kolkata city rides, airport transfers, and scenic road
              trips across West Bengal.
            </p>

            {/* Social Media Icons */}
            <div className="mt-5 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow Bengal Traveller Hub on ${social.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-800 bg-neutral-900/60 text-zinc-300 transition-colors hover:border-amber-400 hover:bg-amber-400 hover:text-neutral-950"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Explore
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-white"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="transition-colors hover:text-white"
                >
                  Travel Blog
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-white"
                >
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Fleet Highlights */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Popular Vehicles
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-zinc-300">
              {POPULAR_VEHICLES.filter((item) => liveCarSlugs.has(item.slug)).map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/cars/${item.slug}`}
                    className="transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Desk */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Travel Desk
            </h3>
            <ul className="mt-3.5 space-y-3 text-sm text-zinc-300">
              <li className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent("Near 4-16, Sonarpur Station Rd, Karbala More, Narendrapur, Rajpur Sonarpur, Kolkata, West Bengal 700103")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="leading-relaxed transition-colors hover:text-amber-400"
                >
                  Near 4-16, Sonarpur Station Rd, Karbala More, Narendrapur, Rajpur Sonarpur, Kolkata, West Bengal 700103
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <PhoneIcon className="h-4 w-4 shrink-0 text-white" />
                <a
                  href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
                  className="transition-colors hover:text-amber-400"
                >
                  {contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MailIcon className="h-4 w-4 shrink-0 text-white" />
                <a
                  href={`mailto:${contact.email}`}
                  className="transition-colors hover:text-amber-400"
                >
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-neutral-800 pt-6 text-xs text-white md:flex-row md:items-center">
          <p>&copy; <span ref={yearRef}>2027</span> Bengal Traveller Hub. All rights reserved.</p>
          <nav
            aria-label="Legal and policy links"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-zinc-300"
          >
            <Link
              href="/privacy-policy"
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms-and-conditions"
              className="transition-colors hover:text-white"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/payment-policy"
              className="transition-colors hover:text-white"
            >
              Payment Policy
            </Link>
            <Link
              href="/sitemap"
              className="transition-colors hover:text-white"
            >
              Site Map
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
