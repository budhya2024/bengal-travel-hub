"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  CarFront,
  CheckCircle2,
  Headset,
  KeyRound,
  Smile,
  Star,
} from "lucide-react";
import { useSiteData } from "@/lib/adminStore";
import { BLOG_POSTS } from "@/lib/blog";
import { CARS, Car } from "@/lib/cars";
import BookingEnquiryModal from "@/components/shared/BookingEnquiryModal";
import CarCard from "@/components/cars/CarCard";
import FaqSection from "@/components/shared/FaqSection";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import HeroEnquiryForm from "@/components/home/HeroEnquiryForm";
import RoutesWeServeSection from "@/components/shared/RoutesWeServeSection";
import ServicesSection from "@/components/home/ServicesSection";
import TestimonialsSection from "@/components/shared/TestimonialsSection";
import { ArrowRightIcon } from "@/components/shared/Icons";

const ENQUIRY_STEPS = [
  {
    step: "Step 1",
    title: "Find Your Car",
    description: "Browse our curated fleet and pick the right ride.",
    icon: CarFront,
  },
  {
    step: "Step 2",
    title: "Book",
    description: "Send your booking enquiry in minutes.",
    icon: Calendar,
  },
  {
    step: "Step 3",
    title: "Pick Up",
    description: "Meet your car at Kolkata Airport or city pickup.",
    icon: KeyRound,
  },
  {
    step: "Step 4",
    title: "Enjoy the Ride",
    description: "Travel with comfort and peace of mind.",
    icon: CheckCircle2,
  },
];

const TRUST_STATS = [
  {
    value: "10K+",
    label: "Happy Travellers",
    icon: Smile,
  },
  {
    value: "50+",
    label: "Routes Across Bengal",
    icon: CarFront,
  },
  {
    value: "24/7",
    label: "Customer Support",
    icon: Headset,
  },
  {
    value: "4.9",
    label: "Average Rating",
    icon: Star,
  },
];

