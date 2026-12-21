"use client";

import CarCard from "@/components/cars/CarCard";
import type { Car } from "@/lib/cars";

interface FleetSectionProps {
  cars: Car[];
  onBookNow: (car: Car) => void;
  onCallBack: (car: Car) => void;
}

export default function FleetSection({
  cars,
  onBookNow,
  onCallBack,
}: FleetSectionProps) {
  return (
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
            Clean, well-maintained vehicles with essential travel comfort built
            in.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-500">
          {cars.length} vehicles ready for enquiry
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {cars.map((car, index) => (
          <CarCard
            key={car.slug}
            car={car}
            onBookNow={onBookNow}
            onCallBack={onCallBack}
            priority={index < 3}
          />
        ))}
      </div>
    </section>
  );
}
