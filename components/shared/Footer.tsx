import Link from "next/link";
import FooterSubscribeForm from "@/components/shared/FooterSubscribeForm";
import { CarBrandIcon, MailIcon, MapPinIcon, PhoneIcon } from "@/components/shared/Icons";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    href: "https://facebook.com",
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
    href: "https://instagram.com",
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
    name: "X",
    href: "https://x.com",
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
        <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
        <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "https://youtube.com",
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

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-blue-900/20 bg-blue-950 text-blue-100">
      <div className="container py-12 sm:py-14">
        {/* Newsletter Subscribe Row */}
        <div className="flex flex-col justify-between gap-6 border-b border-blue-900 pb-10 lg:flex-row lg:items-center">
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
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white shadow-sm">
                <CarBrandIcon className="h-4 w-4" />
              </span>
              <span className="text-base font-semibold tracking-tight text-white">
                Bengal Traveller Hub
              </span>
            </Link>
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-blue-200/90">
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
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-800 bg-blue-900/60 text-blue-200 transition-colors hover:border-red-600 hover:bg-red-600 hover:text-white"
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
            <ul className="mt-3.5 space-y-2.5 text-sm text-blue-200">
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
            <ul className="mt-3.5 space-y-2.5 text-sm text-blue-200">
              <li>
                <Link
                  href="/cars/toyota-innova-crysta"
                  className="transition-colors hover:text-white"
                >
                  Toyota Innova Crysta (7 Seater)
                </Link>
              </li>
              <li>
                <Link
                  href="/cars/honda-city"
                  className="transition-colors hover:text-white"
                >
                  Honda City (5 Seater)
                </Link>
              </li>
              <li>
                <Link
                  href="/cars/mg-zs-ev"
                  className="transition-colors hover:text-white"
                >
                  MG ZS EV (Electric SUV)
                </Link>
              </li>
              <li>
                <Link
                  href="/cars/toyota-fortuner"
                  className="transition-colors hover:text-white"
                >
                  Toyota Fortuner (7 Seater)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Desk */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Travel Desk
            </h3>
            <ul className="mt-3.5 space-y-3 text-sm text-blue-200">
              <li className="flex items-start gap-2.5">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-white" />
                <span>Sector V, Salt Lake, Kolkata 700091, West Bengal</span>
              </li>
              <li className="flex items-center gap-2.5">
                <PhoneIcon className="h-4 w-4 shrink-0 text-white" />
                <span>+91 98300 45678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MailIcon className="h-4 w-4 shrink-0 text-white" />
                <span>bookings@bengaltravellerhub.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-blue-900 pt-6 text-xs text-blue-300 md:flex-row md:items-center">
          <p>&copy; 2026 Bengal Traveller Hub. All rights reserved.</p>
          <nav
            aria-label="Legal and policy links"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-blue-200"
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
