import { cache } from "react";
import { fetchDirectoryPage, fetchBusinessesFromSupabase } from "./supabase-businesses";
import type { Business } from "./businesses";
import {
  getCategoryBySlug,
  getCategoryCityHref,
  getCategoryDefinition,
  getCategoryHref,
  getCityBySlug,
  getServiceBySlug,
  getServiceCityHref,
  matchesCitySlug,
  popularCityDefinitions,
  resolveDirectoryRoute,
} from "./category-taxonomy";

function normalize(value: string | null | undefined) {
  return (value ?? "").trim().toLowerCase();
}

function sortBusinessesForLandingPages(businesses: Business[]) {
  return businesses.slice().sort((left, right) => {
    if (left.featured !== right.featured) {
      return Number(right.featured) - Number(left.featured);
    }

    if (left.rating !== right.rating) {
      return right.rating - left.rating;
    }

    const leftCreatedAt = left.createdAt ? Date.parse(left.createdAt) : 0;
    const rightCreatedAt = right.createdAt ? Date.parse(right.createdAt) : 0;

    return rightCreatedAt - leftCreatedAt;
  });
}

function includesValue(values: Array<string | null | undefined>, target: string) {
  const normalizedTarget = normalize(target);

  return values.some((value) => normalize(value) === normalizedTarget);
}

// Read every approved page before filtering. Share this snapshot between metadata
// and rendering within a request, without retaining stale data across requests.
export const loadBusinessesForSeoPages = cache(async () => {
  const businesses = await fetchBusinessesFromSupabase({ maxRows: 250 });
  return sortBusinessesForLandingPages(businesses);
});

export function getBusinessesForDirectory(businesses: Business[], directorySlug: string, citySlug: string) {
  const context = resolveDirectoryRoute(directorySlug);
  if (!context) return [];
  if (context.kind === "service" && context.subcategoryName) {
    return getBusinessesForServiceCity(businesses, context.subcategoryName, citySlug);
  }
  if (context.profileTypeName) {
    return businesses.filter((business) =>
      String(business.profileType ?? "").toUpperCase() === context.profileTypeName &&
      (matchesCitySlug(business.city, citySlug) || matchesCitySlug(business.state, citySlug)));
  }
  return getBusinessesForCategory(businesses, context.categoryName, citySlug);
}

export function getBusinessesForCategory(
  businesses: Business[],
  categoryName: string,
  citySlug?: string,
) {
  return businesses.filter((business) => {
    if (normalize(business.category) !== normalize(categoryName)) {
      return false;
    }

    if (!citySlug) {
      return true;
    }

    return matchesCitySlug(business.city, citySlug) || matchesCitySlug(business.state, citySlug);
  });
}

export function getBusinessesForServiceCity(
  businesses: Business[],
  serviceName: string,
  citySlug: string,
) {
  return businesses.filter((business) => {
    const matchesService =
      includesValue([business.subcategory, ...business.services, business.name], serviceName) ||
      normalize(business.description).includes(normalize(serviceName));

    return (
      matchesService &&
      (matchesCitySlug(business.city, citySlug) || matchesCitySlug(business.state, citySlug))
    );
  });
}

export function getCategoryPageContext(categorySlug: string) {
  return getCategoryBySlug(categorySlug);
}

export function getServicePageContext(serviceSlug: string) {
  return getServiceBySlug(serviceSlug);
}

export function getCityPageContext(citySlug: string) {
  return getCityBySlug(citySlug);
}

export function buildRelatedServiceLinks(
  categoryName: string,
  cityLabel: string,
  currentService?: string | null,
  limit = 8,
) {
  const category = getCategoryDefinition(categoryName);
  const subcategories = category?.subcategories ?? [];

  return subcategories
    .filter((subcategory) => normalize(subcategory) !== normalize(currentService))
    .slice(0, limit)
    .map((subcategory) => ({
      label: `${subcategory} in ${cityLabel}`,
      href: getServiceCityHref(subcategory, cityLabel),
    }));
}

export function buildPopularCityLinks(categoryName: string, currentService?: string | null) {
  return popularCityDefinitions.slice(0, 10).map((city) => ({
    label: currentService
      ? `${currentService} in ${city.label}`
      : `${categoryName} in ${city.label}`,
    href: currentService
      ? getServiceCityHref(currentService, city.label)
      : getCategoryCityHref(categoryName, city.label),
  }));
}

export function buildTopCategoryLinks() {
  return [
    "Real Estate",
    "Loans & Finance",
    "Health & Medical",
    "Home Services",
    "Education",
    "Food & Restaurants",
  ].map((category) => ({
    label: category,
    href: getCategoryHref(category),
  }));
}

export function readDirectoryPage(value: string | string[] | undefined) {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page > 0 ? page : 1;
}

export const loadDirectoryPage = cache(async (kind: "category" | "service" | "directory", name: string, citySlug: string, page: number) => {
  const city = getCityBySlug(citySlug);
  const locations = city ? [...new Set([city.label, city.slug, ...city.matches])] : undefined;
  let filters: Parameters<typeof fetchDirectoryPage>[0] = { locations };
  if (kind === "category") filters.category = name;
  if (kind === "service") filters.service = name;
  if (kind === "directory") {
    const context = resolveDirectoryRoute(name);
    if (!context) throw new Error("Unknown directory");
    if (context.kind === "service" && context.subcategoryName) filters.service = context.subcategoryName;
    else if (context.profileTypeName) filters.profileType = context.profileTypeName;
    else filters.category = context.categoryName;
  }
  return fetchDirectoryPage(filters, page);
});
