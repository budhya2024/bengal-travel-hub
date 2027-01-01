export type FuelType = "Petrol" | "Diesel" | "Electric";
export type TransmissionType = "Automatic" | "Manual";

export interface CarImage {
  src: string;
  alt: string;
  label: string;
}

export interface Car {
  slug: string;
  name: string;
  subtitle: string;
  seatingCapacity: string;
  fuelType: FuelType;
  transmission: TransmissionType;
  keyFeatures: string[];
  allFeatures: string[];
  whyChoose?: { title: string; description: string }[];
  faqs?: { id: string; question: string; answer: string }[];
  description: string;
  images: CarImage[];
  /** Inactive cars stay in admin but are hidden from the public site. */
  isActive?: boolean;
  /** Listed under "Popular Vehicles" in the footer. */
  isPopular?: boolean;
}

export const CARS: Car[] = [
  {
    slug: "toyota-innova-crysta",
    name: "Toyota Innova Crysta",
    subtitle: "Premium Family MPV",
    seatingCapacity: "7 Seater",
    fuelType: "Diesel",
    transmission: "Automatic",
    keyFeatures: ["AC", "GPS", "Bluetooth", "Spacious Interior"],
    allFeatures: [
      "Dual-Zone Automatic AC",
      "GPS Navigation",
      "Bluetooth Audio & Hands-Free",
      "Spacious Interior",
      "Plush Captain Seats",
      "Dedicated Rear AC Vents",
      "USB Charging Ports",
      "Generous Luggage Space",
    ],
    description:
      "Built for effortless family vacations and long-distance hill or highway journeys across Bengal. Enjoy captain-seat comfort, smooth ride quality, and ample room for everyone and their luggage.",
    images: [
      {
        src: "/images/cars/innova-crysta-1.jpg",
        alt: "Toyota Innova Crysta exterior front three-quarter view",
        label: "Exterior View",
      },
      {
        src: "/images/cars/innova-crysta-2.jpg",
        alt: "Toyota Innova Crysta dashboard and spacious cabin interior",
        label: "Spacious Cabin",
      },
      {
        src: "/images/cars/innova-crysta-3.jpg",
        alt: "Toyota Innova Crysta rear three-quarter profile view",
        label: "Rear Profile",
      },
      {
        src: "/images/cars/innova-crysta-4.jpg",
        alt: "Toyota Innova Crysta second-row captain seats with rear AC vents",
        label: "Captain Seats",
      },
      {
        src: "/images/cars/innova-crysta-5.jpg",
        alt: "Toyota Innova Crysta full side profile exterior view",
        label: "Side Profile",
      },
    ],
  },
  {
    slug: "honda-city",
    name: "Honda City",
    subtitle: "Executive Sedan",
    seatingCapacity: "5 Seater",
    fuelType: "Petrol",
    transmission: "Automatic",
    keyFeatures: ["AC", "GPS", "Bluetooth", "Spacious Interior"],
    allFeatures: [
      "Automatic Climate Control AC",
      "GPS Navigation",
      "Bluetooth Connectivity",
      "Spacious Interior",
      "Electric Sunroof",
      "Rear Seat AC Vents",
      "Cruise Control",
      "Plush Rear Legroom",
    ],
    description:
      "A refined executive sedan tailored for smooth Kolkata city transfers, business visits, and relaxed weekend drives to Shantiniketan or Digha with quiet cabin poise.",
    images: [
      {
        src: "/images/cars/honda-city-1.jpg",
        alt: "Honda City pearl white exterior front three-quarter view",
        label: "Exterior View",
      },
      {
        src: "/images/cars/honda-city-2.jpg",
        alt: "Honda City refined dashboard and comfortable interior",
        label: "Interior Cabin",
      },
      {
        src: "/images/cars/honda-city-3.jpg",
        alt: "Honda City front three-quarter showroom angle",
        label: "Front Profile",
      },
      {
        src: "/images/cars/honda-city-4.jpg",
        alt: "Honda City spacious rear passenger seats and legroom",
        label: "Rear Legroom",
      },
      {
        src: "/images/cars/honda-city-5.jpg",
        alt: "Honda City rear three-quarter and side profile exterior view",
        label: "Rear Profile",
      },
    ],
  },
  {
    slug: "mg-zs-ev",
    name: "MG ZS EV",
    subtitle: "Electric Touring SUV",
    seatingCapacity: "5 Seater",
    fuelType: "Electric",
    transmission: "Automatic",
    keyFeatures: ["AC", "GPS", "Bluetooth", "Spacious Interior"],
    allFeatures: [
      "Automatic Climate AC",
      "Built-in GPS Navigation",
      "Bluetooth & Touchscreen",
      "Spacious Interior",
      "Whisper-Quiet Electric Cabin",
      "Panoramic Skyroof",
      "Plush Leatherette Seats",
      "Rear AC Vents & USB Ports",
    ],
    description:
      "Clean, silent, and effortlessly smooth. The MG ZS EV makes city commutes and coastal getaways serene with zero engine noise, panoramic views, and modern connected comfort.",
    images: [
      {
        src: "/images/cars/mg-zs-ev-1.jpg",
        alt: "MG ZS EV white exterior front three-quarter view",
        label: "Exterior View",
      },
      {
        src: "/images/cars/mg-zs-ev-interior.jpg",
        alt: "MG ZS EV modern digital cabin interior",
        label: "Modern Cabin",
      },
      {
        src: "/images/cars/mg-zs-ev-3.jpg",
        alt: "MG ZS EV rear three-quarter profile view",
        label: "Rear Profile",
      },
      {
        src: "/images/cars/mg-zs-ev-4.jpg",
        alt: "MG ZS EV rear leatherette seats and panoramic glass skyroof",
        label: "Panoramic Roof",
      },
      {
        src: "/images/cars/mg-zs-ev-5.jpg",
        alt: "MG ZS EV clean side profile exterior view",
        label: "Side Profile",
      },
    ],
  },
  {
    slug: "toyota-fortuner",
    name: "Toyota Fortuner",
    subtitle: "Flagship Touring SUV",
    seatingCapacity: "7 Seater",
    fuelType: "Diesel",
    transmission: "Manual",
    keyFeatures: ["AC", "GPS", "Bluetooth", "Spacious Interior"],
    allFeatures: [
      "Dual-Zone Climate AC",
      "GPS Navigation",
      "Wireless Bluetooth Audio",
      "Spacious Interior",
      "Three-Row Comfort Seating",
      "Dedicated Rear AC Vents",
      "Premium Sound System",
      "Generous Boot & Cabin Space",
    ],
    description:
      "Commanding presence paired with rugged poise and three-row cabin comfort. Crafted for memorable family road trips across Darjeeling, Dooars, and highway stretches.",
    images: [
      {
        src: "/images/cars/fortuner-1.jpg",
        alt: "Toyota Fortuner white exterior front three-quarter view",
        label: "Exterior View",
      },
      {
        src: "/images/cars/fortuner-2.jpg",
        alt: "Toyota Fortuner ergonomic dashboard and cabin interior",
        label: "Cabin Interior",
      },
      {
        src: "/images/cars/fortuner-3.jpg",
        alt: "Toyota Fortuner bold front grille and showroom profile",
        label: "Front Profile",
      },
      {
        src: "/images/cars/fortuner-4.jpg",
        alt: "Toyota Fortuner second and third-row dark leather seats with rear AC",
        label: "Three-Row Seats",
      },
      {
        src: "/images/cars/fortuner-5.jpg",
        alt: "Toyota Fortuner rear three-quarter exterior view",
        label: "Rear Profile",
      },
    ],
  },
  {
    slug: "maruti-suzuki-ertiga",
    name: "Maruti Suzuki Ertiga",
    subtitle: "Practical Group MPV",
    seatingCapacity: "7 Seater",
    fuelType: "Petrol",
    transmission: "Manual",
    keyFeatures: ["AC", "GPS", "Bluetooth", "Spacious Interior"],
    allFeatures: [
      "Roof-Mounted Rear AC",
      "GPS Navigation",
      "Bluetooth Music System",
      "Spacious Interior",
      "Flexible 7-Seat Cabin",
      "Foldable Third-Row Seats",
      "Multiple Charging Sockets",
      "Wide-Opening Rear Doors",
    ],
    description:
      "A versatile, welcoming 7-seater built for group outings, wedding guest travel, and airport pickups—delivering smooth rides and smart space for everyone onboard.",
    images: [
      {
        src: "/images/cars/ertiga-gx-1.jpg",
        alt: "Maruti Suzuki Ertiga front three-quarter exterior view",
        label: "Exterior View",
      },
      {
        src: "/images/cars/ertiga-2.jpg",
        alt: "Maruti Suzuki Ertiga bright cabin and dashboard view",
        label: "Cabin View",
      },
      {
        src: "/images/cars/ertiga-gx-rear.jpg",
        alt: "Maruti Suzuki Ertiga rear three-quarter profile view",
        label: "Rear Profile",
      },
      {
        src: "/images/cars/ertiga-4.jpg",
        alt: "Maruti Suzuki Ertiga spacious 7-seater second and third-row cabin",
        label: "7-Seat Cabin",
      },
      {
        src: "/images/cars/ertiga-5.jpg",
        alt: "Maruti Suzuki Ertiga full side profile exterior view",
        label: "Side Profile",
      },
    ],
  },
  {
    slug: "hyundai-creta",
    name: "Hyundai Creta",
    subtitle: "Signature Urban SUV",
    seatingCapacity: "5 Seater",
    fuelType: "Petrol",
    transmission: "Automatic",
    keyFeatures: ["AC", "GPS", "Bluetooth", "Spacious Interior"],
    allFeatures: [
      "Automatic Climate AC",
      "GPS Navigation",
      "Bluetooth & Voice Audio",
      "Spacious Interior",
      "Panoramic Sunroof",
      "Plush Two-Tone Upholstery",
      "Rear AC Vents & USB Ports",
      "Comfortable Rear Bench",
    ],
    description:
      "Stylish, elevated, and wonderfully comfortable for five. The Hyundai Creta blends smooth urban handling with highway poise for effortless weekend escapes.",
    images: [
      {
        src: "/images/cars/creta-1.jpg",
        alt: "Hyundai Creta white exterior front three-quarter view",
        label: "Exterior View",
      },
      {
        src: "/images/cars/creta-2.jpg",
        alt: "Hyundai Creta refined two-tone interior cabin",
        label: "Interior Cabin",
      },
      {
        src: "/images/cars/creta-rear-seats.jpg",
        alt: "Hyundai Creta spacious rear passenger seating",
        label: "Rear Seating",
      },
      {
        src: "/images/cars/creta-4.jpg",
        alt: "Hyundai Creta rear three-quarter exterior view",
        label: "Rear Profile",
      },
      {
        src: "/images/cars/creta-5.jpg",
        alt: "Hyundai Creta panoramic sunroof and bright two-tone cabin",
        label: "Sunroof & Cabin",
      },
    ],
  },
];

export function getCarBySlug(slug: string): Car | undefined {
  return CARS.find((car) => car.slug === slug);
}
