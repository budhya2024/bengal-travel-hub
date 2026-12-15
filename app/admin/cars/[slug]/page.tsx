import { Suspense } from "react";
import type { Metadata } from "next";
import AdminCarEditor from "@/components/admin/AdminCarEditor";
import AdminGate from "@/components/admin/AdminGate";

export const metadata: Metadata = {
  title: "Car Editor — Bengal Traveller Hub Admin",
};

// The editor depends on the URL slug, so it renders as one blocking unit. Without
// this, regenerating the page after a content change fails (usePathname outside
// <Suspense> in the admin shell) and the editor returns a 500.
export const instant = false;

export function generateStaticParams() {
  // Existing cars are edited on demand; their data is loaded from the admin API.
  return [{ slug: "new" }];
}

async function AdminCarEditorLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <AdminGate>
      <AdminCarEditor key={slug} slug={slug} />
    </AdminGate>
  );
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
