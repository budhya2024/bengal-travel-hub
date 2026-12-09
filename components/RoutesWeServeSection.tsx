import Link from "next/link";
import { ArrowRightIcon, MapPinIcon } from "./Icons";

export const ROUTES_DESTINATIONS = [
  "Kolkata City",
  "Kolkata Airport",
  "Salt Lake & New Town",
  "Darjeeling",
  "Kurseong",
  "Kalimpong",
  "Mirik",
  "Lava",
  "Siliguri",
  "Dooars",
  "Gorumara",
  "Lataguri",
  "Shantiniketan",
  "Bolpur",
  "Digha",
  "Mandarmani",
  "Tajpur",
  "Shankarpur",
  "Sundarbans",
  "Bakkhali",
  "Murshidabad",
  "Bishnupur",
  "Mayapur",
  "Purulia",
] as const;

interface RoutesWeServeSectionProps {
  variant?: "home" | "about";
}

export default function RoutesWeServeSection({
  variant = "home",
}: RoutesWeServeSectionProps) {
  const isHome = variant === "home";

  return (
    <section
      aria-labelledby="routes-we-serve-heading"
      className={
        isHome
          ? "border-t border-slate-200/70 bg-white py-14 sm:py-16"
          : "container py-12 sm:py-16"
      }
    >
      <div className={isHome ? "container" : undefined}>
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="section-tagline">Routes We Serve</p>
            <h2 id="routes-we-serve-heading" className="section-heading">
              From city boulevards to Himalayan tea estates
            </h2>
            <p className="section-description">
              Our fleet supports daily local rides as well as multi-day family
              tours across popular destinations in West Bengal.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/#fleet"
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700"
              >
                Browse Vehicles
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/blog"
                className="inline-flex items-center rounded-lg border border-blue-950/25 bg-white px-5 py-2.5 text-sm font-medium text-blue-950 transition-colors hover:bg-blue-50/70"
              >
                Read Travel Guides
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 lg:border-l lg:border-slate-200/80 lg:pl-8">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-3">
              {ROUTES_DESTINATIONS.map((place) => (
                <li
                  key={place}
                  className="flex items-center gap-2.5 text-sm font-medium text-blue-950"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <MapPinIcon className="h-3.5 w-3.5" />
                  </span>
                  <span>{place}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
