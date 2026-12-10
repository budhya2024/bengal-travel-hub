import { Suspense } from "react";
import type { Metadata } from "next";
import AdminCarEditor from "@/components/admin/AdminCarEditor";
import { CARS } from "@/lib/cars";

export const metadata: Metadata = {
  title: "Car Editor — Bengal Traveller Hub Admin",
};

export function generateStaticParams() {
  return [{ slug: "new" }, ...CARS.map((car) => ({ slug: car.slug }))];
}

async function AdminCarEditorLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <AdminCarEditor slug={slug} />;
}

export default function AdminCarEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <AdminCarEditorLoader params={params} />
    </Suspense>
  );
}
