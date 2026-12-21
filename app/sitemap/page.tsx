import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import { ArrowRightIcon } from "@/components/shared/Icons";
import { getActiveCars, getPublishedPosts } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Site Map — Bengal Traveller Hub",
  description:
    "Browse the complete directory of pages, car models, travel guides, and policy documents on Bengal Traveller Hub.",
};

const CORE_PAGES = [
  { href: "/", label: "Home", note: "Video hero, quick enquiry & curated fleet" },
  { href: "/about", label: "About Us", note: "Our travel desk story & standards" },
  { href: "/blog", label: "Travel Blog", note: "Destination guides across Bengal" },
  { href: "/contact", label: "Contact Us", note: "Kolkata desk address, phone & enquiry form" },
];

const POLICY_PAGES = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms & Conditions" },
  { href: "/payment-policy", label: "Payment Policy" },
  { href: "/sitemap.xml", label: "XML Sitemap" },
];

export default async function SiteMapPage() {
  const [CARS, BLOG_POSTS] = await Promise.all([getActiveCars(), getPublishedPosts()]);
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white">
          <div className="container py-10 sm:py-12">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs font-medium text-slate-500"
            >
              <Link href="/" className="transition-colors hover:text-neutral-950">
                Home
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-amber-600">Site Map</span>
            </nav>

            <div className="mt-4 max-w-2xl">
              <p className="section-tagline">Website Directory</p>
              <h1 className="page-heading">Site Map</h1>
              <p className="section-description mt-3">
                Explore every page, vehicle profile, travel guide, and policy
                resource available on Bengal Traveller Hub.
              </p>
            </div>
          </div>
        </section>

        <section className="container py-10 sm:py-14">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Core Pages */}
            <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.05)]">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
                Main Navigation
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-neutral-950">
                Core Pages
              </h2>
              <ul className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                {CORE_PAGES.map((page) => (
                  <li key={page.href}>
                    <Link
                      href={page.href}
                      className="group block rounded-sm border border-slate-100 bg-slate-50/70 p-3 transition-colors hover:border-neutral-800/25 hover:bg-amber-50/50"
                    >
                      <span className="flex items-center justify-between text-sm font-semibold text-neutral-950 group-hover:text-amber-600">
                        {page.label}
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-500">
                        {page.note}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Vehicles */}
            <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.05)]">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
                Curated Fleet ({CARS.length})
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-neutral-950">
                Car Detail Pages
              </h2>
              <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                {CARS.map((car) => (
                  <li key={car.slug}>
                    <Link
                      href={`/cars/${car.slug}`}
                      className="group flex items-center justify-between rounded-sm border border-slate-100 bg-slate-50/70 px-3 py-2.5 transition-colors hover:border-neutral-800/25 hover:bg-amber-50/50"
                    >
                      <div>
                        <span className="block text-sm font-semibold text-neutral-950 group-hover:text-amber-600">
                          {car.name}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {car.seatingCapacity} · {car.fuelType}
                        </span>
                      </div>
                      <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-amber-600" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Travel Guides */}
            <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.05)]">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
                Travel Journal ({BLOG_POSTS.length})
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-neutral-950">
                Blog Articles
              </h2>
              <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                {BLOG_POSTS.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group flex items-start justify-between gap-2 rounded-sm border border-slate-100 bg-slate-50/70 px-3 py-2.5 transition-colors hover:border-neutral-800/25 hover:bg-amber-50/50"
                    >
                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-wider text-amber-600">
                          {post.category}
                        </span>
                        <span className="mt-0.5 block text-sm font-semibold leading-snug text-neutral-950 group-hover:text-amber-600">
                          {post.title}
                        </span>
                      </div>
                      <ArrowRightIcon className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-amber-600" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Policies & Sitemap */}
            <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.05)]">
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
                Trust &amp; Governance
              </p>
              <h2 className="mt-1 text-lg font-bold tracking-tight text-neutral-950">
                Policies &amp; Index
              </h2>
              <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4">
                {POLICY_PAGES.map((policy) => (
                  <li key={policy.href}>
                    <Link
                      href={policy.href}
                      className="group flex items-center justify-between rounded-sm border border-slate-100 bg-slate-50/70 px-3 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:border-neutral-800/25 hover:bg-amber-50/50 group-hover:text-amber-600"
                    >
                      <span className="group-hover:text-amber-600">
                        {policy.label}
                      </span>
                      <ArrowRightIcon className="h-3.5 w-3.5 text-slate-400 group-hover:text-amber-600" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
