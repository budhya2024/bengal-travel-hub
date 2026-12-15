import { Suspense } from "react";
import type { Metadata } from "next";
import AdminBlogEditor from "@/components/admin/AdminBlogEditor";
import AdminGate from "@/components/admin/AdminGate";

export const metadata: Metadata = {
  title: "Blog Editor — Bengal Traveller Hub Admin",
};

// The editor depends on the URL slug, so it renders as one blocking unit. Without
// this, regenerating the page after a content change fails (usePathname outside
// <Suspense> in the admin shell) and the editor returns a 500.
export const instant = false;

export function generateStaticParams() {
  // Existing posts are edited on demand; their data is loaded from the admin API.
  return [{ slug: "new" }];
}

async function AdminBlogEditorLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <AdminGate>
      <AdminBlogEditor key={slug} slug={slug} />
    </AdminGate>
  );
}

export default function AdminBlogEditorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC]" />}>
      <AdminBlogEditorLoader params={params} />
    </Suspense>
  );
}
