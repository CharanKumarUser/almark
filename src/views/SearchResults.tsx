"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck,
  ChevronRight,
  Filter,
  SlidersHorizontal,
  Star,
  Zap,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getListingProfileTypeLabel } from "@/src/lib/listing-profiles";
import { cn } from "@/lib/utils";
import { useAppState } from "../components/app-state";
import { SearchBar } from "../components/common/SearchBar";
import {
  buildListingSeoHeading,
  stateOptions,
  type Business,
  type SortOption,
} from "../lib/businesses";

const sortLabels: Record<SortOption, string> = {
  recommended: "Recommended",
  rating: "Highest rated",
  name: "Alphabetical A-Z",
  newest: "Newest",
};

const SEARCH_PAGE_SIZE = 100;

interface ListingSearchResponse {
  items?: Business[];
  pagination?: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
  facets?: {
    states?: string[];
    cities?: string[];
    areas?: string[];
    categories?: string[];
    subcategories?: string[];
    profileTypes?: string[];
  };
  message?: unknown;
}

const ratingOptions = [
  { label: "All", value: 0 },
  { label: "4.5+", value: 4.5 },
  { label: "4.0+", value: 4.0 },
  { label: "3.5+", value: 3.5 },
];

const filterFieldClassName =
  "h-10 rounded-lg border-[#d8e8f3] bg-white px-3 text-sm text-[#173456] shadow-none transition placeholder:text-[#7d94b0] focus:border-[#8fc4f3] focus:ring-2 focus:ring-[#dceeff]";

const filterSelectClassName =
  "h-10 w-full rounded-lg border border-[#d8e8f3] bg-white px-3 text-sm font-medium text-[#173456] shadow-none outline-none transition focus:border-[#8fc4f3] focus:ring-2 focus:ring-[#dceeff] disabled:cursor-not-allowed disabled:bg-[#f5f8fb] disabled:text-[#91a2b7]";

const filterToggleClassName =
  "inline-flex min-h-9 items-center rounded-lg border px-3 py-2 text-xs font-semibold transition";

function isSortOption(value: string | null): value is SortOption {
  return value !== null && value in sortLabels;
}

function normalizeLocationValue(value: string) {
  const normalizedValue = value.trim().toLowerCase();
  return normalizedValue === "bangalore" ? "bengaluru" : normalizedValue;
}

function findMatchingCity(location: string, cities: string[]) {
  const normalizedLocation = normalizeLocationValue(location);

  return cities.find((city) => normalizeLocationValue(city) === normalizedLocation);
}

