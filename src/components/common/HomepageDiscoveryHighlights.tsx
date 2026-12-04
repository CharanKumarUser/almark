"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Building2,
  MapPin,
  MessageSquareMore,
  Phone,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getCategoryHref,
  getCityLabel,
  getServiceCityHref,
  trendingSearchSeeds,
} from "@/src/lib/category-taxonomy";

const whyAllmarkCards = [
  {
    eyebrow: "Search with less noise",
    title: "Find trusted local businesses faster",
    description:
      "Allmark helps people move from search intent to shortlist faster with cleaner category paths, city context, and listing details that actually matter.",
    icon: Search,
    chip: "Built for service discovery",
    accent: "blue",
    visual: "search" as const,
    span: "lg:col-span-2 lg:row-span-2",
  },
  {
    eyebrow: "Stand out in your city",
    title: "Give quality businesses stronger visibility",
    description:
      "From category pages to service-city routes, Allmark gives better local discoverability so the right businesses surface in the right moments.",
    icon: TrendingUp,
    chip: "SEO-ready local structure",
    accent: "green",
    visual: "visibility" as const,
    span: "",
  },
  {
    eyebrow: "Turn discovery into action",
    title: "Make it easier to capture real enquiries",
    description:
      "Calls, WhatsApp clicks, and enquiry flows are designed into the experience so listings can convert attention into actual leads.",
    icon: MessageSquareMore,
    chip: "Lead-ready business pages",
    accent: "violet",
    visual: "leads" as const,
    span: "",
  },
];

const accentStyles = {
  blue: {
    ring: "ring-[#4b86f6]/20",
    glow: "from-[#4b86f6]/25 via-[#7eb8ff]/10 to-transparent",
    icon: "bg-[#4b86f6] text-white",
    chip: "border-[#c5dcf5] bg-[#edf5ff] text-[#2f5f9a]",
    dot: "bg-[#4b86f6]",
  },
  green: {
    ring: "ring-[#35b35d]/20",
    glow: "from-[#35b35d]/25 via-[#8ee0a8]/10 to-transparent",
    icon: "bg-[#35b35d] text-white",
    chip: "border-[#c8ebd4] bg-[#eefbf3] text-[#1f7a42]",
    dot: "bg-[#35b35d]",
  },
  violet: {
    ring: "ring-[#7a56d6]/20",
    glow: "from-[#7a56d6]/25 via-[#c4b0f0]/10 to-transparent",
    icon: "bg-[#7a56d6] text-white",
    chip: "border-[#ddd0f5] bg-[#f5f0ff] text-[#5c3fa8]",
    dot: "bg-[#7a56d6]",
  },
};

