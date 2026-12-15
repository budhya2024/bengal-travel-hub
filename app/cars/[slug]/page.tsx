import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CarDetailView from "@/components/cars/CarDetailView";
import { getActiveCarBySlug, getActiveCars } from "@/lib/server/content";

// This page is entirely driven by the URL slug, so it renders as one blocking
// unit instead of a generic App Shell. That lets content edited in the admin
// panel regenerate cleanly and unknown slugs resolve straight to not-found.
export const instant = false;

export async function generateStaticParams() {
  const cars = await getActiveCars();
  // Cache Components needs at least one param; cars added later render on demand.
  return cars.length > 0
    ? cars.map((car) => ({ slug: car.slug }))
    : [{ slug: "__no-cars__" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const car = await getActiveCarBySlug(slug);

  if (!car) {
    return {
      title: "Car Not Found — Bengal Traveller Hub",
    };
  }

  return {
    title: `${car.name} — Bengal Traveller Hub`,
    description: car.description,
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const car = await getActiveCarBySlug(slug);

  if (!car) {
    notFound();
  }

  return <CarDetailView car={car} />;
}
