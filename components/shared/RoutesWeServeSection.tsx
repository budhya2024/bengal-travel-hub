"use client";

import { useSiteData } from "@/lib/adminStore";
import { MapPinIcon } from "@/components/shared/Icons";

export const ROUTES_DESTINATIONS = [
  "Kolkata City",
  "Kolkata Airport",
  "Salt Lake & New Town",
  "Howrah",
  "Darjeeling",
  "Kurseong",
  "Kalimpong",
  "Mirik",
  "Lava",
  "Lolegaon",
  "Rishyap",
  "Sillery Gaon",
  "Siliguri",
  "Dooars",
  "Gorumara",
  "Lataguri",
  "Jaldapara",
  "Buxa",
  "Cooch Behar",
  "Shantiniketan",
  "Bolpur",
  "Tarapith",
  "Digha",
  "Mandarmani",
  "Tajpur",
  "Shankarpur",
  "Sundarbans",
  "Bakkhali",
  "Gangasagar",
  "Taki",
  "Murshidabad",
  "Bishnupur",
  "Mayapur",
  "Purulia",
  "Mukutmanipur",
  "Jhargram",
] as const;

interface RoutesWeServeSectionProps {
  variant?: "home" | "about";
}

export default function RoutesWeServeSection({
  variant = "home",
}: RoutesWeServeSectionProps) {
  const [data] = useSiteData();
  const isHome = variant === "home";

  return (
    <section
      aria-labelledby="routes-we-serve-heading"
      className={isHome ? "bg-white py-8 sm:py-14" : "py-8 sm:py-14"}
    >
      <div className="container">
        <div className="max-w-2xl">
          <p className="section-tagline">Routes We Serve</p>
          <h2 id="routes-we-serve-heading" className="section-heading">
            From city boulevards to Himalayan tea estates
          </h2>
          <p className="section-description">
            Our fleet supports daily local rides as well as multi-day family
            tours across popular destinations in West Bengal.
          </p>
        </div>

        <ul className="mt-7 grid grid-cols-2 gap-x-4 gap-y-3.5 sm:mt-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {data.routes.map((place) => (
            <li
              key={place}
              className="flex items-center gap-2.5 text-sm font-medium text-neutral-950"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <MapPinIcon className="h-3.5 w-3.5" />
              </span>
              <span>{place}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
