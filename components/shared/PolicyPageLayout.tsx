import Link from "next/link";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import { ArrowRightIcon, MailIcon, PhoneIcon } from "@/components/shared/Icons";
import { parseBlocks } from "@/lib/richText";
import type { DynamicContactData, PolicyPageText } from "@/lib/siteData";
import { toTelHref } from "@/lib/validation";

export interface PolicySection {
  id: string;
  title: string;
  description: string;
  /** Older data only; folded into `description` when content is loaded. */
  points?: string[];
}

interface PolicyPageLayoutProps {
  breadcrumbLabel: string;
  tagline: string;
  page: PolicyPageText;
  contact: DynamicContactData;
  sections: PolicySection[];
  deskTagline: string;
  deskHeading: string;
  deskCtaLabel?: string;
}

export default function PolicyPageLayout({
  breadcrumbLabel,
  tagline,
  page,
  contact,
  sections,
  deskTagline,
  deskHeading,
  deskCtaLabel = "Contact Travel Desk",
}: PolicyPageLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        {/* Clean White Policy Header */}
        <section className="border-b border-slate-200 bg-white">
          <div className="container py-10 sm:py-14">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-medium text-slate-500"
            >
              <Link href="/" className="transition-colors hover:text-neutral-950">
                Home
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-amber-600">
                {breadcrumbLabel}
              </span>
            </nav>

            <div className="mt-4 max-w-3xl">
              <p className="section-tagline">{tagline}</p>
              <h1 className="page-heading">{page.title}</h1>
              <p className="section-description mt-3">{page.description}</p>
              <p className="mt-3 text-xs font-medium text-slate-500">
                Last Updated: {page.updatedAt} · Kolkata Desk
              </p>
            </div>
          </div>
        </section>

        {/* Unified Policy Sections */}
        <section className="container py-12 sm:py-16">
          <div className="mx-auto max-w-4xl space-y-5">
            {sections.map((section) => (
              <article
                key={section.id}
                id={section.id}
                className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_14px_-6px_rgba(15,23,42,0.06)] sm:p-8"
              >
                <h2 className="text-lg font-bold tracking-tight text-neutral-950 sm:text-xl">
                  {section.title}
                </h2>
                {parseBlocks(section.description).map((block, i) => {
                  if (block.type === "p") {
                    return (
                      <p key={i} className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                        {block.items[0]}
                      </p>
                    );
                  }
                  const List = block.type;
                  return (
                    <List
                      key={i}
                      className={`mt-4 space-y-2 rounded-sm bg-slate-50 p-4 text-sm leading-relaxed text-slate-700 ${
                        List === "ol" ? "list-decimal pl-9 marker:font-semibold marker:text-amber-600" : ""
                      }`}
                    >
                      {block.items.map((item, j) =>
                        List === "ol" ? (
                          <li key={j}>{item}</li>
                        ) : (
                          <li key={j} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                            <span>{item}</span>
                          </li>
                        )
                      )}
                    </List>
                  );
                })}
              </article>
            ))}

            {/* Direct Policy Desk Footer */}
            <div className="flex flex-col items-start justify-between gap-5 rounded-sm border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <p className="section-tagline">{deskTagline}</p>
                <h2 className="mt-1 text-lg font-bold text-neutral-950">
                  {deskHeading}
                </h2>
                <div className="mt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-600">
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-amber-600"
                  >
                    <MailIcon className="h-3.5 w-3.5 text-amber-600" />
                    {contact.email}
                  </a>
                  <a
                    href={toTelHref(contact.phone)}
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-amber-600"
                  >
                    <PhoneIcon className="h-3.5 w-3.5 text-amber-600" />
                    {contact.phone}
                  </a>
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-amber-400 px-5 py-2.5 text-xs font-semibold text-neutral-950 transition-colors hover:bg-amber-300"
              >
                {deskCtaLabel}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
