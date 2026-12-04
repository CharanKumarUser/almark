export type BusinessStatus = "PENDING" | "APPROVED" | "REJECTED";
export type BusinessPlanType = "FREE" | "BASIC" | "PREMIUM";

export interface BusinessRecord {
  id: number;
  name: string;
  slug: string;
  ownerId?: string | null;
  profileType?: string;
  category: string;
  subcategory?: string | null;
  state?: string | null;
  city: string;
  area: string;
  address: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  description: string;
  rating: number;
  imageUrl: string;
  openingTime: string;
  closingTime: string;
  services: string[];
  skills?: string[];
  specialization?: string | null;
  functionalArea?: string | null;
  industry?: string | null;
  tags?: string[];
  experienceYears?: number | null;
  verificationStatus?: string;
  sourceType?: string;
  importedAt?: string | null;
  resumeTitle?: string | null;
  contactPerson?: string | null;
  featured?: boolean;
  reviewCount?: number;
  gallery?: string[];
  createdAt?: string;
  status?: BusinessStatus;
  approvedAt?: string;
  rejectedAt?: string;
  rejectionReason?: string | null;
  planType?: BusinessPlanType;
}

export const businesses: BusinessRecord[] = [
  {
    id: 1,
    name: "Allmark Bistro",
    slug: "allmark-bistro",
    category: "Food & Restaurants",
    subcategory: "Restaurants",
    city: "Bengaluru",
    area: "Indiranagar",
    address: "12 CMH Road, Indiranagar, Bengaluru",
    phone: "+91 98765 41001",
    description:
      "A lively neighbourhood bistro known for modern comfort food, group dinners, and reliable takeaway service.",
    rating: 4.7,
    imageUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
    openingTime: "11:00 AM",
    closingTime: "11:00 PM",
    services: ["Dine-in", "Takeaway", "Family Seating", "Weekend Brunch"],
    featured: true,
    reviewCount: 324,
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 2,
    name: "Blue Tokri Corner",
    slug: "blue-tokri-corner",
    category: "Food & Restaurants",
    subcategory: "Cafes",
    city: "Bengaluru",
    area: "Koramangala",
    address: "8th Block, Koramangala, Bengaluru",
    phone: "+91 98765 41002",
    description:
      "A work-friendly cafe with specialty coffee, breakfast plates, and comfortable corners for meetings.",
    rating: 4.6,
    imageUrl:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
    openingTime: "8:00 AM",
    closingTime: "10:30 PM",
    services: ["Coffee", "Breakfast", "Wi-Fi", "Remote Work Seating"],
    featured: true,
    reviewCount: 281,
    gallery: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1453614512568-c4024d13c247?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 3,
    name: "Verve Salon Studio",
    slug: "verve-salon-studio",
    category: "Beauty, Fitness & Sports",
    subcategory: "Beauty Salons",
    city: "Mumbai",
    area: "Juhu",
    address: "Palm Court, Juhu Tara Road, Mumbai",
    phone: "+91 98765 41003",
    description:
      "A premium salon for hair, skin, and bridal packages with a polished consultation-led experience.",
    rating: 4.8,
    imageUrl:
      "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80",
    openingTime: "10:00 AM",
    closingTime: "8:30 PM",
    services: ["Hair Styling", "Skin Care", "Bridal Makeup", "Appointments"],
    featured: true,
    reviewCount: 356,
    gallery: [
      "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 4,
    name: "Pulse Peak Fitness",
    slug: "pulse-peak-fitness",
    category: "Beauty, Fitness & Sports",
    subcategory: "Gyms & Fitness Centres",
    city: "Navi Mumbai",
    area: "Vashi",
    address: "Sector 17, Vashi, Navi Mumbai",
    phone: "+91 98765 41004",
    description:
      "A coaching-focused fitness studio with strength training, assessments, and small group sessions.",
    rating: 4.9,
    imageUrl:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
    openingTime: "6:00 AM",
    closingTime: "10:00 PM",
    services: ["Gym", "Personal Training", "Group Classes", "Nutrition Plans"],
    reviewCount: 198,
    gallery: [
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 5,
    name: "Lotus Signature Clinic",
    slug: "lotus-signature-clinic",
    category: "Health & Medical",
    subcategory: "Clinics",
    city: "Thane",
    area: "Hiranandani Estate",
    address: "Arcadia Medical Tower, Hiranandani Estate, Thane",
    phone: "+91 98765 41005",
    description:
      "A modern clinic offering dermatology and wellness consultations with structured appointment support.",
    rating: 4.7,
    imageUrl:
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=80",
    openingTime: "9:00 AM",
    closingTime: "7:00 PM",
    services: ["Consultation", "Wellness Care", "Follow-up Support", "Digital Reports"],
    reviewCount: 147,
    gallery: [
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 6,
    name: "Bricklane Interiors",
    slug: "bricklane-interiors",
    category: "Real Estate",
    subcategory: "Interior Designers",
    city: "Bengaluru",
    area: "Sadashivanagar",
    address: "Upper Palace Orchards, Sadashivanagar, Bengaluru",
    phone: "+91 98765 41006",
    description:
      "A turnkey interior design studio with modular planning, home consultations, and project execution.",
    rating: 4.5,
    imageUrl:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    openingTime: "10:00 AM",
    closingTime: "6:30 PM",
    services: ["Interior Design", "Turnkey Projects", "Site Visits", "3D Planning"],
    featured: true,
    reviewCount: 119,
    gallery: [
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 7,
    name: "Paper Lantern Cafe",
    slug: "paper-lantern-cafe",
    category: "Food & Restaurants",
    subcategory: "Cafes",
    city: "Pune",
    area: "Koregaon Park",
    address: "Lane 7, Koregaon Park, Pune",
    phone: "+91 98765 41007",
    description:
      "A calm brunch cafe with bakery favourites, soft interiors, and a repeat neighbourhood crowd.",
    rating: 4.5,
    imageUrl:
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
    openingTime: "8:30 AM",
    closingTime: "9:30 PM",
    services: ["Bakery", "Brunch", "Coffee", "Outdoor Seating"],
    reviewCount: 232,
    gallery: [
      "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 8,
    name: "Tutor's Nest Academy",
    slug: "tutors-nest-academy",
    category: "Education",
    subcategory: "Coaching Centres",
    city: "Hyderabad",
    area: "Madhapur",
    address: "Ayyappa Society Main Road, Madhapur, Hyderabad",
    phone: "+91 98765 41008",
    description:
      "A focused coaching centre for school tuition, entrance prep, and small-batch mentoring.",
    rating: 4.4,
    imageUrl:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
    openingTime: "7:00 AM",
    closingTime: "8:00 PM",
    services: ["School Tuition", "Exam Prep", "Small Batches", "Mentor Support"],
    reviewCount: 164,
    gallery: [
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 9,
    name: "DriveMint Auto Care",
    slug: "drivemint-auto-care",
    category: "Automobiles & Two Wheelers",
    subcategory: "Car Repair & Services",
    city: "Hyderabad",
    area: "Gachibowli",
    address: "Financial District Service Lane, Gachibowli, Hyderabad",
    phone: "+91 98765 41009",
    description:
      "A clean and dependable garage for detailing, routine service, and doorstep pickup requests.",
    rating: 4.6,
    imageUrl:
      "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
    openingTime: "9:00 AM",
    closingTime: "8:00 PM",
    services: ["Car Service", "Detailing", "Pickup & Drop", "Diagnostics"],
    reviewCount: 141,
    gallery: [
      "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 10,
    name: "Harbor View Stay",
    slug: "harbor-view-stay",
    category: "Accommodation",
    subcategory: "Hotels",
    city: "Mumbai",
    area: "Colaba",
    address: "Arthur Bunder Road, Colaba, Mumbai",
    phone: "+91 98765 41010",
    description:
      "A boutique stay for business and leisure travellers looking for quick booking support and central access.",
    rating: 4.6,
    imageUrl:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
    openingTime: "12:00 AM",
    closingTime: "11:59 PM",
    services: ["Room Booking", "Breakfast", "Airport Pickup", "Business Stay"],
    featured: true,
    reviewCount: 209,
    gallery: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 11,
    name: "GreenFork Caterers",
    slug: "greenfork-caterers",
    category: "Food & Restaurants",
    subcategory: "Caterers",
    city: "Pune",
    area: "Baner",
    address: "High Street Commercial Hub, Baner, Pune",
    phone: "+91 98765 41011",
    description:
      "A reliable catering team for office events, home functions, and custom menu planning.",
    rating: 4.3,
    imageUrl:
      "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=80",
    openingTime: "9:30 AM",
    closingTime: "7:30 PM",
    services: ["Event Catering", "Custom Menus", "Corporate Lunches", "Bulk Orders"],
    reviewCount: 98,
    gallery: [
      "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80",
    ],
  },
  {
    id: 12,
    name: "Glowbay Dental Care",
    slug: "glowbay-dental-care",
    category: "Health & Medical",
    subcategory: "Dentists",
    city: "Bengaluru",
    area: "Whitefield",
    address: "Graphite India Road, Whitefield, Bengaluru",
    phone: "+91 98765 41012",
    description:
      "A patient-friendly dental clinic with consultation-first care, hygiene focus, and appointment reminders.",
    rating: 4.8,
    imageUrl:
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80",
    openingTime: "9:00 AM",
    closingTime: "8:00 PM",
    services: ["Dental Consultation", "Routine Cleaning", "Aligners", "Emergency Visits"],
    reviewCount: 187,
    gallery: [
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=80",
    ],
  },
];
