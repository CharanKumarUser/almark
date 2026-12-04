import {
  businesses as businessRecords,
  type BusinessPlanType,
  type BusinessRecord,
  type BusinessStatus,
} from "../data/businesses";
import {
  categoryDefinitions,
  categoryNames,
  getCategoryDefinition,
  getSubcategoriesForCategory,
} from "./category-taxonomy";

export type Business = BusinessRecord;
export type SortOption = "recommended" | "rating" | "name" | "newest";
export type { BusinessPlanType, BusinessStatus };

export interface SearchFilters {
  keyword?: string;
  query?: string;
  location?: string;
  state?: string;
  category?: string;
  subcategory?: string;
  city?: string;
  area?: string;
  skills?: string[];
  tags?: string[];
  profileType?: string;
  rating?: number;
  verified?: boolean;
  quickResponse?: boolean;
  topRated?: boolean;
  sort?: SortOption;
}

const categoryDescriptions: Record<string, string> = Object.fromEntries(
  categoryDefinitions.map((category) => [category.name, category.description]),
);

const STOP_WORDS = new Set(["a", "an", "and", "at", "for", "in", "near", "of", "or", "the"]);

const TOKEN_ALIASES: Record<string, string[]> = {
  ap: ["andhra", "andhra pradesh"],
  "andhra pradesh": ["ap", "andhra"],
  hyd: ["hyderabad"],
  hyderabad: ["hyd"],
  secunderabad: ["hyderabad"],
  blr: ["bangalore", "bengaluru"],
  bangalore: ["bengaluru"],
  bengaluru: ["bangalore"],
  belgaum: ["belagavi"],
  belagavi: ["belgaum"],
  vizag: ["visakhapatnam"],
  visakhapatnam: ["vizag"],
  freelancer: ["freelancers", "independent"],
  freelancers: ["freelancer", "independent"],
  consultant: ["consultants", "advisory"],
  consultants: ["consultant", "advisory"],
  engineer: ["engineers", "engineering"],
  engineers: ["engineer", "engineering"],
  ngo: ["ngos", "social service"],
  ngos: ["ngo", "social services"],
  accommodation: ["hotel", "stay"],
  apartments: ["apartment", "flats"],
  astrology: ["astrologer", "horoscope", "vastu"],
  automobiles: ["automotive", "car", "bike"],
  beauty: ["salon", "spa"],
  builder: ["builders", "developer", "construction"],
  cafe: ["cafes", "coffee"],
  cafes: ["cafe", "coffee"],
  clinic: ["hospital", "healthcare", "medical", "doctor"],
  clinics: ["clinic", "hospital", "healthcare"],
  coaching: ["tuition", "tutorial", "classes"],
  dentist: ["dental", "healthcare", "clinic"],
  dental: ["dentist", "healthcare", "clinic"],
  doctor: ["clinic", "healthcare", "hospital"],
  electrician: ["electrical", "wiring"],
  finance: ["loan", "insurance", "tax"],
  fitness: ["gym", "workout"],
  hospital: ["clinic", "healthcare", "medical", "doctor"],
  gym: ["fitness", "workout"],
  healthcare: ["clinic", "hospital", "doctor", "medical", "dentist", "dental"],
  interior: ["interiors", "designer", "design"],
  loan: ["finance", "lending"],
  medical: ["clinic", "healthcare", "hospital"],
  movers: ["relocation", "transport", "packers"],
  packers: ["movers", "relocation", "shifting"],
  property: ["real estate", "estate", "builder"],
  restaurant: ["dining", "eatery", "food"],
  restaurants: ["restaurant", "dining", "food"],
  salon: ["beauty", "spa"],
  school: ["schools", "education"],
  schools: ["school", "education"],
  seo: ["digital marketing", "website"],
  spa: ["beauty", "salon"],
  tuition: ["coaching", "tutorial"],
  workout: ["fitness", "gym"],
};

