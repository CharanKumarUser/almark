"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { SeoFooter } from "../components/common/SeoFooter";
import { useAppState } from "../components/app-state";
import { cn } from "@/lib/utils";
import {
  allSubcategoryNames,
  categoryDefinitions,
  popularCityDefinitions,
} from "../lib/category-taxonomy";
import { translate } from "../lib/i18n";

const missionCards = [
  {
    icon: Search,
    title: "Discover faster",
    line: "Clean paths from search to shortlist.",
    accent: "from-blue-500 to-indigo-600",
    glow: "from-[#4b86f6]/20",
  },
  {
    icon: ShieldCheck,
    title: "Trust that shows",
    line: "Listings built for clarity and contact.",
    accent: "from-emerald-500 to-teal-600",
    glow: "from-[#35b35d]/20",
  },
  {
    icon: Zap,
    title: "Leads that land",
    line: "Calls, WhatsApp, and enquiries in one flow.",
    accent: "from-violet-500 to-purple-600",
    glow: "from-[#7a56d6]/20",
  },
];

const audienceCards = [
  {
    label: "For people searching",
    icon: Users,
    points: ["Browse by category & city", "Compare trusted listings", "Contact in one tap"],
    gradient: "from-[#ebf5ff] to-white",
  },
  {
    label: "For local businesses",
    icon: Building2,
    points: ["Show up where it matters", "SEO-friendly pages", "Capture real intent"],
    gradient: "from-[#eefbf3] to-white",
  },
];

const quickStats = [
  { label: "Verticals", value: categoryDefinitions.length },
  { label: "Service paths", value: `${allSubcategoryNames.length}+` },
  { label: "Cities", value: popularCityDefinitions.length },
];

function HeroVisual({ reduceMotion }: { reduceMotion: boolean | null }) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]">
      <motion.div
        className="absolute inset-[8%] rounded-full border border-[#d6e6f4]/80 bg-white/60 shadow-inner"
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute inset-[22%] rounded-full border border-dashed border-[#4b86f6]/25 bg-[#f0f7ff]/80"
        animate={reduceMotion ? undefined : { rotate: -360 }}
        transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="flex size-24 items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-[#4b86f6] to-[#35b35d] text-white shadow-[0_20px_40px_rgba(75,134,246,0.35)]"
          animate={reduceMotion ? undefined : { scale: [1, 1.06, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <MapPin className="size-10" />
        </motion.div>
      </div>
      {[
        { icon: Search, pos: "top-[6%] left-[18%]", delay: 0 },
        { icon: BadgeCheck, pos: "top-[20%] right-[4%]", delay: 0.4 },
        { icon: MessageCircle, pos: "bottom-[18%] left-[2%]", delay: 0.8 },
        { icon: Building2, pos: "bottom-[8%] right-[16%]", delay: 1.2 },
      ].map(({ icon: Icon, pos, delay }) => (
        <motion.div
          key={pos}
          className={cn(
            "absolute flex size-11 items-center justify-center rounded-2xl border border-white/80 bg-white text-[#4b86f6] shadow-lg",
            pos,
          )}
          animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, delay }}
        >
          <Icon className="size-5" />
        </motion.div>
      ))}
    </div>
  );
}

function AnimatedGridBg() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0 opacity-60"
      style={{
        backgroundImage:
          "linear-gradient(rgba(76,135,246,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(76,135,246,0.06) 1px,transparent 1px)",
        backgroundSize: "48px 48px",
      }}
      animate={{ backgroundPosition: ["0px 0px", "48px 48px"] }}
      transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
    />
  );
}

