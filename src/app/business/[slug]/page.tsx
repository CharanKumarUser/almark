import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BusinessDetail from "@/src/views/BusinessDetail";
import type { Business } from "@/src/lib/businesses";
import { getBusinessBySlug, getRelatedBusinesses } from "@/src/lib/businesses";
import { stripImportMetadata } from "@/src/lib/listing-description";
import { getAbsoluteUrl } from "@/src/lib/site";
import {
  fetchBusinessBySlug,
  fetchRelatedBusinessesFromSupabase,
} from "@/src/lib/supabase-businesses";

export const revalidate = 300;

interface BusinessPageProps {
  params: Promise<{ slug: string }>;
}

const resolveBusiness = cache(async (slug: string): Promise<{
  business: Business | null;
  source: "static" | "supabase" | null;
}> => {
  try {
    const supabaseBusiness = await fetchBusinessBySlug(slug);

    if (supabaseBusiness) {
      return { business: supabaseBusiness, source: "supabase" };
    }
  } catch (error) {
    console.error("[business/[slug]] failed to resolve Supabase business, falling back to static data", {
      slug,
      error,
    });
  }

  const staticBusiness = getBusinessBySlug(slug);

  return {
    business: staticBusiness ?? null,
    source: staticBusiness ? "static" : null,
  };
});

export async function generateMetadata({
  params,
}: BusinessPageProps): Promise<Metadata> {
  const { slug } = await params;
  const { business } = await resolveBusiness(slug);

  if (!business) {
    return {
      title: "Business Not Found | Allmark",
    };
  }

  const cleanDescription = stripImportMetadata(
    business.description,
    "Business profile details are available.",
  );
  const canonicalPath = `/business/${business.slug}`;
  const title = `${business.name} | ${business.subcategory ?? business.category} in ${business.area}, ${business.city}`;
  const description = `${cleanDescription} Discover contact details, location, and direct lead actions on Allmark.`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonicalPath,
      images: [
        {
          url: business.imageUrl,
          alt: business.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [business.imageUrl],
    },
  };
}

export default async function BusinessPage({ params }: BusinessPageProps) {
  const { slug } = await params;
  const { business, source } = await resolveBusiness(slug);

  if (!business) {
    notFound();
  }

  const relatedBusinesses =
    source === "supabase"
      ? await fetchRelatedBusinessesFromSupabase(business, 3).catch((error) => {
          console.error("[business/[slug]] failed to load Supabase related businesses, falling back to static data", {
            slug: business.slug,
            error,
          });

          return getRelatedBusinesses(business.slug, 3);
        })
      : getRelatedBusinesses(business.slug, 3);

  const cleanDescription = stripImportMetadata(
    business.description,
    "Business profile details are available.",
  );
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.name,
    description: cleanDescription,
    image: business.gallery?.length ? business.gallery : [business.imageUrl],
    telephone: business.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address,
      addressLocality: business.area,
      addressRegion: business.city,
      addressCountry: "IN",
    },
    areaServed: business.city,
    url: getAbsoluteUrl(`/business/${business.slug}`),
    category: business.subcategory ?? business.category,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: business.rating.toFixed(1),
      reviewCount: business.reviewCount ?? 1,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />
      <BusinessDetail business={business} relatedBusinesses={relatedBusinesses} />
    </>
  );
}