const CATEGORY_ALIASES: Record<string, string[]> = {
  banking: ["banking", "insurance", "finance", "loan", "stockbroking"],
  "media planning": ["media", "media planning", "advertising", "brand", "marketing"],
  "entertainment / media": ["entertainment", "media", "advertising", "events"],
  "teaching / education": ["teaching", "education", "lecturer", "teacher", "professor"],
  "export / import": ["export", "import", "logistics", "shipping", "courier"],
  "printing / packaging": ["printing", "packaging", "prepress", "labels"],
  "ngo / social services": ["ngo", "social service", "social services", "foundation"],
  "top management": ["top management", "leadership", "executive", "management"],
  freelancers: ["freelancer", "independent", "contract", "project-based"],
  consultants: ["consultant", "advisory", "specialist"],
  engineers: ["engineer", "engineering", "technical"],
  ngos: ["ngo", "social service", "social services", "foundation"],
  agencies: ["agency", "agencies", "firm"],
  contractors: ["contractor", "execution", "site work"],
  services: ["service provider", "services", "support"],
  accommodation: ["hotel", "stay", "homestay", "service apartment"],
  astrology: ["astrologer", "vastu", "tarot", "numerology"],
  "automobiles & two wheelers": ["auto", "garage", "mechanic", "car service", "bike service"],
  "beauty, fitness & sports": ["beauty", "salon", "spa", "gym", "fitness", "sports"],
  "b2b services": ["digital marketing", "seo", "printing", "website"],
  "business & legal": ["legal", "advocate", "registration", "compliance"],
  "building & construction": ["contractor", "architect", "materials", "construction"],
  education: ["academy", "coaching", "school", "tuition", "tutor"],
  electronics: ["mobile", "laptop", "computer", "repair", "appliance"],
  entertainment: ["party", "music", "dance", "gaming"],
  "events & weddings": ["wedding", "event", "photography", "decor"],
  "food & restaurants": ["dining", "eatery", "food", "restaurant", "cafe", "bakery"],
  "government services": ["passport", "pan card", "aadhaar", "registration"],
  "health & medical": ["healthcare", "hospital", "clinic", "doctor", "dentist", "medical"],
  "home services": ["cleaning", "electrician", "interior", "plumber", "repair", "movers"],
  "housekeeping & facility management": ["facility", "janitorial", "housekeeping", "sanitization"],
  "industrial & machinery": ["industrial", "machinery", "generator", "automation"],
  "jobs & placement": ["jobs", "placement", "recruitment", "manpower"],
  "loans & finance": ["loan", "finance", "insurance", "tax", "gst", "accountant"],
  "office & school supplies": ["stationery", "office", "school supplies", "uniforms"],
  "personal care": ["tailor", "laundry", "dry cleaning", "wellness"],
  "pets & supplies": ["pet", "veterinary", "grooming", "pet food"],
  "real estate": ["property", "builder", "apartments", "villas", "interior"],
  "security & protection": ["security", "guard", "fire safety", "access control"],
  travel: ["travel", "tour", "visa", "holiday"],
  "transportation & shipping": ["cargo", "courier", "logistics", "shipping", "transport"],
};

export const stateOptions = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export const majorCityOptions = [
  "Ahmedabad",
  "Bengaluru",
  "Bhopal",
  "Bhubaneswar",
  "Chandigarh",
  "Chennai",
  "Coimbatore",
  "Delhi",
  "Faridabad",
  "Ghaziabad",
  "Gurugram",
  "Hyderabad",
  "Indore",
  "Jaipur",
  "Kanpur",
  "Kochi",
  "Kolkata",
  "Lucknow",
  "Ludhiana",
  "Mangaluru",
  "Mumbai",
  "Mysuru",
  "Nagpur",
  "Nashik",
  "Noida",
  "Patna",
  "Pune",
  "Raipur",
  "Rajkot",
  "Surat",
  "Thane",
  "Thiruvananthapuram",
  "Vadodara",
  "Vijayawada",
  "Visakhapatnam",
];

export const businesses = businessRecords;
export const defaultCity = "Bengaluru";

function normalize(value: string | undefined | null) {
  return (value ?? "").trim().toLowerCase();
}

function normalizeCityForComparison(value: string | undefined | null) {
  const normalizedValue = normalize(value);

  if (!normalizedValue) {
    return "";
  }

  const canonicalCities: Record<string, string> = {
    bangalore: "bengaluru",
    bengaluru: "bengaluru",
    blr: "bengaluru",
    bng: "bengaluru",
    belagavi: "belgaum",
    belgaum: "belgaum",
    hyd: "hyderabad",
    hyderabad: "hyderabad",
    secunderabad: "hyderabad",
  };

  return canonicalCities[normalizedValue] ?? normalizedValue;
}

