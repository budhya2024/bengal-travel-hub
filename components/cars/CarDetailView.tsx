"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Fuel, Gauge, ShieldCheck, Users } from "lucide-react";
import { useSiteData } from "@/lib/adminStore";
import type { Car } from "@/lib/cars";
import BookingEnquiryForm from "@/components/shared/BookingEnquiryForm";
import BookingEnquiryModal from "@/components/shared/BookingEnquiryModal";
import CarCard from "@/components/cars/CarCard";
import CarFaqSection from "@/components/cars/CarFaqSection";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  FuelIcon,
  TransmissionIcon,
  UsersIcon,
} from "@/components/shared/Icons";

interface CarDetailViewProps {
  car: Car;
}

export default function CarDetailView({ car }: CarDetailViewProps) {
  const [siteData] = useSiteData();
  const liveCar = siteData.cars.find((c) => c.slug === car.slug) ?? car;
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [enquiryCar, setEnquiryCar] = useState<Car>(car);
  const [enquiryIntent, setEnquiryIntent] = useState<"booking" | "callback">(
    "booking"
  );
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  const activeImage = car.images[activeImageIndex] ?? car.images[0];
  const otherCars = siteData.cars
    .filter((item) => item.slug !== car.slug)
    .slice(0, 4);

  const openEnquiryForCar = (
    targetCar: Car,
    intent: "booking" | "callback" = "booking"
  ) => {
    setEnquiryCar(targetCar);
    setEnquiryIntent(intent);
    setIsEnquiryOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header onOpenEnquiry={() => openEnquiryForCar(car)} />

      <main className="container flex-1 py-8 sm:py-12">
        {/* Back Link */}
        <Link
          href="/#fleet"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Car Listing
        </Link>

        {/* Main Top Row: Matching Height Car Gallery + Inline Booking Form */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Left Column: E-Commerce Style Photo Gallery (Left Thumbnails + Main Photo) */}
          <div className="lg:col-span-7">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-stretch sm:gap-4 lg:h-full">
              {/* Vertical Thumbnail Strip on Left (Desktop/Tablet) / Bottom Row (Mobile) */}
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-1 sm:grid-rows-5 sm:gap-2.5 sm:w-24 sm:shrink-0 md:w-28 sm:h-[400px] lg:h-full lg:min-h-[430px]">
                {car.images.map((image, idx) => {
                  const isSelected = idx === activeImageIndex;
                  return (
                    <button
                      key={image.src}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      onMouseEnter={() => setActiveImageIndex(idx)}
                      aria-label={`View ${image.label}`}
                      aria-pressed={isSelected}
                      className={`group relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-slate-100 transition-all cursor-pointer sm:aspect-auto sm:h-full ${isSelected
                        ? "border-2 border-amber-400 opacity-100 shadow-sm"
                        : "border border-slate-200/90 opacity-75 hover:border-slate-400 hover:opacity-100"
                        }`}
                    >
                      <Image
                        src={image.src}
                        alt={image.alt}
                        fill
                        sizes="(max-width: 640px) 20vw, 120px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Main Large Photo matching Booking Form height */}
              <div className="relative aspect-[4/3] min-h-[240px] w-full overflow-hidden rounded-sm border border-slate-200 bg-slate-100 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.08)] sm:aspect-auto sm:flex-1 sm:h-[400px] lg:h-full lg:min-h-[430px]">
                <Image
                  src={activeImage.src}
                  alt={activeImage.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-sm bg-slate-900/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-xs">
                  {activeImage.label}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Inline Booking Form */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between overflow-hidden rounded-sm border border-slate-200 bg-white shadow-[0_4px_24px_-6px_rgba(15,23,42,0.06)]">
              <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-4 sm:px-6 sm:py-5">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-600">
                  {car.subtitle}
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
                  {car.name}
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  Share your trip details below and our Kolkata desk will confirm
                  availability shortly.
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <BookingEnquiryForm
                  car={car}
                  doneLabel="Send Another Enquiry"
                  submitLabel="Send Booking Enquiry"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Car Details & Complete Features */}
        <section className="mt-8 rounded-sm border border-slate-200 bg-white p-6 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.06)] sm:p-8">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="section-tagline">Vehicle Overview</p>
              <h2 className="section-heading">
                Car Details &amp; Specifications
              </h2>
            </div>

            {/* Seating Capacity, Fuel Type, Transmission */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:col-span-7">
              <div className="rounded-sm border border-slate-200 bg-slate-50/70 p-2.5 text-center sm:p-3.5">
                <UsersIcon className="mx-auto h-5 w-5 text-neutral-800" />
                <p className="mt-1.5 text-[11px] text-slate-500 sm:text-xs">
                  Seating
                </p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-950 sm:text-sm">
                  {car.seatingCapacity}
                </p>
              </div>
              <div className="rounded-sm border border-slate-200 bg-slate-50/70 p-2.5 text-center sm:p-3.5">
                <FuelIcon className="mx-auto h-5 w-5 text-neutral-800" />
                <p className="mt-1.5 text-[11px] text-slate-500 sm:text-xs">
                  Fuel Type
                </p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-950 sm:text-sm">
                  {car.fuelType}
                </p>
              </div>
              <div className="rounded-sm border border-slate-200 bg-slate-50/70 p-2.5 text-center sm:p-3.5">
                <TransmissionIcon className="mx-auto h-5 w-5 text-neutral-800" />
                <p className="mt-1.5 text-[11px] text-slate-500 sm:text-xs">
                  Transmission
                </p>
                <p className="mt-0.5 text-xs font-semibold text-neutral-950 sm:text-sm">
                  {car.transmission}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 border-t border-slate-200 pt-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h3 className="text-sm font-semibold text-neutral-950">
                About This Car
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {car.description}
              </p>
            </div>

            <div className="lg:col-span-7">
              <h3 className="text-sm font-semibold text-neutral-950">
                Complete Features
              </h3>
              <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {car.allFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-sm text-slate-700"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                      <CheckIcon className="h-3.5 w-3.5" />
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Why Choose This Car Section */}
        <section
          aria-labelledby="why-choose-car-heading"
          className="mt-8 rounded-sm border border-slate-200 bg-white p-6 shadow-[0_4px_24px_-6px_rgba(15,23,42,0.06)] sm:p-8"
        >
          <p className="section-tagline">Why Choose This Car</p>
          <h2 id="why-choose-car-heading" className="section-heading">
            Why travel in the {car.name}
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(liveCar.whyChoose && liveCar.whyChoose.length > 0
              ? liveCar.whyChoose.map((item, idx) => ({
                ...item,
                icon: [Users, Gauge, Fuel, ShieldCheck][idx % 4],
              }))
              : [
                {
                  title: `${liveCar.seatingCapacity} Cabin Space`,
                  description:
                    "Comfortable seating and practical luggage room for family trips, airport pickups, and outstation drives.",
                  icon: Users,
                },
                {
                  title: `${liveCar.transmission} Handling`,
                  description:
                    "Smooth, dependable drive quality across Kolkata city roads, coastal highways, and Bengal hill routes.",
                  icon: Gauge,
                },
                {
                  title: `${liveCar.fuelType} Efficiency`,
                  description:
                    "Well-tuned performance with reliable cooling AC for both short city rides and multi-day tours.",
                  icon: Fuel,
                },
                {
                  title: "Inspected & Ready",
                  description:
                    "Sanitized interior, GPS navigation, and Bluetooth audio checked before every dispatch.",
                  icon: ShieldCheck,
                },
              ]
            ).map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-sm border border-slate-200/80 bg-[#F8FAFC] p-5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 text-neutral-950">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 text-base font-bold tracking-tight text-neutral-950">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Car Details FAQ Section */}
        <CarFaqSection carFaqs={car.faqs} />

        {/* More Cars Section */}
        <section className="pt-12">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="section-tagline">Explore More</p>
              <h2 className="section-heading">Other cars in our fleet</h2>
            </div>
            <Link
              href="/#fleet"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-700"
            >
              View all cars
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4 lg:gap-5">
            {otherCars.map((item) => (
              <CarCard
                key={item.slug}
                car={item}
                onBookNow={(selected) => openEnquiryForCar(selected, "booking")}
                onCallBack={(selected) =>
                  openEnquiryForCar(selected, "callback")
                }
              />
            ))}
          </div>
        </section>
      </main>

      <Footer />

      <BookingEnquiryModal
        car={enquiryCar}
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        intent={enquiryIntent}
      />
    </div>
  );
}
