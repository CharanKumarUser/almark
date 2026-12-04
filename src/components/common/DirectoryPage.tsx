"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  ChevronLeft,
  MapPin,
  Search,
  SearchX,
  Sparkles,
} from "lucide-react";
import { BusinessCard } from "./BusinessCard";
import type { Business } from "@/src/lib/businesses";
import { getCategoryVisual } from "@/src/lib/category-visuals";
import { getCategoryDefinition, getCategoryHref } from "@/src/lib/category-taxonomy";
import { cn } from "@/lib/utils";

interface DirectoryLinkItem {
  label: string;
  href: string;
}

interface DirectoryPageProps {
  eyebrow: string;
  title: string;
  description: string;
  businesses: Business[];
  total?: number;
  page?: number;
  pageSize?: number;
  error?: string | null;
  emptyTitle: string;
  emptyDescription: string;
  relatedLinks: DirectoryLinkItem[];
  cityLinks: DirectoryLinkItem[];
  currentCategory?: string | null;
  currentService?: string | null;
  currentCity?: string | null;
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

function SidebarLinkList({
  title,
  items,
  icon: Icon,
  reduceMotion,
}: {
  title: string;
  items: DirectoryLinkItem[];
  icon: typeof MapPin;
  reduceMotion: boolean | null;
}) {
  return (
    <motion.div
      className="overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/80 p-5 shadow-[0_14px_36px_rgba(86,128,165,0.1)] backdrop-blur-sm"
      initial={reduceMotion ? false : { opacity: 0, x: 16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
    >
      <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#7d94b0]">
        <Icon className="size-3.5 text-[#4b86f6]" />
        {title}
      </p>
      <ul className="mt-4 space-y-2">
        {items.map((item, i) => (
          <motion.li
            key={`${title}-${item.href}`}
            initial={reduceMotion ? false : { opacity: 0, x: 10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 * i }}
          >
            <Link
              href={item.href}
              className="group flex items-center justify-between gap-2 rounded-xl border border-[#e2eef8] bg-[#f8fbff]/90 px-3.5 py-2.5 text-sm font-semibold text-[#244970] transition hover:-translate-y-0.5 hover:border-[#bcd7ea] hover:bg-white hover:shadow-sm"
            >
              <span className="line-clamp-2">{item.label}</span>
              <ArrowUpRight className="size-4 shrink-0 text-[#4b86f6]/50 transition group-hover:text-[#4b86f6]" />
            </Link>
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}

function StateCard({
  title,
  description,
  tone = "neutral",
  reduceMotion,
}: {
  title: string;
  description: string;
  tone?: "neutral" | "error";
  reduceMotion: boolean | null;
}) {
  const isError = tone === "error";

  return (
    <motion.div
      className={cn(
        "rounded-3xl border p-10 text-center shadow-[0_16px_40px_rgba(86,128,165,0.1)]",
        isError
          ? "border-[#f2d6d6]/90 bg-[#fff7f7]/88 text-[#9a4e4e]"
          : "border-dashed border-[#d7e6f4] bg-white/85 text-[#607fa1]",
      )}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <motion.div
        className={cn(
          "mx-auto flex size-14 items-center justify-center rounded-2xl shadow-md",
          isError ? "bg-white/90" : "bg-gradient-to-br from-[#4b86f6] to-[#35b35d] text-white",
        )}
        animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        {isError ? <SearchX className="size-6" /> : <Building2 className="size-6" />}
      </motion.div>
      <h2
        className="mt-5 text-2xl font-semibold text-[#173456]"
        style={{ fontFamily: '"Playfair Display", serif' }}
      >
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-7">{description}</p>
      {!isError && (
        <Link
          href="/categories"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4b86f6] to-[#35b35d] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5"
        >
          Browse all categories
          <ArrowRight className="size-4" />
        </Link>
      )}
    </motion.div>
  );
}

export function DirectoryPage({
  eyebrow,
  title,
  description,
  businesses,
  total = businesses.length,
  page = 1,
  pageSize = 24,
  error,
  emptyTitle,
  emptyDescription,
  relatedLinks,
  cityLinks,
  currentCategory,
  currentService,
  currentCity,
}: DirectoryPageProps) {
  const reduceMotion = useReducedMotion();
  const visual = currentCategory ? getCategoryVisual(currentCategory) : null;
  const Icon = visual?.icon ?? MapPin;
  const categoryDef = currentCategory ? getCategoryDefinition(currentCategory) : null;

  const fadeUp = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-48px" },
      };

  const heroSubtitle = currentCity
    ? `Live listings in ${currentCity}`
    : currentService
      ? `${currentService} · local discovery`
      : "Trusted businesses near you";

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
          className="relative overflow-hidden rounded-4xl border border-white/55 bg-white/45 p-6 shadow-[0_28px_70px_rgba(86,128,165,0.14)] backdrop-blur-2xl sm:p-8"
          {...fadeUp}
        >
          {!reduceMotion && <AnimatedGridBg />}
          <motion.div
            className="pointer-events-none absolute -left-16 top-0 size-64 rounded-full bg-[#4b86f6]/12 blur-3xl"
            animate={{ x: [0, 24, 0], y: [0, 12, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          {visual && (
            <motion.div
              className={cn(
                "pointer-events-none absolute -right-10 top-6 size-40 rounded-full bg-gradient-to-br blur-3xl",
                visual.glow,
              )}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 5, repeat: Infinity }}
            />
          )}

          <motion.div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              {currentCategory && (
                <Link
                  href="/categories"
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5f7d9c] transition hover:text-[#4b86f6]"
                >
                  <ChevronLeft className="size-3.5" />
                  All categories
                </Link>
              )}

              <motion.span
                className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6] shadow-sm"
                animate={reduceMotion ? undefined : { scale: [1, 1.02, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                <Sparkles className="size-3.5" />
                {eyebrow}
              </motion.span>

              <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-start">
                {visual && (
                  <motion.div
                    className={cn(
                      "flex size-14 shrink-0 items-center justify-center rounded-2xl shadow-lg sm:size-16",
                      visual.iconClassName,
                    )}
                    animate={reduceMotion ? undefined : { rotate: [0, 4, -4, 0] }}
                    transition={{ duration: 5, repeat: Infinity }}
                  >
                    <Icon className="size-7 sm:size-8" />
                  </motion.div>
                )}
                <div className="min-w-0">
                  <h1
                    className="text-[2rem] font-bold leading-[1.1] text-[#173456] sm:text-[2.6rem]"
                    style={{ fontFamily: '"Playfair Display", serif' }}
                  >
                    {title}
                    <span className="mt-1 block bg-gradient-to-r from-[#4b86f6] via-[#35b35d] to-[#7a56d6] bg-clip-text text-base font-semibold text-transparent sm:text-lg">
                      {heroSubtitle}
                    </span>
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5f7d9c] sm:text-base">
                    {description}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d7e6f4] bg-white/90 px-3 py-1.5 text-xs font-semibold text-[#31486c]">
                  <span className="size-1.5 rounded-full bg-[#35b35d]" />
                  {error ? "Listings temporarily unavailable" : `${total} live ${total === 1 ? "listing" : "listings"}`}
                </span>
                {currentCategory && (
                  <span className="rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-xs font-semibold text-[#31486c]">
                    {currentCategory}
                  </span>
                )}
                {currentService && (
                  <span className="rounded-full border border-[#ddd0f5] bg-[#f5f0ff] px-3 py-1.5 text-xs font-semibold text-[#5c3fa8]">
                    {currentService}
                  </span>
                )}
                {currentCity && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-3 py-1.5 text-xs font-semibold text-[#31486c]">
                    <MapPin className="size-3 text-[#4b86f6]" />
                    {currentCity}
                  </span>
                )}
              </div>

              {categoryDef && categoryDef.subcategories.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {categoryDef.subcategories.slice(0, 6).map((sub) => (
                    <span
                      key={sub}
                      className="rounded-full border border-[#e2eef8] bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-[#4f6f92] sm:text-xs"
                    >
                      {sub}
                    </span>
                  ))}
                  {categoryDef.subcategories.length > 6 && (
                    <span className="px-2 py-1 text-[10px] font-semibold text-[#7d94b0]">
                      +{categoryDef.subcategories.length - 6}
                    </span>
                  )}
                </div>
              )}
            </div>

            <motion.div
              className="flex shrink-0 flex-wrap gap-2 lg:flex-col lg:items-stretch"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Link
                href="/search"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#4b86f6] to-[#35b35d] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(75,134,246,0.35)] transition hover:-translate-y-0.5"
              >
                <Search className="size-4" />
                Search
              </Link>
              {currentCategory && (
                <Link
                  href={getCategoryHref(currentCategory)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#d7e6f4] bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#244970] transition hover:-translate-y-0.5"
                >
                  All in category
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Listings + sidebar */}
      <section className="container directory-container mt-8">
        <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <motion.div className="mb-5 flex items-center justify-between gap-3" {...fadeUp}>
              <p className="text-sm font-semibold text-[#486785]">
                {error ? "Listings temporarily unavailable" : businesses.length > 0
                  ? `${total} business${total === 1 ? "" : "es"} found`
                  : "No listings yet"}
              </p>
            </motion.div>

            {error ? (
              <StateCard
                title="Temporarily unavailable"
                description={error}
                tone="error"
                reduceMotion={reduceMotion}
              />
            ) : businesses.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
                {businesses.map((business, i) => (
                  <motion.div
                    key={business.slug}
                    initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-24px" }}
                    transition={{ delay: Math.min(i * 0.06, 0.36) }}
                    whileHover={reduceMotion ? undefined : { y: -4 }}
                  >
                    <BusinessCard business={business} compact />
                  </motion.div>
                ))}
              </div>
            ) : (
              <StateCard
                title={emptyTitle}
                description={emptyDescription}
                reduceMotion={reduceMotion}
              />
            )}
            {!error && total > pageSize && (
              <nav aria-label="Listing pages" className="mt-6 flex items-center justify-between gap-4">
                {page > 1 ? <Link href={`?page=${page - 1}`} className="rounded-xl border px-4 py-2">Previous</Link> : <span />}
                <span>Page {page} of {Math.ceil(total / pageSize)}</span>
                {page * pageSize < total ? <Link href={`?page=${page + 1}`} className="rounded-xl border px-4 py-2">Next</Link> : <span />}
              </nav>
            )}
          </div>

          <aside className="space-y-4 xl:sticky xl:top-28 xl:self-start">
            {relatedLinks.length > 0 && (
              <SidebarLinkList
                title="Related services"
                items={relatedLinks}
                icon={Sparkles}
                reduceMotion={reduceMotion}
              />
            )}
            {cityLinks.length > 0 && (
              <SidebarLinkList
                title="Popular cities"
                items={cityLinks}
                icon={MapPin}
                reduceMotion={reduceMotion}
              />
            )}
          </aside>
        </div>
      </section>
    </motion.div>
  );
}
