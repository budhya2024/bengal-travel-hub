import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CarDetailView from "@/components/cars/CarDetailView";
import { CARS, getCarBySlug } from "@/lib/cars";

export function generateStaticParams() {
  return CARS.map((car) => ({
    slug: car.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const car = getCarBySlug(slug);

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
  const car = getCarBySlug(slug);

  if (!car) {
    notFound();
  }

  return <CarDetailView car={car} />;
}
