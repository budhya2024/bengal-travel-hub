import type { Metadata } from "next";
import PolicyPageLayout from "@/components/shared/PolicyPageLayout";
import { getSiteContent } from "@/lib/server/content";

export const metadata: Metadata = {
  title: "Terms & Conditions — Bengal Traveller Hub",
  description:
    "Service guidelines, enquiry confirmation process, passenger responsibilities, and operating terms for Bengal Traveller Hub car rentals.",
};

export default async function TermsAndConditionsPage() {
  // Sections are edited in Admin → Policy Pages.
  const { policies } = await getSiteContent();
  return (
    <PolicyPageLayout
      breadcrumbLabel="Terms & Conditions"
      tagline="Service Agreement"
      title="Terms & Conditions"
      description="Straightforward operating guidelines that keep every city transfer, coastal drive, and hill road trip smooth and predictable."
      sections={policies.terms}
      deskTagline="Service Support"
      deskHeading="Have a question about our trip terms?"
      deskCtaLabel="Contact Travel Desk"
    />
  );
}
