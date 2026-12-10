import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import FloatingContactButtons from "@/components/shared/FloatingContactButtons";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-slate-900 selection:bg-red-100 selection:text-blue-950">
        {children}
        <FloatingContactButtons />
      </body>
    </html>
  );
}
