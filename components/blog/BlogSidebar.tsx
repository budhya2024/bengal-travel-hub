"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { errorMessage, subscribeEmail, useSiteData } from "@/lib/adminStore";
import type { BlogPost } from "@/lib/blog";
import { getValidationBorderClass, isValidEmail } from "@/lib/validation";

interface BlogSidebarProps {
  currentPost: BlogPost;
}

const POPULAR_TAGS = [
  { label: "Darjeeling", href: "/blog/darjeeling-dooars-7-seater-guide" },
  { label: "Dooars", href: "/blog/dooars-forest-trails-travel-tips" },
  { label: "7-Seater MPV", href: "/blog/darjeeling-dooars-7-seater-guide" },
  { label: "Digha Coast", href: "/blog/weekend-coastal-drives-from-kolkata" },
  { label: "Kolkata Airport", href: "/blog/smooth-kolkata-airport-city-rides" },
  { label: "City Rides", href: "/blog/smooth-kolkata-airport-city-rides" },
  { label: "SUV Touring", href: "/blog/dooars-forest-trails-travel-tips" },
  { label: "Family Trips", href: "/blog/weekend-coastal-drives-from-kolkata" },
];

export default function BlogSidebar({ currentPost }: BlogSidebarProps) {
  const [copied, setCopied] = useState(false);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [siteData] = useSiteData();
  const posts = siteData.blogPosts;

  const latestPosts = posts.filter(
    (item) => item.slug !== currentPost.slug
  ).slice(0, 3);

  const categories = Array.from(
    posts.reduce((acc, post) => {
      const existing = acc.get(post.category);
      if (existing) {
        existing.count += 1;
      } else {
        acc.set(post.category, { count: 1, firstSlug: post.slug });
      }
      return acc;
    }, new Map<string, { count: number; firstSlug: string }>())
  );

  const handleCopyLink = async () => {
    try {
      const url = typeof window !== "undefined" ? window.location.href : "";
      if (url && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const shareText = encodeURIComponent(currentPost.title);
  const sharePath = `/blog/${currentPost.slug}`;

  const isEmailOk = isValidEmail(email);

  const handleSubscribe = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!isEmailOk) {
      setNewsletterError("Please enter a valid email address.");
      return;
    }
    setNewsletterError(null);
    setSubmitting(true);
    try {
      await subscribeEmail(email.trim(), "Blog");
      setSubscribed(true);
    } catch (err) {
      setNewsletterError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <aside className="space-y-6 lg:sticky lg:top-28">
      {/* Share Widget */}
      <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]">
        <h2 className="text-base font-bold tracking-tight text-neutral-950">
          Share This Guide
        </h2>

        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <a
            href={`https://wa.me/?text=${shareText}%20${encodeURIComponent(sharePath)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on WhatsApp"
            title="Share on WhatsApp"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-amber-400 hover:text-neutral-950"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </a>

          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(sharePath)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on Facebook"
            title="Share on Facebook"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-amber-400 hover:text-neutral-950"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
            </svg>
          </a>

          <a
            href={`https://twitter.com/intent/tweet?text=${shareText}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on X"
            title="Share on X"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-amber-400 hover:text-neutral-950"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
              <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
            </svg>
          </a>

          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(sharePath)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Share on LinkedIn"
            title="Share on LinkedIn"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white transition-colors hover:bg-amber-400 hover:text-neutral-950"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
              <rect width="4" height="12" x="2" y="9" />
              <circle cx="4" cy="4" r="2" />
            </svg>
          </a>

          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Copy article link"
            title="Copy article link"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-neutral-950 transition-colors hover:border-neutral-950 hover:bg-neutral-950 hover:text-white cursor-pointer"
          >
            {copied ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>

          {copied && (
            <span className="text-xs font-semibold text-green-600">
              Link copied!
            </span>
          )}
        </div>
      </div>

      {/* Latest Posts Widget */}
      <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]">
        <h2 className="text-base font-bold tracking-tight text-neutral-950">
          Latest Posts
        </h2>

        <div className="mt-5 space-y-4">
          {latestPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="group flex items-start gap-3.5"
            >
              <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-sm bg-slate-100">
                <Image
                  src={post.image.src}
                  alt={post.image.alt}
                  fill
                  sizes="80px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-600">
                  {post.category}
                </p>
                <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-neutral-950 transition-colors group-hover:text-amber-600">
                  {post.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">{post.publishedAt}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Categories Widget */}
      <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]">
        <h2 className="text-base font-bold tracking-tight text-neutral-950">
          Categories
        </h2>

        <ul className="mt-4 divide-y divide-slate-100">
          {categories.map(([category, info]) => {
            const isCurrent = category === currentPost.category;
            return (
              <li key={category}>
                <Link
                  href={`/blog/${info.firstSlug}`}
                  className={`flex items-center justify-between py-2.5 text-sm font-medium transition-colors ${isCurrent
                    ? "font-semibold text-amber-600"
                    : "text-slate-700 hover:text-neutral-950"
                    }`}
                >
                  <span>{category}</span>
                  <span
                    className={` font-mono text-xs font-semibold ${isCurrent
                      ? " text-amber-600"
                      : " text-neutral-950"
                      }`}
                  >
                    0{info.count}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Popular Tags Widget */}
      <div className="rounded-sm border border-slate-200 bg-white p-6 shadow-[0_2px_16px_-4px_rgba(15,23,42,0.06)]">
        <h2 className="text-base font-bold tracking-tight text-neutral-950">
          Popular Tags
        </h2>

        <div className="mt-4 flex flex-wrap gap-2">
          {POPULAR_TAGS.filter((tag) =>
            // Hide static tag links whose article was removed/unpublished.
            posts.some((post) => `/blog/${post.slug}` === tag.href)
          ).map((tag) => {
            const isCurrent = tag.href === `/blog/${currentPost.slug}`;
            return (
              <Link
                key={tag.label}
                href={tag.href}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors ${isCurrent
                  ? "bg-amber-400 text-neutral-950"
                  : "bg-slate-100 text-neutral-950 hover:bg-neutral-950 hover:text-white"
                  }`}
              >
                {tag.label}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Newsletter Widget */}
      <div className="rounded-sm bg-neutral-950 p-6 text-white shadow-[0_14px_32px_-12px_rgba(11,30,61,0.35)]">
        <div>

          <h2 className="mt-1 text-base font-bold tracking-tight text-white">
            Bengal Road-Trip Notes
          </h2>
        </div>

        {subscribed ? (
          <div className="mt-4 rounded-sm border border-neutral-800 bg-neutral-900/60 p-4 text-sm text-zinc-200">
            <p className="font-semibold text-white">You&apos;re subscribed!</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-300">
              We&apos;ll send new Bengal travel guides and route tips to{" "}
              <span className="font-medium text-white">{email}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setEmail("");
                setSubscribed(false);
              }}
              className="mt-3 text-xs font-semibold text-yellow-300 hover:text-yellow-200 cursor-pointer"
            >
              Use another email
            </button>
          </div>
        ) : (
          <>
            <p className="mt-3 text-xs leading-relaxed text-zinc-300">
              Get seasonal hill &amp; coastal route guides plus fleet updates
              delivered right to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 space-y-2.5">
              <label htmlFor="blog-newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="relative">
                <input
                  id="blog-newsletter-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full rounded-sm border bg-white py-3 pl-3.5 pr-9 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:outline-none focus:ring-0 ${getValidationBorderClass(
                    isEmailOk,
                    "border-neutral-800 focus:border-amber-500"
                  )}`}
                />
                {isEmailOk && (
                  <span
                    aria-label="Valid email address"
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full bg-green-100 text-green-600"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                  </span>
                )}
              </div>
              {newsletterError && (
                <p className="text-xs font-medium text-yellow-300">
                  {newsletterError}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className="w-full rounded-sm bg-amber-400 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-300 cursor-pointer disabled:cursor-wait disabled:opacity-70"
              >
                {submitting ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          </>
        )}
      </div>
    </aside>
  );
}
