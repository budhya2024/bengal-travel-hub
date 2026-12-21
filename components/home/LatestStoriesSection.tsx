"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/shared/Icons";
import type { BlogPost } from "@/lib/blog";

interface LatestStoriesSectionProps {
  posts: BlogPost[];
}

export default function LatestStoriesSection({
  posts,
}: LatestStoriesSectionProps) {
  return (
    <section className="bg-white py-8 sm:py-14">
      <div className="container">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="section-tagline">Travel Journal</p>
            <h2 className="section-heading">Latest guides &amp; trip tips</h2>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-7 md:grid-cols-2">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(15,23,42,0.12)] sm:flex-row"
            >
              <Link
                href={`/blog/${post.slug}`}
                className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden bg-slate-100 sm:aspect-auto sm:w-56"
              >
                <Image
                  src={post.image.src}
                  alt={post.image.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 224px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-800">
                    {post.category}
                  </span>
                  <span className="text-slate-500">{post.readTime}</span>
                </div>
                <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-neutral-950">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="transition-colors hover:text-amber-600"
                  >
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-700"
                >
                  Read Article
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