function FilterSkeleton() {
  return (
    <div className="rounded-[1.75rem] border border-[#d8e8f3] bg-white/90 p-5 shadow-[0_16px_36px_rgba(86,128,165,0.1)] lg:sticky lg:top-28">
      <div className="h-5 w-20 animate-pulse rounded-full bg-[#e4eef7]" />
      <div className="mt-6 space-y-5">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-3">
            <div className="h-4 w-24 animate-pulse rounded-full bg-[#e4eef7]" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 3 }).map((__, optionIndex) => (
                <div
                  key={optionIndex}
                  className="h-9 w-20 animate-pulse rounded-full bg-[#eef5fb]"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-[#d8e8f3] bg-white/90">
      {Array.from({ length: 10 }).map((_, index) => (
        <div key={index} className="grid gap-3 border-b border-[#e7f0f7] p-4 md:grid-cols-[72px_1.5fr_1fr_1fr_1.2fr]">
          <div className="h-4 animate-pulse rounded-full bg-[#e4eef7]" />
          <div className="h-4 animate-pulse rounded-full bg-[#e4eef7]" />
          <div className="h-4 animate-pulse rounded-full bg-[#e4eef7]" />
          <div className="h-4 animate-pulse rounded-full bg-[#e4eef7]" />
          <div className="h-4 animate-pulse rounded-full bg-[#e4eef7]" />
        </div>
      ))}
    </div>
  );
}

function formatListValue(values: Array<string | null | undefined>, fallback = "-") {
  const text = values.map((value) => value?.trim()).filter(Boolean).join(", ");
  return text || fallback;
}

function SearchListingTable({ listings }: { listings: Business[] }) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-[#d8e8f3] bg-white/95 shadow-[0_16px_36px_rgba(86,128,165,0.08)]">
      <div className="hidden grid-cols-[72px_minmax(220px,1.4fr)_minmax(150px,0.9fr)_minmax(180px,1fr)_minmax(220px,1.2fr)_110px] gap-4 border-b border-[#d8e8f3] bg-[#f5faff] px-4 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#6d86a3] lg:grid">
        <span>Sl No</span>
        <span>Name</span>
        <span>Category</span>
        <span>Location</span>
        <span>Contact / Details</span>
        <span>Action</span>
      </div>

      <div className="divide-y divide-[#e7f0f7]">
        {listings.map((business, index) => {
          const skills = business.skills?.length ? business.skills : business.services;
          const detailText = formatListValue(
            [
              business.specialization,
              business.functionalArea,
              business.resumeTitle,
              skills.slice(0, 3).join(", "),
            ],
            business.description,
          );

          return (
            <div
              key={business.slug}
              className="grid gap-3 px-4 py-4 text-sm text-[#385878] transition hover:bg-[#f8fbff] lg:grid-cols-[72px_minmax(220px,1.4fr)_minmax(150px,0.9fr)_minmax(180px,1fr)_minmax(220px,1.2fr)_110px] lg:items-start lg:gap-4"
            >
              <div className="font-bold text-[#7d94b0]">
                <span className="lg:hidden">Sl No: </span>
                {index + 1}
              </div>

              <div>
                <Link
                  href={`/business/${business.slug}`}
                  className="font-semibold text-[#173456] transition hover:text-[#4b86f6]"
                >
                  {business.name}
                </Link>
                <div className="mt-1 text-xs text-[#6b86a2]">
                  {getListingProfileTypeLabel(business.profileType)}
                </div>
              </div>

              <div>
                <div className="font-medium text-[#173456]">{business.category}</div>
                {business.subcategory ? (
                  <div className="mt-1 text-xs text-[#6b86a2]">{business.subcategory}</div>
                ) : null}
              </div>

              <div>
                <div className="font-medium text-[#173456]">{business.city}</div>
                <div className="mt-1 text-xs text-[#6b86a2]">
                  {formatListValue([business.area, business.state])}
                </div>
              </div>

              <div className="min-w-0">
                <div className="font-medium text-[#173456]">{business.phone}</div>
                {business.email ? <div className="mt-1 break-all text-xs text-[#6b86a2]">{business.email}</div> : null}
                <div className="mt-1 line-clamp-2 text-xs leading-5 text-[#6b86a2]">{detailText}</div>
              </div>

              <Link
                href={`/business/${business.slug}`}
                className="inline-flex h-9 items-center justify-center rounded-full border border-[#d8e8f3] bg-white px-3 text-xs font-semibold text-[#244970] transition hover:border-[#4b86f6]/50 hover:text-[#4b86f6]"
              >
                View
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SearchResults() {
  const router = useRouter();
  const pathname = usePathname() ?? "/search";
  const searchParams = useSearchParams();
  const { preferredCity, saveRecentSearch, setPreferredCity } = useAppState();
  const [draftQuery, setDraftQuery] = useState(searchParams.get("q") ?? "");
  const [draftLocation, setDraftLocation] = useState(
    searchParams.get("location") ?? searchParams.get("city") ?? preferredCity,
  );
  const [draftFilterKeyword, setDraftFilterKeyword] = useState(searchParams.get("keyword") ?? "");
  const [showFilters, setShowFilters] = useState(false);
  const [results, setResults] = useState<Business[]>([]);
  const [isLoadingBusinesses, setIsLoadingBusinesses] = useState(true);
  const [businessLoadError, setBusinessLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [facets, setFacets] = useState<NonNullable<ListingSearchResponse["facets"]>>({
    states: stateOptions,
    cities: [],
    areas: [],
    categories: [],
    subcategories: [],
    profileTypes: [],
  });
  const [pagination, setPagination] = useState<
    NonNullable<ListingSearchResponse["pagination"]>
  >({
    page: 1,
    pageSize: SEARCH_PAGE_SIZE,
    total: 0,
    totalPages: 1,
    hasPreviousPage: false,
    hasNextPage: false,
  });

  const query = searchParams.get("q") ?? "";
  const keyword = searchParams.get("keyword") ?? "";
  const location = searchParams.get("location") ?? "";
  const selectedState = searchParams.get("state") ?? "";
  const selectedCategory = searchParams.get("category") ?? "";
  const selectedSubcategory = searchParams.get("subcategory") ?? "";
  const selectedCity = searchParams.get("city") ?? "";
  const selectedArea = searchParams.get("area") ?? "";
  const selectedProfileType = searchParams.get("profileType") ?? "";
  const selectedSkill = searchParams.get("skills") ?? "";
  const selectedTag = searchParams.get("tags") ?? "";
  const ratingParam = Number(searchParams.get("rating") ?? "0");
  const selectedRating = Number.isFinite(ratingParam) ? ratingParam : 0;
  const verifiedOnly = searchParams.get("verified") === "1";
  const quickResponseOnly = searchParams.get("quickResponse") === "1";
  const topRatedOnly = searchParams.get("topRated") === "1";
  const sortParam = searchParams.get("sort");
  const selectedSort: SortOption = isSortOption(sortParam) ? sortParam : "recommended";
  const searchParamsString = searchParams.toString();
  const hasExplicitLocationFilter = Boolean(location || selectedState || selectedCity || selectedArea);
  const effectiveLocation = selectedArea || selectedCity || location || selectedState || preferredCity;

  useEffect(() => {
    setDraftQuery(query);
  }, [query]);

  useEffect(() => {
    setDraftFilterKeyword(keyword);
  }, [keyword]);

  useEffect(() => {
    const nextKeyword = draftFilterKeyword.trim();

    if (nextKeyword === keyword) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      const next = new URLSearchParams(searchParamsString);

      if (nextKeyword.length >= 2) {
        next.set("keyword", nextKeyword);
      } else {
        next.delete("keyword");
      }

      next.delete("page");
      const nextQuery = next.toString();
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname);
    }, 350);

    return () => window.clearTimeout(timeoutId);
  }, [draftFilterKeyword, keyword, pathname, router, searchParamsString]);

  useEffect(() => {
    setDraftLocation(location || selectedCity || preferredCity);
  }, [location, preferredCity, selectedCity]);

  useEffect(() => {
    let isActive = true;

    const loadBusinesses = async () => {
      setIsLoadingBusinesses(true);
      setBusinessLoadError(null);

      try {
        const nextApiParams = new URLSearchParams(searchParamsString);
        nextApiParams.set("pageSize", String(SEARCH_PAGE_SIZE));
        nextApiParams.delete("page");
        if (!hasExplicitLocationFilter && preferredCity) {
          nextApiParams.set("city", preferredCity);
        }
        const response = await fetch(
          `/api/listings?${nextApiParams.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );
        const payload = (await response.json().catch(() => null)) as ListingSearchResponse | null;

        if (!response.ok) {
          throw new Error(
            typeof payload?.message === "string"
              ? payload.message
              : "We couldn't load live search results right now. Please try again shortly.",
          );
        }

        if (!isActive) {
          return;
        }

        setResults(Array.isArray(payload?.items) ? payload.items : []);
        setPagination(
          payload?.pagination ?? {
            page: 1,
            pageSize: SEARCH_PAGE_SIZE,
            total: 0,
            totalPages: 1,
            hasPreviousPage: false,
            hasNextPage: false,
          },
        );
        setFacets({
          states: payload?.facets?.states?.length ? payload.facets.states : stateOptions,
          cities: payload?.facets?.cities ?? [],
          areas: payload?.facets?.areas ?? [],
          categories: payload?.facets?.categories ?? [],
          subcategories: payload?.facets?.subcategories ?? [],
          profileTypes: payload?.facets?.profileTypes ?? [],
        });
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error("[search] failed to load discovery listings", error);
        setResults([]);
        setPagination((current) => ({
          ...current,
          page: 1,
          total: 0,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        }));
        setBusinessLoadError(
          error instanceof Error
            ? error.message
            : "We couldn't load live search results right now. Please try again shortly.",
        );
      } finally {
        if (isActive) {
          setIsLoadingBusinesses(false);
        }
      }
    };

    void loadBusinesses();

    return () => {
      isActive = false;
    };
  }, [hasExplicitLocationFilter, preferredCity, reloadKey, searchParamsString]);

  const availableCategories = facets.categories ?? [];
  const availableSubcategories = facets.subcategories ?? [];
  const availableCities = facets.cities ?? [];
  const availableAreas = facets.areas ?? [];
  const availableProfileTypes = facets.profileTypes ?? [];
  const categoryListId = "allmark-search-category-options";
  const stateListId = "allmark-search-state-options";
  const cityListId = "allmark-search-city-options";

  const updateSearchParams = (updates: Record<string, string | number | null>) => {
    const next = new URLSearchParams(searchParamsString);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === "" || value === 0) {
        next.delete(key);
        return;
      }

      next.set(key, String(value));
    });

    if (updates.page === undefined) {
      next.delete("page");
    }

    const nextQuery = next.toString();
    router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname);
  };

  const handleSearch = ({
    query: nextQuery,
    location: nextLocation,
  }: {
    query: string;
    location: string;
  }) => {
    if (nextQuery) {
      saveRecentSearch(nextQuery, nextLocation || preferredCity);
    }

    const matchingCity = findMatchingCity(nextLocation, availableCities);

    if (matchingCity) {
      setPreferredCity(matchingCity);
    }

    updateSearchParams({
      q: nextQuery,
      keyword: null,
      location: nextLocation,
      state: null,
      city: null,
      area: null,
    });
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();

    if (query) {
      next.set("q", query);
    }

    if (location) {
      next.set("location", location);
    }

    router.push(next.toString() ? `${pathname}?${next.toString()}` : pathname);
  };

  const locationLabel = effectiveLocation;
  const headerTitle = buildListingSeoHeading({
    category: selectedCategory,
    subcategory: selectedSubcategory || keyword || query,
    location: selectedArea || location || selectedState || (!hasExplicitLocationFilter ? preferredCity : ""),
    city: selectedCity || (!hasExplicitLocationFilter ? preferredCity : selectedState),
    area: selectedArea,
  });

  const hasActiveFilters = Boolean(
    keyword ||
      query ||
      location ||
      selectedState ||
      selectedCategory ||
      selectedSubcategory ||
      selectedCity ||
      selectedArea ||
      selectedProfileType ||
      selectedSkill ||
      selectedTag ||
      selectedRating ||
      verifiedOnly ||
      quickResponseOnly ||
      topRatedOnly,
  );
  const hasLiveListings = pagination.total > 0;

  return (
    <div className="pb-24 pt-24">
      <section className="container directory-container">
        <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-[#6b86a2]">
          <Link href="/" className="transition hover:text-[#173456]">
            Home
          </Link>
          <ChevronRight className="size-4" />
          <Link href="/search" className="transition hover:text-[#173456]">
            Search
          </Link>
          <ChevronRight className="size-4" />
          <span className="font-semibold text-[#173456]">{headerTitle}</span>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-[#d7e7f2] bg-[linear-gradient(180deg,#f6fbff_0%,#ffffff_100%)] p-5 shadow-[0_18px_48px_rgba(86,128,165,0.1)] md:p-6">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(76,135,246,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(76,135,246,0.04)_1px,transparent_1px)] bg-[size:42px_42px]" />
          <div className="relative space-y-5">
            <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/90 px-4 py-2 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-[#4b86f6] shadow-[0_10px_24px_rgba(86,128,165,0.07)]">
                  <span className="flex h-2.5 w-2.5 rounded-full bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_60%,#f5b21d_100%)]" />
                  Explore
                </div>
                <h1 className="mt-4 max-w-3xl font-display text-3xl leading-tight text-foreground md:text-[3.6rem]">
                  {headerTitle}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-[#607fa1] md:text-base">
                  Search, filter, and compare trusted local businesses without the clutter.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-[#d7e6f4] bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#31486c]">
                    {locationLabel}
                  </span>
                  {selectedSubcategory || selectedCategory ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-xs font-semibold text-[#31486c]">
                      {selectedSubcategory || selectedCategory}
                    </span>
                  ) : null}
                  {query ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-xs font-semibold text-[#31486c]">
                      Query: {query}
                    </span>
                  ) : null}
                </div>
              </div>

              <SearchBar
                initialQuery={draftQuery}
                initialLocation={draftLocation}
                onSearch={handleSearch}
                className="xl:mt-1 xl:max-w-[42rem] xl:flex-1"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="container directory-container mt-8">
        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)]">
          <aside className={cn("space-y-5", showFilters ? "block" : "hidden lg:block")}>
            {isLoadingBusinesses ? (
              <FilterSkeleton />
            ) : (
              <div className="overflow-hidden rounded-2xl border border-[#d8e8f3] bg-white shadow-[0_12px_28px_rgba(86,128,165,0.08)] lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
                <div className="flex items-center justify-between border-b border-[#e6f0f8] bg-[#f8fbff] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Filter className="size-4 text-[#4b86f6]" />
                    <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#173456]">
                      Filters
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="text-xs font-bold text-[#5f7fa2] transition hover:text-[#173456]"
                  >
                    Reset
                  </button>
                </div>

                {businessLoadError ? (
                  <div className="m-4 rounded-xl border border-[#f2d6d6]/90 bg-[#fff7f7]/88 px-4 py-4 text-sm text-[#9a4e4e]">
                    Search filters are unavailable until live businesses load again.
                  </div>
                ) : (
                  <div className="space-y-4 p-4">
                    <div className="space-y-2">
                      <p className="text-[0.8rem] font-semibold text-[#20385f]">Keyword</p>
                      <Input
                        value={draftFilterKeyword}
                        onChange={(event) => setDraftFilterKeyword(event.target.value)}
                        placeholder="Search keyword"
                        className={filterFieldClassName}
                      />
                      {draftFilterKeyword.trim().length === 1 ? (
                        <p className="text-[0.72rem] font-medium text-[#7d94b0]">
                          Type at least 2 letters to filter.
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <p className="text-[0.8rem] font-semibold text-[#20385f]">Category</p>
                      <Input
                        value={selectedCategory}
                        onChange={(event) =>
                          updateSearchParams({
                            category: event.target.value,
                            subcategory: null,
                          })
                        }
                        list={categoryListId}
                        placeholder="All categories"
                        className={filterFieldClassName}
                      />
                      <datalist id={categoryListId}>
                        {availableCategories.map((category) => (
                          <option key={category} value={category} />
                        ))}
                      </datalist>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                      <div className="space-y-2">
                        <p className="text-[0.8rem] font-semibold text-[#20385f]">Profile</p>
                        <select
                          value={selectedProfileType}
                          onChange={(event) =>
                            updateSearchParams({ profileType: event.target.value })
                          }
                          className={filterSelectClassName}
                        >
                          <option value="">All profiles</option>
                          {availableProfileTypes.map((profileType) => (
                            <option key={profileType} value={profileType}>
                              {getListingProfileTypeLabel(profileType)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-2">
                        <p className="text-[0.8rem] font-semibold text-[#20385f]">City</p>
                        <Input
                          value={selectedCity}
                          onChange={(event) =>
                            updateSearchParams({ city: event.target.value, area: null })
                          }
                          list={cityListId}
                          placeholder="All cities"
                          className={filterFieldClassName}
                        />
                        <datalist id={cityListId}>
                          {availableCities.map((city) => (
                            <option key={city} value={city} />
                          ))}
                        </datalist>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[0.8rem] font-semibold text-[#20385f]">Area</p>
                      <Input
                        value={selectedArea}
                        onChange={(event) => updateSearchParams({ area: event.target.value })}
                        list="allmark-search-area-options"
                        placeholder="All areas"
                        className={filterFieldClassName}
                      />
                      <datalist id="allmark-search-area-options">
                        {availableAreas.map((area) => (
                          <option key={area} value={area} />
                        ))}
                      </datalist>
                    </div>

                    <div className="space-y-2 border-t border-[#eef4fa] pt-4">
                      <p className="text-[0.8rem] font-semibold text-[#20385f]">Minimum rating</p>
                      <div className="flex flex-wrap gap-2">
                        {ratingOptions.map((option) => (
                          <button
                            key={option.label}
                            type="button"
                            onClick={() =>
                              updateSearchParams({
                                rating: selectedRating === option.value ? null : option.value,
                              })
                            }
                            className={cn(
                              filterToggleClassName,
                              selectedRating === option.value
                                ? "border-[#4b86f6] bg-[#4b86f6] text-white"
                                : "border-[#d8e8f3] bg-white text-[#6483a5] hover:border-[#8fc4f3] hover:text-[#173456]",
                            )}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[0.8rem] font-semibold text-[#20385f]">Trust signals</p>
                      <div className="grid gap-2">
                        <button
                          type="button"
                          onClick={() => updateSearchParams({ verified: verifiedOnly ? null : 1 })}
                          className={cn(
                            filterToggleClassName,
                            verifiedOnly
                              ? "border-[#4b86f6] bg-[#4b86f6] text-white"
                              : "border-[#d8e8f3] bg-white text-[#6483a5] hover:border-[#8fc4f3] hover:text-[#173456]",
                          )}
                        >
                          <BadgeCheck className="mr-1 size-3.5" />
                          Verified
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateSearchParams({ quickResponse: quickResponseOnly ? null : 1 })
                          }
                          className={cn(
                            filterToggleClassName,
                            quickResponseOnly
                              ? "border-[#4b86f6] bg-[#4b86f6] text-white"
                              : "border-[#d8e8f3] bg-white text-[#6483a5] hover:border-[#8fc4f3] hover:text-[#173456]",
                          )}
                        >
                          <Zap className="mr-1 size-3.5" />
                          Quick response
                        </button>
                        <button
                          type="button"
                          onClick={() => updateSearchParams({ topRated: topRatedOnly ? null : 1 })}
                          className={cn(
                            filterToggleClassName,
                            topRatedOnly
                              ? "border-[#4b86f6] bg-[#4b86f6] text-white"
                              : "border-[#d8e8f3] bg-white text-[#6483a5] hover:border-[#8fc4f3] hover:text-[#173456]",
                          )}
                        >
                          <Star className="mr-1 size-3.5" />
                          Top rated
                        </button>
                      </div>
                    </div>

                    <details className="group rounded-xl border border-[#e6f0f8] bg-[#f8fbff]">
                      <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#5f7fa2]">
                        More filters
                        <span className="text-base leading-none transition group-open:rotate-45">+</span>
                      </summary>
                      <div className="space-y-4 border-t border-[#e6f0f8] bg-white p-3">
                        <div className="space-y-2">
                          <p className="text-[0.8rem] font-semibold text-[#20385f]">State</p>
                          <Input
                            value={selectedState}
                            onChange={(event) =>
                              updateSearchParams({ state: event.target.value, city: null, area: null })
                            }
                            list={stateListId}
                            placeholder="All states"
                            className={filterFieldClassName}
                          />
                          <datalist id={stateListId}>
                            {stateOptions.map((state) => (
                              <option key={state} value={state} />
                            ))}
                          </datalist>
                        </div>

                        <div className="space-y-2">
                          <p className="text-[0.8rem] font-semibold text-[#20385f]">Subcategory</p>
                          <select
                            value={selectedSubcategory}
                            onChange={(event) =>
                              updateSearchParams({
                                subcategory: event.target.value,
                              })
                            }
                            disabled={!selectedCategory}
                            className={filterSelectClassName}
                          >
                            <option value="">
                              {selectedCategory ? "All subcategories" : "Choose a category first"}
                            </option>
                            {availableSubcategories.map((subcategory) => (
                              <option key={subcategory} value={subcategory}>
                                {subcategory}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-2">
                          <p className="text-[0.8rem] font-semibold text-[#20385f]">Skills</p>
                          <Input
                            value={selectedSkill}
                            onChange={(event) => updateSearchParams({ skills: event.target.value })}
                            placeholder="Skill or service"
                            className={filterFieldClassName}
                          />
                        </div>

                        <div className="space-y-2">
                          <p className="text-[0.8rem] font-semibold text-[#20385f]">Tags</p>
                          <Input
                            value={selectedTag}
                            onChange={(event) => updateSearchParams({ tags: event.target.value })}
                            placeholder="Tag"
                            className={filterFieldClassName}
                          />
                        </div>
                      </div>
                    </details>
                  </div>
                )}
              </div>
            )}
          </aside>

          <div className="space-y-5">
            <div className="rounded-[1.75rem] border border-[#d8e8f3] bg-white/90 p-5 shadow-[0_16px_36px_rgba(86,128,165,0.1)]">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#7d94b0]">
                    {isLoadingBusinesses
                      ? "Loading live listings"
                      : businessLoadError
                        ? "Search unavailable"
                        : `${pagination.total} listings found`}
                  </p>
                  <h2 className="mt-1 text-2xl font-display font-semibold text-foreground">
                    Cleaner results
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => setShowFilters((current) => !current)}
                    className="h-11 rounded-full px-4 lg:hidden"
                  >
                    <Filter className="size-4" />
                    Filters
                  </Button>

                  <div className="flex items-center gap-2 rounded-full border border-[#d8e8f3] bg-[#f9fcff] px-4">
                    <SlidersHorizontal className="size-4 text-[#7d94b0]" />
                    <select
                      value={selectedSort}
                      onChange={(event) =>
                        updateSearchParams({ sort: event.target.value as SortOption })
                      }
                      className="h-11 bg-transparent text-sm font-medium outline-none"
                    >
                      {(Object.keys(sortLabels) as SortOption[]).map((sort) => (
                        <option key={sort} value={sort}>
                          {sortLabels[sort]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {hasActiveFilters && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {keyword ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      Keyword: {keyword}
                    </span>
                  ) : null}
                  {query ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {query}
                    </span>
                  ) : null}
                  {selectedState ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {selectedState}
                    </span>
                  ) : null}
                  {location ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {location}
                    </span>
                  ) : null}
                  {selectedCategory ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {selectedCategory}
                    </span>
                  ) : null}
                  {selectedSubcategory ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {selectedSubcategory}
                    </span>
                  ) : null}
                  {selectedCity ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {selectedCity}
                    </span>
                  ) : null}
                  {selectedArea ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {selectedArea}
                    </span>
                  ) : null}
                  {selectedProfileType ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {getListingProfileTypeLabel(selectedProfileType)}
                    </span>
                  ) : null}
                  {selectedSkill ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      Skill: {selectedSkill}
                    </span>
                  ) : null}
                  {selectedTag ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      Tag: {selectedTag}
                    </span>
                  ) : null}
                  {selectedRating ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      {selectedRating}+ rating
                    </span>
                  ) : null}
                  {verifiedOnly ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      Verified
                    </span>
                  ) : null}
                  {quickResponseOnly ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      Quick response
                    </span>
                  ) : null}
                  {topRatedOnly ? (
                    <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-sm font-medium text-[#31486c]">
                      Top rated
                    </span>
                  ) : null}
                </div>
              )}
            </div>

            {isLoadingBusinesses ? (
              <ResultSkeleton />
            ) : businessLoadError ? (
              <div className="rounded-[2rem] border border-[#f2d6d6]/90 bg-[#fff7f7]/88 p-10 text-center shadow-[0_16px_36px_rgba(154,78,78,0.1)]">
                <h2 className="text-2xl font-display font-semibold text-foreground">
                  Search is temporarily unavailable
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#9a4e4e] md:text-base">
                  {businessLoadError}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setReloadKey((current) => current + 1)}
                    className={cn(buttonVariants({ variant: "default", size: "lg" }), "rounded-full px-5")}
                  >
                    Try again
                  </button>
                  <Link
                    href="/add-business"
                    className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-5")}
                  >
                    Add business
                  </Link>
                </div>
              </div>
            ) : hasLiveListings && results.length > 0 ? (
              <SearchListingTable listings={results} />
            ) : hasLiveListings ? (
              <div className="rounded-[2rem] border border-dashed border-[#d7e6f4] bg-white/88 p-10 text-center shadow-[0_16px_36px_rgba(86,128,165,0.12)]">
                <h2 className="text-2xl font-display font-semibold text-foreground">
                  No listings match these filters
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
                  Try a broader search, switch city, or remove a couple of filters.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className={cn(buttonVariants({ variant: "default", size: "lg" }), "rounded-full px-5")}
                  >
                    Clear filters
                  </button>
                  <Link
                    href="/add-business"
                    className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-5")}
                  >
                    Add business
                  </Link>
                </div>
              </div>
            ) : (
              <div className="rounded-[2rem] border border-dashed border-[#d7e6f4] bg-white/88 p-10 text-center shadow-[0_16px_36px_rgba(86,128,165,0.12)]">
                <h2 className="text-2xl font-display font-semibold text-foreground">
                  No live listings yet
                </h2>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
                  Imported and manually added listings will start appearing in search automatically.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    href="/add-business"
                    className={cn(buttonVariants({ variant: "default", size: "lg" }), "rounded-full px-5")}
                  >
                    Add business
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