function sanitize(value: string) {
  return normalize(value).replace(/[^\w\s]+/g, " ");
}

function tokenize(value: string | undefined | null) {
  return sanitize(value ?? "")
    .split(/\s+/)
    .filter((token) => token && !STOP_WORDS.has(token));
}

function unique(values: string[]) {
  return [...new Set(values)];
}

function getTokenAliasList(value: string) {
  const aliases = TOKEN_ALIASES[value];

  if (Array.isArray(aliases)) {
    return aliases;
  }

  return [];
}

function getTokenVariants(token: string) {
  const variants = new Set<string>();
  const queue: string[] = [];

  const addVariant = (value: string) => {
    const normalizedValue = normalize(value);

    if (!normalizedValue || variants.has(normalizedValue)) {
      return;
    }

    variants.add(normalizedValue);
    queue.push(normalizedValue);
  };

  addVariant(token);

  if (token.endsWith("ies") && token.length > 3) {
    addVariant(`${token.slice(0, -3)}y`);
  }

  if (token.endsWith("s") && token.length > 3) {
    addVariant(token.slice(0, -1));
  } else if (token.length > 2) {
    addVariant(`${token}s`);
  }

  while (queue.length > 0) {
    const current = queue.shift();

    if (!current) {
      continue;
    }

    getTokenAliasList(current).forEach(addVariant);
  }

  return variants;
}

function buildTokenSet(values: string[]) {
  const tokens = values.flatMap((value) => tokenize(value));
  const expandedTokens = tokens.flatMap((token) => [...getTokenVariants(token)]);
  return new Set(unique(expandedTokens));
}

function getCategoryAliases(category: string) {
  const normalizedCategory = normalize(category);
  const definition = getCategoryDefinition(category);
  return [
    ...(CATEGORY_ALIASES[normalizedCategory] ?? []),
    ...(definition?.subcategories ?? []),
  ];
}

function getLocationAliases(value: string) {
  const normalizedValue = normalize(value);
  return getTokenAliasList(normalizedValue);
}

function getSearchableValues(business: Business) {
  return [
    business.name,
    business.profileType ?? "",
    business.category,
    business.subcategory ?? "",
    business.state ?? "",
    business.city,
    business.area,
    business.address,
    business.description,
    business.specialization ?? "",
    business.functionalArea ?? "",
    business.industry ?? "",
    business.resumeTitle ?? "",
    ...business.services,
    ...(business.skills ?? []),
    ...(business.tags ?? []),
    ...getCategoryAliases(business.category),
    ...getLocationAliases(business.city),
    ...getLocationAliases(business.area),
  ];
}

function getLocationValues(business: Business) {
  return [
    business.state ?? "",
    business.city,
    business.area,
    business.address,
    ...getLocationAliases(business.city),
    ...getLocationAliases(business.area),
  ];
}

function matchesTokens(values: string[], input: string) {
  const searchTokens = tokenize(input);

  if (searchTokens.length === 0) {
    return true;
  }

  const tokenSet = buildTokenSet(values);

  return searchTokens.every((token) =>
    [...getTokenVariants(token)].some((variant) => tokenSet.has(variant)),
  );
}

function compareByNewest(left: Business, right: Business) {
  const leftCreatedAt = left.createdAt ? Date.parse(left.createdAt) : 0;
  const rightCreatedAt = right.createdAt ? Date.parse(right.createdAt) : 0;

  if (leftCreatedAt !== rightCreatedAt) {
    return rightCreatedAt - leftCreatedAt;
  }

  return right.id - left.id;
}

export function getCategoryOptions(sourceBusinesses: Business[] = businesses) {
  return unique([...categoryNames, ...sourceBusinesses.map((business) => business.category)]).sort(
    (left, right) => left.localeCompare(right),
  );
}

export function getSubcategoryOptions(
  category?: string,
  sourceBusinesses: Business[] = businesses,
) {
  const normalizedCategory = normalize(category);
  const sourceSubcategories = sourceBusinesses
    .filter((business) => !normalizedCategory || normalize(business.category) === normalizedCategory)
    .map((business) => business.subcategory)
    .filter((value): value is string => Boolean(value?.trim()));

  return unique([...(category ? getSubcategoriesForCategory(category) : []), ...sourceSubcategories])
    .sort((left, right) => left.localeCompare(right));
}

