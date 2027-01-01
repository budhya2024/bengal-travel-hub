import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock } from "lucide-react";
import BlogSidebar from "@/components/blog/BlogSidebar";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/shared/Icons";
import {
  getPublishedPostBySlug,
  getPublishedPosts,
} from "@/lib/server/content";

// This page is entirely driven by the URL slug, so it renders as one blocking
// unit instead of a generic App Shell. That lets content edited in the admin
// panel regenerate cleanly and unknown slugs resolve straight to not-found.
export const instant = false;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  // Cache Components needs at least one param; new posts render on demand.
  return posts.length > 0
    ? posts.map((post) => ({ slug: post.slug }))
    : [{ slug: "__no-posts__" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found — Bengal Traveller Hub",
    };
  }

  return {
    // SEO fields from the admin blog editor, falling back to title/excerpt.
    title: `${post.metaTitle || post.title} — Bengal Traveller Hub`,
    description: post.metaDescription || post.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = (await getPublishedPosts()).filter((item) => item.slug !== post.slug).slice(
    0,
    2
  );
  const sectionHeadings = post.sections
    .map((section) => section.heading)
    .filter((heading): heading is string => Boolean(heading));

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />

      <main className="flex-1">
        {/* Clean Editorial Article Header */}
        <section className="border-b border-slate-200 bg-white">
          <div className="container py-8 sm:py-10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-full bg-amber-400 px-2.5 py-1 font-semibold uppercase tracking-wider text-neutral-950">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                  <Calendar className="h-3.5 w-3.5 text-neutral-800" />
                  {post.publishedAt}
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                  <Clock className="h-3.5 w-3.5 text-neutral-800" />
                  {post.readTime}
                </span>
              </div>

              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 rounded-sm border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-neutral-950 transition-colors hover:border-neutral-950/30 hover:bg-amber-50/70"
              >
                <ArrowLeftIcon className="h-3.5 w-3.5" />
                Back to Blog
              </Link>
            </div>

            <div className="mt-5 max-w-4xl">
              <h1 className="page-heading sm:leading-[1.15]">
                {post.title}
              </h1>

              <p className="section-description mt-3 max-w-3xl">
                {post.excerpt}
              </p>
            </div>
          </div>
        </section>

        {/* Main Editorial Content + Sticky Sidebar */}
        <section className="container py-8 sm:py-12">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left Main Article Column */}
            <div className="lg:col-span-8">
              <article className="overflow-hidden rounded-sm border border-slate-200 bg-white shadow-[0_4px_24px_-6px_rgba(15,23,42,0.06)]">
                {/* Featured Cover Image */}
                <figure className="border-b border-slate-200 bg-slate-50">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={post.image.src}
                      alt={post.image.alt}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 66vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="flex items-center justify-between gap-3 px-6 py-3 text-xs text-slate-500 sm:px-10">
                    <span>{post.image.alt}</span>
                    <span className="hidden shrink-0 font-medium text-neutral-950 sm:inline">
                      {post.category}
                    </span>
                  </figcaption>
                </figure>

                {/* Article Body */}
                <div className="p-6 sm:p-10">
                  {sectionHeadings.length > 0 && (
                    <div className="mb-8 rounded-sm border-l-4 border-amber-400 bg-slate-50 px-5 py-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-neutral-950">
                        In This Travel Guide
                      </p>
                      <ul className="mt-2 space-y-1 text-sm font-medium text-slate-700">
                        {sectionHeadings.map((heading) => (
                          <li key={heading} className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                            <span>{heading}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-8">
                    {post.sections.map((section, idx) => (
                      <section key={idx} className="space-y-4">
                        {section.heading && (
                          <h2 className="border-l-4 border-amber-400 pl-3.5 text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl">
                            {section.heading}
                          </h2>
                        )}
                        {section.paragraphs.map((paragraph, pIdx) => (
                          <p
                            key={pIdx}
                            className={`leading-[1.8] text-slate-700 ${idx === 0 && pIdx === 0
                              ? "text-base font-medium text-slate-800 sm:text-[17px]"
                              : "text-[15.5px] sm:text-base"
                              }`}
                          >
                            {paragraph}
                          </p>
                        ))}
                      </section>
                    ))}
                  </div>

                  {/* Editorial Fleet Callout */}
                  <div className="mt-10 flex flex-col items-start justify-between gap-5 border-t border-slate-200 bg-white pt-6 sm:flex-row sm:items-center">
                    <div className="max-w-lg">

                      <h3 className="mt-1 text-lg font-bold tracking-tight text-neutral-950 sm:text-xl">
                        Ready to book a car for this route?
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        Explore our 5-seater sedans, electric SUVs, and spacious
                        7-seaters for smooth travel across Bengal.
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-3">
                      <Link
                        href="/#fleet"
                        className="inline-flex items-center gap-1.5 rounded-sm bg-amber-400 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-300"
                      >
                        Explore Fleet
                        <ArrowRightIcon className="h-4 w-4" />
                      </Link>

                    </div>
                  </div>
                </div>
              </article>

              {/* More Stories */}
              <section className="mt-10">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">
                      Keep Reading
                    </p>
                    <h2 className="mt-1 text-xl font-bold tracking-tight text-neutral-950">
                      More Travel Guides
                    </h2>
                  </div>

                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  {relatedPosts.map((related) => (
                    <Link
                      key={related.slug}
                      href={`/blog/${related.slug}`}
                      className="group flex flex-col overflow-hidden rounded-sm border border-slate-200 bg-white shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-8px_rgba(15,23,42,0.12)]"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={related.image.src}
                          alt={related.image.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="rounded-sm bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                            {related.category}
                          </span>
                          <span className="text-slate-500">
                            {related.readTime}
                          </span>
                        </div>
                        <h3 className="mt-2.5 text-base font-semibold leading-snug tracking-tight text-neutral-950 transition-colors group-hover:text-amber-600">
                          {related.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                          {related.excerpt}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Sidebar */}
            <div className="lg:col-span-4">
              <BlogSidebar currentPost={post} />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
