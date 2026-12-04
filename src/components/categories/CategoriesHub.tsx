"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Grid3X3,
  MapPin,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { BusinessCard } from "@/src/components/common/BusinessCard";
import type { Business } from "@/src/lib/businesses";
import { getCategoryVisual } from "@/src/lib/category-visuals";
import {
  categoryDefinitions,
  directoryExplorerItems,
  getDirectoryHref,
  popularCityDefinitions,
  type CategoryDefinition,
} from "@/src/lib/category-taxonomy";
import { cn } from "@/lib/utils";
import { useAppState } from "@/src/components/app-state";

interface CategoriesHubProps {
  businesses: Business[];
  errorMessage: string | null;
}

function AnimatedGridBg() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 opacity-50"
      style={{
        backgroundImage:
          "linear-gradient(rgba(76,135,246,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(76,135,246,0.06) 1px,transparent 1px)",
        backgroundSize: "44px 44px",
      }}
      animate={{ backgroundPosition: ["0px 0px", "44px 44px"] }}
      transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
    />
  );
}

function CategoryHubCard({
  category,
  businessCount,
  featured,
  index,
  reduceMotion,
  preferredCity,
}: {
  category: CategoryDefinition;
  businessCount: number;
  featured: boolean;
  index: number;
  reduceMotion: boolean | null;
  preferredCity: string;
}) {
  const visual = getCategoryVisual(category.name);
  const Icon = visual.icon;
  const cities = popularCityDefinitions.slice(0, 3);

  return (
    <motion.article
      className={cn(
        "group relative overflow-hidden rounded-[1.65rem] border border-white/70 bg-white/80 p-5 shadow-[0_16px_40px_rgba(86,128,165,0.1)] backdrop-blur-sm transition",
        featured && "md:col-span-2 md:row-span-1",
      )}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: Math.min(index * 0.04, 0.4) }}
      whileHover={reduceMotion ? undefined : { y: -6 }}
    >
      <motion.div
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-gradient-to-br blur-3xl transition-opacity group-hover:opacity-100",
          visual.glow,
          "opacity-60",
        )}
      />

      <motion.div
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#4b86f6]/30 to-transparent opacity-0 transition group-hover:opacity-100"
        layoutId={featured ? `cat-line-${category.slug}` : undefined}
      />

      <motion.div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <motion.div
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-sm",
              visual.iconClassName,
            )}
            whileHover={reduceMotion ? undefined : { rotate: [-4, 4, 0], scale: 1.08 }}
            transition={{ duration: 0.35 }}
          >
            <Icon className="size-6" />
          </motion.div>
          <div className="min-w-0">
            <h2
              className={cn(
                "font-semibold text-[#173456]",
                featured ? "text-xl sm:text-2xl" : "text-lg",
              )}
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              {category.name}
            </h2>
            <p
              className={cn(
                "mt-1.5 text-[#5f7d9c]",
                featured ? "line-clamp-2 text-sm leading-6" : "line-clamp-2 text-xs leading-5 sm:text-sm",
              )}
            >
              {category.description}
            </p>
          </div>
        </div>
        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-xs font-semibold text-[#31486c]">
          <TrendingUp className="size-3 text-[#35b35d]" />
          {businessCount} live
        </span>
      </motion.div>

      <div className="relative mt-4 flex flex-wrap gap-1.5">
        {category.subcategories.slice(0, featured ? 5 : 3).map((sub) => (
          <span
            key={sub}
            className="rounded-full border border-[#e2eef8] bg-[#f8fbff]/90 px-2.5 py-1 text-[10px] font-semibold text-[#4f6f92] sm:text-xs"
          >
            {sub}
          </span>
        ))}
        {category.subcategories.length > (featured ? 5 : 3) && (
          <span className="rounded-full px-2 py-1 text-[10px] font-semibold text-[#7d94b0]">
            +{category.subcategories.length - (featured ? 5 : 3)} more
          </span>
        )}
      </div>

      <div className="relative mt-5 flex flex-wrap items-center gap-2">
        <Link
          href={getDirectoryHref(preferredCity, category.slug)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:-translate-y-0.5 sm:text-sm",
            visual.accent,
          )}
        >
          Explore
          <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
        </Link>
        {cities.map((city) => (
          <Link
            key={`${category.slug}-${city.slug}`}
            href={getDirectoryHref(city.label, category.slug)}
            className="inline-flex items-center gap-1 rounded-full border border-[#d7e6f4] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#31527d] transition hover:border-[#bcd7ea] hover:text-[#173456]"
          >
            <MapPin className="size-3 text-[#4b86f6]/70" />
            {city.label}
          </Link>
        ))}
      </div>
    </motion.article>
  );
}

