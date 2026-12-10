"use client";

import { useSyncExternalStore } from "react";
import { BLOG_POSTS, BlogPost } from "./blog";
import { CARS, Car } from "./cars";
import type { PolicySection } from "@/components/shared/PolicyPageLayout";

export interface DynamicServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface DynamicProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface DynamicTrustStat {
  value: string;
  label: string;
}

export interface DynamicFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface DynamicAboutData {
  tagline: string;
  heading: string;
  paragraph1: string;
  paragraph2: string;
  pillarsHeading: string;
  pillarsDescription: string;
  pillars: { title: string; description: string }[];
  whyChooseTagline: string;
  whyChooseHeading: string;
  whyChooseDescription: string;
  whyChooseItems: { title: string; description: string }[];
}

export interface DynamicContactData {
  tagline: string;
  heading: string;
  description: string;
  address: string;
  phone: string;
  email: string;
  supportHours: string;
  mapQuery: string;
}

export interface DynamicPoliciesData {
  privacy: PolicySection[];
  terms: PolicySection[];
  payment: PolicySection[];
}

export interface EnquiryRecord {
  id: string;
  source: "Hero" | "Modal" | "Car Details";
  fullName: string;
  phone: string;
  carName: string;
  pickupDate: string;
  pickupLocation: string;
  status?: "New" | "Contacted" | "Confirmed";
  createdAt: string;
}

export interface ContactMessageRecord {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status?: "New" | "Replied";
  createdAt: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  source: "Footer" | "Blog";
  status?: "Subscribed" | "Unsubscribed";
  createdAt: string;
}

export interface SiteData {
  cars: Car[];
  services: DynamicServiceItem[];
  processSteps: DynamicProcessStep[];
  routes: string[];
  trustStats: DynamicTrustStat[];
  faqs: DynamicFaqItem[];
  blogPosts: BlogPost[];
  about: DynamicAboutData;
  contact: DynamicContactData;
  policies: DynamicPoliciesData;
  enquiries: EnquiryRecord[];
  contactMessages: ContactMessageRecord[];
  subscribers: SubscriberRecord[];
}

