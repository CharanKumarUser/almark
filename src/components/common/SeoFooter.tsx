import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  categoryNames,
  directoryExplorerItems,
  getCategoryCityHref,
  getCategoryHref,
  getDirectoryHref,
  getServiceCityHref,
  popularCityDefinitions,
  trendingSearchSeeds,
} from "@/src/lib/category-taxonomy";

interface SeoFooterProps {
  currentCategory?: string | null;
  currentService?: string | null;
  currentCity?: string | null;
  className?: string;
}

interface FooterLinkItem {
  label: string;
  href: string;
}

function LinkGroup({
  title,
  items,
}: {
  title: string;
  items: FooterLinkItem[];
}) {
  return (
    <div className="rounded-[1.5rem] border border-[#d8e8f3] bg-white/88 p-5 shadow-[0_12px_30px_rgba(86,128,165,0.08)]">
      <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[#6d89a6]">{title}</h3>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {items.map((item) => (
          <Link
            key={`${title}-${item.href}-${item.label}`}
            href={item.href}
            className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3.5 py-2 text-sm font-medium text-[#31527d] transition hover:border-[#bcd7ea] hover:bg-white hover:text-[#173456]"
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function SeoFooter({
  currentCategory,
  currentService,
  currentCity,
  className,
}: SeoFooterProps) {
  const popularCategoryLinks = categoryNames.slice(0, 10).map((category) => ({
    label: category,
    href: getCategoryHref(category),
  }));

  const trendingLinks = trendingSearchSeeds.map((item) => ({
    label: `${item.service} in ${item.city}`,
    href: getServiceCityHref(item.service, item.city),
  }));

  const popularCityLinks = popularCityDefinitions.map((city) => {
    if (currentService) {
      return {
        label: city.label,
        href: getServiceCityHref(currentService, city.label),
      };
    }

    if (currentCategory) {
      return {
        label: city.label,
        href: getCategoryCityHref(currentCategory, city.label),
      };
    }

    return {
      label: city.label,
      href: `/search?location=${encodeURIComponent(city.label)}`,
    };
  });

  const citySeed = currentCity || "Bangalore";
  const explorerLookup = new Map(directoryExplorerItems.map((item) => [item.slug, item]));
  const buildExplorerLink = (slug: string) => {
    const item = explorerLookup.get(slug);
    return item
      ? {
          label: `${item.label} in ${citySeed}`,
          href: getDirectoryHref(citySeed, item.slug),
        }
      : null;
  };

  const servicesLinks = [
    buildExplorerLink("ac-service"),
    buildExplorerLink("electricians"),
    buildExplorerLink("courier-services"),
    buildExplorerLink("packers-and-movers"),
    buildExplorerLink("restaurants"),
  ].filter((item): item is FooterLinkItem => Boolean(item));

  const loansLinks = [
    buildExplorerLink("loans"),
    buildExplorerLink("home-loans"),
    buildExplorerLink("insurance"),
    buildExplorerLink("chartered-accountant"),
  ].filter((item): item is FooterLinkItem => Boolean(item));

  const realEstateLinks = [
    buildExplorerLink("real-estate"),
    buildExplorerLink("interior-designers"),
  ].filter((item): item is FooterLinkItem => Boolean(item));

  const healthLinks = [
    buildExplorerLink("dentists"),
    buildExplorerLink("hospitals"),
  ].filter((item): item is FooterLinkItem => Boolean(item));

  const educationLinks = [
    buildExplorerLink("education"),
    buildExplorerLink("computer-training-institutes"),
  ].filter((item): item is FooterLinkItem => Boolean(item));

  const homeServicesLinks = [
    buildExplorerLink("home-services"),
    buildExplorerLink("ac-service"),
    buildExplorerLink("electricians"),
    buildExplorerLink("pest-control-services"),
  ].filter((item): item is FooterLinkItem => Boolean(item));

  const foodLinks = [
    buildExplorerLink("restaurants"),
    buildExplorerLink("caterers"),
    {
      label: `Hotels in ${citySeed}`,
      href: getDirectoryHref(citySeed, "hotels"),
    },
  ].filter((item): item is FooterLinkItem => Boolean(item));

  const contextualLinks: FooterLinkItem[] = [];

  if (currentCategory) {
    contextualLinks.push({
      label: `${currentCategory} overview`,
      href: getCategoryHref(currentCategory),
    });
  }

  if (currentCategory && currentCity) {
    contextualLinks.push({
      label: `${currentCategory} in ${currentCity}`,
      href: getCategoryCityHref(currentCategory, currentCity),
    });
  }

  if (currentService && currentCity) {
    contextualLinks.push({
      label: `${currentService} in ${currentCity}`,
      href: getServiceCityHref(currentService, currentCity),
    });
  }

  return (
    <section className={cn("container directory-container mt-10 space-y-5 pb-8", className)}>
      <div className="rounded-[1.9rem] border border-[#d8e8f3] bg-[linear-gradient(135deg,#f7fbff_0%,#ffffff_58%,#eefaf4_100%)] p-6 shadow-[0_18px_44px_rgba(86,128,165,0.08)]">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#4b86f6]">
          Explore More On Allmark
        </p>
        <h2 className="mt-3 text-[1.9rem] font-display font-semibold leading-tight text-[#173456] md:text-[2.25rem]">
          Browse high-intent local discovery paths without leaving the directory.
        </h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-[#607fa1] md:text-base">
          These original Allmark discovery sections are designed to support city SEO journeys,
          category exploration, and faster lead conversion without copying any other directory
          platform layout.
        </p>
      </div>

      {contextualLinks.length > 0 ? <LinkGroup title="Explore This Topic" items={contextualLinks} /> : null}
      <LinkGroup title="Popular Categories" items={popularCategoryLinks} />
      <LinkGroup title="Trending Searches" items={trendingLinks} />
      <LinkGroup title="Popular Cities" items={popularCityLinks} />
      <LinkGroup title="Services" items={servicesLinks} />
      <LinkGroup title="Loans" items={loansLinks} />
      <LinkGroup title="Real Estate" items={realEstateLinks} />
      <LinkGroup title="Health and Medical" items={healthLinks} />
      <LinkGroup title="Education" items={educationLinks} />
      <LinkGroup title="Home Services" items={homeServicesLinks} />
      <LinkGroup title="Food and Restaurants" items={foodLinks} />
    </section>
  );
}
