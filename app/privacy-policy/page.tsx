import type { Metadata } from "next";
import PolicyPageLayout, { PolicySection } from "@/components/shared/PolicyPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy — Bengal Traveller Hub",
  description:
    "How Bengal Traveller Hub collects, uses, and protects your booking enquiry and contact details across our car rental services.",
};

const PRIVACY_SECTIONS: PolicySection[] = [
  {
    id: "information-collected",
    title: "1. Information We Collect",
    description:
      "When you submit a vehicle booking enquiry, contact message, or newsletter request on Bengal Traveller Hub, we collect only the details needed to respond promptly and prepare your trip:",
    points: [
      "Contact Details: Full name, email address, and phone number entered in booking or contact forms.",
      "Trip Itinerary Inputs: Preferred car model, pickup date, number of travel days, pickup point, and drop location.",
      "Journal Subscriptions: Your email address solely if you choose to subscribe to our travel stories.",
    ],
  },
  {
    id: "how-we-use-data",
    title: "2. How We Use Your Details",
    description:
      "Every piece of information shared with our Kolkata travel desk is used strictly for itinerary coordination and service support:",
    points: [
      "Checking fleet availability and assigning a clean, spacious 5-seater or 7-seater vehicle for your dates.",
      "Calling or emailing you back to confirm pickup timing, route stops, and travel preferences.",
      "Sending occasional Bengal road-trip notes or fleet additions only when you have opted into our newsletter.",
    ],
  },
  {
    id: "data-sharing",
    title: "3. Confidentiality & Limited Internal Access",
    description:
      "Bengal Traveller Hub never trades, sells, or rents customer data to third-party brokers or advertising networks.",
    points: [
      "Access is restricted internally to authorized travel coordinators and your assigned dispatch team strictly to execute confirmed pickups and drops.",
    ],
  },
  {
    id: "security-retention",
    title: "4. Security Safeguards & Retention",
    description:
      "We apply reasonable administrative and digital safeguards to protect customer records from unauthorized access, modification, or misuse.",
    points: [
      "Enquiry logs are retained only for as long as necessary to support active reservations, follow-up assistance, and statutory compliance.",
    ],
  },
  {
    id: "your-rights",
    title: "5. Updating or Removing Your Details",
    description:
      "You remain in control of your contact details at every stage. Contact us anytime to inspect, correct, or remove stored enquiry records or opt out of newsletter updates.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageLayout
      breadcrumbLabel="Privacy Policy"
      tagline="Data Protection & Trust"
      title="Privacy Policy"
      description="How Bengal Traveller Hub safeguards your personal contact and itinerary details across every enquiry and journey."
      sections={PRIVACY_SECTIONS}
      deskTagline="Privacy Desk"
      deskHeading="Questions about your personal data?"
      deskCtaLabel="Submit a Request"
    />
  );
}
