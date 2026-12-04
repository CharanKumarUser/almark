import type { Metadata } from "next";
import { Suspense } from "react";
import SearchResults from "@/src/views/SearchResults";
import { buildListingSeoHeading } from "@/src/lib/businesses";

interface SearchPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function readParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const query = readParam(resolvedSearchParams.q);
  const location =
    readParam(resolvedSearchParams.location) ||
    readParam(resolvedSearchParams.area) ||
    readParam(resolvedSearchParams.city);
  const category = readParam(resolvedSearchParams.category);
  const subcategory = readParam(resolvedSearchParams.subcategory);

  const heading = buildListingSeoHeading({
    category,
    subcategory: subcategory || query,
    location,
    city: readParam(resolvedSearchParams.city),
    area: readParam(resolvedSearchParams.area),
  });
  const title = `${heading} | Allmark`;

  const description = query || category || subcategory || location
    ? `Browse live Allmark discovery results${query ? ` for ${query}` : subcategory ? ` for ${subcategory}` : ""}${location ? ` in ${location}` : ""} with filters for profile type, state, city, category, skills, and trust signals.`
    : "Filter and compare local listings by profile type, city, category, trust signals, and review strength.";

  return {
    title,
    description,
  };
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container flex min-h-[60vh] items-center justify-center py-24">
          <div className="rounded-[1.75rem] border border-border/60 bg-card/80 px-6 py-5 text-sm font-semibold text-muted-foreground shadow-sm">
            Loading results...
          </div>
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}

