import type { Metadata } from "next";
import { Clock, Headset, ShieldCheck, Sparkles } from "lucide-react";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import RoutesWeServeSection from "@/components/shared/RoutesWeServeSection";
import TestimonialsSection from "@/components/shared/TestimonialsSection";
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

const PILLARS = [
  {
    title: "Curated, Spacious Fleet",
    description:
      "Every vehicle in our lineup—from 5-seater city sedans and electric SUVs to 7-seater family MPVs—is selected for cabin comfort, legroom, and luggage ease.",
    icon: UsersIcon,
  },
  {
    title: "Essential Travel Comfort",
    description:
      "Consistent cooling AC, GPS navigation, Bluetooth connectivity, and clean, well-maintained interiors come standard across every trip.",
    icon: CheckIcon,
  },
  {
    title: "Simple Enquiry-First Service",
    description:
      "No confusing checkout steps or hidden technical jargon. Pick the car that fits your group and send a direct booking enquiry in seconds.",
    icon: ShieldCheckIcon,
  },
];

const WHY_CHOOSE_US = [
  {
    title: "Spotless, Inspected Cabins",
    description:
      "Every sedan, SUV, and 7-seater is sanitized and checked for AC cooling, suspension, and clean interiors before dispatch.",
    icon: Sparkles,
  },
  {
    title: "Punctual Airport & City Pickups",
    description:
      "Early-morning flights at Kolkata Airport and tight family schedules are tracked carefully so your ride is ready on time.",
    icon: Clock,
  },
  {
    title: "Enquiry-First Transparency",
    description:
      "Confirm vehicle suitability, seating capacity, and route timelines directly with our Kolkata travel desk—no confusing online hoops.",
    icon: ShieldCheck,
  },
  {
    title: "Dedicated 7 AM – 10 PM Support",
    description:
      "Need a quick itinerary change or local recommendation mid-trip? Speak directly with our responsive Salt Lake coordinators.",
    icon: Headset,
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        {/* Intro Section */}
        <section className="bg-white">
          <div className="container py-8 sm:py-14">
            <div className="max-w-4xl">
              <p className="section-tagline">About Us</p>
              <h1 className="page-heading mt-2.5">
                Built for calm, comfortable journeys across Bengal
              </h1>
              <p className="section-description mt-4">
                Bengal Traveller Hub brings together a thoughtfully maintained
                fleet of sedans, SUVs, and 7-seater family vehicles for city
                transfers, airport pickups, and outstation holidays.
              </p>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Whether you are travelling with elderly family members, heading
                to the hills of North Bengal, or planning a quick coastal
                weekend, our focus stays simple: clean cars, comfortable seats,
                and responsive local support.
              </p>
            </div>
          </div>
        </section>

        {/* Three Pillars */}
        <section className="container py-8 sm:py-14">
          <div className="max-w-2xl">
            <h2 className="section-heading">How We Care for Every Trip</h2>
            <p className="section-description">
              Everything we do is centered on seating comfort, clean interiors,
              and straightforward booking enquiries.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-950 text-white">
                    <Icon className="h-5 w-5 text-white" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight text-blue-950">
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
              <p className="section-tagline">Why Choose Us</p>
              <h2 id="why-choose-heading" className="section-heading">
                Why Bengal travellers trust us for every road trip
              </h2>
              <p className="section-description">
                From quick Kolkata pickups to multi-day North Bengal hill
                circuits, we focus on comfort, reliability, and personal
                service.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_US.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex flex-col rounded-sm border border-slate-200 bg-[#F8FAFC] p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white">
                        <Icon className="h-5 w-5" />
                      </span>


                    </div>
                    <h3 className="mt-4 text-base font-bold tracking-tight text-blue-950">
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
        <TestimonialsSection />
      </main>

      <Footer />
    </div>
  );
}
