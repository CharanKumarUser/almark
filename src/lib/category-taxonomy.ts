export interface CategoryDefinition {
  name: string;
  slug: string;
  description: string;
  subcategories: string[];
}

export interface CityDefinition {
  label: string;
  slug: string;
  matches: string[];
}

export interface ResolvedCategoryValue {
  category: string;
  subcategory: string | null;
}

export interface DirectoryExplorerItem {
  label: string;
  slug: string;
  kind: "category" | "service";
  categoryName: string;
  subcategoryName?: string | null;
  profileTypeName?: string | null;
  description: string;
}

export interface DirectoryRouteContext {
  slug: string;
  kind: "category" | "service";
  displayName: string;
  categoryName: string;
  subcategoryName: string | null;
  profileTypeName?: string | null;
  description: string;
}

function slugifySegment(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function normalize(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase();
}

export const categoryDefinitions: CategoryDefinition[] = [
  {
    name: "Accommodation",
    slug: "accommodation",
    description: "Places to stay, host visitors, or plan longer work and family trips.",
    subcategories: [
      "Hotels",
      "Resorts",
      "Service Apartments",
      "Homestays",
      "Hostels",
      "Lodges",
      "Guest Houses",
      "Villas & Vacation Homes",
    ],
  },
  {
    name: "Astrology",
    slug: "astrology",
    description: "Consultants for astrology, spiritual guidance, and life-event planning.",
    subcategories: [
      "Astrologers",
      "Numerologists",
      "Vastu Consultants",
      "Tarot Readers",
      "Palmists",
      "Horoscope Services",
    ],
  },
  {
    name: "Automobiles & Two Wheelers",
    slug: "automobiles-and-two-wheelers",
    description: "Vehicle sales, repairs, accessories, and on-road support for cars and bikes.",
    subcategories: [
      "Car Repair & Services",
      "Bike Repair & Services",
      "Car Dealers",
      "Bike Dealers",
      "Auto Spare Parts",
      "Tyre Dealers",
      "Car Accessories",
      "Driving Schools",
      "Car Rentals",
    ],
  },
  {
    name: "Beauty, Fitness & Sports",
    slug: "beauty-fitness-and-sports",
    description: "Self-care, training, wellness, and performance-focused local businesses.",
    subcategories: [
      "Beauty Salons",
      "Spas",
      "Makeup Artists",
      "Gyms & Fitness Centres",
      "Yoga Classes",
      "Zumba Classes",
      "Sports Academies",
      "Personal Trainers",
      "Swimming Coaches",
    ],
  },
  {
    name: "Business & Legal",
    slug: "business-and-legal",
    description: "Support services that help firms launch, comply, and operate smoothly.",
    subcategories: [
      "Advocates",
      "Company Registration Consultants",
      "Trademark Consultants",
      "Notary Services",
      "Compliance Consultants",
      "Documentation Services",
      "Legal Advisors",
    ],
  },
  {
    name: "Education",
    slug: "education",
    description: "Schools, coaching, skill-building, and learning support for every stage.",
    subcategories: [
      "Schools",
      "Colleges",
      "Coaching Centres",
      "Tutorials",
      "Computer Training",
      "Spoken English Classes",
      "Play Schools",
      "Tuition Centres",
      "Test Preparation Institutes",
      "Skill Development Centres",
    ],
  },
  {
    name: "Events & Weddings",
    slug: "events-and-weddings",
    description: "Vendors for weddings, celebrations, launches, and memorable live moments.",
    subcategories: [
      "Wedding Photographers",
      "Wedding Planners",
      "Event Decorators",
      "Wedding Venues",
      "Bridal Makeup Artists",
      "Mehendi Artists",
      "DJs & Music Bands",
      "Invitation Designers",
      "Event Anchors",
    ],
  },
  {
    name: "Food & Restaurants",
    slug: "food-and-restaurants",
    description: "Dining, quick bites, bakery finds, and food vendors people come back to.",
    subcategories: [
      "Restaurants",
      "Cafes",
      "Bakeries",
      "Sweet Shops",
      "Fast Food",
      "Caterers",
      "Cloud Kitchens",
      "Juice & Shake Shops",
      "Tiffin Services",
    ],
  },
  {
    name: "Health & Medical",
    slug: "health-and-medical",
    description: "Healthcare discovery for consultations, treatment, diagnosis, and medicine.",
    subcategories: [
      "Hospitals",
      "Clinics",
      "Dentists",
      "Dermatologists",
      "Ayurvedic Doctors",
      "Homeopathic Doctors",
      "Diagnostic Centres",
      "Pathology Labs",
      "Physiotherapists",
      "Eye Clinics",
      "Medical Stores",
      "Paediatricians",
      "Orthopaedic Doctors",
    ],
  },
  {
    name: "Home Services",
    slug: "home-services",
    description: "Repair, maintenance, setup, and home-improvement services with high intent.",
    subcategories: [
      "Plumbers",
      "Electricians",
      "AC Repair Services",
      "Appliance Repair",
      "Packers and Movers",
      "Cleaning Services",
      "Pest Control",
      "Carpenters",
      "Painters",
      "RO Repair",
      "CCTV Installation",
      "Sofa Cleaning",
      "Water Tank Cleaning",
    ],
  },
  {
    name: "Transportation & Shipping",
    slug: "transportation-and-shipping",
    description: "Logistics, transport, and movement services for personal and business needs.",
    subcategories: [
      "Cargo Services",
      "Courier Services",
      "Logistics Companies",
      "Bike Transport Services",
      "Car Transport Services",
      "Freight Forwarders",
      "Warehousing Services",
      "Bus Operators",
      "Truck Transport",
    ],
  },
  {
    name: "Travel",
    slug: "travel",
    description: "Trip planning, holiday support, bookings, and destination specialists.",
    subcategories: [
      "Travel Agencies",
      "Tour Operators",
      "Visa Consultants",
      "Passport Agents",
      "Hotel Booking Agents",
      "Holiday Packages",
      "Cab Booking Services",
      "Trek & Adventure Planners",
    ],
  },
  {
    name: "Building & Construction",
    slug: "building-and-construction",
    description: "Materials, contractors, and build-stage partners for property projects.",
    subcategories: [
      "Cement Dealers",
      "Steel Suppliers",
      "Building Material Suppliers",
      "Civil Contractors",
      "Architects",
      "Roofing Contractors",
      "Ready Mix Concrete Suppliers",
      "Tiles & Sanitary Ware Dealers",
    ],
  },
  {
    name: "Real Estate",
    slug: "real-estate",
    description: "Property-focused discovery for buying, renting, building, and planning spaces.",
    subcategories: [
      "Real Estate Agents",
      "Property Dealers",
      "Estate Agents For Land",
      "Apartments",
      "Villas",
      "Independent Houses",
      "Commercial Property",
      "Rental Property",
      "Paying Guest Accommodation",
      "Property Consultants",
      "Builders & Developers",
      "Interior Designers",
      "Construction Contractors",
      "Land Surveyors",
    ],
  },
  {
    name: "Loans & Finance",
    slug: "loans-and-finance",
    description: "Local experts for loans, taxation, insurance, and financial planning.",
    subcategories: [
      "Personal Loan Agents",
      "Home Loan Agents",
      "Business Loan Agents",
      "Car Loan Agents",
      "Gold Loan Agents",
      "Loan Consultants",
      "Finance Companies",
      "Insurance Agents",
      "Tax Consultants",
      "Chartered Accountants",
      "GST Consultants",
      "Investment Consultants",
    ],
  },
  {
    name: "Electronics",
    slug: "electronics",
    description: "Shops and service providers for gadgets, repairs, and appliances.",
    subcategories: [
      "Mobile Stores",
      "Laptop Stores",
      "TV Repair Services",
      "Mobile Repair Services",
      "Computer Repair Services",
      "Home Appliance Stores",
      "Electronic Component Dealers",
      "Inverter & Battery Dealers",
    ],
  },
  {
    name: "B2B Services",
    slug: "b2b-services",
    description: "Growth, operations, and outsourced support services for businesses.",
    subcategories: [
      "Digital Marketing Agencies",
      "SEO Services",
      "Website Designers",
      "Printing Services",
      "Bulk SMS Services",
      "Corporate Event Services",
      "HR Outsourcing",
      "Accounting Outsourcing",
      "Business Consultants",
    ],
  },
  {
    name: "Agriculture",
    slug: "agriculture",
    description: "Farm inputs, advisory, and supply chain services for agri businesses.",
    subcategories: [
      "Seeds Dealers",
      "Fertilizer Dealers",
      "Pesticide Dealers",
      "Farm Equipment Suppliers",
      "Drip Irrigation Services",
      "Dairy Feed Suppliers",
      "Agriculture Consultants",
    ],
  },
  {
    name: "Industrial & Machinery",
    slug: "industrial-and-machinery",
    description: "Industrial procurement and machinery sourcing for workshops and factories.",
    subcategories: [
      "Industrial Machinery Dealers",
      "Generator Dealers",
      "Welding Equipment Suppliers",
      "Material Handling Equipment",
      "Air Compressor Dealers",
      "CNC Machine Suppliers",
      "Industrial Automation Services",
    ],
  },
  {
    name: "Office & School Supplies",
    slug: "office-and-school-supplies",
    description: "Everyday essentials for offices, classrooms, labs, and campus operations.",
    subcategories: [
      "Stationery Stores",
      "Office Furniture Dealers",
      "Printer Suppliers",
      "School Uniform Dealers",
      "Lab Equipment Suppliers",
      "School Book Suppliers",
      "Whiteboard & Noticeboard Suppliers",
    ],
  },
  {
    name: "Security & Protection",
    slug: "security-and-protection",
    description: "Security staffing, surveillance, and safety systems for sites and teams.",
    subcategories: [
      "Security Guard Services",
      "Fire Safety Equipment",
      "Biometric Systems",
      "Access Control Systems",
      "Alarm Systems",
      "Bodyguard Services",
      "Surveillance Camera Dealers",
    ],
  },
  {
    name: "Housekeeping & Facility Management",
    slug: "housekeeping-and-facility-management",
    description: "Managed operations services for residential communities and workplaces.",
    subcategories: [
      "Housekeeping Services",
      "Facility Management Companies",
      "Janitorial Services",
      "Office Cleaning",
      "Waste Management Services",
      "Manpower Supply",
      "Sanitization Services",
    ],
  },
  {
    name: "Government Services",
    slug: "government-services",
    description: "Access points and support businesses for paperwork and civic workflows.",
    subcategories: [
      "Passport Services",
      "PAN Card Services",
      "Aadhaar Update Centres",
      "E-Seva Centres",
      "Registration Consultants",
      "Utility Bill Assistance",
      "Municipal Service Agents",
    ],
  },
  {
    name: "Personal Care",
    slug: "personal-care",
    description: "Individual care, grooming, tailoring, and lifestyle support services.",
    subcategories: [
      "Tailors",
      "Laundry Services",
      "Dry Cleaners",
      "Massage Therapists",
      "Personal Stylists",
      "Nutrition Consultants",
      "Wellness Coaches",
    ],
  },
  {
    name: "Pets & Supplies",
    slug: "pets-and-supplies",
    description: "Pet healthcare, food, grooming, and stay support for animal lovers.",
    subcategories: [
      "Pet Shops",
      "Veterinary Clinics",
      "Pet Grooming",
      "Dog Training",
      "Pet Boarding",
      "Pet Food Suppliers",
    ],
  },
  {
    name: "Jobs & Placement",
    slug: "jobs-and-placement",
    description: "Employment support for companies and job seekers across industries.",
    subcategories: [
      "Recruitment Agencies",
      "Manpower Agencies",
      "Overseas Placement Services",
      "Domestic Help Agencies",
      "Driver Placement Services",
      "IT Job Consultants",
      "Resume Writing Services",
    ],
  },
  {
    name: "Entertainment",
    slug: "entertainment",
    description: "Leisure, parties, classes, and local experiences worth booking.",
    subcategories: [
      "Gaming Zones",
      "Movie Theatres",
      "Music Classes",
      "Dance Classes",
      "Party Halls",
      "Kids Play Zones",
      "Live Bands",
      "Art Workshops",
    ],
  },
  {
    name: "Banking",
    slug: "banking",
    description: "Banking, insurance, finance, and investment-oriented professional discovery.",
    subcategories: [
      "Retail Banking",
      "Corporate Banking",
      "Insurance Advisors",
      "Investment Services",
      "Financial Operations",
    ],
  },
  {
    name: "Media Planning",
    slug: "media-planning",
    description: "Media planning, brand strategy, campaign operations, and advertising support roles.",
    subcategories: [
      "Media Planners",
      "Brand Strategists",
      "Campaign Coordinators",
      "Advertising Specialists",
      "Marketing Analysts",
    ],
  },
  {
    name: "Entertainment / Media",
    slug: "entertainment-media",
    description: "Entertainment, creative media, and communications-focused discovery.",
    subcategories: [
      "Media Executives",
      "Creative Coordinators",
      "Event Promotions",
      "Production Support",
      "Content Operations",
    ],
  },
  {
    name: "Teaching / Education",
    slug: "teaching-education",
    description: "Teaching, academic, and education-support profiles across schools and institutions.",
    subcategories: [
      "Teachers",
      "Lecturers",
      "Professors",
      "Academic Coordinators",
      "Education Support",
    ],
  },
  {
    name: "NGO / Social Services",
    slug: "ngo-social-services",
    description: "Social service and NGO-oriented profiles focused on community support and development.",
    subcategories: [
      "NGO Field Staff",
      "Community Coordinators",
      "Social Service Officers",
      "Program Associates",
      "Development Support",
    ],
  },
  {
    name: "Export / Import",
    slug: "export-import",
    description: "Freight, logistics, documentation, and international trade support profiles.",
    subcategories: [
      "Export Executives",
      "Import Coordinators",
      "Logistics Support",
      "Freight Operations",
      "Shipping Documentation",
    ],
  },
  {
    name: "Printing / Packaging",
    slug: "printing-packaging",
    description: "Printing, production, packaging, and pre-press operations professionals.",
    subcategories: [
      "Print Production",
      "Packaging Operations",
      "Prepress Specialists",
      "Label Printing",
      "Quality Packaging",
    ],
  },
  {
    name: "Top Management",
    slug: "top-management",
    description: "Leadership and senior management profiles across strategy, operations, and business growth.",
    subcategories: [
      "General Management",
      "Business Heads",
      "Operations Leadership",
      "Strategy Leadership",
      "Executive Management",
    ],
  },
  {
    name: "Freelancers",
    slug: "freelancers",
    description: "Independent professionals available for consulting, execution, design, and project work.",
    subcategories: [
      "Business Freelancers",
      "Design Freelancers",
      "Technical Freelancers",
      "Marketing Freelancers",
      "Operations Freelancers",
    ],
  },
  {
    name: "Consultants",
    slug: "consultants",
    description: "Specialist advisors across business, compliance, finance, operations, and growth.",
    subcategories: [
      "Business Consultants",
      "Financial Consultants",
      "Operations Consultants",
      "Technology Consultants",
      "Strategy Consultants",
    ],
  },
  {
    name: "Engineers",
    slug: "engineers",
    description: "Engineering professionals and technical specialists for infrastructure, projects, and industrial work.",
    subcategories: [
      "Civil Engineers",
      "Mechanical Engineers",
      "Electrical Engineers",
      "Project Engineers",
      "Site Engineers",
    ],
  },
  {
    name: "NGOs",
    slug: "ngos",
    description: "Social impact organizations and NGO-led services focused on communities, education, and development.",
    subcategories: [
      "Community NGOs",
      "Education NGOs",
      "Healthcare NGOs",
      "Social Service Organizations",
      "Foundations",
    ],
  },
  {
    name: "Services",
    slug: "services",
    description: "General service providers and specialist delivery-focused profiles across industries.",
    subcategories: [
      "Business Services",
      "Field Services",
      "Administrative Services",
      "Technical Services",
      "Support Services",
    ],
  },
  {
    name: "Contractors",
    slug: "contractors",
    description: "Execution-focused contractors for civil, construction, maintenance, and project delivery work.",
    subcategories: [
      "Civil Contractors",
      "Execution Contractors",
      "Maintenance Contractors",
      "Project Contractors",
      "Site Contractors",
    ],
  },
  {
    name: "Agencies",
    slug: "agencies",
    description: "Agencies handling creative, recruitment, media, digital, and specialist managed services.",
    subcategories: [
      "Creative Agencies",
      "Recruitment Agencies",
      "Digital Agencies",
      "Media Agencies",
      "Specialist Service Agencies",
    ],
  },
];

export const categoryNames = categoryDefinitions.map((category) => category.name);

export const popularCityDefinitions: CityDefinition[] = [
  { label: "Bangalore", slug: "bangalore", matches: ["Bangalore", "Bengaluru"] },
  { label: "Mumbai", slug: "mumbai", matches: ["Mumbai"] },
  { label: "Chennai", slug: "chennai", matches: ["Chennai"] },
  { label: "Delhi", slug: "delhi", matches: ["Delhi", "New Delhi", "NCT of Delhi"] },
  { label: "Hyderabad", slug: "hyderabad", matches: ["Hyderabad"] },
  { label: "Pune", slug: "pune", matches: ["Pune"] },
  { label: "Ahmedabad", slug: "ahmedabad", matches: ["Ahmedabad"] },
  { label: "Lucknow", slug: "lucknow", matches: ["Lucknow"] },
  { label: "Jaipur", slug: "jaipur", matches: ["Jaipur"] },
  { label: "Indore", slug: "indore", matches: ["Indore"] },
  { label: "Kochi", slug: "kochi", matches: ["Kochi", "Cochin"] },
  { label: "Kolkata", slug: "kolkata", matches: ["Kolkata", "Calcutta"] },
  { label: "Mysore", slug: "mysore", matches: ["Mysore", "Mysuru"] },
  { label: "Noida", slug: "noida", matches: ["Noida"] },
  { label: "Chandigarh", slug: "chandigarh", matches: ["Chandigarh"] },
  { label: "Andhra Pradesh", slug: "ap", matches: ["Andhra Pradesh", "AP"] },
  { label: "Arunachal Pradesh", slug: "arunachal-pradesh", matches: ["Arunachal Pradesh"] },
  { label: "Assam", slug: "assam", matches: ["Assam"] },
  { label: "Bihar", slug: "bihar", matches: ["Bihar"] },
  { label: "Chhattisgarh", slug: "chhattisgarh", matches: ["Chhattisgarh", "CG"] },
  { label: "Goa", slug: "goa", matches: ["Goa"] },
  { label: "Gujarat", slug: "gujarat", matches: ["Gujarat", "GJ"] },
  { label: "Haryana", slug: "haryana", matches: ["Haryana", "HR"] },
  { label: "Himachal Pradesh", slug: "himachal-pradesh", matches: ["Himachal Pradesh", "HP"] },
  { label: "Jharkhand", slug: "jharkhand", matches: ["Jharkhand", "JH"] },
  { label: "Karnataka", slug: "karnataka", matches: ["Karnataka", "KA"] },
  { label: "Kerala", slug: "kerala", matches: ["Kerala", "KL"] },
  { label: "Madhya Pradesh", slug: "madhya-pradesh", matches: ["Madhya Pradesh", "MP"] },
  { label: "Maharashtra", slug: "maharashtra", matches: ["Maharashtra", "MH"] },
  { label: "Manipur", slug: "manipur", matches: ["Manipur"] },
  { label: "Meghalaya", slug: "meghalaya", matches: ["Meghalaya"] },
  { label: "Mizoram", slug: "mizoram", matches: ["Mizoram"] },
  { label: "Nagaland", slug: "nagaland", matches: ["Nagaland"] },
  { label: "Odisha", slug: "odisha", matches: ["Odisha", "Orissa", "OD"] },
  { label: "Punjab", slug: "punjab", matches: ["Punjab", "PB"] },
  { label: "Rajasthan", slug: "rajasthan", matches: ["Rajasthan", "RJ"] },
  { label: "Sikkim", slug: "sikkim", matches: ["Sikkim"] },
  { label: "Tamil Nadu", slug: "tamil-nadu", matches: ["Tamil Nadu", "TN"] },
  { label: "Telangana", slug: "telangana", matches: ["Telangana", "TS"] },
  { label: "Tripura", slug: "tripura", matches: ["Tripura"] },
  { label: "Uttar Pradesh", slug: "uttar-pradesh", matches: ["Uttar Pradesh", "UP"] },
  { label: "Uttarakhand", slug: "uttarakhand", matches: ["Uttarakhand", "UK"] },
  { label: "West Bengal", slug: "west-bengal", matches: ["West Bengal", "WB"] },
  { label: "Andaman and Nicobar Islands", slug: "andaman-nicobar", matches: ["Andaman and Nicobar Islands"] },
  { label: "Dadra and Nagar Haveli and Daman and Diu", slug: "dnhdd", matches: ["Dadra and Nagar Haveli and Daman and Diu"] },
  { label: "Jammu and Kashmir", slug: "jammu-kashmir", matches: ["Jammu and Kashmir", "JK"] },
  { label: "Ladakh", slug: "ladakh", matches: ["Ladakh"] },
  { label: "Lakshadweep", slug: "lakshadweep", matches: ["Lakshadweep"] },
  { label: "Puducherry", slug: "puducherry", matches: ["Puducherry", "Pondicherry"] },
];

const legacyCategoryMapping: Record<string, ResolvedCategoryValue> = {
  restaurants: {
    category: "Food & Restaurants",
    subcategory: "Restaurants",
  },
  cafes: {
    category: "Food & Restaurants",
    subcategory: "Cafes",
  },
  bakery: {
    category: "Food & Restaurants",
    subcategory: "Bakeries",
  },
  bakeries: {
    category: "Food & Restaurants",
    subcategory: "Bakeries",
  },
  "beauty & spa": {
    category: "Beauty, Fitness & Sports",
    subcategory: "Beauty Salons",
  },
  fitness: {
    category: "Beauty, Fitness & Sports",
    subcategory: "Gyms & Fitness Centres",
  },
  healthcare: {
    category: "Health & Medical",
    subcategory: "Clinics",
  },
  clinic: {
    category: "Health & Medical",
    subcategory: "Clinics",
  },
  clinics: {
    category: "Health & Medical",
    subcategory: "Clinics",
  },
  dental: {
    category: "Health & Medical",
    subcategory: "Dentists",
  },
  dentist: {
    category: "Health & Medical",
    subcategory: "Dentists",
  },
  dentists: {
    category: "Health & Medical",
    subcategory: "Dentists",
  },
  hospitals: {
    category: "Health & Medical",
    subcategory: "Hospitals",
  },
  hospital: {
    category: "Health & Medical",
    subcategory: "Hospitals",
  },
  medical: {
    category: "Health & Medical",
    subcategory: "Medical Stores",
  },
  hotels: {
    category: "Accommodation",
    subcategory: "Hotels",
  },
  hotel: {
    category: "Accommodation",
    subcategory: "Hotels",
  },
  automotive: {
    category: "Automobiles & Two Wheelers",
    subcategory: "Car Repair & Services",
  },
  home: {
    category: "Home Services",
    subcategory: "Cleaning Services",
  },
  "home services": {
    category: "Home Services",
    subcategory: "Cleaning Services",
  },
  education: {
    category: "Education",
    subcategory: "Coaching Centres",
  },
};

const directoryAliasDefinitions: Record<
  string,
  {
    kind: "category" | "service";
    displayName: string;
    categoryName: string;
    subcategoryName?: string;
    profileTypeName?: string;
    description: string;
  }
> = {
  "ac-service": {
    kind: "service",
    displayName: "AC Service",
    categoryName: "Home Services",
    subcategoryName: "AC Repair Services",
    description: "Cooling, repair, maintenance, and installation support for homes and offices.",
  },
  astrologers: {
    kind: "service",
    displayName: "Astrologers",
    categoryName: "Astrology",
    subcategoryName: "Astrologers",
    description: "Spiritual guidance, charts, and consultation-led astrology services.",
  },
  "beauty-spa": {
    kind: "service",
    displayName: "Beauty Spa",
    categoryName: "Beauty, Fitness & Sports",
    subcategoryName: "Spas",
    description: "Relaxation, skincare, and premium self-care sessions for local customers.",
  },
  "body-massage-centers": {
    kind: "service",
    displayName: "Body Massage Centers",
    categoryName: "Personal Care",
    subcategoryName: "Massage Therapists",
    description: "Massage, wellness, and appointment-based body therapy businesses.",
  },
  "car-hire": {
    kind: "service",
    displayName: "Car Hire",
    categoryName: "Automobiles & Two Wheelers",
    subcategoryName: "Car Rentals",
    description: "Rental, chauffeur, and short-trip vehicle hire options in one place.",
  },
  caterers: {
    kind: "service",
    displayName: "Caterers",
    categoryName: "Food & Restaurants",
    subcategoryName: "Caterers",
    description: "Event, office, wedding, and family catering services with direct contact paths.",
  },
  "chartered-accountant": {
    kind: "service",
    displayName: "Chartered Accountant",
    categoryName: "Loans & Finance",
    subcategoryName: "Chartered Accountants",
    description: "Accounting, tax, compliance, and advisory professionals for business and personal needs.",
  },
  "computer-training-institutes": {
    kind: "service",
    displayName: "Computer Training Institutes",
    categoryName: "Education",
    subcategoryName: "Computer Training",
    description: "Skill-building and software training institutes with local enrollment intent.",
  },
  "courier-services": {
    kind: "service",
    displayName: "Courier Services",
    categoryName: "Transportation & Shipping",
    subcategoryName: "Courier Services",
    description: "Fast local and intercity parcel support for people and businesses.",
  },
  dentists: {
    kind: "service",
    displayName: "Dentists",
    categoryName: "Health & Medical",
    subcategoryName: "Dentists",
    description: "Dental clinics, checkups, aligners, and oral care businesses ready for enquiries.",
  },
  electricians: {
    kind: "service",
    displayName: "Electricians",
    categoryName: "Home Services",
    subcategoryName: "Electricians",
    description: "Electrical repair, wiring, installation, and urgent home service support.",
  },
  "event-organizers": {
    kind: "category",
    displayName: "Event Organizers",
    categoryName: "Events & Weddings",
    description: "Discover decorators, planners, photographers, and event-focused local partners.",
  },
  hospitals: {
    kind: "service",
    displayName: "Hospitals",
    categoryName: "Health & Medical",
    subcategoryName: "Hospitals",
    description: "Trusted hospitals and healthcare providers with contact-ready listings.",
  },
  "interior-designers": {
    kind: "service",
    displayName: "Interior Designers",
    categoryName: "Real Estate",
    subcategoryName: "Interior Designers",
    description: "Residential and commercial design studios for consultations, planning, and execution.",
  },
  "internet-website-designers": {
    kind: "service",
    displayName: "Internet Website Designers",
    categoryName: "B2B Services",
    subcategoryName: "Website Designers",
    description: "Website design teams and digital build partners for local business growth.",
  },
  lawyers: {
    kind: "category",
    displayName: "Lawyers",
    categoryName: "Business & Legal",
    description: "Legal, documentation, registration, and compliance-focused business support.",
  },
  "packers-and-movers": {
    kind: "service",
    displayName: "Packers and Movers",
    categoryName: "Home Services",
    subcategoryName: "Packers and Movers",
    description: "Home shifting, office relocation, and move-planning services with direct contact options.",
  },
  "pest-control-services": {
    kind: "service",
    displayName: "Pest Control Services",
    categoryName: "Home Services",
    subcategoryName: "Pest Control",
    description: "Residential and commercial pest control services for recurring and emergency needs.",
  },
  photographers: {
    kind: "category",
    displayName: "Photographers",
    categoryName: "Events & Weddings",
    description: "Browse photography-focused event and celebration businesses on Allmark.",
  },
  "real-estate": {
    kind: "category",
    displayName: "Real Estate",
    categoryName: "Real Estate",
    description: "Property, interiors, builders, and space-planning discovery for high-intent users.",
  },
  "registration-consultants": {
    kind: "service",
    displayName: "Registration Consultants",
    categoryName: "Government Services",
    subcategoryName: "Registration Consultants",
    description: "Support for registrations, paperwork, and civic-document workflows.",
  },
  salons: {
    kind: "service",
    displayName: "Salons",
    categoryName: "Beauty, Fitness & Sports",
    subcategoryName: "Beauty Salons",
    description: "Hair, makeup, grooming, and personal care studios with premium local intent.",
  },
  "security-systems": {
    kind: "category",
    displayName: "Security Systems",
    categoryName: "Security & Protection",
    description: "Surveillance, access control, alarms, and site protection service discovery.",
  },
  "home-services": {
    kind: "category",
    displayName: "Home Services",
    categoryName: "Home Services",
    description: "Repair, cleaning, relocation, maintenance, and on-site support for local homes.",
  },
  loans: {
    kind: "category",
    displayName: "Loans",
    categoryName: "Loans & Finance",
    description: "Loan, insurance, CA, GST, and finance discovery with business-ready lead paths.",
  },
  insurance: {
    kind: "service",
    displayName: "Insurance",
    categoryName: "Loans & Finance",
    subcategoryName: "Insurance Agents",
    description: "Insurance-focused local professionals for policy advice and onboarding support.",
  },
  education: {
    kind: "category",
    displayName: "Education",
    categoryName: "Education",
    description: "Schools, coaching, tuition, computer training, and skill development discovery.",
  },
  restaurants: {
    kind: "service",
    displayName: "Restaurants",
    categoryName: "Food & Restaurants",
    subcategoryName: "Restaurants",
    description: "Restaurants, dining spots, and contact-ready food businesses with local SEO intent.",
  },
  hotels: {
    kind: "service",
    displayName: "Hotels",
    categoryName: "Accommodation",
    subcategoryName: "Hotels",
    description: "Hotel and stay discovery for travel, work trips, and local accommodation needs.",
  },
  transporters: {
    kind: "category",
    displayName: "Transporters",
    categoryName: "Transportation & Shipping",
    description: "Freight, courier, cargo, and logistics discovery for local and intercity movement.",
  },
  "home-loans": {
    kind: "service",
    displayName: "Home Loans",
    categoryName: "Loans & Finance",
    subcategoryName: "Home Loan Agents",
    description: "Home loan specialists and finance support with higher-intent buyer traffic.",
  },
  freelancers: {
    kind: "category",
    displayName: "Freelancers",
    categoryName: "Freelancers",
    profileTypeName: "FREELANCER",
    description: "Independent professionals available for project-based, remote, and specialist work.",
  },
  consultants: {
    kind: "category",
    displayName: "Consultants",
    categoryName: "Consultants",
    profileTypeName: "CONSULTANT",
    description: "Consultants across strategy, tax, operations, growth, and specialist advisory roles.",
  },
  engineers: {
    kind: "category",
    displayName: "Engineers",
    categoryName: "Engineers",
    profileTypeName: "ENGINEER",
    description: "Engineering professionals and technical specialists ready for high-intent discovery.",
  },
  ngos: {
    kind: "category",
    displayName: "NGOs",
    categoryName: "NGOs",
    profileTypeName: "NGO",
    description: "Social impact organizations, community initiatives, and NGO discovery pages for India.",
  },
  services: {
    kind: "category",
    displayName: "Services",
    categoryName: "Services",
    profileTypeName: "SERVICE",
    description: "Service-led listings spanning local support, technical work, and specialist delivery.",
  },
  contractors: {
    kind: "category",
    displayName: "Contractors",
    categoryName: "Contractors",
    profileTypeName: "CONTRACTOR",
    description: "Civil, execution, maintenance, and site contractors with contact-ready discovery pages.",
  },
  agencies: {
    kind: "category",
    displayName: "Agencies",
    categoryName: "Agencies",
    profileTypeName: "AGENCY",
    description: "Creative, recruitment, digital, and specialist agencies ready for direct lead capture.",
  },
};

const subcategoryToCategoryLookup = new Map<string, string>();

for (const category of categoryDefinitions) {
  for (const subcategory of category.subcategories) {
    subcategoryToCategoryLookup.set(normalize(subcategory), category.name);
  }
}

const cityAliasToSlug = new Map<string, string>();

for (const city of popularCityDefinitions) {
  cityAliasToSlug.set(normalize(city.label), city.slug);

  for (const match of city.matches) {
    cityAliasToSlug.set(normalize(match), city.slug);
  }
}

export const allSubcategoryNames = categoryDefinitions.flatMap((category) => category.subcategories);

export function getCategoryDefinition(value: string | null | undefined) {
  const normalizedValue = normalize(value);

  return (
    categoryDefinitions.find(
      (category) => normalize(category.name) === normalizedValue || category.slug === normalizedValue,
    ) ?? null
  );
}

export function getCategoryBySlug(categorySlug: string) {
  const aliasDefinition = directoryAliasDefinitions[categorySlug];

  if (aliasDefinition?.kind === "category") {
    return getCategoryDefinition(aliasDefinition.categoryName);
  }

  return categoryDefinitions.find((category) => category.slug === categorySlug) ?? null;
}

export function getSubcategoriesForCategory(category: string | null | undefined) {
  return getCategoryDefinition(category)?.subcategories ?? [];
}

export function getCategoryNameForSubcategory(subcategory: string | null | undefined) {
  const normalizedSubcategory = normalize(subcategory);
  return subcategoryToCategoryLookup.get(normalizedSubcategory) ?? null;
}

export function getSubcategorySlug(subcategory: string) {
  return slugifySegment(subcategory);
}

export function getCategorySlug(category: string) {
  return getCategoryDefinition(category)?.slug ?? slugifySegment(category);
}

export function getServiceBySlug(serviceSlug: string) {
  const aliasDefinition = directoryAliasDefinitions[serviceSlug];

  if (aliasDefinition?.kind === "service" && aliasDefinition.subcategoryName) {
    const category = getCategoryDefinition(aliasDefinition.categoryName);

    if (category) {
      return {
        category,
        subcategory: aliasDefinition.subcategoryName,
      };
    }
  }

  for (const category of categoryDefinitions) {
    const subcategory = category.subcategories.find(
      (item) => getSubcategorySlug(item) === serviceSlug,
    );

    if (subcategory) {
      return {
        category,
        subcategory,
      };
    }
  }

  return null;
}

export function resolveCategoryValue(
  rawCategory: string | null | undefined,
  rawSubcategory: string | null | undefined = null,
): ResolvedCategoryValue {
  const normalizedCategory = normalize(rawCategory);
  const normalizedSubcategory = normalize(rawSubcategory);

  if (normalizedSubcategory) {
    const matchedCategoryName = getCategoryNameForSubcategory(rawSubcategory);

    if (matchedCategoryName) {
      return {
        category: matchedCategoryName,
        subcategory:
          getSubcategoriesForCategory(matchedCategoryName).find(
            (item) => normalize(item) === normalizedSubcategory,
          ) ?? rawSubcategory?.trim() ?? null,
      };
    }
  }

  const directCategory = getCategoryDefinition(rawCategory);

  if (directCategory) {
    return {
      category: directCategory.name,
      subcategory:
        getSubcategoriesForCategory(directCategory.name).find(
          (item) => normalize(item) === normalizedSubcategory,
        ) ?? (rawSubcategory?.trim() || null),
    };
  }

  const legacyMatch = legacyCategoryMapping[normalizedCategory];

  if (legacyMatch) {
    return legacyMatch;
  }

  const inferredCategory = getCategoryNameForSubcategory(rawCategory);

  if (inferredCategory) {
    return {
      category: inferredCategory,
      subcategory:
        getSubcategoriesForCategory(inferredCategory).find(
          (item) => normalize(item) === normalizedCategory,
        ) ?? rawCategory?.trim() ?? null,
    };
  }

  return {
    category: rawCategory?.trim() || "Local Business",
    subcategory: rawSubcategory?.trim() || null,
  };
}

export function getCityBySlug(citySlug: string) {
  return popularCityDefinitions.find((city) => city.slug === citySlug) ?? null;
}

export function getCitySlug(value: string | null | undefined) {
  const normalizedValue = normalize(value);
  return cityAliasToSlug.get(normalizedValue) ?? slugifySegment(value ?? "");
}

export function getCityLabel(value: string | null | undefined) {
  const citySlug = getCitySlug(value);
  return getCityBySlug(citySlug)?.label ?? value?.trim() ?? "";
}

export function matchesCitySlug(cityValue: string | null | undefined, citySlug: string) {
  return getCitySlug(cityValue) === citySlug;
}

export function getCategoryHref(category: string) {
  return `/categories/${getCategorySlug(category)}`;
}

export function getCategoryCityHref(category: string, city: string) {
  return `${getCategoryHref(category)}/${getCitySlug(city)}`;
}

export function getServiceCityHref(subcategory: string, city: string) {
  return `/services/${getSubcategorySlug(subcategory)}/${getCitySlug(city)}`;
}

export function getDirectoryHref(city: string, directorySlug: string) {
  return `/${getCitySlug(city)}/${directorySlug}`;
}

export function resolveDirectoryRoute(directorySlug: string): DirectoryRouteContext | null {
  const aliasDefinition = directoryAliasDefinitions[directorySlug];

  if (aliasDefinition) {
    return {
      slug: directorySlug,
      kind: aliasDefinition.kind,
      displayName: aliasDefinition.displayName,
      categoryName: aliasDefinition.categoryName,
      subcategoryName: aliasDefinition.subcategoryName ?? null,
      profileTypeName: aliasDefinition.profileTypeName ?? null,
      description: aliasDefinition.description,
    };
  }

  const category = categoryDefinitions.find((item) => item.slug === directorySlug);

  if (category) {
    return {
      slug: directorySlug,
      kind: "category",
      displayName: category.name,
      categoryName: category.name,
      subcategoryName: null,
      profileTypeName: null,
      description: category.description,
    };
  }

  const service = getServiceBySlug(directorySlug);

  if (service) {
    return {
      slug: directorySlug,
      kind: "service",
      displayName: service.subcategory,
      categoryName: service.category.name,
      subcategoryName: service.subcategory,
      profileTypeName: null,
      description: `Discover trusted ${service.subcategory.toLowerCase()} and compare live local businesses on Allmark.`,
    };
  }

  return null;
}

export function buildSearchHref(filters: {
  q?: string;
  category?: string;
  subcategory?: string;
  city?: string;
  location?: string;
}) {
  const params = new URLSearchParams();

  if (filters.q) {
    params.set("q", filters.q);
  }

  if (filters.category) {
    params.set("category", filters.category);
  }

  if (filters.subcategory) {
    params.set("subcategory", filters.subcategory);
  }

  if (filters.city) {
    params.set("city", filters.city);
  }

  if (filters.location) {
    params.set("location", filters.location);
  }

  const queryString = params.toString();
  return queryString ? `/search?${queryString}` : "/search";
}

export const trendingSearchSeeds = [
  { service: "Real Estate Agents", city: "Bangalore" },
  { service: "Home Loan Agents", city: "Bangalore" },
  { service: "Hospitals", city: "Bangalore" },
  { service: "Packers and Movers", city: "Bangalore" },
  { service: "Wedding Photographers", city: "Bangalore" },
  { service: "SEO Services", city: "Bangalore" },
  { service: "Interior Designers", city: "Bangalore" },
  { service: "AC Repair Services", city: "Bangalore" },
  { service: "Schools", city: "Bangalore" },
  { service: "Restaurants", city: "Bangalore" },
];

export const footerGuideLinks = [
  {
    label: "How to shortlist trusted local businesses",
    href: buildSearchHref({ q: "trusted local businesses", location: "Bangalore" }),
  },
  {
    label: "Compare top-rated services by city",
    href: "/categories",
  },
  {
    label: "Find direct contact options before you call",
    href: buildSearchHref({ q: "contact-ready listings", location: "Bangalore" }),
  },
  {
    label: "List your business on Allmark",
    href: "/add-business",
  },
];

export const footerCollectionLinks = [
  {
    label: "Top home improvement picks",
    href: getCategoryHref("Home Services"),
  },
  {
    label: "Popular food spots",
    href: getCategoryHref("Food & Restaurants"),
  },
  {
    label: "Finance and loan specialists",
    href: getCategoryHref("Loans & Finance"),
  },
  {
    label: "Healthcare essentials",
    href: getCategoryHref("Health & Medical"),
  },
];

export const footerDealsLinks = [
  {
    label: "Family dining ideas in Bangalore",
    href: getServiceCityHref("Restaurants", "Bangalore"),
  },
  {
    label: "Weekend beauty appointments",
    href: getCategoryHref("Beauty, Fitness & Sports"),
  },
  {
    label: "Season-ready home maintenance",
    href: getCategoryHref("Home Services"),
  },
  {
    label: "Smart move-in and relocation picks",
    href: getServiceCityHref("Packers and Movers", "Bangalore"),
  },
];

export const footerQuickLinks = [
  { label: "Home", href: "/" },
  { label: "Search", href: "/search" },
  { label: "Browse categories", href: "/categories" },
  { label: "About Allmark", href: "/about-us" },
  { label: "Add business", href: "/add-business" },
  { label: "For business", href: "/for-business" },
  { label: "Favorites", href: "/favorites" },
];

export const directoryExplorerItems: DirectoryExplorerItem[] = [
  {
    label: "AC Service",
    slug: "ac-service",
    kind: "service",
    categoryName: "Home Services",
    subcategoryName: "AC Repair Services",
    description: "Cooling repair, maintenance, and servicing support.",
  },
  {
    label: "Astrologers",
    slug: "astrologers",
    kind: "service",
    categoryName: "Astrology",
    subcategoryName: "Astrologers",
    description: "Spiritual guidance and consultation-led predictions.",
  },
  {
    label: "Beauty Spa",
    slug: "beauty-spa",
    kind: "service",
    categoryName: "Beauty, Fitness & Sports",
    subcategoryName: "Spas",
    description: "Relaxation, self-care, and appointment-based wellness sessions.",
  },
  {
    label: "Body Massage Centers",
    slug: "body-massage-centers",
    kind: "service",
    categoryName: "Personal Care",
    subcategoryName: "Massage Therapists",
    description: "Massage, therapy, and wellness-led body care discovery.",
  },
  {
    label: "Car Hire",
    slug: "car-hire",
    kind: "service",
    categoryName: "Automobiles & Two Wheelers",
    subcategoryName: "Car Rentals",
    description: "Rental cars and contact-ready local transport options.",
  },
  {
    label: "Caterers",
    slug: "caterers",
    kind: "service",
    categoryName: "Food & Restaurants",
    subcategoryName: "Caterers",
    description: "Office, family, and event catering businesses.",
  },
  {
    label: "Chartered Accountant",
    slug: "chartered-accountant",
    kind: "service",
    categoryName: "Loans & Finance",
    subcategoryName: "Chartered Accountants",
    description: "CA, tax, and compliance discovery.",
  },
  {
    label: "Computer Training Institutes",
    slug: "computer-training-institutes",
    kind: "service",
    categoryName: "Education",
    subcategoryName: "Computer Training",
    description: "Tech skills, software, and practical training institutes.",
  },
  {
    label: "Courier Services",
    slug: "courier-services",
    kind: "service",
    categoryName: "Transportation & Shipping",
    subcategoryName: "Courier Services",
    description: "Parcel and document movement businesses.",
  },
  {
    label: "Dentists",
    slug: "dentists",
    kind: "service",
    categoryName: "Health & Medical",
    subcategoryName: "Dentists",
    description: "Dental clinics and appointment-based oral care providers.",
  },
  {
    label: "Electricians",
    slug: "electricians",
    kind: "service",
    categoryName: "Home Services",
    subcategoryName: "Electricians",
    description: "Repair, wiring, and on-site electrical help.",
  },
  {
    label: "Event Organizers",
    slug: "event-organizers",
    kind: "category",
    categoryName: "Events & Weddings",
    description: "Planners, decorators, and vendors for celebrations and launches.",
  },
  {
    label: "Hospitals",
    slug: "hospitals",
    kind: "service",
    categoryName: "Health & Medical",
    subcategoryName: "Hospitals",
    description: "Hospital discovery with city-level intent.",
  },
  {
    label: "Interior Designers",
    slug: "interior-designers",
    kind: "service",
    categoryName: "Real Estate",
    subcategoryName: "Interior Designers",
    description: "Residential and commercial design specialists.",
  },
  {
    label: "Internet Website Designers",
    slug: "internet-website-designers",
    kind: "service",
    categoryName: "B2B Services",
    subcategoryName: "Website Designers",
    description: "Website design businesses and digital build partners.",
  },
  {
    label: "Lawyers",
    slug: "lawyers",
    kind: "category",
    categoryName: "Business & Legal",
    description: "Legal, document, and registration support discovery.",
  },
  {
    label: "Packers and Movers",
    slug: "packers-and-movers",
    kind: "service",
    categoryName: "Home Services",
    subcategoryName: "Packers and Movers",
    description: "Move planning, relocation, and shifting support.",
  },
  {
    label: "Pest Control Services",
    slug: "pest-control-services",
    kind: "service",
    categoryName: "Home Services",
    subcategoryName: "Pest Control",
    description: "Home and commercial pest management services.",
  },
  {
    label: "Photographers",
    slug: "photographers",
    kind: "category",
    categoryName: "Events & Weddings",
    description: "Photography-led event and celebration businesses.",
  },
  {
    label: "Real Estate",
    slug: "real-estate",
    kind: "category",
    categoryName: "Real Estate",
    description: "Property, interiors, and project discovery.",
  },
  {
    label: "Registration Consultants",
    slug: "registration-consultants",
    kind: "service",
    categoryName: "Government Services",
    subcategoryName: "Registration Consultants",
    description: "Registration, documents, and civic workflow support.",
  },
  {
    label: "Salons",
    slug: "salons",
    kind: "service",
    categoryName: "Beauty, Fitness & Sports",
    subcategoryName: "Beauty Salons",
    description: "Hair, beauty, and grooming-focused studios.",
  },
  {
    label: "Security Systems",
    slug: "security-systems",
    kind: "category",
    categoryName: "Security & Protection",
    description: "Surveillance, alarm, and access control discovery.",
  },
  {
    label: "Home Services",
    slug: "home-services",
    kind: "category",
    categoryName: "Home Services",
    description: "Repair, cleaning, relocation, and home support businesses.",
  },
  {
    label: "Loans",
    slug: "loans",
    kind: "category",
    categoryName: "Loans & Finance",
    description: "Loan, finance, and advisory discovery.",
  },
  {
    label: "Insurance",
    slug: "insurance",
    kind: "service",
    categoryName: "Loans & Finance",
    subcategoryName: "Insurance Agents",
    description: "Insurance-focused advisors and local policy support.",
  },
  {
    label: "Education",
    slug: "education",
    kind: "category",
    categoryName: "Education",
    description: "Schools, training, coaching, and skills businesses.",
  },
  {
    label: "Restaurants",
    slug: "restaurants",
    kind: "service",
    categoryName: "Food & Restaurants",
    subcategoryName: "Restaurants",
    description: "Dining-focused local business discovery.",
  },
  {
    label: "Hotels",
    slug: "hotels",
    kind: "service",
    categoryName: "Accommodation",
    subcategoryName: "Hotels",
    description: "Stay, booking, and room-ready listings.",
  },
  {
    label: "Transporters",
    slug: "transporters",
    kind: "category",
    categoryName: "Transportation & Shipping",
    description: "Transport, logistics, and goods movement businesses.",
  },
];
