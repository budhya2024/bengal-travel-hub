import { Suspense } from "react";
import type { Metadata } from "next";
import AdminBlogEditor from "@/components/admin/AdminBlogEditor";
import { BLOG_POSTS } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog Editor — Bengal Traveller Hub Admin",
};

export function generateStaticParams() {
  return [{ slug: "new" }, ...BLOG_POSTS.map((post) => ({ slug: post.slug }))];
}

async function AdminBlogEditorLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <AdminBlogEditor slug={slug} />;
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
