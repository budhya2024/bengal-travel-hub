"use client";

import HeroEnquiryForm from "@/components/home/HeroEnquiryForm";

export default function HeroSection() {
  return (
    <>
      {/* Centered Dramatic Video Hero with Glass-Framed Bottom Enquiry Bar */}
      <section className="relative overflow-hidden bg-neutral-950 text-white">
        {/* Background Smooth Highway Driving Video */}
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/cars/innova-crysta-1.jpg"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/videos/night-drive.webm" type="video/webm" />
        </video>

        {/* Dark Editorial Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/70 via-neutral-950/45 to-black/75 sm:from-black/80 sm:via-neutral-950/60 sm:to-black/85"
        />

        <div className="container relative flex min-h-[270px] flex-col justify-center pb-16 pt-16 text-center sm:block sm:min-h-0 sm:pb-24 sm:pt-24 lg:pb-28 lg:pt-28">
          <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
            Drive Your Journey with{" "}
            <span className="text-yellow-400 block text-2xl sm:text-4xl lg:leading-[1.12]">Bengal Traveller Hub</span>
          </h1>

          {/* Desktop/Tablet Inline Hero Form */}
          <div className="mt-10 hidden sm:block sm:mt-11">
            <HeroEnquiryForm />
          </div>
        </div>

        {/* Subtle Curved Bottom Transition */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-px overflow-hidden leading-none"
        >
          <svg
            viewBox="0 0 1440 48"
            preserveAspectRatio="none"
            className="h-6 w-full fill-[#F8FAFC] sm:h-10"
          >
            <path d="M0,0 C480,48 960,48 1440,0 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* Mobile Hero Form Placed Below Video Banner */}
      <section
        aria-label="Quick booking enquiry"
        className="container pt-5 sm:hidden"
      >
        <HeroEnquiryForm />
      </section>
    </>
  );
}
