"use client";

import { useState } from "react";
import FleetSection from "@/components/home/FleetSection";
import HeroSection from "@/components/home/HeroSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import LatestStoriesSection from "@/components/home/LatestStoriesSection";
import ServicesSection from "@/components/home/ServicesSection";
import TrustStatsSection from "@/components/home/TrustStatsSection";
import BookingEnquiryModal from "@/components/shared/BookingEnquiryModal";
import FaqSection from "@/components/shared/FaqSection";
import Footer from "@/components/shared/Footer";
import Header from "@/components/shared/Header";
import RoutesWeServeSection from "@/components/shared/RoutesWeServeSection";
import TestimonialsSection from "@/components/shared/TestimonialsSection";
import { useSiteData } from "@/lib/adminStore";
import type { Car } from "@/lib/cars";
import type { GoogleReviewsData } from "@/lib/reviews";

export default function FleetLandingPage({
  googleReviews,
}: {
  googleReviews?: GoogleReviewsData | null;
}) {
  const [siteData] = useSiteData();
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [enquiryIntent, setEnquiryIntent] = useState<"booking" | "callback">(
    "booking"
  );
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  const handleBookNow = (car: Car) => {
    setSelectedCar(car);
    setEnquiryIntent("booking");
    setIsEnquiryOpen(true);
  };

  const handleCallBack = (car: Car) => {
    setSelectedCar(car);
    setEnquiryIntent("callback");
    setIsEnquiryOpen(true);
  };

  const handleOpenGeneralEnquiry = () => {
    setSelectedCar(null);
    setEnquiryIntent("booking");
    setIsEnquiryOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Header onOpenEnquiry={handleOpenGeneralEnquiry} />

      <main className="flex-1">
        <HeroSection />
        <TrustStatsSection stats={siteData.trustStats} />
        <FleetSection
          cars={siteData.cars}
          onBookNow={handleBookNow}
          onCallBack={handleCallBack}
        />
        <ServicesSection />
        <HowItWorksSection steps={siteData.processSteps} />
        <RoutesWeServeSection variant="home" />
        <TestimonialsSection google={googleReviews} />
        <LatestStoriesSection posts={siteData.blogPosts.slice(0, 2)} />
        <FaqSection variant="home" />
      </main>

      <Footer />

      <BookingEnquiryModal
        car={selectedCar}
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        intent={enquiryIntent}
      />
    </div>
  );
}
