"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { locationSuggestionOptions } from "@/src/lib/businesses";

interface SearchBarProps {
  initialQuery?: string;
  initialLocation?: string;
  onSearch?: (values: { query: string; location: string }) => void;
  buttonLabel?: string;
  redirectPath?: string;
  className?: string;
}

function buildSearchHref({
  query,
  location,
  redirectPath,
}: {
  query: string;
  location: string;
  redirectPath: string;
}) {
  const params = new URLSearchParams();

  if (query) {
    params.set("q", query);
  }

  if (location) {
    params.set("location", location);
  }

  const queryString = params.toString();
  return queryString ? `${redirectPath}?${queryString}` : redirectPath;
}

export function SearchBar({
  initialQuery = "",
  initialLocation = "",
  onSearch,
  buttonLabel = "Search",
  redirectPath = "/search",
  className,
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);
  const locationListId = "allmark-search-location-options";

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setLocation(initialLocation);
  }, [initialLocation]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    const values = {
      query: query.trim(),
      location: location.trim(),
    };

    if (onSearch) {
      onSearch(values);
      return;
    }

    router.push(
      buildSearchHref({
        ...values,
        redirectPath,
      }),
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("grid w-full gap-3 md:grid-cols-[minmax(0,1fr)_180px_auto]", className)}
    >
      <div className="flex items-center gap-3 rounded-[1.2rem] border border-white/90 bg-white/92 px-4 shadow-[0_14px_32px_rgba(86,128,165,0.08)] transition focus-within:border-[#b8daf7] focus-within:shadow-[0_18px_38px_rgba(75,134,246,0.14)]">
        <Search className="size-5 text-[#4b86f6]" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search restaurants, salons, clinics, home services..."
          className="h-[3.25rem] border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </div>

      <div className="flex items-center gap-3 rounded-[1.2rem] border border-white/90 bg-white/92 px-4 shadow-[0_14px_32px_rgba(86,128,165,0.08)]">
        <MapPin className="size-5 text-[#4b86f6]" />
        <Input
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          list={locationListId}
          placeholder="City, area, or state"
          autoComplete="off"
          className="h-[3.25rem] border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
        />
      </div>

      <datalist id={locationListId}>
        {locationSuggestionOptions.map((option) => (
          <option key={option} value={option} />
        ))}
      </datalist>

      <Button
        type="submit"
        size="lg"
        className="h-[3.25rem] rounded-[1.2rem] bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_62%,#f5b21d_100%)] px-6 text-sm font-semibold text-white shadow-[0_16px_32px_rgba(75,134,246,0.24)] transition hover:scale-[1.02] hover:shadow-[0_20px_40px_rgba(75,134,246,0.28)]"
      >
        {buttonLabel}
      </Button>
    </form>
  );
}
