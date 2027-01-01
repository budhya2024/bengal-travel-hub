import type { Metadata, Viewport } from "next";
import { Geist_Mono, Source_Sans_3 } from "next/font/google";
import Script from "next/script";
import FloatingContactButtons from "@/components/shared/FloatingContactButtons";
import { SiteDataProvider } from "@/lib/adminStore";
import { getPublicSiteData } from "@/lib/server/content";
import "./globals.css";

const sourceSans3 = Source_Sans_3({
  variable: "--font-source-sans-3",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#fbbf24",
};

export const metadata: Metadata = {
  title: "Car & Tempo Traveller Rental in Kolkata | Bengal Traveller Hub",
  description:
    "Book 7-seater Innova, 15-seater Winger, 17-seater Force Urbania, Tempo Traveller & tourist buses in Kolkata. Airport transfers, Bengal tours & outstation rentals.",
  verification: {
    google: "O-odQqyg-opZ9VXjyw1O8aFNsB-zBHWZ_W2L6fIYmh4",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Cached (`use cache` + tag) and refreshed whenever an admin saves content.
  const siteData = await getPublicSiteData();
  return (
    <html
      lang="en"
      className={`${sourceSans3.className} ${sourceSans3.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-slate-900 selection:bg-red-100 selection:text-neutral-950">
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-5CX5TRDD"
          strategy="afterInteractive"
        />
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": ["Organization", "AutoRental", "TravelAgency"],
                  "@id": "https://bengaltravellerhub.com/#organization",
                  name: "Bengal Traveller Hub",
                  alternateName: "Bengal Traveller Hub Kolkata",
                  url: "https://bengaltravellerhub.com/",
                  email: "bengaltravellerhub@gmail.com",
                  telephone: "+91-6290359166",
                  description:
                    "Group travel, 17-seater Force Urbania, and Tempo Traveller rental service based in Sector V, Salt Lake, Kolkata, serving West Bengal and outstation routes.",
                  address: {
                    "@type": "PostalAddress",
                    streetAddress: "Sector V, Salt Lake",
                    addressLocality: "Kolkata",
                    addressRegion: "West Bengal",
                    postalCode: "700091",
                    addressCountry: "IN",
                  },
                  areaServed: [
                    { "@type": "City", name: "Kolkata" },
                    { "@type": "State", name: "West Bengal" },
                  ],
                  contactPoint: [
                    {
                      "@type": "ContactPoint",
                      telephone: "+91-6290359166",
                      email: "bengaltravellerhub@gmail.com",
                      contactType: "customer service",
                      areaServed: "IN",
                      availableLanguage: ["en", "bn", "hi"],
                    },
                  ],
                  hasOfferCatalog: {
                    "@id": "https://bengaltravellerhub.com/#vehicles",
                  },
                  sameAs: [
                    "https://bengaltravellerhub.com/about",
                    "https://bengaltravellerhub.com/contact",
                  ],
                },
                {
                  "@type": "WebSite",
                  "@id": "https://bengaltravellerhub.com/#website",
                  url: "https://bengaltravellerhub.com/",
                  name: "Bengal Traveller Hub",
                  inLanguage: "en-IN",
                  publisher: {
                    "@id": "https://bengaltravellerhub.com/#organization",
                  },
                },
                {
                  "@type": "WebPage",
                  "@id": "https://bengaltravellerhub.com/#webpage",
                  url: "https://bengaltravellerhub.com/",
                  name: "Bengal Traveller Hub – Group & Vehicle Rentals in Kolkata",
                  isPartOf: {
                    "@id": "https://bengaltravellerhub.com/#website",
                  },
                  about: {
                    "@id": "https://bengaltravellerhub.com/#organization",
                  },
                },
                {
                  "@type": "OfferCatalog",
                  "@id": "https://bengaltravellerhub.com/#vehicles",
                  name: "Popular Vehicles",
                  itemListElement: [
                    {
                      "@type": "Offer",
                      position: 1,
                      itemOffered: {
                        "@type": "Service",
                        name: "Force Urbania – 17 Seater",
                        serviceType: "17 Seater Force Urbania Rental",
                        url: "https://bengaltravellerhub.com/cars/17-seater-force-urbania-rental-kolkata",
                        provider: {
                          "@id": "https://bengaltravellerhub.com/#organization",
                        },
                        areaServed: { "@type": "City", name: "Kolkata" },
                      },
                    },
                    {
                      "@type": "Offer",
                      position: 2,
                      itemOffered: {
                        "@type": "Service",
                        name: "Tempo Traveller – 17 Seater",
                        serviceType: "17 Seater Tempo Traveller Rental",
                        url: "https://bengaltravellerhub.com/cars/17-seater-tempo-traveller-rental-kolkata",
                        provider: {
                          "@id": "https://bengaltravellerhub.com/#organization",
                        },
                        areaServed: { "@type": "City", name: "Kolkata" },
                      },
                    },
                  ],
                },
                {
                  "@type": "ItemList",
                  "@id": "https://bengaltravellerhub.com/#sitenav",
                  name: "Primary Site Navigation",
                  itemListElement: [
                    {
                      "@type": "SiteNavigationElement",
                      position: 1,
                      name: "Home",
                      url: "https://bengaltravellerhub.com/",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 2,
                      name: "Force Urbania – 17 Seater",
                      url: "https://bengaltravellerhub.com/cars/17-seater-force-urbania-rental-kolkata",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 3,
                      name: "Tempo Traveller – 17 Seater",
                      url: "https://bengaltravellerhub.com/cars/17-seater-tempo-traveller-rental-kolkata",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 4,
                      name: "Blog",
                      url: "https://bengaltravellerhub.com/blog",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 5,
                      name: "About",
                      url: "https://bengaltravellerhub.com/about",
                    },
                    {
                      "@type": "SiteNavigationElement",
                      position: 6,
                      name: "Contact",
                      url: "https://bengaltravellerhub.com/contact",
                    },
                  ],
                },
              ],
            }),
          }}
        />
        <SiteDataProvider initialData={siteData}>
          {children}
          <FloatingContactButtons />
        </SiteDataProvider>
      </body>
    </html>
  );
}