function SearchVisual() {
  return (
    <motion.div
      className="relative h-full min-h-[180px] w-full overflow-hidden rounded-[1.25rem] border border-white/60 bg-[linear-gradient(160deg,#f0f7ff_0%,#ffffff_45%,#eefaf4_100%)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="absolute -right-6 top-4 size-28 rounded-full bg-[#4b86f6]/15 blur-2xl"
        animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <div className="relative space-y-3">
        <div className="flex items-center gap-2 rounded-full border border-[#d6e6f4] bg-white/90 px-3 py-2 shadow-sm">
          <Search className="size-4 text-[#4b86f6]" />
          <motion.span
            className="h-2 flex-1 rounded-full bg-[#e8f2fa]"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="rounded-full bg-[#4b86f6] px-2 py-0.5 text-[10px] font-bold text-white">Go</span>
        </div>
        {["Clinics near me", "Interior designers", "AC repair today"].map((label, i) => (
          <motion.div
            key={label}
            className="flex items-center gap-2 rounded-xl border border-[#e8f2fa] bg-white/80 px-3 py-2.5 shadow-sm"
            initial={{ opacity: 0, x: -8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 + i * 0.1 }}
          >
            <div className="flex size-8 items-center justify-center rounded-lg bg-[#edf5ff] text-[#4b86f6]">
              <MapPin className="size-3.5" />
            </div>
            <motion.div
              className="flex-1"
              animate={i === 0 ? { scale: [1, 1.02, 1] } : undefined}
              transition={{ duration: 2.5, repeat: Infinity }}
            >
              <p className="text-xs font-semibold text-[#20385f]">{label}</p>
              <p className="text-[10px] text-[#7d94b0]">Verified · 4.{8 - i}★</p>
            </motion.div>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
              Live
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function VisibilityVisual() {
  const bars = [42, 58, 48, 72, 65, 88];
  return (
    <motion.div
      className="relative h-[120px] w-full overflow-hidden rounded-[1.1rem] border border-white/60 bg-[linear-gradient(160deg,#eefbf3_0%,#ffffff_100%)] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#35b35d]/10 to-transparent"
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <div className="flex h-full items-end justify-between gap-1.5 px-1 pt-6">
        {bars.map((h, i) => (
          <motion.div
            key={i}
            className="w-full rounded-t-md bg-gradient-to-t from-[#35b35d] to-[#7dd99a]"
            initial={{ height: 0 }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.6, ease: "easeOut" }}
          />
        ))}
      </div>
      <motion.div
        className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-2 py-1 text-[10px] font-bold text-[#1f7a42] shadow-sm"
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <TrendingUp className="size-3" />
        +34% visibility
      </motion.div>
    </motion.div>
  );
}

function LeadsVisual() {
  return (
    <motion.div
      className="relative h-[120px] w-full overflow-hidden rounded-[1.1rem] border border-white/60 bg-[linear-gradient(160deg,#f5f0ff_0%,#ffffff_100%)] p-3"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
    >
      <motion.div
        className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-[#7a56d6] text-white shadow-lg"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        <Phone className="size-4" />
      </motion.div>
      <motion.div
        className="absolute bottom-3 left-3 max-w-[75%] rounded-2xl rounded-bl-sm border border-[#e8dff8] bg-white px-3 py-2 text-[10px] leading-relaxed text-[#4a3d6b] shadow-sm"
        initial={{ opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
      >
        Hi! I&apos;d like a quote for home painting this week.
      </motion.div>
      <motion.div
        className="absolute bottom-3 right-3 max-w-[55%] rounded-2xl rounded-br-sm bg-[#7a56d6] px-3 py-2 text-[10px] font-medium text-white shadow-md"
        initial={{ opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.45 }}
      >
        We can visit tomorrow ✓
      </motion.div>
    </motion.div>
  );
}

function VisualPanel({ type }: { type: "search" | "visibility" | "leads" }) {
  if (type === "search") return <SearchVisual />;
  if (type === "visibility") return <VisibilityVisual />;
  return <LeadsVisual />;
}

interface HomepageDiscoveryHighlightsProps {
  city: string;
}

export function HomepageDiscoveryHighlights({ city }: HomepageDiscoveryHighlightsProps) {
  const reduceMotion = useReducedMotion();
  const cityLabel = getCityLabel(city) || "Bangalore";
  const popularSearchLinks = useMemo(
    () =>
      trendingSearchSeeds.slice(0, 8).map((seed) => ({
        label: `${seed.service} in ${cityLabel}`,
        href: getServiceCityHref(seed.service, cityLabel),
      })),
    [cityLabel],
  );

  const marqueeItems = useMemo(
    () => [...popularSearchLinks, ...popularSearchLinks],
    [popularSearchLinks],
  );

  const fadeIn = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
      };

  return (
    <motion.div className="w-full space-y-8" {...fadeIn} transition={{ duration: 0.55 }}>
      {/* Why Allmark */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/55 bg-white/50 p-5 shadow-[0_24px_60px_rgba(86,128,165,0.14)] backdrop-blur-2xl sm:p-7 md:p-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute -left-20 top-0 size-64 rounded-full bg-[#4b86f6]/12 blur-3xl"
            animate={reduceMotion ? undefined : { x: [0, 30, 0], y: [0, 20, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute -right-16 bottom-0 size-56 rounded-full bg-[#35b35d]/12 blur-3xl"
            animate={reduceMotion ? undefined : { x: [0, -25, 0], y: [0, -15, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 30%, rgba(75,134,246,0.08) 0%, transparent 45%), radial-gradient(circle at 80% 70%, rgba(53,179,93,0.08) 0%, transparent 40%)",
            }}
          />
        </div>

        <motion.div
          className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
          {...fadeIn}
          transition={{ delay: 0.05 }}
        >
          <motion.div className="max-w-2xl">
            <motion.span
              className="inline-flex items-center gap-2 rounded-full border border-[#d6e6f4] bg-white/80 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6] shadow-sm"
              animate={reduceMotion ? undefined : { boxShadow: ["0 0 0 rgba(75,134,246,0)", "0 0 20px rgba(75,134,246,0.15)", "0 0 0 rgba(75,134,246,0)"] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Sparkles className="size-3" />
              Why Allmark?
            </motion.span>
            <h2
              className="mt-4 text-[1.75rem] font-bold leading-[1.15] text-[#173456] sm:text-[2.15rem]"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Local discovery built for{" "}
              <span className="bg-gradient-to-r from-[#4b86f6] via-[#35b35d] to-[#7a56d6] bg-clip-text text-transparent">
                trust, visibility & leads
              </span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-[#5f7d9c] sm:text-base">
              Allmark helps people find the right service faster while giving standout businesses a
              better way to be discovered and contacted.
            </p>
          </motion.div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/about-us"
              className="group inline-flex items-center gap-2 rounded-full border border-[#d6e6f4] bg-white/90 px-5 py-2.5 text-sm font-semibold text-[#244970] shadow-sm transition hover:-translate-y-0.5 hover:border-[#4b86f6]/40 hover:shadow-md"
            >
              More about Allmark
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={getCategoryHref("Home Services")}
              className="group inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_100%)] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(75,134,246,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(75,134,246,0.42)]"
            >
              Explore services
              <motion.span
                animate={reduceMotion ? undefined : { x: [0, 4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                →
              </motion.span>
            </Link>
          </div>
        </motion.div>

        <div className="relative mt-8 grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
          {whyAllmarkCards.map((card, index) => {
            const styles = accentStyles[card.accent as keyof typeof accentStyles];
            const isFeatured = card.visual === "search";

            return (
              <motion.article
                key={card.title}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/75 p-4 shadow-[0_12px_32px_rgba(86,128,165,0.08)] backdrop-blur-sm transition-shadow hover:shadow-[0_20px_48px_rgba(86,128,165,0.14)]",
                  card.span,
                  isFeatured && "lg:p-5",
                )}
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ delay: 0.08 * index, duration: 0.45 }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
              >
                <motion.div
                  className={cn(
                    "pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-gradient-to-br opacity-60 blur-2xl transition-opacity group-hover:opacity-100",
                    styles.glow,
                  )}
                />
                <span className="absolute right-4 top-3 text-[3.5rem] font-black leading-none text-[#e8f2fa]/80">
                  {String(index + 1).padStart(2, "0")}
                </span>

                {isFeatured ? (
                  <div className="mb-4">
                    <VisualPanel type={card.visual} />
                  </div>
                ) : (
                  <div className="mb-3">
                    <VisualPanel type={card.visual} />
                  </div>
                )}

                <motion.div
                  className={cn("mb-3 inline-flex size-10 items-center justify-center rounded-xl shadow-md", styles.icon)}
                  whileHover={reduceMotion ? undefined : { rotate: [0, -8, 8, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <card.icon className="size-5" />
                </motion.div>

                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#7d94b0]">
                  {card.eyebrow}
                </p>
                <h3
                  className={cn(
                    "mt-1 font-semibold leading-snug text-[#173456]",
                    isFeatured ? "text-xl sm:text-2xl" : "text-lg",
                  )}
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  {card.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-7 text-[#5f7d9c]">{card.description}</p>
                <span
                  className={cn(
                    "mt-4 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em]",
                    styles.chip,
                  )}
                >
                  <span className={cn("size-1.5 rounded-full", styles.dot)} />
                  {card.chip}
                </span>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* Popular searches */}
      <section className="relative overflow-hidden rounded-[1.85rem] border border-white/55 bg-[linear-gradient(135deg,rgba(255,255,255,0.88)_0%,rgba(244,250,255,0.92)_100%)] px-5 py-6 shadow-[0_20px_50px_rgba(86,128,165,0.12)] backdrop-blur-2xl sm:px-7">
        <motion.div
          className="pointer-events-none absolute -right-10 top-1/2 size-40 -translate-y-1/2 rounded-full bg-[#4b86f6]/10 blur-3xl"
          animate={reduceMotion ? undefined : { scale: [1, 1.2, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
        />

        <motion.div
          className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          {...fadeIn}
        >
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6]">
              Popular searches
            </p>
            <h3
              className="mt-2 text-[1.35rem] font-bold text-[#173456] sm:text-[1.55rem]"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              What people look for around{" "}
              <span className="relative inline-block">
                {cityLabel}
                <motion.span
                  className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full bg-gradient-to-r from-[#4b86f6] to-[#35b35d]"
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3, duration: 0.6 }}
                  style={{ originX: 0 }}
                />
              </span>
            </h3>
          </div>
          <Link
            href="/about-us"
            className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-[#4b86f6]"
          >
            See more discovery links
            <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </Link>
        </motion.div>

        {/* Marquee row */}
        <motion.div
          className="relative mt-6 overflow-hidden"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <motion.div
            className="absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white/95 to-transparent"
            aria-hidden
          />
          <motion.div
            className="absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#f4faff]/95 to-transparent"
            aria-hidden
          />
          <motion.div
            className="flex w-max gap-3"
            animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
          >
            {marqueeItems.map((item, i) => (
              <Link
                key={`${item.href}-${i}`}
                href={item.href}
                className="group inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[#d0e4f4] bg-white/90 px-4 py-2.5 text-sm font-medium text-[#2a4a6e] shadow-sm transition hover:-translate-y-0.5 hover:border-[#4b86f6]/50 hover:bg-white hover:shadow-[0_8px_24px_rgba(75,134,246,0.15)]"
              >
                <motion.span
                  className="flex size-7 items-center justify-center rounded-full bg-[#edf5ff] text-[#4b86f6]"
                  whileHover={reduceMotion ? undefined : { rotate: 15, scale: 1.1 }}
                >
                  <Sparkles className="size-3.5" />
                </motion.span>
                {item.label}
              </Link>
            ))}
          </motion.div>
        </motion.div>

        {/* Static grid for accessibility / no-motion */}
        <div className="mt-4 flex flex-wrap gap-2 lg:hidden">
          {popularSearchLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-2 rounded-full border border-[#d7e6f4] bg-white px-3 py-2 text-xs font-medium text-[#31527d]"
            >
              <Sparkles className="size-3 text-[#4b86f6]" />
              {item.label}
            </Link>
          ))}
        </div>

        <motion.div
          className="relative mt-6 flex flex-col gap-4 overflow-hidden rounded-[1.35rem] border border-[#dceaf6] bg-white/80 p-4 sm:flex-row sm:items-center sm:p-5"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
        >
          <motion.div
            className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4b86f6] to-[#35b35d] text-white shadow-lg"
            animate={reduceMotion ? undefined : { rotate: [0, 3, -3, 0] }}
            transition={{ duration: 5, repeat: Infinity }}
          >
            <Building2 className="size-6" />
          </motion.div>
          <p className="flex-1 text-sm leading-7 text-[#5f7d9c]">
            Looking for a category first? Browse Allmark verticals, compare by city, and drill down
            into service pages when you are ready.
          </p>
          <Link
            href="/categories"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-[#d6e6f4] bg-white px-5 py-2.5 text-sm font-semibold text-[#244970] shadow-sm transition hover:-translate-y-0.5 hover:border-[#4b86f6]/40 hover:shadow-md"
          >
            Browse categories
            <ArrowRight className="size-4" />
          </Link>
        </motion.div>
      </section>
    </motion.div>
  );
}