export function CategoriesHub({ businesses, errorMessage }: CategoriesHubProps) {
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const { preferredCity } = useAppState();

  const countsByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const business of businesses) {
      const key = business.category.trim().toLowerCase();
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [businesses]);

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categoryDefinitions;
    return categoryDefinitions.filter(
      (category) =>
        category.name.toLowerCase().includes(q) ||
        category.description.toLowerCase().includes(q) ||
        category.subcategories.some((sub) => sub.toLowerCase().includes(q)),
    );
  }, [query]);

  const featuredBusinesses = businesses.slice(0, 6);
  const totalListings = businesses.length;
  const cityMarquee = [...popularCityDefinitions, ...popularCityDefinitions];
  const curatedExplorerItems = directoryExplorerItems;

  const fadeUp = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-48px" },
      };

  return (
    <motion.div
      className="pb-24 pt-24"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
    >
      {/* Hero */}
      <section className="container directory-container">
        <motion.div
          className="relative overflow-hidden rounded-4xl border border-white/55 bg-white/45 p-6 shadow-[0_28px_70px_rgba(86,128,165,0.14)] backdrop-blur-2xl sm:p-8 md:p-10"
          {...fadeUp}
        >
          {!reduceMotion && <AnimatedGridBg />}
          <motion.div
            className="pointer-events-none absolute -left-20 top-0 size-72 rounded-full bg-[#4b86f6]/12 blur-3xl"
            animate={{ x: [0, 30, 0], y: [0, 18, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="pointer-events-none absolute -right-16 bottom-0 size-64 rounded-full bg-[#35b35d]/10 blur-3xl"
            animate={{ x: [0, -24, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
          />

          <div className="relative">
            <motion.span
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6] shadow-sm"
              animate={reduceMotion ? undefined : { scale: [1, 1.02, 1] }}
              transition={{ duration: 2.8, repeat: Infinity }}
            >
              <Grid3X3 className="size-3.5" />
              Category hub
            </motion.span>

            <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_280px] lg:items-end">
              <motion.div>
                <h1
                  className="max-w-2xl text-[2rem] font-bold leading-[1.1] text-[#173456] sm:text-[2.85rem]"
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  Every local vertical,
                  <span className="mt-1 block bg-gradient-to-r from-[#4b86f6] via-[#35b35d] to-[#7a56d6] bg-clip-text text-transparent">
                    one discovery map
                  </span>
                </h1>
                <p className="mt-4 max-w-xl text-sm leading-7 text-[#5f7d9c] sm:text-base">
                  Pick a category, jump into a city, or search services — built for how people
                  actually find local businesses.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  {[
                    { label: "Verticals", value: categoryDefinitions.length },
                    { label: "Cities", value: popularCityDefinitions.length },
                    { label: "Live listings", value: totalListings },
                  ].map((stat) => (
                    <motion.div
                      key={stat.label}
                      className="rounded-2xl border border-white/70 bg-white/75 px-4 py-3 shadow-sm backdrop-blur-sm"
                      whileHover={reduceMotion ? undefined : { y: -3 }}
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#7d94b0]">
                        {stat.label}
                      </p>
                      <p
                        className="mt-1 text-2xl font-bold tabular-nums text-[#173456]"
                        style={{ fontFamily: '"Playfair Display", serif' }}
                      >
                        {stat.value}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                className="relative hidden overflow-hidden rounded-3xl border border-[#dceaf6]/80 bg-gradient-to-br from-[#f0f7ff] to-white p-5 shadow-inner lg:block"
                animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7d94b0]">
                  Popular cities
                </p>
                <motion.div className="mt-4 space-y-2">
                  {popularCityDefinitions.slice(0, 5).map((city, i) => (
                    <motion.div
                      key={city.slug}
                      className="flex items-center gap-2 rounded-xl border border-white/80 bg-white/90 px-3 py-2 text-sm font-medium text-[#31527d] shadow-sm"
                      initial={reduceMotion ? false : { opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 * i }}
                    >
                      <MapPin className="size-3.5 shrink-0 text-[#4b86f6]" />
                      {city.label}
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            </div>

            {/* Search */}
            <motion.div
              className="relative mt-8 flex max-w-xl items-center gap-3 rounded-full border border-white/80 bg-white/90 px-4 py-2.5 shadow-[0_12px_32px_rgba(86,128,165,0.12)] transition focus-within:scale-[1.01]"
            >
              <Search className="size-4 shrink-0 text-[#4b86f6]" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter categories or services…"
                className="w-full bg-transparent text-sm text-[#173456] outline-none placeholder:text-[#8aa6c0]"
                aria-label="Filter categories"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="shrink-0 rounded-full px-2 py-1 text-xs font-semibold text-[#4b86f6] hover:bg-[#edf5ff]"
                >
                  Clear
                </button>
              )}
            </motion.div>
          </div>
        </motion.div>
      </section>

      <section className="container directory-container mt-8">
        <motion.div
          className="rounded-[1.85rem] border border-[#d8e8f3] bg-white/85 p-5 shadow-[0_18px_40px_rgba(86,128,165,0.12)] md:p-6"
          {...fadeUp}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6]">
                Popular categories
              </p>
              <h2
                className="mt-2 text-2xl font-bold text-[#173456] sm:text-[2.1rem]"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                Discovery shortcuts for high-intent local demand
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-[#607fa1]">
              Each category opens an original Allmark city landing page tuned for enquiry, calls,
              WhatsApp action, and local SEO discovery.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {curatedExplorerItems.map((item, index) => (
              <motion.div
                key={item.slug}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ delay: Math.min(index * 0.04, 0.3) }}
              >
                <Link
                  href={getDirectoryHref(preferredCity, item.slug)}
                  className="group flex h-full flex-col justify-between rounded-[1.45rem] border border-[#d7e6f4] bg-[linear-gradient(180deg,#ffffff_0%,#f8fbff_100%)] p-4 shadow-[0_14px_30px_rgba(86,128,165,0.08)] transition hover:-translate-y-1 hover:border-[#bfdaf0]"
                >
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7a93ae]">
                      {item.kind === "service" ? "Service page" : "Category page"}
                    </p>
                    <h3
                      className="mt-2 text-xl font-semibold text-[#173456]"
                      style={{ fontFamily: '"Playfair Display", serif' }}
                    >
                      {item.label}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-[#607fa1]">{item.description}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#31527d]">
                    Open in {preferredCity}
                    <ArrowRight className="size-4 text-[#4b86f6] transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* City marquee */}
      <section className="container directory-container mt-6 overflow-hidden">
        <div className="relative rounded-2xl border border-[#e2eef8]/80 bg-white/60 py-3 backdrop-blur-sm">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-white/90 to-transparent" />
          <motion.div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-white/90 to-transparent"
          />
          <motion.div
            className="flex w-max gap-2 px-4"
            animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          >
            {cityMarquee.map((city, i) => (
              <span
                key={`${city.slug}-${i}`}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#dceaf6] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#486785]"
              >
                <MapPin className="size-3 text-[#4b86f6]" />
                {city.label}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Category grid */}
      <section className="container directory-container mt-8">
        {filteredCategories.length === 0 ? (
          <motion.div
            className="rounded-3xl border border-dashed border-[#d7e6f4] bg-white/80 px-6 py-12 text-center"
            {...fadeUp}
          >
            <p className="text-sm text-[#5f7d9c]">No categories match &ldquo;{query}&rdquo;.</p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 text-sm font-semibold text-[#4b86f6] hover:underline"
            >
              Clear filter
            </button>
          </motion.div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCategories.map((category, index) => {
              const businessCount = countsByCategory.get(category.name.trim().toLowerCase()) ?? 0;
              const featured =
                index % 7 === 0 && filteredCategories.length > 4 && !query.trim();

              return (
                <CategoryHubCard
                  key={category.slug}
                  category={category}
                  businessCount={businessCount}
                  featured={featured}
                  index={index}
                  reduceMotion={reduceMotion}
                  preferredCity={preferredCity}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Featured listings */}
      <section className="container directory-container mt-10">
        <motion.div
          className="relative overflow-hidden rounded-[1.75rem] border border-white/65 bg-white/75 p-6 shadow-[0_20px_48px_rgba(86,128,165,0.12)] backdrop-blur-sm md:p-7"
          {...fadeUp}
        >
          <motion.div
            className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[#4b86f6]/10 blur-3xl"
            animate={reduceMotion ? undefined : { scale: [1, 1.15, 1] }}
            transition={{ duration: 6, repeat: Infinity }}
          />

          <div className="relative flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6]">
                <Sparkles className="size-3.5" />
                Live on Allmark
              </p>
              <h2
                className="mt-2 text-2xl font-bold text-[#173456] sm:text-3xl"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                Fresh local listings
              </h2>
            </div>
            <Link
              href="/search"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#31527d] transition hover:border-[#bcd7ea]"
            >
              Search all
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="relative mt-6">
            {errorMessage ? (
              <motion.div className="rounded-3xl border border-[#f2d6d6]/90 bg-[#fff7f7]/88 px-5 py-8 text-sm text-[#9a4e4e]">
                {errorMessage}
              </motion.div>
            ) : featuredBusinesses.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {featuredBusinesses.map((business, i) => (
                  <motion.div
                    key={business.slug}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.06 * i }}
                  >
                    <BusinessCard business={business} compact />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#d7e6f4] bg-white/88 px-5 py-10 text-center text-sm text-[#607fa1]">
                Listings appear here as businesses go live on Supabase.
              </div>
            )}
          </div>
        </motion.div>
      </section>
    </motion.div>
  );
}
