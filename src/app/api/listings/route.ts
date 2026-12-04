import { NextResponse, type NextRequest } from "next/server";
import {
  searchBusinessesInSupabase,
} from "@/src/lib/supabase-businesses";
import {
  type SearchFilters,
  type SortOption,
} from "@/src/lib/businesses";
import { mergeDiscoveryFilters, parseDiscoveryQuery } from "@/src/lib/search-engine";
import { normalizeCity, normalizeState, parseLocationString } from "@/src/lib/location-normalization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 100;

function readParam(searchParams: URLSearchParams, key: string) {
  return searchParams.get(key)?.trim() ?? "";
}

function readBooleanParam(searchParams: URLSearchParams, key: string) {
  const value = searchParams.get(key);
  return value === "1" || value === "true";
}

function readArrayParam(searchParams: URLSearchParams, key: string) {
  const value = searchParams.get(key)?.trim() ?? "";

  if (!value) {
    return [];
  }

  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function readNumberParam(searchParams: URLSearchParams, key: string, fallback: number) {
  const value = Number(searchParams.get(key) ?? "");
  return Number.isFinite(value) ? value : fallback;
}

function readSortParam(searchParams: URLSearchParams): SortOption {
  const value = readParam(searchParams, "sort");

  if (value === "rating" || value === "name" || value === "newest") {
    return value;
  }

  return "recommended";
}

function buildFilters(searchParams: URLSearchParams): SearchFilters {
  return {
    keyword: readParam(searchParams, "keyword"),
    query: readParam(searchParams, "q") || readParam(searchParams, "query"),
    location: readParam(searchParams, "location"),
    state: readParam(searchParams, "state"),
    city: readParam(searchParams, "city"),
    area: readParam(searchParams, "area"),
    category: readParam(searchParams, "category"),
    subcategory: readParam(searchParams, "subcategory"),
    profileType: readParam(searchParams, "profileType"),
    skills: readArrayParam(searchParams, "skills"),
    tags: readArrayParam(searchParams, "tags"),
    rating: readNumberParam(searchParams, "rating", 0),
    verified: readBooleanParam(searchParams, "verified"),
    quickResponse: readBooleanParam(searchParams, "quickResponse"),
    topRated: readBooleanParam(searchParams, "topRated"),
    sort: readSortParam(searchParams),
  };
}

export async function GET(request: NextRequest) {
  const page = Math.max(DEFAULT_PAGE, Math.floor(readNumberParam(request.nextUrl.searchParams, "page", DEFAULT_PAGE)));
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Math.floor(readNumberParam(request.nextUrl.searchParams, "pageSize", DEFAULT_PAGE_SIZE))),
  );

  try {
    const naturalQuery =
      readParam(request.nextUrl.searchParams, "q") ||
      readParam(request.nextUrl.searchParams, "query");
    const filters = mergeDiscoveryFilters(
      buildFilters(request.nextUrl.searchParams),
      parseDiscoveryQuery(naturalQuery),
    );
    if (filters.location && !filters.city && !filters.state) {
      const normalizedLocation = parseLocationString(filters.location);

      if (normalizedLocation.city) {
        filters.city = normalizeCity(normalizedLocation.city, normalizedLocation.state);
        filters.location = "";
      } else if (normalizedLocation.state) {
        filters.state = normalizeState(normalizedLocation.state);
        filters.location = "";
      }
    }
    const result = await searchBusinessesInSupabase({
      filters,
      page,
      pageSize,
    });

    return NextResponse.json(
      {
        items: result.items,
        pagination: result.pagination,
        facets: result.facets,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "We couldn't load discovery listings right now.",
      },
      { status: 500 },
    );
  }
}
