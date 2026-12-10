import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/contact/ContactForm";
import FaqSection from "@/components/shared/FaqSection";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import {
  ArrowRightIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from "@/components/shared/Icons";

export const metadata: Metadata = {
  title: "Contact Us — Bengal Traveller Hub",
  description:
    "Get in touch with Bengal Traveller Hub for car availability, outstation trip planning, airport pickups, and group travel enquiries across Kolkata and Bengal.",
};

const CONTACT_ITEMS = [
  {
    label: "Kolkata Travel Desk",
    value: "Sector V, Salt Lake, Kolkata 700091, West Bengal",
    icon: MapPinIcon,
  },
  {
    label: "Phone & WhatsApp Enquiries",
    value: "+91 98300 45678",
    icon: PhoneIcon,
  },
  {
    label: "Email",
    value: "bookings@bengaltravellerhub.com",
    icon: MailIcon,
  },
  {
    label: "Support Hours",
    value: "Daily, 7:00 AM – 10:00 PM IST",
    icon: ClockIcon,
  },
];

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        <section className="border-b border-slate-200/70 bg-white">
          <div className="container py-12 sm:py-14">
            <div className="max-w-2xl">
              <p className="section-tagline">Contact Us</p>
              <h1 className="page-heading mt-2.5">
                Plan your next journey with our travel desk
              </h1>
              <p className="section-description mt-3">
                Have questions about vehicle seating, luggage space, or custom
                routes across Bengal? Reach out directly and we&apos;ll help you
                pick the right car.
              </p>
            </div>
          </div>
        </section>

        <section className="container py-12 sm:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact Info Cards */}
            <div className="space-y-4 lg:col-span-5">
              {CONTACT_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-4 rounded-sm border border-slate-200/80 bg-white p-5 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-950 text-white">
                      <Icon className="h-5 w-5 text-white" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-medium text-blue-950">
                        {item.value}
                      </p>
                    </div>
                  </div>
                );
              })}

              <div className="rounded-sm border border-slate-200/80 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]">
                <h2 className="text-base font-semibold text-blue-950">
                  Looking to pick a car first?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Browse our 5-seater and 7-seater vehicles, compare features,
                  and send a car-specific enquiry directly.
                </p>
                <Link
                  href="/#fleet"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700"
                >
                  Browse Available Cars
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Interactive Contact Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>

          {/* Embedded Location Map */}
          <div className="mt-12">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="section-tagline">Visit Our Desk</p>
                <h2 className="section-heading">
                  Find Us in Salt Lake, Kolkata
                </h2>
                <p className="section-description">
                  Sector V, Salt Lake, Kolkata 700091, West Bengal
                </p>
              </div>


            </div>

            <div className="mt-5 overflow-hidden rounded-sm border border-slate-200 bg-white p-1.5 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.06)]">
              <iframe
                title="Bengal Traveller Hub — Sector V, Salt Lake, Kolkata Location Map"
                src="https://www.google.com/maps?q=Sector+V,+Salt+Lake,+Kolkata+700091,+West+Bengal&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-[300px] w-full rounded-sm border-0 sm:h-[400px]"
              />
            </div>
          </div>
        </section>

        {/* Shared Interactive FAQ Dropdown Section */}
        <FaqSection variant="contact" />
      </main>

      <Footer />
    </div>
  );
}
