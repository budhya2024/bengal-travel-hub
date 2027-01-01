import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/contact/ContactForm";
import FaqSection from "@/components/shared/FaqSection";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import { getSiteContent } from "@/lib/server/content";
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

export default async function ContactPage() {
  const { contact } = await getSiteContent();
  const officeAddress =
    "Near 4-16, Sonarpur Station Rd, Karbala More, Narendrapur, Rajpur Sonarpur, Kolkata, West Bengal 700103";
  const mapQuery = officeAddress;
  const contactItems = [
    {
      label: "Kolkata Travel Desk",
      value: officeAddress,
      icon: MapPinIcon,
      href: `https://maps.google.com/?q=${encodeURIComponent(mapQuery)}`,
      external: true,
    },
    {
      label: "Phone & WhatsApp Enquiries",
      value: contact.phone,
      icon: PhoneIcon,
      href: `tel:${contact.phone.replace(/[^+\d]/g, "")}`,
      external: false,
    },
    {
      label: "Email",
      value: contact.email,
      icon: MailIcon,
      href: `mailto:${contact.email}`,
      external: false,
    },
    {
      label: "Support Hours",
      value: contact.supportHours,
      icon: ClockIcon,
      href: null,
      external: false,
    },
  ];
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        <section className="border-b border-slate-200/70 bg-white">
          <div className="container py-12 sm:py-14">
            <div className="max-w-2xl">
              <p className="section-tagline">{contact.tagline}</p>
              <h1 className="page-heading mt-2.5">{contact.heading}</h1>
              <p className="section-description mt-3">{contact.description}</p>
            </div>
          </div>
        </section>

        <section className="container py-12 sm:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Contact Info Cards */}
            <div className="space-y-4 lg:col-span-5">
              {contactItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-4 rounded-sm border border-slate-200/80 bg-white p-5 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-white">
                      <Icon className="h-5 w-5 text-white" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {item.label}
                      </p>
                      <p className="mt-1 text-sm font-medium text-neutral-950">
                        {item.href ? (
                          <a
                            href={item.href}
                            target={item.external ? "_blank" : undefined}
                            rel={item.external ? "noopener noreferrer" : undefined}
                            className="transition-colors hover:text-amber-600"
                          >
                            {item.value}
                          </a>
                        ) : (
                          item.value
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}

              <div className="rounded-sm border border-slate-200/80 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]">
                <h2 className="text-base font-semibold text-neutral-950">
                  Looking to pick a car first?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Browse our 5-seater and 7-seater vehicles, compare features,
                  and send a car-specific enquiry directly.
                </p>
                <Link
                  href="/#fleet"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-700"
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
                  Find Us in Narendrapur, Kolkata
                </h2>
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="section-description inline-block transition-colors hover:text-amber-600"
                >
                  {officeAddress}
                </a>
              </div>


            </div>

            <div className="mt-5 overflow-hidden rounded-sm border border-slate-200 bg-white p-1.5 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.06)]">
              <iframe
                title="Bengal Traveller Hub — Sector V, Salt Lake, Kolkata Location Map"
                src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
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
