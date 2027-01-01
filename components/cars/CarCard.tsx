"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Car } from "@/lib/cars";
import { FuelIcon, TransmissionIcon, UsersIcon } from "@/components/shared/Icons";

interface CarCardProps {
  car: Car;
  onBookNow: (car: Car) => void;
  onCallBack?: (car: Car) => void;
  priority?: boolean;
}

export default function CarCard({
  car,
  onBookNow,
  priority = false,
}: CarCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const images = car.images.length > 0 ? car.images : [];
  const safeIndex = images.length > 0 ? activeIndex % images.length : 0;
  const primaryImage = images[safeIndex];

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-neutral-800/20 hover:shadow-[0_14px_32px_-8px_rgba(11,30,61,0.14)]">
      {/* Clickable Car Card Area -> Opens Details Page */}
      <Link
        href={`/cars/${car.slug}`}
        className="flex flex-1 flex-col cursor-pointer focus:outline-none"
      >
        {/* Car Image Slideshow */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
          {primaryImage && (
            <Image
              src={primaryImage.src}
              alt={primaryImage.alt}
              fill
              priority={priority}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          )}

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label={`Previous ${car.name} photo`}
                className="absolute left-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-950/70 text-white opacity-0 transition-opacity hover:bg-amber-400 hover:text-neutral-950 group-hover:opacity-100 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label={`Next ${car.name} photo`}
                className="absolute right-2 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-neutral-950/70 text-white opacity-0 transition-opacity hover:bg-amber-400 hover:text-neutral-950 group-hover:opacity-100 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1 rounded-full bg-neutral-950/55 px-2 py-1">
                {images.map((img, idx) => (
                  <button
                    key={`${img.src}-${idx}`}
                    type="button"
                    aria-label={`View ${car.name} photo ${idx + 1}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === safeIndex
                        ? "w-4 bg-amber-400"
                        : "w-1.5 bg-white/65 hover:bg-white"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col p-2.5 sm:p-5">
          {/* Car Name */}
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-600 sm:text-[11px]">
                {car.subtitle}
              </p>
              <h3 className="mt-0.5 text-sm font-semibold leading-snug tracking-tight text-neutral-950 transition-colors group-hover:text-amber-600 sm:text-lg">
                {car.name}
              </h3>
            </div>
          </div>

          {/* Seating Capacity, Fuel Type, Transmission (Compact Horizontal Strip) */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-slate-100 bg-slate-50/80 px-2 py-1.5 sm:mt-3.5 sm:grid sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-slate-200/80 sm:px-0 sm:py-2">
            <div className="flex items-center gap-1 sm:justify-center sm:gap-1.5 sm:px-2 sm:text-center">
              <UsersIcon className="h-3 w-3 shrink-0 text-neutral-800 sm:h-3.5 sm:w-3.5" />
              <span className="text-[10px] font-medium text-slate-800 sm:truncate sm:text-xs">
                {car.seatingCapacity}
              </span>
            </div>
            <div className="flex items-center gap-1 sm:justify-center sm:gap-1.5 sm:px-2 sm:text-center">
              <FuelIcon className="h-3 w-3 shrink-0 text-neutral-800 sm:h-3.5 sm:w-3.5" />
              <span className="text-[10px] font-medium text-slate-800 sm:truncate sm:text-xs">
                {car.fuelType}
              </span>
            </div>
            <div className="flex items-center gap-1 sm:justify-center sm:gap-1.5 sm:px-2 sm:text-center">
              <TransmissionIcon className="h-3 w-3 shrink-0 text-neutral-800 sm:h-3.5 sm:w-3.5" />
              <span className="text-[10px] font-medium text-slate-800 sm:truncate sm:text-xs">
                {car.transmission}
              </span>
            </div>
          </div>

          {/* Key Features */}
          <div className="mt-2.5 flex items-center gap-1 overflow-hidden sm:mt-3.5 sm:gap-1.5">
            {car.keyFeatures.slice(0, 2).map((feature) => (
              <span
                key={feature}
                className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 sm:px-2 sm:text-[11px]"
              >
                {feature}
              </span>
            ))}
            {car.keyFeatures.length > 2 && (
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 sm:text-[11px]">
                View more
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Bottom Full-Width 50/50 Split Actions: Call Back & Book Now */}
      <div className="mt-auto grid w-full grid-cols-2 border-t border-slate-200/80">
        <Link href="tel:+919830045678" className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap bg-neutral-950 px-2 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-neutral-900 cursor-pointer sm:px-3.5 sm:py-3 sm:text-sm"
        >

          <span>Call Back</span>
        </Link>
        <button
          type="button"
          onClick={() => onBookNow(car)}
          className="inline-flex w-full items-center justify-center whitespace-nowrap bg-amber-400 px-2 py-2.5 text-[11px] font-semibold text-neutral-950 transition-colors hover:bg-amber-300 cursor-pointer sm:px-3.5 sm:py-3 sm:text-sm"
        >
          Book Now
        </button>
      </div>
    </article>
  );
}
