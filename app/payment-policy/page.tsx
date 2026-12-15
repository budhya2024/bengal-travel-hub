import type { Metadata } from "next";
import PolicyPageLayout from "@/components/shared/PolicyPageLayout";
import { getSiteContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Payment Policy — Bengal Traveller Hub",
  description:
    "Enquiry-first confirmation, approved settlement modes, schedule changes, and cancellation guidelines at Bengal Traveller Hub.",
};

export default async function PaymentPolicyPage() {
  // Sections are edited in Admin → Policy Pages.
  const { policies } = await getSiteContent();
  return (
    <PolicyPageLayout
      breadcrumbLabel="Payment Policy"
      tagline="Booking & Settlement"
      title="Payment Policy"
      description="Transparent enquiry-first confirmation with straightforward settlement and modification guidelines handled directly by our Kolkata desk."
      sections={policies.payment}
      deskTagline="Billing Support"
      deskHeading="Need an updated itinerary summary or payment help?"
      deskCtaLabel="Contact Billing Desk"
    />
  );
}
