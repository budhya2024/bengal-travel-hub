import type { Metadata } from "next";
import PolicyPageLayout from "@/components/shared/PolicyPageLayout";
import { getSiteContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Privacy Policy — Bengal Traveller Hub",
  description:
    "How Bengal Traveller Hub collects, uses, and protects your booking enquiry and contact details across our car rental services.",
};

export default async function PrivacyPolicyPage() {
  // Sections are edited in Admin → Policy Pages.
  const { policies } = await getSiteContent();
  return (
    <PolicyPageLayout
      breadcrumbLabel="Privacy Policy"
      tagline="Data Protection & Trust"
      title="Privacy Policy"
      description="How Bengal Traveller Hub safeguards your personal contact and itinerary details across every enquiry and journey."
      sections={policies.privacy}
      deskTagline="Privacy Desk"
      deskHeading="Questions about your personal data?"
      deskCtaLabel="Submit a Request"
    />
  );
}
