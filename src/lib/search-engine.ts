import { majorCityOptions, stateOptions, type SearchFilters } from "./businesses";
import { categoryNames } from "./category-taxonomy";
import { inferCategoryFromText, inferLocationFromText } from "./classification-engine";
import { matchAliasInText, normalizeCity, normalizeState } from "./location-normalization";

const STOP_WORDS = new Set(["a", "an", "and", "at", "for", "in", "near", "of", "on", "or", "the", "with"]);

const CATEGORY_PHRASES: Array<{ pattern: RegExp; category: string; profileType?: string }> = [
  { pattern: /\bfreelancer(s)?\b/i, category: "Freelancers", profileType: "FREELANCER" },
  { pattern: /\bconsultant(s)?\b/i, category: "Consultants", profileType: "CONSULTANT" },
  { pattern: /\bengineer(s|ing)?\b/i, category: "Engineers", profileType: "ENGINEER" },
  { pattern: /\bmedia planning\b/i, category: "Media Planning" },
  { pattern: /\bngo(s)?\b/i, category: "NGO / Social Services", profileType: "NGO" },
  { pattern: /\bagency|agencies\b/i, category: "Agencies", profileType: "AGENCY" },
  { pattern: /\bcontractor(s)?\b/i, category: "Contractors", profileType: "CONTRACTOR" },
];

function tokenize(query: string) {
  return query
    .toLowerCase()
    .replace(/[^\w\s]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token));
}

function findCategoryInQuery(query: string) {
  const normalized = query.toLowerCase();

  for (const phrase of CATEGORY_PHRASES) {
    if (phrase.pattern.test(normalized)) {
      return phrase;
    }
  }

  const rule = inferCategoryFromText(query);

  if (rule) {
    return { category: rule.category, profileType: rule.profileType };
  }

  for (const name of categoryNames) {
    if (normalized.includes(name.toLowerCase())) {
      return { category: name, profileType: undefined };
    }
  }

  return null;
}

function hasKnownLocationInQuery(query: string) {
  const normalized = query.toLowerCase();

  return Boolean(
    matchAliasInText(query, "city") ||
      matchAliasInText(query, "state") ||
      majorCityOptions.some((city) => normalized.includes(city.toLowerCase())) ||
      stateOptions.some((state) => normalized.includes(state.toLowerCase())),
  );
}

function stripMatchedPhrases(query: string, ...phrases: string[]) {
  let result = query;

  for (const phrase of phrases) {
    if (!phrase) continue;
    result = result.replace(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), " ");
  }

  return result.replace(/\s+/g, " ").trim();
}

export interface ParsedDiscoveryQuery extends SearchFilters {
  rawQuery: string;
  matchedCategory?: string;
  matchedCity?: string;
  matchedState?: string;
}

/**
 * Parse natural-language discovery queries into structured filters.
 *
 * Examples:
 * - "freelancer hyderabad" -> category/profile + city
 * - "engineers in ap" -> category + state
 * - "consultants bangalore" -> category + city
 * - "media planning hyderabad" -> category + city
 */
export function parseDiscoveryQuery(rawQuery: string): ParsedDiscoveryQuery {
  const query = rawQuery
    .trim()
    .replace(/\bfree\s+lancer(s)?\b/gi, "freelancer$1")
    .replace(/\s+/g, " ");

  if (!query) {
    return { rawQuery: query, query: "" };
  }

  const location = hasKnownLocationInQuery(query)
    ? inferLocationFromText(query)
    : { city: "", state: "", area: "" };
  const categoryMatch = findCategoryInQuery(query);

  let remaining = query;

  if (categoryMatch?.category) {
    remaining = stripMatchedPhrases(remaining, categoryMatch.category, "freelancers", "consultants", "engineers");
  }

  if (location.city) {
    remaining = stripMatchedPhrases(
      remaining,
      location.city,
      "hyderabad",
      "bangalore",
      "bengaluru",
      "blr",
      "hyd",
    );
  }

  if (location.state) {
    remaining = stripMatchedPhrases(remaining, location.state, "ap", "ts", "andhra pradesh", "telangana");
  }

  remaining = remaining.replace(/\bin\b/gi, " ").replace(/\s+/g, " ").trim();

  const filters: ParsedDiscoveryQuery = {
    rawQuery: query,
    query: remaining || query,
    city: location.city || undefined,
    state: location.state || undefined,
    category: categoryMatch?.category,
    profileType: categoryMatch?.profileType,
    matchedCategory: categoryMatch?.category,
    matchedCity: location.city || undefined,
    matchedState: location.state || undefined,
  };

  if (filters.city) {
    filters.city = normalizeCity(filters.city, filters.state ?? "");
  }

  if (filters.state) {
    filters.state = normalizeState(filters.state);
  }

  return filters;
}

export function mergeDiscoveryFilters(
  explicit: SearchFilters,
  parsed: ParsedDiscoveryQuery,
): SearchFilters {
  const naturalQuery = explicit.query || explicit.keyword || parsed.rawQuery;

  if (!naturalQuery?.trim()) {
    return explicit;
  }

  const fromQuery = parseDiscoveryQuery(naturalQuery);

  return {
    ...explicit,
    query: fromQuery.query || explicit.query,
    keyword: explicit.keyword,
    category: explicit.category || fromQuery.category,
    subcategory: explicit.subcategory || fromQuery.subcategory,
    city: explicit.city || fromQuery.city,
    // Keep state strict only when explicitly selected by user.
    // Inferred state from a city token can hide rows where state is empty.
    state: explicit.state,
    area: explicit.area || fromQuery.area,
    // Keep profile type strict only when user explicitly selects it.
    // Auto-inferred profile type can hide valid rows if imported schema fallback
    // stored profile metadata in description.
    profileType: explicit.profileType,
    location: explicit.location || fromQuery.location,
    skills: explicit.skills?.length ? explicit.skills : fromQuery.skills,
    tags: explicit.tags?.length ? explicit.tags : fromQuery.tags,
    rating: explicit.rating,
    verified: explicit.verified,
    quickResponse: explicit.quickResponse,
    topRated: explicit.topRated,
    sort: explicit.sort,
  };
}
