import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import FloatingContactButtons from "@/components/shared/FloatingContactButtons";
import { SiteDataProvider } from "@/lib/adminStore";
import { getPublicSiteData } from "@/lib/server/content";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bengal Traveller Hub — Curated Car Rentals & Travel Fleet",
  description:
    "Explore comfortable, well-maintained cars for city rides, airport transfers, and scenic journeys across Bengal with quick booking enquiries.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Cached (`use cache` + tag) and refreshed whenever an admin saves content.
  const siteData = await getPublicSiteData();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-slate-900 selection:bg-red-100 selection:text-neutral-950">
        <SiteDataProvider initialData={siteData}>
          {children}
          <FloatingContactButtons />
        </SiteDataProvider>
      </body>
    </html>
  );
}