export function getCityOptions(sourceBusinesses: Business[] = businesses) {
  const options = unique(sourceBusinesses.map((business) => business.city)).sort((left, right) =>
    left.localeCompare(right),
  );

  if (!options.includes(defaultCity)) {
    return options;
  }

  return [defaultCity, ...options.filter((city) => city !== defaultCity)];
}

export function getAreaOptions(sourceBusinesses: Business[] = businesses) {
  return unique(sourceBusinesses.map((business) => business.area)).sort((left, right) =>
    left.localeCompare(right),
  );
}

export const cityOptions = getCityOptions();
export const categories = getCategoryOptions();
export const areaOptions = getAreaOptions();
export const locationSuggestionOptions = unique([
  ...cityOptions,
  ...areaOptions,
  ...majorCityOptions,
  ...stateOptions,
]).sort((left, right) => left.localeCompare(right));

export const popularSearches = [
  { query: "home loan agents", location: "Bangalore" },
  { query: "hospitals", location: "Whitefield" },
  { query: "packers and movers", location: "Bangalore" },
  { query: "interior designers", location: "Bengaluru" },
];

export const categorySummaries = getCategoryOptions().map((category) => {
  const firstBusiness = businesses.find((business) => business.category === category);

  return {
    name: category,
    description:
      categoryDescriptions[category] ?? "Trusted local businesses people keep coming back to.",
    image:
      firstBusiness?.imageUrl ??
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80",
    count: businesses.filter((business) => business.category === category).length,
  };
});

export function getBusinessBySlug(slug: string | undefined) {
  if (!slug) {
    return undefined;
  }

  return businesses.find((business) => business.slug === slug);
}

export function getFeaturedBusinesses(limit = 6) {
  const featured = businesses.filter((business) => business.featured);
  return (featured.length > 0 ? featured : businesses)
    .slice()
    .sort((left, right) => right.rating - left.rating)
    .slice(0, limit);
}

export function getRelatedBusinesses(slug: string | undefined, limit = 3) {
  const current = getBusinessBySlug(slug);

  if (!current) {
    return [];
  }

  return businesses
    .filter(
      (business) =>
        business.slug !== current.slug &&
        (business.category === current.category || business.city === current.city),
    )
    .slice()
    .sort((left, right) => {
      if (left.category === current.category && right.category !== current.category) {
        return -1;
      }

      if (left.category !== current.category && right.category === current.category) {
        return 1;
      }

      return right.rating - left.rating;
    })
    .slice(0, limit);
}

export function getAreasForCity(city: string, sourceBusinesses: Business[] = businesses) {
  const normalizedCity = normalize(city);

  return unique(
    sourceBusinesses
      .filter((business) => !normalizedCity || normalize(business.city) === normalizedCity)
      .map((business) => business.area),
  ).sort((left, right) => left.localeCompare(right));
}

export function buildWhatsAppLink(phone: string, businessName: string) {
  const cleanPhone = phone.replace(/\D/g, "");
  const message = encodeURIComponent(`Hi, I found ${businessName} on Allmark and want to know more.`);
  return `https://wa.me/${cleanPhone}?text=${message}`;
}

function parseDisplayTime(value: string) {
  const match = value.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) {
    return null;
  }

  const [, rawHours, rawMinutes, meridiem] = match;
  let hours = Number(rawHours);
  const minutes = Number(rawMinutes);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }

  const normalizedMeridiem = meridiem.toUpperCase();

  if (normalizedMeridiem === "PM" && hours < 12) {
    hours += 12;
  }

  if (normalizedMeridiem === "AM" && hours === 12) {
    hours = 0;
  }

  return { hours, minutes };
}