export const DEFAULT_SITE_DATA: SiteData = {
  cars: CARS,
  services: [
    {
      id: "car-rental-with-driver",
      title: "Car Rental With Driver",
      description: "Travel in comfort with a professional driver.",
    },
    {
      id: "business-car-rental",
      title: "Business Car Rental",
      description: "Flexible and reliable solutions for your business trips.",
    },
    {
      id: "airport-transfer",
      title: "Airport Transfer",
      description: "Seamless pickup or drop-off right at the airport.",
    },
    {
      id: "chauffeur-service",
      title: "Chauffeur Service",
      description: "Arrive in style with our premium chauffeur service.",
    },
    {
      id: "one-way-rentals",
      title: "One-Way Rentals",
      description: "Travel between cities without needing to return.",
    },
    {
      id: "long-term-rentals",
      title: "Long-Term Rentals",
      description: "Flexible rental options for a month or more.",
    },
    {
      id: "luxury-car-rental",
      title: "Luxury Car Rental",
      description: "Experience a top-tier vehicle for any special occasion.",
    },
    {
      id: "corporate-solutions",
      title: "Corporate Solutions",
      description: "Customizable plans for your entire business.",
    },
  ],
  processSteps: [
    {
      step: "Step 1",
      title: "Find Your Car",
      description: "Browse our curated fleet and pick the right ride.",
    },
    {
      step: "Step 2",
      title: "Book",
      description: "Send your booking enquiry in minutes.",
    },
    {
      step: "Step 3",
      title: "Pick Up",
      description: "Meet your car at Kolkata Airport or city pickup.",
    },
    {
      step: "Step 4",
      title: "Enjoy the Ride",
      description: "Travel with comfort and peace of mind.",
    },
  ],
  routes: [
    "Kolkata City",
    "Kolkata Airport",
    "Salt Lake & New Town",
    "Howrah",
    "Darjeeling",
    "Kurseong",
    "Kalimpong",
    "Mirik",
    "Lava",
    "Lolegaon",
    "Rishyap",
    "Sillery Gaon",
    "Siliguri",
    "Dooars",
    "Gorumara",
    "Lataguri",
    "Jaldapara",
    "Buxa",
    "Cooch Behar",
    "Shantiniketan",
    "Bolpur",
    "Tarapith",
    "Digha",
    "Mandarmani",
    "Tajpur",
    "Shankarpur",
    "Sundarbans",
    "Bakkhali",
    "Gangasagar",
    "Taki",
    "Murshidabad",
    "Bishnupur",
    "Mayapur",
    "Purulia",
    "Mukutmanipur",
    "Jhargram",
  ],
  trustStats: [
    { value: "10K+", label: "Happy Travellers" },
    { value: "50+", label: "Routes Across Bengal" },
    { value: "24/7", label: "Customer Support" },
    { value: "4.9", label: "Average Rating" },
  ],
  faqs: [
    {
      id: "response-time",
      question: "How quickly do you confirm a booking enquiry?",
      answer:
        "Our Kolkata travel desk reviews every enquiry promptly during support hours (7:00 AM – 10:00 PM IST) and contacts you by phone or WhatsApp to confirm vehicle availability.",
    },
    {
      id: "included-features",
      question: "Are AC, GPS navigation, and Bluetooth included in every car?",
      answer:
        "Yes. Every car in our fleet—from 5-seater sedans and electric SUVs to 7-seater MPVs—comes equipped with cooling AC, GPS navigation, Bluetooth audio, and a clean, spacious cabin.",
    },
    {
      id: "seating-options",
      question: "Which seating capacities are available for families and groups?",
      answer:
        "We offer both 5-seater models (Honda City, MG ZS EV, Hyundai Creta) for city commutes or smaller families, and roomy 7-seater vehicles (Toyota Innova Crysta, Toyota Fortuner, Maruti Suzuki Ertiga) for larger groups and extra luggage.",
    },
    {
      id: "outstation-trips",
      question:
        "Can I enquire for outstation trips like Darjeeling, Dooars, or Digha?",
      answer:
        "Yes. You can request vehicles for multi-day hill journeys to Darjeeling, Kurseong, and Kalimpong, forest circuits in Dooars, or coastal getaways to Digha, Mandarmani, and Shantiniketan.",
    },
    {
      id: "airport-transfers",
      question: "Do you support Kolkata Airport pickups and drop-offs?",
      answer:
        "Yes. Simply mention Netaji Subhas Chandra Bose International Airport as your pickup location along with your arrival or departure date in the enquiry form.",
    },
    {
      id: "no-advance-payment",
      question:
        "Do I need to pay online while submitting a booking enquiry?",
      answer:
        "No online payment is needed to send an enquiry. Choose your preferred car, enter your travel dates and contact number, and our travel coordinator will get in touch to confirm your trip.",
    },
  ],
  blogPosts: BLOG_POSTS,
  about: {
    tagline: "About Us",
    heading: "Built for calm, comfortable journeys across Bengal",
    paragraph1:
      "Bengal Traveller Hub brings together a thoughtfully maintained fleet of sedans, SUVs, and 7-seater family vehicles for city transfers, airport pickups, and outstation holidays.",
    paragraph2:
      "Whether you are travelling with elderly family members, heading to the hills of North Bengal, or planning a quick coastal weekend, our focus stays simple: clean cars, comfortable seats, and responsive local support.",
    pillarsHeading: "How We Care for Every Trip",
    pillarsDescription:
      "Everything we do is centered on seating comfort, clean interiors, and straightforward booking enquiries.",
    pillars: [
      {
        title: "Curated, Spacious Fleet",
        description:
          "Every vehicle in our lineup—from 5-seater city sedans and electric SUVs to 7-seater family MPVs—is selected for cabin comfort, legroom, and luggage ease.",
      },
      {
        title: "Essential Travel Comfort",
        description:
          "Consistent cooling AC, GPS navigation, Bluetooth connectivity, and clean, well-maintained interiors come standard across every trip.",
      },
      {
        title: "Simple Enquiry-First Service",
        description:
          "No confusing checkout steps or hidden technical jargon. Pick the car that fits your group and send a direct booking enquiry in seconds.",
      },
    ],
    whyChooseTagline: "Why Choose Us",
    whyChooseHeading: "Why Bengal travellers trust us for every road trip",
    whyChooseDescription:
      "From quick Kolkata pickups to multi-day North Bengal hill circuits, we focus on comfort, reliability, and personal service.",
    whyChooseItems: [
      {
        title: "Spotless, Inspected Cabins",
        description:
          "Every sedan, SUV, and 7-seater is sanitized and checked for AC cooling, suspension, and clean interiors before dispatch.",
      },
      {
        title: "Punctual Airport & City Pickups",
        description:
          "Early-morning flights at Kolkata Airport and tight family schedules are tracked carefully so your ride is ready on time.",
      },
      {
        title: "Enquiry-First Transparency",
        description:
          "Confirm vehicle suitability, seating capacity, and route timelines directly with our Kolkata travel desk—no confusing online hoops.",
      },
      {
        title: "Dedicated 7 AM – 10 PM Support",
        description:
          "Need a quick itinerary change or local recommendation mid-trip? Speak directly with our responsive Salt Lake coordinators.",
      },
    ],
  },
  contact: {
    tagline: "Contact Us",
    heading: "Plan your next journey with our travel desk",
    description:
      "Have questions about vehicle seating, luggage space, or custom routes across Bengal? Reach out directly and we'll help you pick the right car.",
    address: "Sector V, Salt Lake, Kolkata 700091, West Bengal",
    phone: "+91 98300 45678",
    email: "bookings@bengaltravellerhub.com",
    supportHours: "Daily, 7:00 AM – 10:00 PM IST",
    mapQuery: "Sector V, Salt Lake, Kolkata 700091, West Bengal",
  },
  policies: {
    privacy: [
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
    ],
    terms: [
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
    ],
    payment: [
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
    ],
  },
  enquiries: [],
  contactMessages: [],
  subscribers: [],
};

