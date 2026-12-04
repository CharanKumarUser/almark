import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryPage } from "@/src/components/common/DirectoryPage";
import type { Business } from "@/src/lib/businesses";
import {
  buildPopularCityLinks,
  buildRelatedServiceLinks,
  loadDirectoryPage,
  readDirectoryPage,
} from "@/src/lib/seo-directory";
import { getAbsoluteUrl } from "@/src/lib/site";
import {
  getCityBySlug,
  resolveDirectoryRoute,
} from "@/src/lib/category-taxonomy";

export const revalidate = 300;

interface CityCategoryPageProps {
  params: Promise<{ city: string; category: string }>;
  searchParams?: Promise<{ page?: string | string[] }>;
}

function buildDirectoryDescription(displayName: string, cityLabel: string) {
  return `Find trusted ${displayName.toLowerCase()} in ${cityLabel} with phone numbers, ratings, photos, services, and enquiry options on Allmark.`;
}

export async function generateMetadata({
  params, searchParams,
}: CityCategoryPageProps): Promise<Metadata> {
  const { city, category } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const cityContext = getCityBySlug(city);
  const directoryContext = resolveDirectoryRoute(category);

  if (!cityContext || !directoryContext) {
    return {
      title: "Page Not Found | Allmark",
    };
  }

  const title = `Best ${directoryContext.displayName} in ${cityContext.label} | Allmark`;
  const description = buildDirectoryDescription(directoryContext.displayName, cityContext.label);
  const canonical = getAbsoluteUrl(`/${cityContext.slug}/${directoryContext.slug}` + (page > 1 ? `?page=${page}` : ""));

  const matchingBusinesses = await loadDirectoryPage("directory", directoryContext.slug, cityContext.slug, page);
  return {
    robots: { index: matchingBusinesses.total > 0 && matchingBusinesses.items.length > 0, follow: true },
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "Allmark",
      type: "website",
    },
  };
}

export default async function CityCategoryPage({ params, searchParams }: CityCategoryPageProps) {
  const { city, category } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const cityContext = getCityBySlug(city);
  const directoryContext = resolveDirectoryRoute(category);

  if (!cityContext || !directoryContext) {
    notFound();
  }

  let businesses: Business[] = [];
  let total = 0;
  let errorMessage: string | null = null;

  try {
    const result = await loadDirectoryPage("directory", directoryContext.slug, cityContext.slug, page);
    businesses = result.items;
    total = result.total;
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "We couldn't load city-specific businesses right now. Please try again shortly.";
  }

  const title = `Best ${directoryContext.displayName} in ${cityContext.label}`;
  const description = buildDirectoryDescription(directoryContext.displayName, cityContext.label);
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    description,
    url: getAbsoluteUrl(`/${cityContext.slug}/${directoryContext.slug}`),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: businesses.slice(0, 10).map((business, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: getAbsoluteUrl(`/business/${business.slug}`),
        name: business.name,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <DirectoryPage
        eyebrow={cityContext.label}
        title={title}
        description={description}
        businesses={businesses}
      total={total}
      page={page}
      pageSize={24}
        error={errorMessage}
        emptyTitle={`No ${directoryContext.displayName.toLowerCase()} listings are live in ${cityContext.label} yet`}
        emptyDescription={`This Allmark city page is ready for ${cityContext.label}. As matching businesses go live, they will appear here automatically.`}
        relatedLinks={buildRelatedServiceLinks(
          directoryContext.categoryName,
          cityContext.label,
          directoryContext.subcategoryName,
        )}
        cityLinks={buildPopularCityLinks(
          directoryContext.categoryName,
          directoryContext.subcategoryName,
        )}
        currentCategory={directoryContext.categoryName}
        currentService={directoryContext.subcategoryName}
        currentCity={cityContext.label}
      />
    </>
  );
}