export function isBusinessOpenNow(business: Business, now = new Date()) {
  const opening = parseDisplayTime(business.openingTime);
  const closing = parseDisplayTime(business.closingTime);

  if (!opening || !closing) {
    return null;
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openingMinutes = opening.hours * 60 + opening.minutes;
  const closingMinutes = closing.hours * 60 + closing.minutes;

  if (closingMinutes === openingMinutes) {
    return true;
  }

  if (closingMinutes < openingMinutes) {
    return currentMinutes >= openingMinutes || currentMinutes <= closingMinutes;
  }

  return currentMinutes >= openingMinutes && currentMinutes <= closingMinutes;
}

export function isBusinessVerified(business: Business) {
  return business.status !== "REJECTED" || business.verificationStatus === "VERIFIED";
}

export function isBusinessQuickResponder(business: Business) {
  return Boolean(business.featured) || business.rating >= 4.6;
}

export function getBusinessYearsInOperation(business: Business) {
  if (!business.createdAt) {
    return null;
  }

  const createdAt = new Date(business.createdAt);

  if (Number.isNaN(createdAt.getTime())) {
    return null;
  }

  const now = new Date();
  const years = now.getFullYear() - createdAt.getFullYear();
  return Math.max(1, years + 1);
}

export function buildListingSeoHeading(filters: {
  category?: string;
  subcategory?: string;
  location?: string;
  city?: string;
  area?: string;
}) {
  const place = filters.area || filters.city || filters.location || defaultCity;
  const topic = filters.subcategory || filters.category || "Local Businesses";
  return `Best ${topic} in ${place}`;
}

export function searchBusinesses(
  filters: SearchFilters,
  sourceBusinesses: Business[] = businesses,
) {
  const keyword = filters.keyword ?? "";
  const query = filters.query ?? "";
  const location = filters.location ?? "";
  const state = normalize(filters.state);
  const category = normalize(filters.category);
  const subcategory = normalize(filters.subcategory);
  const city = normalize(filters.city);
  const area = normalize(filters.area);
  const selectedSkills = (filters.skills ?? []).map((value) => normalize(value)).filter(Boolean);
  const selectedTags = (filters.tags ?? []).map((value) => normalize(value)).filter(Boolean);
  const profileType = normalize(filters.profileType);
  const minimumRating = filters.rating ?? 0;
  const requireVerified = Boolean(filters.verified);
  const requireQuickResponse = Boolean(filters.quickResponse);
  const requireTopRated = Boolean(filters.topRated);
  const sort = filters.sort ?? "recommended";

  const filtered = sourceBusinesses.filter((business) => {
    const matchesQuery = matchesTokens(getSearchableValues(business), query || keyword);
    const matchesState = !state || normalize(business.state) === state;
    const matchesCategory = !category || normalize(business.category) === category;
    const matchesSubcategory =
      !subcategory || normalize(business.subcategory) === subcategory;
    const matchesCity =
      !city || normalizeCityForComparison(business.city) === normalizeCityForComparison(city);
    const matchesArea = !area || normalize(business.area) === area;
    const matchesSkills =
      selectedSkills.length === 0 ||
      selectedSkills.every((skill) =>
        [...(business.skills ?? []), ...business.services].some(
          (value) => normalize(value) === skill,
        ),
      );
    const matchesTags =
      selectedTags.length === 0 ||
      selectedTags.every((tag) => (business.tags ?? []).some((value) => normalize(value) === tag));
    const matchesProfileType = !profileType || normalize(business.profileType) === profileType;
    const matchesLocationFilter = matchesTokens(getLocationValues(business), location);
    const matchesRating = business.rating >= minimumRating;
    const matchesVerified = !requireVerified || isBusinessVerified(business);
    const matchesQuickResponse =
      !requireQuickResponse || isBusinessQuickResponder(business);
    const matchesTopRated = !requireTopRated || business.rating >= 4.5;

    return (
      matchesQuery &&
      matchesState &&
      matchesCategory &&
      matchesSubcategory &&
      matchesCity &&
      matchesArea &&
      matchesSkills &&
      matchesTags &&
      matchesProfileType &&
      matchesLocationFilter &&
      matchesRating &&
      matchesVerified &&
      matchesQuickResponse &&
      matchesTopRated
    );
  });

  return filtered.slice().sort((left, right) => {
    if (sort === "rating") {
      return right.rating - left.rating;
    }

    if (sort === "name") {
      return left.name.localeCompare(right.name);
    }

    if (sort === "newest") {
      return compareByNewest(left, right);
    }

    if (left.featured !== right.featured) {
      return Number(right.featured) - Number(left.featured);
    }

    if (left.rating !== right.rating) {
      return right.rating - left.rating;
    }

    if ((left.reviewCount ?? 0) !== (right.reviewCount ?? 0)) {
      return (right.reviewCount ?? 0) - (left.reviewCount ?? 0);
    }

    return compareByNewest(left, right);
  });
}
