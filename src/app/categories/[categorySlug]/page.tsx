import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryPage } from "@/src/components/common/DirectoryPage";
import type { Business } from "@/src/lib/businesses";
import {
  buildPopularCityLinks,
  buildRelatedServiceLinks,
  getCategoryPageContext,
  loadDirectoryPage,
  readDirectoryPage,
} from "@/src/lib/seo-directory";

export const revalidate = 300;

interface CategoryPageProps {
  params: Promise<{ categorySlug: string }>;
  searchParams?: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
  params, searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const category = getCategoryPageContext(categorySlug);

  if (!category) {
    return {
      title: "Category Not Found | Allmark",
    };
  }

  const matchingBusinesses = await loadDirectoryPage("category", category.name, "", page);
  return {
    robots: { index: matchingBusinesses.total > 0 && matchingBusinesses.items.length > 0, follow: true },
    alternates: { canonical: `/categories/${category.slug}` + (page > 1 ? `?page=${page}` : "") },
    openGraph: { url: `/categories/${category.slug}` + (page > 1 ? `?page=${page}` : "") },
    title: `${category.name} | Allmark`,
    description: `Explore ${category.name} businesses on Allmark, compare live local listings, and discover related services across popular cities.`,
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { categorySlug } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const category = getCategoryPageContext(categorySlug);

  if (!category) {
    notFound();
  }

  let businesses: Business[] = [];
  let total = 0;
  let errorMessage: string | null = null;

  try {
    const result = await loadDirectoryPage("category", category.name, "", page);
    businesses = result.items;
    total = result.total;
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "We couldn't load category businesses right now. Please try again shortly.";
  }

  return (
    <DirectoryPage
      eyebrow={category.name}
      title={category.name}
      description={category.description}
      businesses={businesses}
      total={total}
      page={page}
      pageSize={24}
      error={errorMessage}
      emptyTitle={`No ${category.name.toLowerCase()} listings are live yet`}
      emptyDescription={`New listings will appear here as businesses join this category.`}
      relatedLinks={buildRelatedServiceLinks(category.name, "Bangalore")}
      cityLinks={buildPopularCityLinks(category.name)}
      currentCategory={category.name}
      currentCity={null}
    />
  );
}
