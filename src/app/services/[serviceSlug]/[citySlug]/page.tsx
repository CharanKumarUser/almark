import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryPage } from "@/src/components/common/DirectoryPage";
import type { Business } from "@/src/lib/businesses";
import {
  buildPopularCityLinks,
  buildRelatedServiceLinks,
  getCityPageContext,
  getServicePageContext,
  loadDirectoryPage,
  readDirectoryPage,
} from "@/src/lib/seo-directory";

export const revalidate = 300;

interface ServiceCityPageProps {
  params: Promise<{ serviceSlug: string; citySlug: string }>;
  searchParams?: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({
  params, searchParams,
}: ServiceCityPageProps): Promise<Metadata> {
  const { serviceSlug, citySlug } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const serviceContext = getServicePageContext(serviceSlug);
  const city = getCityPageContext(citySlug);

  if (!serviceContext || !city) {
    return {
      title: "Service Not Found | Allmark",
    };
  }

  const matchingBusinesses = await loadDirectoryPage("service", serviceContext.subcategory, city.slug, page);
  return {
    robots: { index: matchingBusinesses.total > 0 && matchingBusinesses.items.length > 0, follow: true },
    alternates: { canonical: `/services/${serviceSlug}/${city.slug}` + (page > 1 ? `?page=${page}` : "") },
    openGraph: { url: `/services/${serviceSlug}/${city.slug}` + (page > 1 ? `?page=${page}` : "") },
    title: `${serviceContext.subcategory} in ${city.label} | Allmark`,
    description: `Discover ${serviceContext.subcategory} in ${city.label}, compare live Allmark listings, and connect with businesses through enquiry, call, or WhatsApp actions.`,
  };
}

export default async function ServiceCityPage({ params, searchParams }: ServiceCityPageProps) {
  const { serviceSlug, citySlug } = await params;
  const page = readDirectoryPage((await searchParams)?.page);
  const serviceContext = getServicePageContext(serviceSlug);
  const city = getCityPageContext(citySlug);

  if (!serviceContext || !city) {
    notFound();
  }

  let businesses: Business[] = [];
  let total = 0;
  let errorMessage: string | null = null;

  try {
    const result = await loadDirectoryPage("service", serviceContext.subcategory, city.slug, page);
    businesses = result.items;
    total = result.total;
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "We couldn't load service listings right now. Please try again shortly.";
  }

  return (
    <DirectoryPage
      eyebrow={city.label}
      title={`${serviceContext.subcategory} in ${city.label}`}
      description={`Find trusted ${serviceContext.subcategory.toLowerCase()} in ${city.label} — compare listings and contact businesses directly.`}
      businesses={businesses}
      total={total}
      page={page}
      pageSize={24}
      error={errorMessage}
      emptyTitle={`No ${serviceContext.subcategory.toLowerCase()} listings are live in ${city.label} yet`}
      emptyDescription={`New listings will appear here as businesses offering this service join Allmark.`}
      relatedLinks={buildRelatedServiceLinks(
        serviceContext.category.name,
        city.label,
        serviceContext.subcategory,
      )}
      cityLinks={buildPopularCityLinks(serviceContext.category.name, serviceContext.subcategory)}
      currentCategory={serviceContext.category.name}
      currentService={serviceContext.subcategory}
      currentCity={city.label}
    />
  );
}
