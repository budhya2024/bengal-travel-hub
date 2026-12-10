import type { Metadata } from "next";
import PolicyPageLayout, { PolicySection } from "@/components/shared/PolicyPageLayout";

export const metadata: Metadata = {
  title: "Terms & Conditions — Bengal Traveller Hub",
  description:
    "Service guidelines, enquiry confirmation process, passenger responsibilities, and operating terms for Bengal Traveller Hub car rentals.",
};

const TERMS_SECTIONS: PolicySection[] = [
  {
    id: "booking-confirmation",
    title: "1. Enquiry & Booking Confirmation",
    description:
      "Submitting a booking enquiry through our website initiates an availability check with our Kolkata travel desk. A reservation is confirmed only after our coordinator verifies fleet availability for your pickup date, trip length, and route.",
  },
  {
    id: "accurate-itinerary",
    title: "2. Accurate Itinerary Details",
    description:
      "Guests should share accurate contact numbers, pickup dates, travel duration, and pickup/drop addresses before dispatch:",
    points: [
      "Alert our Kolkata desk ahead of time if flight schedules, group size, or luggage requirements change.",
      "Early-morning airport pickups or multi-stop routes should be noted clearly at enquiry confirmation.",
    ],
  },
  {
    id: "vehicle-readiness",
    title: "3. Vehicle Readiness & Category",
    description:
      "All 5-seater and 7-seater vehicles are prepared for clean interiors, reliable AC, and GPS navigation. If an urgent inspection prevents dispatching your chosen unit, an equivalent or upgraded category is arranged prior to pickup.",
  },
  {
    id: "cabin-capacity",
    title: "4. Passenger Capacity & Cabin Care",
    description:
      "To keep every cabin comfortable and safe across all Bengal routes, guests observe standard capacity and interior care terms:",
    points: [
      "Keep passenger counts aligned with the rated 5-seater or 7-seater seating limit.",
      "Smoking and carrying prohibited or hazardous materials inside the vehicle are not permitted.",
      "Inspect personal belongings and luggage carefully before final drop-off.",
    ],
  },
  {
    id: "hill-coast-timing",
    title: "5. Hill, Coast & City Transit Timing",
    description:
      "Transit durations across Kolkata boulevards, coastal highways, or Darjeeling and Dooars hill climbs depend on traffic, weather, and regional road advisories. Our coordinators advise practical buffer times during trip planning.",
  },
  {
    id: "service-commitments",
    title: "6. Our Operating Commitments",
    description:
      "Every booking handled by Bengal Traveller Hub includes consistent pre-dispatch preparation and coordination:",
    points: [
      "Clean, inspected interiors and working cabin AC before every trip.",
      "Clear written itinerary confirmation prior to vehicle dispatch.",
      "Proactive schedule coordination for airport arrivals and outstation starts.",
    ],
  },
  {
    id: "governing-law",
    title: "7. Governing Law & Jurisdiction",
    description:
      "All vehicle reservations, itineraries, and service understandings arranged through Bengal Traveller Hub are governed by the laws of India, subject to the jurisdiction of competent courts in Kolkata, West Bengal.",
  },
];

export default function TermsAndConditionsPage() {
  return (
    <PolicyPageLayout
      breadcrumbLabel="Terms & Conditions"
      tagline="Service Agreement"
      title="Terms & Conditions"
      description="Straightforward operating guidelines that keep every city transfer, coastal drive, and hill road trip smooth and predictable."
      sections={TERMS_SECTIONS}
      deskTagline="Service Support"
      deskHeading="Have a question about our trip terms?"
      deskCtaLabel="Contact Travel Desk"
    />
  );
}