const STORAGE_KEY = "bth_site_data_v1";
const DATA_EVENT = "bth-site-data-updated";

export function loadSiteData(): SiteData {
  if (typeof window === "undefined") return DEFAULT_SITE_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_DATA;
    const parsed = JSON.parse(raw) as Partial<SiteData>;
    return {
      ...DEFAULT_SITE_DATA,
      ...parsed,
      about: { ...DEFAULT_SITE_DATA.about, ...(parsed.about ?? {}) },
      contact: { ...DEFAULT_SITE_DATA.contact, ...(parsed.contact ?? {}) },
      policies: { ...DEFAULT_SITE_DATA.policies, ...(parsed.policies ?? {}) },
    };
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

export function saveSiteData(nextData: SiteData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    window.dispatchEvent(new Event(DATA_EVENT));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetSiteData(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(DATA_EVENT));
  } catch {
    // Ignore errors gracefully
  }
}

export function addEnquiryRecord(
  entry: Omit<EnquiryRecord, "createdAt">
): void {
  const current = loadSiteData();
  const next: SiteData = {
    ...current,
    enquiries: [
      { ...entry, createdAt: new Date().toLocaleString() },
      ...current.enquiries,
    ],
  };
  saveSiteData(next);
}

export function addContactMessageRecord(
  entry: Omit<ContactMessageRecord, "createdAt">
): void {
  const current = loadSiteData();
  const next: SiteData = {
    ...current,
    contactMessages: [
      { ...entry, createdAt: new Date().toLocaleString() },
      ...current.contactMessages,
    ],
  };
  saveSiteData(next);
}

export function addSubscriberRecord(
  email: string,
  source: "Footer" | "Blog"
): void {
  const current = loadSiteData();
  const cleanEmail = email.trim().toLowerCase();
  const next: SiteData = {
    ...current,
    subscribers: [
      {
        id: `SUB-${Math.floor(100000 + Math.random() * 900000)}`,
        email: cleanEmail,
        source,
        status: "Subscribed",
        createdAt: new Date().toLocaleString(),
      },
      ...current.subscribers,
    ],
  };
  saveSiteData(next);
}

let cachedRaw: string | null = null;
let cachedSnapshot: SiteData = DEFAULT_SITE_DATA;

function getClientSnapshot(): SiteData {
  if (typeof window === "undefined") return DEFAULT_SITE_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = loadSiteData();
    return cachedSnapshot;
  } catch {
    return DEFAULT_SITE_DATA;
  }
}

function getServerSnapshot(): SiteData {
  return DEFAULT_SITE_DATA;
}

function subscribeSiteData(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(DATA_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(DATA_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useSiteData(): [SiteData, (next: SiteData) => void] {
  const data = useSyncExternalStore(
    subscribeSiteData,
    getClientSnapshot,
    getServerSnapshot
  );

  const updateData = (next: SiteData) => {
    saveSiteData(next);
  };

  return [data, updateData];
}