export default function AboutUs() {
  const { selectedLanguage } = useAppState();
  const reduceMotion = useReducedMotion();

  const fadeUp = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-50px" },
      };

  return (
    <motion.div
      className="pb-24 pt-24"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Hero */}
      <section className="container">
        <motion.div
          className="relative overflow-hidden rounded-[2rem] border border-white/50 bg-white/45 p-6 shadow-[0_28px_70px_rgba(86,128,165,0.14)] backdrop-blur-2xl sm:p-8 md:p-10"
          {...fadeUp}
        >
          {!reduceMotion && <AnimatedGridBg />}
          <motion.div
            className="pointer-events-none absolute -left-24 top-0 size-72 rounded-full bg-[#4b86f6]/15 blur-3xl"
            animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="pointer-events-none absolute -right-20 bottom-0 size-64 rounded-full bg-[#35b35d]/12 blur-3xl"
            animate={{ x: [0, -30, 0], y: [0, -15, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          />

          <motion.div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#4b86f6]/40 to-transparent"
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />

          <motion.div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12">
            <div className="space-y-6">
              <motion.span
                className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/85 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6] shadow-sm"
                animate={reduceMotion ? undefined : { scale: [1, 1.02, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              >
                <Sparkles className="size-3.5" />
                About Allmark
              </motion.span>

              <div>
                <h1
                  className="max-w-xl text-[2.1rem] font-bold leading-[1.12] text-[#173456] sm:text-[2.75rem]"
                  style={{ fontFamily: '"Playfair Display", serif' }}
                >
                  {translate(selectedLanguage, "aboutHeroTitle")}
                  <span className="mt-2 block bg-gradient-to-r from-[#4b86f6] via-[#35b35d] to-[#7a56d6] bg-clip-text text-transparent">
                    local discovery, reimagined
                  </span>
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-7 text-[#5f7d9c] sm:text-base">
                  {translate(selectedLanguage, "aboutHeroSubtitle")}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/categories"
                  className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#4b86f6] to-[#35b35d] px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_32px_rgba(75,134,246,0.35)] transition hover:-translate-y-0.5"
                >
                  Explore categories
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/add-business"
                  className="inline-flex items-center gap-2 rounded-full border border-[#d6e6f4] bg-white/90 px-5 py-3 text-sm font-semibold text-[#244970] shadow-sm transition hover:-translate-y-0.5"
                >
                  List your business
                </Link>
              </div>
            </div>

            <HeroVisual reduceMotion={reduceMotion} />
          </motion.div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="container mt-8">
        <motion.div
          className="grid gap-4 sm:grid-cols-3"
          {...fadeUp}
          transition={{ delay: 0.08 }}
        >
          {quickStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="group relative overflow-hidden rounded-2xl border border-white/60 bg-white/70 p-5 shadow-[0_12px_32px_rgba(86,128,165,0.1)] backdrop-blur-xl"
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 * i }}
              whileHover={reduceMotion ? undefined : { y: -4 }}
            >
              <div className="absolute -right-4 -top-4 size-20 rounded-full bg-[#4b86f6]/10 blur-2xl transition group-hover:bg-[#4b86f6]/20" />
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7d94b0]">
                {stat.label}
              </p>
              <p
                className="mt-2 text-3xl font-bold tabular-nums text-[#173456] sm:text-4xl"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                {stat.value}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Mission — short cards */}
      <section className="container mt-10">
        <motion.div className="mb-6 text-center" {...fadeUp}>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#4b86f6]">
            {translate(selectedLanguage, "ourMission")}
          </p>
          <h2
            className="mt-2 text-2xl font-bold text-[#173456] sm:text-3xl"
            style={{ fontFamily: '"Playfair Display", serif' }}
          >
            Less noise. More signal.
          </h2>
        </motion.div>

        <div className="grid gap-4 md:grid-cols-3">
          {missionCards.map((card, i) => (
            <motion.article
              key={card.title}
              className="group relative overflow-hidden rounded-[1.5rem] border border-white/65 bg-white/75 p-5 shadow-[0_14px_36px_rgba(86,128,165,0.1)] backdrop-blur-sm"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.08 * i }}
              whileHover={reduceMotion ? undefined : { y: -6 }}
            >
              <div
                className={cn(
                  "pointer-events-none absolute -right-6 -top-6 size-28 rounded-full bg-gradient-to-br blur-2xl",
                  card.glow,
                )}
              />
              <div
                className={cn(
                  "flex size-12 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-md",
                  card.accent,
                )}
              >
                <card.icon className="size-6" />
              </div>
              <h3
                className="mt-4 text-lg font-semibold text-[#173456]"
                style={{ fontFamily: '"Playfair Display", serif' }}
              >
                {card.title}
              </h3>
              <p className="mt-2 text-sm text-[#5f7d9c]">{card.line}</p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Two audiences */}
      <section className="container mt-10">
        <motion.div
          className="grid gap-5 lg:grid-cols-2"
          {...fadeUp}
        >
          {audienceCards.map((card, i) => (
            <motion.div
              key={card.label}
              className={cn(
                "relative overflow-hidden rounded-[1.65rem] border border-white/60 p-6 shadow-[0_16px_40px_rgba(86,128,165,0.1)]",
                `bg-gradient-to-br ${card.gradient}`,
              )}
              initial={reduceMotion ? false : { opacity: 0, x: i === 0 ? -16 : 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-3">
                <motion.div
                  className="flex size-11 items-center justify-center rounded-xl bg-white text-[#4b86f6] shadow-md"
                  animate={reduceMotion ? undefined : { rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 5, repeat: Infinity, delay: i * 0.3 }}
                >
                  <card.icon className="size-5" />
                </motion.div>
                <h3 className="text-lg font-semibold text-[#173456]">{card.label}</h3>
              </div>
              <ul className="mt-5 space-y-3">
                {card.points.map((point, j) => (
                  <motion.li
                    key={point}
                    className="flex items-center gap-3 text-sm text-[#486785]"
                    initial={reduceMotion ? false : { opacity: 0, x: -8 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.15 + j * 0.08 }}
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#4b86f6]/10 text-[#4b86f6]">
                      <BadgeCheck className="size-3.5" />
                    </span>
                    {point}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="container mt-10">
        <motion.div
          className="relative overflow-hidden rounded-[1.75rem] border border-[#dceaf6] bg-gradient-to-r from-[#4b86f6] via-[#3d8fef] to-[#35b35d] px-6 py-10 text-center shadow-[0_24px_56px_rgba(75,134,246,0.35)] sm:px-10"
          {...fadeUp}
        >
          {!reduceMotion && (
            <>
              <motion.div
                className="pointer-events-none absolute -left-10 top-1/2 size-40 -translate-y-1/2 rounded-full bg-white/20 blur-2xl"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 5, repeat: Infinity }}
              />
              <motion.div
                className="pointer-events-none absolute -right-10 top-1/2 size-40 -translate-y-1/2 rounded-full bg-white/15 blur-2xl"
                animate={{ scale: [1.2, 1, 1.2] }}
                transition={{ duration: 5, repeat: Infinity, delay: 1 }}
              />
            </>
          )}
          <div className="relative">
            <h2
              className="text-2xl font-bold text-white sm:text-3xl"
              style={{ fontFamily: '"Playfair Display", serif' }}
            >
              Ready to explore your city?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-white/85">
              Browse categories, find businesses, or list yours on Allmark today.
            </p>
            <motion.div
              className="mt-6 flex flex-wrap justify-center gap-3"
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#244970] shadow-lg transition hover:-translate-y-0.5"
              >
                <Search className="size-4 text-[#4b86f6]" />
                Search now
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/15 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                Browse categories
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      <SeoFooter className="pb-0" />
    </motion.div>
  );
}
