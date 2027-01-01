import type { Metadata } from "next";
import { Clock, Headset, ShieldCheck, Sparkles } from "lucide-react";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import RoutesWeServeSection from "@/components/shared/RoutesWeServeSection";
import TestimonialsSection from "@/components/shared/TestimonialsSection";
import { getGoogleReviews, getSiteContent } from "@/lib/server/content";
import {
  CheckIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "@/components/shared/Icons";

export const metadata: Metadata = {
  title: "About Us — Bengal Traveller Hub",
  description:
    "Learn about Bengal Traveller Hub—our curated fleet of spacious, comfortable cars and our dedication to smooth road journeys across Kolkata and Bengal.",
};

// Icons stay in code; text comes from the admin "About Us" editor.
const PILLAR_ICONS = [UsersIcon, CheckIcon, ShieldCheckIcon];
const WHY_CHOOSE_ICONS = [Sparkles, Clock, ShieldCheck, Headset];

export default async function AboutPage() {
  const [{ about }, googleReviews] = await Promise.all([getSiteContent(), getGoogleReviews()]);
  const pillars = about.pillars.map((pillar, idx) => ({
    ...pillar,
    icon: PILLAR_ICONS[idx % PILLAR_ICONS.length],
  }));
  const whyChooseItems = about.whyChooseItems.map((item, idx) => ({
    ...item,
    icon: WHY_CHOOSE_ICONS[idx % WHY_CHOOSE_ICONS.length],
  }));
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        {/* Intro Section */}
        <section className="bg-white">
          <div className="container py-8 sm:py-14">
            <div className="max-w-4xl">
              <p className="section-tagline">{about.tagline}</p>
              <h1 className="page-heading mt-2.5">{about.heading}</h1>
              <p className="section-description mt-4">{about.paragraph1}</p>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {about.paragraph2}
              </p>
            </div>
          </div>
        </section>

        {/* Three Pillars */}
        <section className="container py-8 sm:py-14">
          <div className="max-w-2xl">
            <h2 className="section-heading">{about.pillarsHeading}</h2>
            <p className="section-description">{about.pillarsDescription}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white">
                    <Icon className="h-5 w-5 text-white" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-neutral-950">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why Choose Us Section */}
        <section
          aria-labelledby="why-choose-heading"
          className="bg-white py-8 sm:py-14"
        >
          <div className="container">
            <div className="max-w-2xl">
              <p className="section-tagline">{about.whyChooseTagline}</p>
              <h2 id="why-choose-heading" className="section-heading">
                {about.whyChooseHeading}
              </h2>
              <p className="section-description">
                {about.whyChooseDescription}
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {whyChooseItems.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="flex flex-col rounded-sm border border-slate-200 bg-[#F8FAFC] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 text-neutral-950">
                        <Icon className="h-5 w-5" />
                      </span>


                    </div>
                    <h3 className="mt-4 text-base font-bold tracking-tight text-neutral-950">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Popular Routes */}
        <RoutesWeServeSection variant="about" />

        {/* Google Reviews Section */}
        <TestimonialsSection google={googleReviews} />
      </main>

      <Footer />
    </div>
  );
}
