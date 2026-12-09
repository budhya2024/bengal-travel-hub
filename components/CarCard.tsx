"use client";

import Image from "next/image";
import Link from "next/link";
import { Car } from "@/lib/cars";
import { FuelIcon, TransmissionIcon, UsersIcon } from "./Icons";

interface CarCardProps {
  car: Car;
  onBookNow: (car: Car) => void;
  priority?: boolean;
}

export default function CarCard({
  car,
  onBookNow,
  priority = false,
}: CarCardProps) {
  const primaryImage = car.images[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-blue-900/20 hover:shadow-[0_14px_32px_-8px_rgba(11,30,61,0.14)]">
      {/* Car Image */}
      <Link
        href={`/cars/${car.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-slate-100"
      >
        <Image
          src={primaryImage.src}
          alt={primaryImage.alt}
          fill
          priority={priority}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-5">
        {/* Car Name */}
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-red-600 sm:text-[11px]">
              {car.subtitle}
            </p>
            <h3 className="mt-0.5 text-sm font-semibold leading-snug tracking-tight text-blue-950 sm:text-lg">
              <Link
                href={`/cars/${car.slug}`}
                className="transition-colors hover:text-red-600"
              >
                {car.name}
              </Link>
            </h3>
          </div>
        </div>

        {/* Seating Capacity, Fuel Type, Transmission (Compact Horizontal Strip) */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-lg border border-slate-100 bg-slate-50/80 px-2 py-1.5 sm:mt-3.5 sm:grid sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-slate-200/80 sm:px-0 sm:py-2">
          <div className="flex items-center gap-1 sm:justify-center sm:gap-1.5 sm:px-2 sm:text-center">
            <UsersIcon className="h-3 w-3 shrink-0 text-blue-900 sm:h-3.5 sm:w-3.5" />
            <span className="text-[10px] font-medium text-slate-800 sm:truncate sm:text-xs">
              {car.seatingCapacity}
            </span>
          </div>
          <div className="flex items-center gap-1 sm:justify-center sm:gap-1.5 sm:px-2 sm:text-center">
            <FuelIcon className="h-3 w-3 shrink-0 text-blue-900 sm:h-3.5 sm:w-3.5" />
            <span className="text-[10px] font-medium text-slate-800 sm:truncate sm:text-xs">
              {car.fuelType}
            </span>
          </div>
          <div className="flex items-center gap-1 sm:justify-center sm:gap-1.5 sm:px-2 sm:text-center">
            <TransmissionIcon className="h-3 w-3 shrink-0 text-blue-900 sm:h-3.5 sm:w-3.5" />
            <span className="text-[10px] font-medium text-slate-800 sm:truncate sm:text-xs">
              {car.transmission}
            </span>
          </div>
        </div>

        {/* Key Features */}
        <div className="mt-2.5 flex flex-wrap gap-1 sm:mt-3.5 sm:gap-1.5">
          {car.keyFeatures.map((feature) => (
            <span
              key={feature}
              className="inline-flex items-center rounded-md border border-slate-200/80 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 sm:px-2 sm:text-[11px]"
            >
              {feature}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom Full-Width 50/50 Split Actions: View Details & Book Now */}
      <div className="mt-auto grid w-full grid-cols-2 border-t border-slate-200/80">
        <Link
          href={`/cars/${car.slug}`}
          className="inline-flex w-full items-center justify-center whitespace-nowrap bg-blue-950 px-2 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-blue-900 sm:px-3.5 sm:py-3 sm:text-sm"
        >
          View Details
        </Link>
        <button
          type="button"
          onClick={() => onBookNow(car)}
          className="inline-flex w-full items-center justify-center whitespace-nowrap bg-red-600 px-2 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-red-700 cursor-pointer sm:px-3.5 sm:py-3 sm:text-sm"
        >
          Book Now
        </button>
      </div>
    </article>
  );
}
