import type { Metadata } from "next";
import PolicyPageLayout, { PolicySection } from "@/components/shared/PolicyPageLayout";

export const metadata: Metadata = {
  title: "Payment Policy — Bengal Traveller Hub",
  description:
    "Enquiry-first confirmation, approved settlement modes, schedule changes, and cancellation guidelines at Bengal Traveller Hub.",
};

const PAYMENT_SECTIONS: PolicySection[] = [
  {
    id: "enquiry-first-flow",
    title: "1. Enquiry-First Booking Flow",
    description:
      "Bengal Traveller Hub follows a straightforward enquiry-first process with zero upfront online payment walls while browsing our fleet:",
    points: [
      "Enquire First, Pay Later: No upfront checkout gateway or hidden online card fees when sending a vehicle enquiry.",
      "Written Summary Review: Our Kolkata coordinator shares complete vehicle, pickup, and route terms clearly before confirmation.",
      "Direct Agreed Settlement: Complete advance or balance settlement directly through verified channels noted on your confirmation.",
    ],
  },
  {
    id: "settlement-modes",
    title: "2. Approved Settlement Modes",
    description:
      "Once your itinerary and vehicle category are confirmed by our Kolkata desk, payments may be settled through authorized direct channels:",
    points: [
      "UPI & Instant Transfers: Fast settlement to our verified business handle upon itinerary confirmation.",
      "Bank Transfer (NEFT / IMPS): Convenient direct bank settlement for multi-day outstation road trips, corporate travel, and group itineraries.",
      "Travel Desk Settlement: In-person settlement at our Sector V, Salt Lake office or with our authorized coordinator as agreed at confirmation.",
    ],
  },
  {
    id: "date-changes",
    title: "3. Date Changes & Itinerary Modifications",
    description:
      "If your schedule shifts, notify our Kolkata coordinator as early as possible. Date modifications are accommodated subject to fleet availability for your revised travel window.",
  },
  {
    id: "cancellations-refunds",
    title: "4. Cancellations & Refunds",
    description:
      "Approved refunds for pre-confirmed bookings are returned to the original transfer source within 5 to 7 business days following written confirmation from our Kolkata travel desk.",
  },
  {
    id: "billing-support",
    title: "5. Written Summaries & Billing Documentation",
    description:
      "Written booking summaries and settlement confirmations are provided directly by our Salt Lake travel desk for personal, family, and corporate records.",
  },
];

export default function PaymentPolicyPage() {
  return (
    <PolicyPageLayout
      breadcrumbLabel="Payment Policy"
      tagline="Booking & Settlement"
      title="Payment Policy"
      description="Transparent enquiry-first confirmation with straightforward settlement and modification guidelines handled directly by our Kolkata desk."
      sections={PAYMENT_SECTIONS}
      deskTagline="Billing Support"
      deskHeading="Need an updated itinerary summary or payment help?"
      deskCtaLabel="Contact Billing Desk"
    />
  );
}