export default function FleetLandingPage() {
  const [siteData] = useSiteData();
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [enquiryIntent, setEnquiryIntent] = useState<"booking" | "callback">(
    "booking"
  );
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  const handleBookNow = (car: Car) => {
    setSelectedCar(car);
    setEnquiryIntent("booking");
    setIsEnquiryOpen(true);
  };

  const handleCallBack = (car: Car) => {
    setSelectedCar(car);
    setEnquiryIntent("callback");
    setIsEnquiryOpen(true);
  };

  const handleOpenGeneralEnquiry = () => {
    setSelectedCar(null);
    setEnquiryIntent("booking");
    setIsEnquiryOpen(true);
  };

  const carsList = siteData.cars.length > 0 ? siteData.cars : CARS;
  const latestPosts = (
    siteData.blogPosts.length > 0 ? siteData.blogPosts : BLOG_POSTS
  ).slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header onOpenEnquiry={handleOpenGeneralEnquiry} />

      <main className="flex-1">
        {/* Centered Dramatic Video Hero with Glass-Framed Bottom Enquiry Bar */}
        <section className="relative overflow-hidden bg-blue-950 text-white">
          {/* Background Smooth Highway Driving Video */}
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="/images/cars/innova-crysta-1.jpg"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          >
            <source src="/videos/night-drive.webm" type="video/webm" />
          </video>

          {/* Dark Blue Editorial Overlay */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-blue-950/70 via-blue-950/45 to-blue-950/75 sm:from-blue-950/80 sm:via-blue-950/60 sm:to-blue-950/85"
          />

          <div className="container relative flex min-h-[270px] flex-col justify-center pb-16 pt-16 text-center sm:block sm:min-h-0 sm:pb-24 sm:pt-24 lg:pb-28 lg:pt-28">
            <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Drive Your Journey with{" "}
              <span className="text-red-500">Bengal Traveller</span>
            </h1>
            <p className="mx-auto mt-3.5 max-w-xl text-sm text-blue-100 sm:text-base">
              Find the perfect vehicle for your next adventure across Kolkata
              and Bengal.
            </p>

            {/* Desktop/Tablet Inline Hero Form */}
            <div className="mt-10 hidden sm:block sm:mt-11">
              <HeroEnquiryForm />
            </div>
          </div>

          {/* Subtle Curved Bottom Transition */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 -bottom-px overflow-hidden leading-none"
          >
            <svg
              viewBox="0 0 1440 48"
              preserveAspectRatio="none"
              className="h-6 w-full fill-[#F8FAFC] sm:h-10"
            >
              <path d="M0,0 C480,48 960,48 1440,0 L1440,48 L0,48 Z" />
            </svg>
          </div>
        </section>

        {/* Mobile Hero Form Placed Below Video Banner */}
        <section
          aria-label="Quick booking enquiry"
          className="container pt-5 sm:hidden"
        >
          <HeroEnquiryForm />
        </section>

        {/* Trusted by Travellers Stats Strip */}
        <section aria-label="Trusted by travellers" className="pt-8 sm:pt-10">
          <div className="container">
            <div className="rounded-md border border-slate-200/90 bg-white px-6 py-7 shadow-[0_2px_16px_-6px_rgba(15,23,42,0.05)] sm:px-10 sm:py-8">
              <h2 className="section-heading text-center">
                Trusted by Travellers
              </h2>

              <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-0 md:divide-x md:divide-slate-200/80">
                {TRUST_STATS.map((stat, idx) => {
                  const Icon = stat.icon;
                  const liveStat = siteData.trustStats[idx] ?? stat;
                  return (
                    <div
                      key={stat.label}
                      className="flex items-center justify-start gap-2.5 px-1 sm:justify-center sm:gap-3.5 sm:px-5"
                    >
                      <Icon
                        className="h-7 w-7 shrink-0 text-blue-900 sm:h-9 sm:w-9"
                        strokeWidth={1.6}
                      />
                      <div className="min-w-0">
                        <p className="text-lg font-bold leading-none tracking-tight text-blue-950 sm:text-2xl">
                          {liveStat.value}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-slate-500 sm:text-xs">
                          {liveStat.label}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Car Listing Section */}
        <section
          id="fleet"
          aria-labelledby="fleet-heading"
          className="container py-8 sm:py-14"
        >
          <div className="mb-8 flex flex-col justify-between gap-3 sm:mb-10 sm:flex-row sm:items-end">
            <div>
              <p className="section-tagline">Our Curated Fleet</p>
              <h2 id="fleet-heading" className="section-heading">
                Available Cars
              </h2>
              <p className="section-description">
                Clean, well-maintained vehicles with essential travel comfort
                built in.
              </p>
            </div>
            <p className="text-sm font-medium text-slate-500">
              {carsList.length} vehicles ready for enquiry
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {carsList.map((car, index) => (
              <CarCard
                key={car.slug}
                car={car}
                onBookNow={handleBookNow}
                onCallBack={handleCallBack}
                priority={index < 3}
              />
            ))}
          </div>
        </section>

        {/* Our Services Section */}
        <ServicesSection />

        {/* How Booking Enquiry Works */}
        <section className="bg-blue-950 py-8 text-white sm:py-14">
          <div className="container">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/90">
                How It Works
              </p>
              <h2 className="section-heading-light">Renting a Car is Easy</h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:flex lg:items-center lg:justify-between lg:gap-0">
              {ENQUIRY_STEPS.map((item, idx) => {
                const Icon = item.icon;
                const liveStep = siteData.processSteps[idx] ?? item;
                return (
                  <div
                    key={item.step}
                    className={`contents lg:flex lg:items-center ${idx < ENQUIRY_STEPS.length - 1
                      ? "lg:flex-1"
                      : "lg:shrink-0"
                      }`}
                  >
                    <div className="flex items-start gap-4 lg:max-w-[260px]">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/40 bg-white/15 text-white shadow-sm">
                        <Icon
                          className="h-6 w-6 text-white"
                          strokeWidth={1.75}
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white/90">
                          {liveStep.step}
                        </p>
                        <h3 className="mt-0.5 text-base font-bold tracking-tight text-white">
                          {liveStep.title}
                        </h3>
                        <p className="mt-1 text-sm leading-snug text-white/85">
                          {liveStep.description}
                        </p>
                      </div>
                    </div>

                    {idx < ENQUIRY_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="mx-4 hidden flex-1 border-t-2 border-dotted border-white/35 lg:block"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Routes We Serve Across Bengal */}
        <RoutesWeServeSection variant="home" />

        {/* Traveller Testimonials Spotlight */}
        <TestimonialsSection />

        {/* Latest Travel Stories Preview */}
        <section className="bg-white py-8 sm:py-14">
          <div className="container">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="section-tagline">Travel Journal</p>
                <h2 className="section-heading">
                  Latest guides &amp; trip tips
                </h2>
              </div>

            </div>

            <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2">
              {latestPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(15,23,42,0.12)] sm:flex-row"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-slate-100 sm:aspect-auto sm:w-56"
                  >
                    <Image
                      src={post.image.src}
                      alt={post.image.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 224px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="rounded-md bg-red-50 px-2 py-0.5 font-semibold text-red-700">
                        {post.category}
                      </span>
                      <span className="text-slate-500">{post.readTime}</span>
                    </div>
                    <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-blue-950">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="transition-colors hover:text-red-600"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                      {post.excerpt}
                    </p>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700"
                    >
                      Read Article
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Frequently Asked Questions Dropdown */}
        <FaqSection variant="home" />
      </main>

      <Footer />

      <BookingEnquiryModal
        car={selectedCar}
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        intent={enquiryIntent}
      />
    </div>
  );
}
