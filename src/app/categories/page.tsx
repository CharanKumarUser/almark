import type { Metadata } from "next";
import { CategoriesHub } from "@/src/components/categories/CategoriesHub";
import type { Business } from "@/src/lib/businesses";
import { loadBusinessesForSeoPages } from "@/src/lib/seo-directory";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Categories | Allmark",
  alternates: { canonical: "/categories" },
  openGraph: { url: "/categories" },
  description:
    "Browse Allmark business categories, discover city-specific local services, and explore high-intent discovery paths across India.",
};

export default async function CategoriesPage() {
  let businesses: Business[] = [];
  let errorMessage: string | null = null;

  try {
    businesses = await loadBusinessesForSeoPages();
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "We couldn't load live category businesses right now. Please try again shortly.";
  }

  return <CategoriesHub businesses={businesses} errorMessage={errorMessage} />;
}
