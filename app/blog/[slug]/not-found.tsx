import Link from "next/link";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import { ArrowLeftIcon } from "@/components/shared/Icons";

export default function BlogNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header />
      <main className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-red-600">
          Travel Journal
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-blue-950">
          Article not found
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          We couldn&apos;t find the story you were looking for. Explore our
          latest Bengal travel guides instead.
        </p>
        <Link
          href="/blog"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-700"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Blog
        </Link>
      </main>
      <Footer />
    </div>
  );
}
