import type { Metadata } from "next";
import BlogListClient from "@/components/blog/BlogListClient";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import { BLOG_POSTS } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Travel Blog — Bengal Traveller Hub",
  description:
    "Road trip guides, destination tips, and vehicle recommendations for exploring Kolkata, Darjeeling, Dooars, and coastal Bengal.",
};

export default function BlogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        <section className="border-b border-slate-200/80 bg-white">
          <div className="container py-12 sm:py-14">
            <div className="max-w-2xl">
              <p className="section-tagline">Travel Journal</p>
              <h1 className="page-heading mt-2.5">
                Stories &amp; road-trip guides across Bengal
              </h1>
              <p className="section-description mt-3">
                Practical inspiration for weekend escapes, hill drives, and
                choosing the most comfortable car for your itinerary.
              </p>
            </div>
          </div>
        </section>

        <section className="container py-12 sm:py-16">
          <BlogListClient posts={BLOG_POSTS} postsPerPage={3} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
