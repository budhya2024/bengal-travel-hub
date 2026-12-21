"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BlogPost } from "@/lib/blog";
import { ArrowRightIcon } from "@/components/shared/Icons";

interface BlogListClientProps {
  posts: BlogPost[];
  postsPerPage?: number;
}

export default function BlogListClient({
  posts,
  postsPerPage = 3,
}: BlogListClientProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(posts.length / postsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * postsPerPage;
  const paginatedPosts = posts.slice(startIndex, startIndex + postsPerPage);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === safePage) return;
    setCurrentPage(page);
    const listSection = document.getElementById("blog-list-grid");
    if (listSection) {
      listSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div id="blog-list-grid" className="scroll-mt-24">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {paginatedPosts.map((post) => (
          <article
            key={post.slug}
            className="group flex flex-col overflow-hidden rounded-sm border border-slate-200 bg-white shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(15,23,42,0.12)]"
          >
            <Link
              href={`/blog/${post.slug}`}
              className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100"
            >
              <Image
                src={post.image.src}
                alt={post.image.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </Link>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-sm bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                  {post.category}
                </span>
                <span className="text-slate-500">{post.readTime}</span>
              </div>

              <h2 className="mt-3 text-lg font-semibold leading-snug tracking-tight text-neutral-950">
                <Link
                  href={`/blog/${post.slug}`}
                  className="transition-colors hover:text-amber-600"
                >
                  {post.title}
                </Link>
              </h2>

              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {post.excerpt}
              </p>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 transition-colors hover:text-amber-700"
                >
                  Read Article
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Bottom Pagination Bar */}
      {totalPages > 1 && (
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-8 sm:flex-row">
          <p className="text-xs font-medium text-slate-500 sm:text-sm">
            Showing{" "}
            <span className="font-semibold text-neutral-950">
              {startIndex + 1}–{startIndex + paginatedPosts.length}
            </span>{" "}
            of <span className="font-semibold text-neutral-950">{posts.length}</span>{" "}
            articles
          </p>

          <nav
            aria-label="Blog pagination"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => handlePageChange(safePage - 1)}
              disabled={safePage === 1}
              className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-950 transition-colors hover:border-neutral-950/30 hover:bg-amber-50/70 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer sm:text-sm"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            {Array.from({ length: totalPages }, (_, index) => {
              const pageNumber = index + 1;
              const isCurrent = pageNumber === safePage;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => handlePageChange(pageNumber)}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-sm border px-3 text-xs font-semibold transition-colors cursor-pointer sm:h-10 sm:min-w-[40px] sm:text-sm ${
                    isCurrent
                      ? "border-neutral-950 bg-neutral-950 text-white"
                      : "border-slate-200 bg-white text-neutral-950 hover:border-neutral-950/30 hover:bg-amber-50/70"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handlePageChange(safePage + 1)}
              disabled={safePage === totalPages}
              className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-950 transition-colors hover:border-neutral-950/30 hover:bg-amber-50/70 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer sm:text-sm"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}
