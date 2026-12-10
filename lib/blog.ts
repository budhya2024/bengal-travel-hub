export interface BlogPost {
  slug: string;
  title: string;
  category: string;
  publishedAt: string;
  readTime: string;
  excerpt: string;
  tags?: string[];
  metaTitle?: string;
  metaDescription?: string;
  status?: "Published" | "Draft";
  image: {
    src: string;
    alt: string;
  };
  sections: {
    heading?: string;
    paragraphs: string[];
  }[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "darjeeling-dooars-7-seater-guide",
    title: "Darjeeling & Dooars by Car: Choosing a Comfortable 7-Seater",
    category: "Hill Travel",
    publishedAt: "November 18, 2026",
    readTime: "4 min read",
    excerpt:
      "Planning a misty escape through Kurseong, Darjeeling, or Gorumara? Here is how cabin space, captain seats, and dual-zone AC make mountain drives effortless.",
    image: {
      src: "/images/blog/darjeeling-hills.jpg",
      alt: "Misty tea gardens in the Darjeeling hills of West Bengal",
    },
    sections: [
      {
        paragraphs: [
          "Winding hill roads from Siliguri up to Kurseong, Darjeeling, or Kalimpong reward travellers with tea-garden panoramas at every turn. When you are travelling with family or a group of friends, comfort inside the cabin shapes the entire trip.",
          "Choosing a dedicated 7-seater like the Toyota Innova Crysta or Toyota Fortuner gives every passenger supportive seating, generous legroom, and separate luggage space for winter jackets and camera gear.",
        ],
      },
      {
        heading: "What Matters Most on Mountain Routes",
        paragraphs: [
          "Look for vehicles with dedicated rear AC vents for warm valley stretches, comfortable second-row seating, and built-in GPS navigation so route planning stays smooth even when mist rolls across the hills.",
          "For larger families seeking a practical, easy-going group MPV for foothills and plains transfers, the Maruti Suzuki Ertiga also offers a flexible three-row layout with wide-opening doors.",
        ],
      },
    ],
  },
  {
    slug: "weekend-coastal-drives-from-kolkata",
    title: "Weekend Drives from Kolkata: Digha, Mandarmani & Coastal Retreats",
    category: "Road Trips",
    publishedAt: "November 04, 2026",
    readTime: "3 min read",
    excerpt:
      "Early-morning highway starts, breezy seafront walks, and the best 5-seater sedans and SUVs for an unhurried coastal weekend from Kolkata.",
    image: {
      src: "/images/blog/digha-coast.jpg",
      alt: "Scenic seaside promenade along the Digha coast in West Bengal",
    },
    sections: [
      {
        paragraphs: [
          "A coastal break to Digha, Tajpur, or Mandarmani remains one of Bengal's easiest weekend escapes. Leaving Kolkata shortly after sunrise lets you breeze past city traffic and reach the seafront in time for lunch.",
          "For couples or families of four to five, an automatic sedan like the Honda City or a raised urban SUV such as the Hyundai Creta keeps the four-hour highway drive quiet and relaxed.",
        ],
      },
      {
        heading: "Packing Light & Riding Smooth",
        paragraphs: [
          "Automatic climate control, Bluetooth audio for your road-trip playlist, and plush rear legroom turn highway miles into part of the holiday itself.",
          "If you prefer whisper-quiet cabin travel for shorter coastal or suburban getaways, the electric MG ZS EV offers smooth acceleration with zero engine noise.",
        ],
      },
    ],
  },
  {
    slug: "smooth-kolkata-airport-city-rides",
    title: "Smooth Airport Transfers & Heritage Rides Across Kolkata",
    category: "City Travel",
    publishedAt: "October 22, 2026",
    readTime: "3 min read",
    excerpt:
      "From early-morning airport pickups to unhurried heritage circuits around Victoria Memorial and Park Street, pick the right cabin for city comfort.",
    image: {
      src: "/images/blog/kolkata-heritage.jpg",
      alt: "Victoria Memorial in Kolkata under a clear blue sky",
    },
    sections: [
      {
        paragraphs: [
          "Navigating Kolkata—whether welcoming visiting relatives at Netaji Subhas Chandra Bose International Airport or spending a full day exploring South Kolkata, Park Street, and Victoria Memorial—is far easier in a clean, spacious car.",
          "Executive sedans like the Honda City handle tight city boulevards effortlessly while still offering generous boot room for suitcases and rear-seat comfort between stops.",
        ],
      },
      {
        heading: "Travelling with Family or Elderly Guests",
        paragraphs: [
          "When picking up elders or travelling as a multi-generation group, higher step-in SUVs or 7-seater MPVs make getting in and out noticeably easier, with rear AC vents keeping everyone cool during humid afternoons.",
        ],
      },
    ],
  },
  {
    slug: "dooars-forest-trails-travel-tips",
    title: "Exploring Dooars Forest Trails: Preparing for North Bengal Drives",
    category: "Travel Guide",
    publishedAt: "October 09, 2026",
    readTime: "4 min read",
    excerpt:
      "Forest canopies, river bridges, and quiet tea-estate roads—how to plan your Dooars itinerary and choose a reliable SUV for multi-stop touring.",
    image: {
      src: "/images/blog/dooars-forest.jpg",
      alt: "Tree-lined forest road in Gorumara and the Dooars region of North Bengal",
    },
    sections: [
      {
        paragraphs: [
          "Stretching from the Teesta riverbanks past Gorumara, Lataguri, and Jaldapara, the Dooars region is best experienced slowly by road. Morning drives beneath tall sal trees and evening stops by tea estates make a comfortable vehicle indispensable.",
          "An SUV like the Toyota Fortuner or Toyota Innova Crysta gives passengers elevated visibility over forest edges and calm suspension over rural stretches.",
        ],
      },
      {
        heading: "Plan Multi-Stop Days Without Rush",
        paragraphs: [
          "Keep GPS navigation handy, pack light daypacks in the rear cabin, and allow extra time between forest zones so every scenic detour feels unhurried.",
        ],
      },
    ],
  },
  {
    slug: "shantiniketan-electric-suv-weekend",
    title: "Shantiniketan Weekend in an Electric SUV: Quiet Highway Comfort",
    category: "Road Trips",
    publishedAt: "September 26, 2026",
    readTime: "3 min read",
    excerpt:
      "Leave the city clamor behind on a calm NH19 highway drive toward Bolpur, red-earth trails, and leafy campus avenues.",
    image: {
      src: "/images/cars/mg-zs-ev-1.jpg",
      alt: "White MG ZS EV electric SUV ready for a quiet highway trip",
    },
    sections: [
      {
        paragraphs: [
          "A weekend getaway from Kolkata to Shantiniketan rewards unhurried pacing. Smooth national highway stretches transition into red-soil lanes around Sonajhuri forest and Bolpur craft markets.",
          "Driving in a quiet electric cabin such as the MG ZS EV minimizes highway fatigue so families arrive refreshed for morning music walks and artisan visits.",
        ],
      },
      {
        heading: "Smooth Cabin Comfort for Five",
        paragraphs: [
          "Panoramic roof views, automatic climate cooling, and supportive rear seating keep both short hops and full-day excursions effortless for kids and elders alike.",
        ],
      },
    ],
  },
  {
    slug: "kalimpong-lava-7-seater-itinerary",
    title: "Kalimpong & Lava Hill Route: Packing for a 7-Seater Family Tour",
    category: "Hill Travel",
    publishedAt: "September 10, 2026",
    readTime: "4 min read",
    excerpt:
      "Quiet monastery ridges, misty pine forests, and practical seating and luggage planning for multi-generation hill drives.",
    image: {
      src: "/images/cars/innova-crysta-1.jpg",
      alt: "Toyota Innova Crysta MPV prepared for a North Bengal mountain trip",
    },
    sections: [
      {
        paragraphs: [
          "East of Darjeeling across the Teesta valley, Kalimpong, Delo Hill, and Lava offer calmer viewpoints and scenic oak forests. Longer stretches between sights make a genuinely comfortable interior essential.",
          "With a 7-seater like the Toyota Innova Crysta or Maruti Suzuki Ertiga, passengers enjoy upright shoulder support, rear AC vents for lower valleys, and smart boot space for layered luggage.",
        ],
      },
      {
        heading: "Packing Smarter for Mountain Ridges",
        paragraphs: [
          "Use compact duffel bags instead of rigid oversized trunks so flexible third-row cargo capacity accommodates everyone comfortably throughout the circuit.",
        ],
      },
    ],
  },
];

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}
