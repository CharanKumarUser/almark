import type { MetadataRoute } from "next";
import type { Business } from "./businesses";
import {
  allSubcategoryNames,
  categoryDefinitions,
  directoryExplorerItems,
  getCategoryCityHref,
  getCategoryHref,
  getDirectoryHref,
  getServiceCityHref,
  popularCityDefinitions,
  getCitySlug,
} from "@/src/lib/category-taxonomy";
import { getAbsoluteUrl } from "@/src/lib/site";
import { loadBusinessesForSeoPages, getBusinessesForCategory, getBusinessesForServiceCity, getBusinessesForDirectory } from "@/src/lib/seo-directory";


export async function buildSitemap(snapshot?: Business[]): Promise<MetadataRoute.Sitemap> {
  const businesses = snapshot ?? await loadBusinessesForSeoPages();
  // Group once instead of scanning the entire inventory for every city/service pair.
  const byCity = new Map<string, Business[]>();
  for (const business of businesses) {
    for (const slug of new Set([getCitySlug(business.city), getCitySlug(business.state)])) {
      if (!slug) continue;
      const group = byCity.get(slug) ?? [];
      group.push(business);
      byCity.set(slug, group);
    }
  }
  const cityBusinesses = (slug: string) => byCity.get(slug) ?? [];
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: getAbsoluteUrl("/"),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: getAbsoluteUrl("/search"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/categories"),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: getAbsoluteUrl("/about-us"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: getAbsoluteUrl("/add-business"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categoryDefinitions.filter((category) => getBusinessesForCategory(businesses, category.name).length > 0).flatMap((category) => [
    {
      url: getAbsoluteUrl(getCategoryHref(category.name)),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...popularCityDefinitions.filter((city) => getBusinessesForCategory(cityBusinesses(city.slug), category.name, city.slug).length > 0).map((city) => ({
      url: getAbsoluteUrl(getCategoryCityHref(category.name, city.label)),
      changeFrequency: "weekly" as const,
      priority: 0.75,
    })),
  ]);

  const serviceRoutes: MetadataRoute.Sitemap = allSubcategoryNames.flatMap((service) =>
    popularCityDefinitions.filter((city) => getBusinessesForServiceCity(cityBusinesses(city.slug), service, city.slug).length > 0).map((city) => ({
      url: getAbsoluteUrl(getServiceCityHref(service, city.label)),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  );

  const cityDirectoryRoutes: MetadataRoute.Sitemap = directoryExplorerItems.flatMap((item) =>
    popularCityDefinitions.slice(0, 10).filter((city) => getBusinessesForDirectory(cityBusinesses(city.slug), item.slug, city.slug).length > 0).map((city) => ({
      url: getAbsoluteUrl(getDirectoryHref(city.label, item.slug)),
      changeFrequency: "weekly" as const,
      priority: 0.78,
    })),
  );

  const businessRoutes: MetadataRoute.Sitemap = businesses.filter((business) => business.slug).map((business) => ({
    url: getAbsoluteUrl(`/business/${business.slug}`),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const routes = [
    ...staticRoutes,
    ...categoryRoutes,
    ...serviceRoutes,
    ...cityDirectoryRoutes,
    ...businessRoutes,
  ];
  return [...new Map(routes.map((route) => [route.url, route])).values()];
}
