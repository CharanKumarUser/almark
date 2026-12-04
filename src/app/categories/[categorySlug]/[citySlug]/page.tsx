import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryPage } from "@/src/components/common/DirectoryPage";
import type { Business } from "@/src/lib/businesses";
import {
  buildPopularCityLinks,
  buildRelatedServiceLinks,
  getCategoryPageContext,
  getCityPageContext,
  loadDirectoryPage,
  readDirectoryPage,
} from "@/src/lib/seo-directory";

export const revalidate = 300;

interface CategoryCityPageProps {
  params: Promise<{ categorySlug: string; citySlug: string }>;
  searchParams?: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
  params, searchParams,
}: CategoryCityPageProps): Promise<Metadata> {
  const { categorySlug, citySlug } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const category = getCategoryPageContext(categorySlug);
  const city = getCityPageContext(citySlug);

  if (!category || !city) {
    return {
      title: "Page Not Found | Allmark",
    };
  }

  const matchingBusinesses = await loadDirectoryPage("category", category.name, city.slug, page);
  return {
    robots: { index: matchingBusinesses.total > 0 && matchingBusinesses.items.length > 0, follow: true },
    alternates: { canonical: `/categories/${category.slug}/${city.slug}` + (page > 1 ? `?page=${page}` : "") },
    openGraph: { url: `/categories/${category.slug}/${city.slug}` + (page > 1 ? `?page=${page}` : "") },
    title: `${category.name} in ${city.label} | Allmark`,
    description: `Find ${category.name} businesses in ${city.label}, compare live Allmark listings, and jump into related service pages with direct city intent.`,
  };
}

export default async function CategoryCityPage({ params, searchParams }: CategoryCityPageProps) {
  const { categorySlug, citySlug } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const category = getCategoryPageContext(categorySlug);
  const city = getCityPageContext(citySlug);

  if (!category || !city) {
    notFound();
  }

  let businesses: Business[] = [];
  let total = 0;
  let errorMessage: string | null = null;

  try {
    const result = await loadDirectoryPage("category", category.name, city.slug, page);
    businesses = result.items;
    total = result.total;
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "We couldn't load city-specific category businesses right now. Please try again shortly.";
  }

  return (
    <DirectoryPage
      eyebrow={city.label}
      title={`${category.name} in ${city.label}`}
      description={category.description}
      businesses={businesses}
      total={total}
      page={page}
      pageSize={24}
      error={errorMessage}
      emptyTitle={`No ${category.name.toLowerCase()} listings are live in ${city.label} yet`}
      emptyDescription={`New listings will appear here as businesses in ${city.label} join this category.`}
      relatedLinks={buildRelatedServiceLinks(category.name, city.label)}
      cityLinks={buildPopularCityLinks(category.name)}
      currentCategory={category.name}
      currentCity={city.label}
    />
  );
}
