"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BedDouble,
  BriefcaseMedical,
  Building2,
  Camera,
  Coffee,
  Dumbbell,
  GraduationCap,
  Hammer,
  MapPin,
  Search,
  Scissors,
  Sparkles,
  Star,
  UtensilsCrossed,
  ArrowUpRight,
  TrendingUp,
  Car,
  ShoppingBag,
  Paintbrush,
  Stethoscope,
  Wrench,
  BookOpen,
  Music,
  Bike,
  TreePine,
  Award,
  Shield,
  Clock,
  Users,
  ThumbsUp,
  MessageCircle,
  Zap,
  Globe,
  Heart,
} from "lucide-react";
import { HomepageDiscoveryHighlights } from "../components/common/HomepageDiscoveryHighlights";
import { SmartImage } from "../components/common/SmartImage";
import { cn } from "@/lib/utils";
import { useAppState } from "../components/app-state";
import type { Business } from "../lib/businesses";
import { defaultCity, popularSearches } from "../lib/businesses";

const RESPONSIVE_CSS = `
  .cat-grid {
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(2, 1fr);
  }
  @media (min-width: 480px) {
    .cat-grid { grid-template-columns: repeat(3, 1fr); }
  }
  @media (min-width: 640px) {
    .cat-grid { grid-template-columns: repeat(4, 1fr); }
  }
  @media (min-width: 768px) {
    .cat-grid { grid-template-columns: repeat(5, 1fr); }
  }
  @media (min-width: 1024px) {
    .cat-grid { grid-template-columns: repeat(6, 1fr); }
  }

  .bento-row-feat {
    display: grid;
    gap: 10px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 768px) {
    .bento-row-feat { grid-template-columns: 1.6fr 1fr; }
  }

  .bento-row-lanes {
    display: grid;
    gap: 10px;
    margin-top: 10px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 640px) {
    .bento-row-lanes { grid-template-columns: 1fr 1fr; }
  }
  @media (min-width: 1024px) {
    .bento-row-lanes { grid-template-columns: 1fr auto; }
  }

  .bento-stat-pair {
    display: grid;
    gap: 10px;
    grid-template-columns: 1fr 1fr;
  }
  @media (min-width: 1024px) {
    .bento-stat-pair {
      grid-template-columns: 1fr;
      width: 160px;
    }
  }

  .cat-btn .cat-icon { transition: transform 0.18s ease; }
  .cat-btn:hover .cat-icon { transform: scale(1.14) rotate(-4deg); }

  .feat-row { transition: background 0.15s ease; }
  .feat-row:hover { background: rgba(255,255,255,0.35); }
  .feat-row:hover .feat-arrow { color: #4b86f6; }
  .feat-arrow { transition: color 0.15s ease; }

  .area-row { transition: background 0.15s ease, border-color 0.15s ease; }
  .area-row:hover {
    background: rgba(255,255,255,0.30);
    border-color: rgba(255,255,255,0.60);
  }

  .stats-strip {
    position: absolute;
    right: 1.2rem;
    top: 50%;
    transform: translateY(-50%);
    z-index: 5;
    display: none;
    flex-direction: column;
    gap: 8px;
  }
  @media (min-width: 1024px) {
    .stats-strip { display: flex; }
  }

  .stat-card {
    background: rgba(255,255,255,0.82);
    border: 1px solid rgba(255,255,255,0.72);
    border-radius: 16px;
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    box-shadow: 0 8px 24px rgba(86,128,165,0.13);
    padding: 10px 13px;
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 148px;
  }

  .stat-divider {
    width: 1px;
    height: 28px;
    background: rgba(197,216,236,0.6);
    flex-shrink: 0;
  }
`;

const laneFilters = [
  { label: "Plumbing", query: "plumbers", className: "bg-[#fff5e5] text-[#aa7110] border-[#f0d5a0]" },
  { label: "Interiors", query: "interior design", className: "bg-[#e9f4ff] text-[#4b86f6] border-[#b5d0f8]" },
  { label: "Education", query: "coaching", className: "bg-[#ebf9f0] text-[#2f9f56] border-[#9fdab8]" },
  { label: "Beauty", query: "salon", className: "bg-[#f1faff] text-[#3d78d9] border-[#b5d9f7]" },
  { label: "Electricians", query: "electrician", className: "border-[#ccdaeb] text-[#4a6380]" },
  { label: "Tutors", query: "tutor", className: "border-[#ccdaeb] text-[#4a6380]" },
  { label: "Cleaning", query: "cleaning", className: "bg-[#f6efff] text-[#7a56d6] border-[#d5c8f8]" },
  { label: "Catering", query: "catering", className: "bg-[#fff5e5] text-[#c26a1b] border-[#f0d5a0]" },
];

const quickCategoryMeta = [
  { name: "Food & Restaurants", icon: UtensilsCrossed, iconClassName: "bg-[#fff5e5] text-[#aa7110]" },
  { name: "Real Estate", icon: Building2, iconClassName: "bg-[#e9f4ff] text-[#4b86f6]" },
  { name: "Beauty, Fitness & Sports", icon: Scissors, iconClassName: "bg-[#f6efff] text-[#7a56d6]" },
  { name: "Health & Medical", icon: BriefcaseMedical, iconClassName: "bg-[#ebf9f0] text-[#2f9f56]" },
  { name: "Home Services", icon: Hammer, iconClassName: "bg-[#e9f4ff] text-[#4b86f6]" },
  { name: "Education", icon: GraduationCap, iconClassName: "bg-[#f1faff] text-[#3d78d9]" },
  { name: "Accommodation", icon: BedDouble, iconClassName: "bg-[#fff4e8] text-[#c26a1b]" },
  { name: "Events & Weddings", icon: Camera, iconClassName: "bg-[#eef5ff] text-[#3d6fe0]" },
  { name: "Automobiles & Two Wheelers", icon: Car, iconClassName: "bg-[#fff0f0] text-[#c0392b]" },
  { name: "Loans & Finance", icon: ShoppingBag, iconClassName: "bg-[#fef9ec] text-[#b8860b]" },
  { name: "B2B Services", icon: Paintbrush, iconClassName: "bg-[#f8f0ff] text-[#8e44ad]" },
  { name: "Travel", icon: Globe, iconClassName: "bg-[#e8f8f5] text-[#1a8f6f]" },
  { name: "Building & Construction", icon: Wrench, iconClassName: "bg-[#fdf2e9] text-[#ca6f1e]" },
  { name: "Business & Legal", icon: BookOpen, iconClassName: "bg-[#eaf4fb] text-[#2471a3]" },
  { name: "Entertainment", icon: Music, iconClassName: "bg-[#fef5fb] text-[#a93226]" },
  { name: "Pets & Supplies", icon: Heart, iconClassName: "bg-[#edfcee] text-[#1d8348]" },
  { name: "Government Services", icon: TreePine, iconClassName: "bg-[#e9f7ef] text-[#196f3d]" },
  { name: "Engineers", icon: Wrench, iconClassName: "bg-[#eef5ff] text-[#2f67d8]" },
  { name: "Contractors", icon: Hammer, iconClassName: "bg-[#fff5e5] text-[#b06d12]" },
  { name: "Consultants", icon: BriefcaseMedical, iconClassName: "bg-[#edf7ff] text-[#2471a3]" },
  { name: "Freelancers", icon: Sparkles, iconClassName: "bg-[#f6efff] text-[#7a56d6]" },
  { name: "Electronics", icon: Zap, iconClassName: "bg-[#fff9e8] text-[#b8860b]" },
  { name: "Banking", icon: ShoppingBag, iconClassName: "bg-[#edf7ff] text-[#2f67d8]" },
  { name: "Transportation & Shipping", icon: Bike, iconClassName: "bg-[#e8f8f5] text-[#1a8f6f]" },
  { name: "Agriculture", icon: TreePine, iconClassName: "bg-[#edfcee] text-[#1d8348]" },
  { name: "Industrial & Machinery", icon: Wrench, iconClassName: "bg-[#fdf2e9] text-[#ca6f1e]" },
  { name: "Security & Protection", icon: Shield, iconClassName: "bg-[#eef5ff] text-[#3d6fe0]" },
  { name: "Jobs & Placement", icon: Users, iconClassName: "bg-[#f1faff] text-[#3d78d9]" },
  { name: "Export / Import", icon: Globe, iconClassName: "bg-[#e8f8f5] text-[#1a8f6f]" },
];

const areaColors = [
  { bg: "bg-[#e9f4ff]", text: "text-[#4b86f6]" },
  { bg: "bg-[#fff5e5]", text: "text-[#aa7110]" },
  { bg: "bg-[#ebf9f0]", text: "text-[#2f9f56]" },
  { bg: "bg-[#f1faff]", text: "text-[#3d78d9]" },
  { bg: "bg-[#fff5e5]", text: "text-[#9b5e1a]" },
  { bg: "bg-[#f6efff]", text: "text-[#7a56d6]" },
];

// ─── decorative data for floating miniatures ──────────────────────────────────
const floatingIconData = [
  { icon: Award, bg: "bg-[#fff5e5]", color: "text-[#aa7110]", label: "Top Rated" },
  { icon: Shield, bg: "bg-[#ebf9f0]", color: "text-[#2f9f56]", label: "Verified" },
  { icon: Globe, bg: "bg-[#e9f4ff]", color: "text-[#4b86f6]", label: "Near You" },
  { icon: Zap, bg: "bg-[#f6efff]", color: "text-[#7a56d6]", label: "Instant" },
  { icon: Clock, bg: "bg-[#f1faff]", color: "text-[#3d78d9]", label: "Open Now" },
  { icon: Heart, bg: "bg-[#fff0f0]", color: "text-[#c0392b]", label: "Loved" },
];

const reviewBubbleData = [
  { text: "Best cafe in the city, amazing vibe!", author: "Priya S.", stars: 5, delay: 0.8 },
  { text: "Fixed my plumbing same day, 10/10", author: "Rahul M.", stars: 5, delay: 5 },
  { text: "Wonderful spa experience, will return", author: "Ananya K.", stars: 5, delay: 9 },
];

const statPillData = [
  { icon: Users, label: "Happy customers", value: "12K+", color: "bg-[#4b86f6]", delay: 1.2 },
  { icon: ThumbsUp, label: "5-star reviews", value: "8.4K", color: "bg-[#35b35d]", delay: 5.5 },
  { icon: MessageCircle, label: "Enquiries today", value: "340+", color: "bg-[#7a56d6]", delay: 10 },
];

// ─── background components ────────────────────────────────────────────────────
function AnimatedGrid() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage:
          "linear-gradient(rgba(76,135,246,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(76,135,246,0.07) 1px,transparent 1px)",
        backgroundSize: "52px 52px",
      }}
      animate={{ backgroundPosition: ["0px 0px", "52px 52px"] }}
      transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
    />
  );
}

function Orb({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={cn("pointer-events-none absolute rounded-full blur-[60px]", className)}
      animate={{ x: [0, 28, -18, 10, 0], y: [0, -22, 18, -8, 0], scale: [1, 1.1, 0.93, 1.05, 1] }}
      transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

function ShimmerLine() {
  return (
    <motion.div
      className="pointer-events-none absolute inset-x-0 top-0 h-px"
      style={{
        background:
          "linear-gradient(90deg,transparent,rgba(76,135,246,0.3),rgba(53,179,93,0.25),rgba(76,135,246,0.3),transparent)",
        backgroundSize: "300%",
      }}
      animate={{ backgroundPosition: ["100% 0%", "-200% 0%"] }}
      transition={{ duration: 3.5, repeat: Infinity, ease: "linear" }}
    />
  );
}

function FloatingSparkle({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={cn("pointer-events-none absolute", className)}
      animate={{ y: [0, -14, 4, 0], rotate: [0, 12, -8, 0], scale: [1, 1.15, 0.92, 1], opacity: [0.4, 1, 0.55, 0.4] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <Sparkles className="size-full" />
    </motion.div>
  );
}

function PulsingDot({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={cn("pointer-events-none absolute rounded-full", className)}
      animate={{ scale: [1, 1.8, 1], opacity: [0.7, 0.1, 0.7] }}
      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

function FloatingRing({
  className,
  delay = 0,
  duration = 22,
  direction = 1,
}: {
  className: string;
  delay?: number;
  duration?: number;
  direction?: number;
}) {
  return (
    <motion.div
      className={cn("pointer-events-none absolute", className)}
      animate={{ rotate: direction * 360 }}
      transition={{ duration, repeat: Infinity, ease: "linear", delay }}
    />
  );
}

function DriftDot({ className, delay = 0 }: { className: string; delay?: number }) {
  return (
    <motion.div
      className={cn("pointer-events-none absolute rounded-full", className)}
      animate={{ y: [0, -30, 0], opacity: [0, 0.8, 0], scale: [0.5, 1, 0.5] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay }}
    />
  );
}

// ─── NEW floating miniature components ───────────────────────────────────────
function FloatingIconBadge({
  className,
  delay = 0,
  icon: Icon,
  bg,
  color,
  label,
}: {
  className: string;
  delay?: number;
  icon: React.ElementType;
  bg: string;
  color: string;
  label: string;
}) {
  return (
    <motion.div
      className={cn("pointer-events-none absolute hidden lg:flex flex-col items-center gap-1", className)}
      animate={{ y: [0, -10, 0], rotate: [0, 4, -3, 0], opacity: [0.65, 1, 0.72, 0.65] }}
      transition={{ duration: 4 + delay * 0.4, repeat: Infinity, ease: "easeInOut", delay }}
    >
      <div
        className={cn(
          "size-[36px] rounded-[11px] flex items-center justify-center",
          "shadow-[0_6px_18px_rgba(86,128,165,0.15)] border border-white/70 backdrop-blur-sm bg-white/80",
          bg,
        )}
      >
        <Icon className={cn("size-[16px]", color)} />
      </div>
      <span className="text-[8px] font-bold text-[#7d94b0] bg-white/70 rounded-full px-1.5 py-0.5 border border-white/60">
        {label}
      </span>
    </motion.div>
  );
}

function FloatingReviewBubble({
  className,
  delay = 0,
  text,
  author,
  stars = 5,
}: {
  className: string;
  delay?: number;
  text: string;
  author: string;
  stars?: number;
}) {
  return (
    <motion.div
      className={cn(
        "pointer-events-none absolute hidden xl:block",
        "rounded-[14px] border border-white/70 bg-white/82 backdrop-blur-xl",
        "shadow-[0_8px_24px_rgba(86,128,165,0.16)] px-3 py-2.5 max-w-[158px]",
        className,
      )}
      initial={{ opacity: 0, scale: 0.82 }}
      animate={{ opacity: [0, 1, 1, 0], scale: [0.82, 1, 1, 0.9], y: [0, -5, -10, -20] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay, repeatDelay: 1.5 }}
    >
      <div className="flex gap-0.5 mb-1.5">
        {Array.from({ length: stars }).map((_, i) => (
          <Star key={i} className="size-2.5 fill-[#aa7110] text-[#aa7110]" />
        ))}
      </div>
      <div className="text-[9px] text-[#20385f] font-medium leading-tight">{text}</div>
      <div className="mt-1.5 text-[8px] text-[#7d94b0] font-semibold">— {author}</div>
    </motion.div>
  );
}

function FloatingStatPill({
  className,
  delay = 0,
  icon: Icon,
  label,
  value,
  color,
}: {
  className: string;
  delay?: number;
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <motion.div
      className={cn(
        "pointer-events-none absolute hidden xl:flex items-center gap-2",
        "rounded-full border border-white/70 bg-white/82 backdrop-blur-xl",
        "shadow-[0_6px_20px_rgba(86,128,165,0.15)] px-3 py-2",
        className,
      )}
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: [0, 1, 1, 0], x: [-8, 0, 3, -5], y: [0, -3, -7, -14] }}
      transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay, repeatDelay: 3 }}
    >
      <div className={cn("size-[22px] rounded-full flex items-center justify-center", color)}>
        <Icon className="size-[11px] text-white" />
      </div>
      <div>
        <div className="text-[10px] font-black text-[#20385f] leading-none">{value}</div>
        <div className="text-[8px] text-[#7d94b0] mt-0.5">{label}</div>
      </div>
    </motion.div>
  );
}

// ─── NEW animated headline components ────────────────────────────────────────

/** "Find" slides up from blur on page load */
function AnimatedFindWord() {
  return (
    <motion.span
      className="inline-block"
      initial={{ opacity: 0, y: 36, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ delay: 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      Find
    </motion.span>
  );
}

/** "trusted" slides up with gradient, slightly after "Find" */
function AnimatedTrustedWord() {
  return (
    <motion.span
      className="inline-block bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_100%)] bg-clip-text text-transparent"
      initial={{ opacity: 0, y: 36, filter: "blur(10px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ delay: 0.22, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      trusted
    </motion.span>
  );
}

/** "LOCAL EXPERTS" badge: squished → spring overshoot → settle, then letters reveal, then looping shimmer */
function LocalExpertsBadge() {
  return (
    <motion.span
      className="relative inline-flex overflow-hidden rounded-[0.18rem] bg-[#c7dcfb]/62 px-3 py-1 sm:px-4 sm:py-1.5"
      initial={{ opacity: 0, scaleX: 0.25, scaleY: 0.4, y: 32 }}
      animate={{
        opacity: 1,
        scaleX: 1,
        scaleY: 1,
        y: 0,
      }}
      transition={{
        delay: 0.5,
        duration: 0.75,
        ease: [0.34, 1.56, 0.64, 1],
      }}
    >
      {/* looping shimmer sweep */}
      <motion.span
        className="pointer-events-none absolute inset-y-0 w-20 bg-white/25 blur-xl"
        initial={{ x: "-120%" }}
        animate={{ x: ["120%", "120%", "-120%", "120%"] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
      />
      {/* looping float + glow */}
      <motion.span
        className="absolute inset-0 rounded-[0.18rem]"
        animate={{
          boxShadow: [
            "0 0 0 rgba(76,135,246,0)",
            "0 10px 28px rgba(76,135,246,0.14)",
            "0 0 0 rgba(76,135,246,0)",
          ],
        }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* letter-by-letter reveal */}
      {"LOCAL EXPERTS".split("").map((char, i) => (
        <motion.span
          key={i}
          className="relative inline-block text-[clamp(2.2rem,4.9vw,3.35rem)] font-[700] uppercase leading-[0.93] tracking-[0.08em] text-[#335b9b]"
          style={{ fontFamily: '"Barlow Condensed", sans-serif' }}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.62 + i * 0.03, duration: 0.3, ease: "easeOut" }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.span>
  );
}

// ─── helpers ──────────────────────────────────────────────────────────────────
function getInitials(value: string) {
  return value
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function toMinutes(value: string) {
  const match = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  const [, rawHour, rawMinute, meridiem] = match;
  let hour = Number(rawHour) % 12;
  const minute = Number(rawMinute);
  if (meridiem.toUpperCase() === "PM") hour += 12;
  return hour * 60 + minute;
}

function isBusinessOpen(openingTime: string, closingTime: string) {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const openMinutes = toMinutes(openingTime);
  const closeMinutes = toMinutes(closingTime);
  if (openMinutes === null || closeMinutes === null) return false;
  if (closeMinutes < openMinutes) return currentMinutes >= openMinutes || currentMinutes <= closeMinutes;
  return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
}

// ─── main page ────────────────────────────────────────────────────────────────
export default function Home() {
  const router = useRouter();
  const { preferredCity, saveRecentSearch, setPreferredCity } = useAppState();
  const [city, setCity] = useState(preferredCity || defaultCity);
  const [query, setQuery] = useState("");
  const allBusinesses = useMemo<Business[]>(() => [], []);
  const isLoadingBusinesses = false;
  const businessLoadError = "";

  useEffect(() => {
    const id = "home-rq";
    if (!document.getElementById(id)) {
      const el = document.createElement("style");
      el.id = id;
      el.textContent = RESPONSIVE_CSS;
      document.head.appendChild(el);
    }
  }, []);

  useEffect(() => {
    setCity(preferredCity || defaultCity);
  }, [preferredCity]);

  const availableCities = useMemo(
    () => [...new Set(allBusinesses.map((b) => b.city).filter(Boolean))],
    [allBusinesses],
  );

  const visibleBusinesses = useMemo(() => {
    const cityBusinesses = allBusinesses.filter((b) => b.city === city);
    const source = cityBusinesses.length > 0 ? cityBusinesses : allBusinesses;
    return [...source].sort((l, r) => {
      if (l.rating !== r.rating) return r.rating - l.rating;
      return (r.reviewCount ?? 0) - (l.reviewCount ?? 0);
    });
  }, [allBusinesses, city]);

  const featuredListings = visibleBusinesses.slice(0, 3);
  const topRatedCount = visibleBusinesses.filter((b) => b.rating >= 4.6).length;
  const openNowCount = visibleBusinesses.filter((b) => isBusinessOpen(b.openingTime, b.closingTime)).length;
  const averageRatingValue = visibleBusinesses.length
    ? visibleBusinesses.reduce((sum, b) => sum + b.rating, 0) / visibleBusinesses.length
    : 0;
  const averageRating = isLoadingBusinesses ? "--" : averageRatingValue.toFixed(1);
  const listingCountLabel = isLoadingBusinesses ? "..." : String(visibleBusinesses.length);
  const openNowLabel = isLoadingBusinesses ? "..." : `${openNowCount}+`;
  const totalListingsLabel = isLoadingBusinesses ? "..." : String(allBusinesses.length);

  const quickCategories = useMemo(
    () =>
      quickCategoryMeta.map((cat) => ({
        ...cat,
        count: visibleBusinesses.filter((b) => b.category === cat.name).length,
      })),
    [visibleBusinesses],
  );

  const localities = useMemo(() => {
    const counts = new Map<string, number>();
    visibleBusinesses.forEach((b) => counts.set(b.area, (counts.get(b.area) ?? 0) + 1));
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count], index) => ({
        name,
        count,
        initials: getInitials(name),
        color: areaColors[index % areaColors.length],
      }));
  }, [visibleBusinesses]);

  const maxAreaCount = Math.max(...localities.map((item) => item.count), 1);

  const runSearch = ({
    searchQuery = "",
    searchLocation = city,
    category,
  }: {
    searchQuery?: string;
    searchLocation?: string;
    category?: string;
  }) => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) {
      params.set("q", searchQuery.trim());
      saveRecentSearch(searchQuery.trim(), searchLocation);
    }
    if (searchLocation.trim()) {
      params.set("location", searchLocation.trim());
      if (availableCities.includes(searchLocation.trim())) {
        setPreferredCity(searchLocation.trim());
        setCity(searchLocation.trim());
      }
    }
    if (category) params.set("category", category);
    router.push(`/search?${params.toString()}`);
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    runSearch({ searchQuery: query || "trusted local experts", searchLocation: city });
  };

  const cell =
    "relative overflow-hidden rounded-[1.4rem] border border-white/50 bg-white/28 backdrop-blur-[28px] shadow-[0_16px_48px_rgba(86,128,165,0.14),inset_0_1px_0_rgba(255,255,255,0.6)]";

  return (
    <div className="pb-20 pt-24">
      <section className="px-4">
        <div className="mx-auto w-full max-w-none">
          <div className="relative overflow-hidden rounded-[2.5rem] border border-[#cfe4f1] bg-[linear-gradient(135deg,#dff4fb_0%,#f8fdff_55%,#eefaf4_100%)] px-5 py-10 shadow-[0_30px_80px_rgba(86,128,165,0.16)] md:px-8 md:py-12 lg:px-10">
            <AnimatedGrid />
            <ShimmerLine />

            <Orb className="left-[-8%] top-[-14%] h-80 w-80 bg-[#4b86f6]/20" />
            <Orb className="bottom-[-10%] right-[-6%] h-64 w-64 bg-[#35b35d]/20" delay={3} />
            <Orb className="left-[30%] bottom-[5%] h-48 w-48 bg-[#4b86f6]/10" delay={9} />
            <Orb className="right-[20%] top-[-8%] h-36 w-36 bg-[#35b35d]/12" delay={5} />

            {/* existing sparkles / dots / rings */}
            <FloatingSparkle className="left-[8%] top-[18%] hidden size-5 text-[#4b86f6]/70 md:block" delay={0} />
            <FloatingSparkle className="left-[6%] top-[9%] hidden size-4 text-[#4b86f6]/45 md:block" delay={0.8} />
            <FloatingSparkle className="left-[13%] top-[32%] hidden size-4 text-[#35b35d]/45 lg:block" delay={2.6} />
            <FloatingSparkle className="left-[9%] bottom-[26%] hidden size-5 text-[#4b86f6]/55 lg:block" delay={1.8} />
            <FloatingSparkle className="left-[28%] bottom-[13%] hidden size-3 text-[#35b35d]/45 lg:block" delay={3.4} />
            <FloatingSparkle className="right-[11%] top-[21%] hidden size-6 text-[#35b35d]/65 md:block" delay={1.1} />
            <FloatingSparkle className="right-[7%] top-[12%] hidden size-4 text-[#4b86f6]/45 lg:block" delay={0.9} />
            <FloatingSparkle className="right-[16%] top-[38%] hidden size-4 text-[#4b86f6]/45 lg:block" delay={2.1} />
            <FloatingSparkle className="right-[10%] bottom-[18%] hidden size-5 text-[#35b35d]/50 lg:block" delay={3.8} />
            <FloatingSparkle className="right-[31%] bottom-[14%] hidden size-3 text-[#4b86f6]/45 xl:block" delay={1.6} />
            <FloatingSparkle className="left-[18%] bottom-[14%] hidden size-5 text-[#35b35d]/60 lg:block" delay={0.6} />
            <FloatingSparkle className="right-[28%] top-[12%] hidden size-4 text-[#4b86f6]/50 lg:block" delay={3.1} />
            <PulsingDot className="left-[22%] top-[28%] hidden h-3 w-3 bg-[#4b86f6]/50 lg:block" delay={0} />
            <PulsingDot className="left-[11%] top-[22%] hidden h-2 w-2 bg-[#35b35d]/45 lg:block" delay={1.2} />
            <PulsingDot className="left-[20%] bottom-[24%] hidden h-2 w-2 bg-[#4b86f6]/40 xl:block" delay={2.4} />
            <PulsingDot className="right-[22%] bottom-[28%] hidden h-2 w-2 bg-[#35b35d]/55 lg:block" delay={1.5} />
            <PulsingDot className="right-[13%] top-[30%] hidden h-2 w-2 bg-[#4b86f6]/40 lg:block" delay={2.7} />
            <PulsingDot className="right-[25%] top-[18%] hidden h-2.5 w-2.5 bg-[#35b35d]/40 xl:block" delay={3.3} />
            <FloatingRing className="right-[4%] top-[10%] hidden h-20 w-20 rounded-[1.1rem] border-2 border-[#4b86f6]/12 lg:block" duration={22} />
            <FloatingRing className="left-[4%] top-[42%] hidden h-10 w-10 rounded-full border border-[#4b86f6]/14 lg:block" duration={14} direction={-1} />
            <FloatingRing className="right-[18%] bottom-[12%] hidden h-12 w-12 rounded-[0.9rem] border border-[#35b35d]/14 xl:block" duration={18} />
            <FloatingRing className="bottom-[18%] left-[3%] hidden h-12 w-12 rounded-full border-2 border-[#35b35d]/16 lg:block" duration={16} direction={-1} />
            <DriftDot className="left-[25%] bottom-[20%] hidden h-2 w-2 bg-[#4b86f6]/40 lg:block" delay={0} />
            <DriftDot className="left-[7%] bottom-[34%] hidden h-1.5 w-1.5 bg-[#35b35d]/35 lg:block" delay={2.2} />
            <DriftDot className="right-[9%] bottom-[30%] hidden h-1.5 w-1.5 bg-[#4b86f6]/35 lg:block" delay={1.3} />

            {/* ── NEW: floating icon badges ── */}
            <FloatingIconBadge className="left-[13%] top-[10%]" icon={floatingIconData[0].icon} bg={floatingIconData[0].bg} color={floatingIconData[0].color} label={floatingIconData[0].label} delay={0} />
            <FloatingIconBadge className="left-[11%] bottom-[20%]" icon={floatingIconData[1].icon} bg={floatingIconData[1].bg} color={floatingIconData[1].color} label={floatingIconData[1].label} delay={1.4} />
            <FloatingIconBadge className="right-[13%] top-[8%]" icon={floatingIconData[2].icon} bg={floatingIconData[2].bg} color={floatingIconData[2].color} label={floatingIconData[2].label} delay={2.8} />
            <FloatingIconBadge className="right-[12%] bottom-[22%]" icon={floatingIconData[3].icon} bg={floatingIconData[3].bg} color={floatingIconData[3].color} label={floatingIconData[3].label} delay={0.7} />
            <FloatingIconBadge className="left-[17%] top-[50%]" icon={floatingIconData[4].icon} bg={floatingIconData[4].bg} color={floatingIconData[4].color} label={floatingIconData[4].label} delay={2} />
            <FloatingIconBadge className="right-[17%] top-[50%]" icon={floatingIconData[5].icon} bg={floatingIconData[5].bg} color={floatingIconData[5].color} label={floatingIconData[5].label} delay={3.5} />

            {/* ── NEW: floating review bubbles ── */}
            <FloatingReviewBubble className="left-[6%] top-[36%]" text={reviewBubbleData[0].text} author={reviewBubbleData[0].author} stars={reviewBubbleData[0].stars} delay={reviewBubbleData[0].delay} />
            <FloatingReviewBubble className="right-[6%] top-[34%]" text={reviewBubbleData[1].text} author={reviewBubbleData[1].author} stars={reviewBubbleData[1].stars} delay={reviewBubbleData[1].delay} />
            <FloatingReviewBubble className="left-[5%] bottom-[28%]" text={reviewBubbleData[2].text} author={reviewBubbleData[2].author} stars={reviewBubbleData[2].stars} delay={reviewBubbleData[2].delay} />

            {/* ── NEW: floating stat pills ── */}
            <FloatingStatPill className="left-[9%] bottom-[10%]" icon={statPillData[0].icon} label={statPillData[0].label} value={statPillData[0].value} color={statPillData[0].color} delay={statPillData[0].delay} />
            <FloatingStatPill className="right-[9%] bottom-[8%]" icon={statPillData[1].icon} label={statPillData[1].label} value={statPillData[1].value} color={statPillData[1].color} delay={statPillData[1].delay} />
            <FloatingStatPill className="right-[8%] top-[56%]" icon={statPillData[2].icon} label={statPillData[2].label} value={statPillData[2].value} color={statPillData[2].color} delay={statPillData[2].delay} />

            {/* ── NEW: vertical stats strip — replaces the old horizontal 3-cell grid ── */}
            <div className="stats-strip">
              <motion.div
                className="stat-card"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.span
                  className="h-2 w-2 rounded-full bg-[#4b86f6] flex-shrink-0"
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.75, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="stat-divider" />
                <div>
                  <div className="text-[15px] font-bold text-[#20385f] leading-none">{listingCountLabel}</div>
                  <div className="text-[10px] text-[#7d94b0] mt-[3px]">Listings</div>
                </div>
              </motion.div>

              <motion.div
                className="stat-card"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.18, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.span
                  className="h-2 w-2 rounded-full bg-[#35b35d] flex-shrink-0"
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.75, 1] }}
                  transition={{ duration: 2.2, delay: 0.7, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="stat-divider" />
                <div>
                  <div className="text-[15px] font-bold text-[#20385f] leading-none">{averageRating}</div>
                  <div className="text-[10px] text-[#7d94b0] mt-[3px]">Avg rating</div>
                </div>
              </motion.div>

              <motion.div
                className="stat-card"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.26, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.span
                  className="h-2 w-2 rounded-full bg-[#4b86f6] flex-shrink-0"
                  animate={{ scale: [1, 1.35, 1], opacity: [1, 0.75, 1] }}
                  transition={{ duration: 2.2, delay: 1.4, repeat: Infinity, ease: "easeInOut" }}
                />
                <div className="stat-divider" />
                <div>
                  <div className="text-[15px] font-bold text-[#20385f] leading-none">{openNowLabel}</div>
                  <div className="text-[10px] text-[#7d94b0] mt-[3px]">Open now</div>
                </div>
              </motion.div>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-8 lg:gap-10">
              <div className="w-full max-w-[52rem] text-center">
                {/* ── ANIMATED HEADLINE (replaces the old static h1) ── */}
                <div className="mt-6">
                  <h1 className="text-balance">
                    {/* "Find trusted" — each word slides up from blur independently */}
                    <span
                      className="text-[clamp(2.1rem,4.4vw,3rem)] font-black leading-[1.04] tracking-[-0.03em] text-[#20385f]"
                      style={{ fontFamily: '"Playfair Display", serif' }}
                    >
                      <AnimatedFindWord />{" "}
                      <AnimatedTrustedWord />
                    </span>

                    {/* "LOCAL EXPERTS" — spring-in badge with letter reveal */}
                    <span className="mt-3 flex justify-center">
                      <LocalExpertsBadge />
                    </span>
                  </h1>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#5f7d9c] md:text-lg"
                >
                  Search trusted businesses across {city} - rated, reviewed, ready.
                </motion.p>

                <motion.form
                  onSubmit={handleSearchSubmit}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.25 }}
                  className="mx-auto mt-7 flex w-full max-w-[38rem] flex-col rounded-[2rem] border border-white/90 bg-white/82 p-1.5 shadow-[0_20px_60px_rgba(86,128,165,0.12)] backdrop-blur-2xl sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-2 border-b border-[#c8dcf0]/60 px-4 py-3 text-sm font-semibold text-[#20385f] sm:border-b-0 sm:border-r">
                    <MapPin className="size-4 text-[#4b86f6]" />
                    {city}
                  </div>
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Doctors, salons, cafes, plumbers, tutors..."
                    className="h-12 flex-1 border-none bg-transparent px-4 text-sm text-[#20385f] outline-none placeholder:text-[#5f7d9c]/70"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-[1.5rem] bg-[#4b86f6] px-5 py-3 text-sm font-semibold text-white transition hover:scale-[1.02] hover:bg-[#3f75db]"
                  >
                    <Search className="size-4" />
                    Search
                  </button>
                </motion.form>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.4 }}
                  className="mt-5 flex flex-wrap items-center justify-center gap-2.5"
                >
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6d8baa]">
                    Quick starts
                  </span>
                  {popularSearches.slice(0, 4).map((item) => (
                    <button
                      key={`${item.query}-${item.location}`}
                      type="button"
                      onClick={() => runSearch({ searchQuery: item.query, searchLocation: item.location })}
                      className="rounded-full border border-[#d5e8f4]/90 bg-white/72 px-4 py-2 text-[12.5px] font-medium text-[#31527d] transition hover:-translate-y-0.5 hover:border-[#bed7f0] hover:bg-white/95"
                    >
                      {item.query}
                    </button>
                  ))}
                </motion.div>

                {businessLoadError ? (
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mx-auto mt-5 max-w-[38rem] rounded-[1.35rem] border border-[#f2d6d6]/90 bg-[#fff7f7]/88 px-4 py-3 text-left text-sm text-[#9a4e4e] shadow-[0_10px_24px_rgba(154,78,78,0.08)]"
                  >
                    {businessLoadError}
                  </motion.div>
                ) : null}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="w-full"
              >
                <div className={cn(cell, "mb-[10px] px-5 py-6 sm:px-6")}>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#7d94b0]">
                        Browse by type
                      </div>
                      <div
                        className="mt-1 text-[1.35rem] font-bold text-[#20385f] sm:text-[1.55rem]"
                        style={{ fontFamily: '"Playfair Display", serif' }}
                      >
                        All Categories
                      </div>
                    </div>
                    <span className="hidden rounded-full border border-[#d5e8f4] bg-white/60 px-3.5 py-1.5 text-[12px] font-semibold text-[#5f7d9c] sm:inline-block">
                      {quickCategories.length} types
                    </span>
                  </div>
                  <div className="mb-4 h-px bg-white/50" />

                  <div className="cat-grid">
                    {quickCategories.map((category, index) => (
                      <motion.button
                        key={category.name}
                        type="button"
                        onClick={() => runSearch({ category: category.name, searchLocation: city })}
                        className="cat-btn flex min-h-[122px] flex-col items-center justify-center gap-2 rounded-[16px] border border-white/70 bg-white/45 px-2.5 py-4 text-center transition hover:-translate-y-0.5 hover:bg-white/70 hover:shadow-[0_10px_24px_rgba(86,128,165,0.16)]"
                        initial={{ opacity: 0, scale: 0.88 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 + index * 0.025, type: "spring", stiffness: 260, damping: 20 }}
                      >
                        <div className={cn("cat-icon flex size-[42px] items-center justify-center rounded-[12px]", category.iconClassName)}>
                          <category.icon className="size-[20px]" />
                        </div>
                        <div className="text-[12px] font-bold leading-tight text-[#20385f] sm:text-[12.5px]">{category.name}</div>
                        <div className="text-[10.5px] font-medium text-[#7d94b0]">
                          {category.count} listings
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                <div className="bento-row-feat">
                  <div className={cn(cell, "flex flex-col overflow-hidden")}>
                    <div className="flex items-center justify-between border-b border-white/50 px-5 py-4">
                      <div>
                        <div className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#7d94b0]">
                          Top Picks
                        </div>
                        <div
                          className="mt-0.5 text-[1.05rem] font-bold text-[#20385f]"
                          style={{ fontFamily: '"Playfair Display", serif' }}
                        >
                          Featured near you
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#9fdfb6]/90 bg-[#ebf9f0]/90 px-2.5 py-1 text-[10px] font-bold text-[#2f9f56]">
                        <TrendingUp className="size-3" /> {isLoadingBusinesses ? "Loading..." : `${topRatedCount}+ top rated`}
                      </span>
                    </div>

                    <div className="flex flex-col divide-y divide-white/40">
                      {isLoadingBusinesses ? (
                        Array.from({ length: 3 }).map((_, index) => (
                          <div key={index} className="px-5 py-4">
                            <div className="animate-pulse rounded-[1rem] bg-white/45 p-4">
                              <div className="h-3 w-24 rounded-full bg-[#d5e8f4]" />
                              <div className="mt-3 h-10 rounded-[0.9rem] bg-[#e6f1f8]" />
                            </div>
                          </div>
                        ))
                      ) : featuredListings.length > 0 ? (
                        featuredListings.map((business, index) => (
                          <motion.button
                            key={business.slug}
                            type="button"
                            onClick={() => router.push(`/business/${business.slug}`)}
                            className="feat-row flex items-center gap-4 px-5 py-4 text-left"
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.35 + index * 0.08 }}
                          >
                            <div className="flex w-5 shrink-0 items-center justify-center text-[11px] font-black text-[#c5d8ec]">
                              {String(index + 1).padStart(2, "0")}
                            </div>
                            <SmartImage
                              src={business.imageUrl}
                              alt={business.name}
                              className="size-[48px] shrink-0 rounded-[12px] object-cover ring-2 ring-white/80"
                              loading="lazy"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[13.5px] font-semibold text-[#20385f]">{business.name}</div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#5f7d9c]">
                                <span>{business.category}</span>
                                <span className="h-[3px] w-[3px] rounded-full bg-[#c5d8ec]" />
                                <span>{business.area}</span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-1">
                              <div className="flex items-center gap-1 rounded-full bg-[#fff5e5] px-2.5 py-1 text-[12px] font-bold text-[#aa7110]">
                                <Star className="size-3 fill-[#aa7110]" />
                                {business.rating.toFixed(1)}
                              </div>
                              <ArrowUpRight className="feat-arrow size-3.5 text-[#c5d8ec]" />
                            </div>
                          </motion.button>
                        ))
                      ) : (
                        <div className="px-5 py-6 text-sm text-[#5f7d9c]">
                          No businesses are available for this location yet.
                        </div>
                      )}
                    </div>

                    <div className="mt-auto flex items-center gap-2 border-t border-white/40 bg-[#ebf9f0]/40 px-5 py-3">
                      <motion.span
                        className="size-2 rounded-full bg-[#35b35d]"
                        animate={{ opacity: [1, 0.3, 1] }}
                        transition={{ duration: 1.6, repeat: Infinity }}
                      />
                      <span className="text-[11px] font-semibold text-[#2f9f56]">
                        {isLoadingBusinesses ? "Checking live hours..." : `${openNowCount} open right now`}
                      </span>
                      <span className="ml-auto text-[10px] text-[#7d94b0]">in {city}</span>
                    </div>
                  </div>

                  <div className={cn(cell, "flex flex-col px-5 py-5")}>
                    <div className="mb-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#7d94b0]">
                      Neighbourhoods
                    </div>
                    <div
                      className="mb-3 text-[1.05rem] font-bold text-[#20385f]"
                      style={{ fontFamily: '"Playfair Display", serif' }}
                    >
                      Areas near you
                    </div>
                    {isLoadingBusinesses ? (
                      <div className="space-y-2">
                        {Array.from({ length: 4 }).map((_, index) => (
                          <div key={index} className="h-10 animate-pulse rounded-[0.9rem] bg-white/45" />
                        ))}
                      </div>
                    ) : localities.length > 0 ? (
                      <div className="flex flex-col gap-[7px]">
                        {localities.map((locality, index) => (
                          <motion.button
                            key={locality.name}
                            type="button"
                            onClick={() => runSearch({ searchQuery: locality.name, searchLocation: city })}
                            className="area-row flex items-center gap-2.5 rounded-[10px] border border-transparent px-2 py-1.5 text-left"
                            initial={{ opacity: 0, x: 12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.42 + index * 0.06 }}
                          >
                            <div
                              className={cn(
                                "flex size-[24px] shrink-0 items-center justify-center rounded-[6px] text-[8.5px] font-extrabold",
                                locality.color.bg,
                                locality.color.text,
                              )}
                            >
                              {locality.initials}
                            </div>
                            <span className="flex-1 text-[12px] font-semibold text-[#20385f]">{locality.name}</span>
                            <div className="w-[40px]">
                              <div className="h-[3px] overflow-hidden rounded-full bg-white/50">
                                <motion.div
                                  className="h-[3px] rounded-full bg-gradient-to-r from-[#4b86f6] to-[#35b35d]"
                                  initial={{ width: 0 }}
                                  animate={{ width: `${(locality.count / maxAreaCount) * 100}%` }}
                                  transition={{ delay: 0.6 + index * 0.05, duration: 0.6, ease: "easeOut" }}
                                />
                              </div>
                            </div>
                            <span className="min-w-[16px] text-right text-[10px] font-bold text-[#7d94b0]">
                              {locality.count}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-[1rem] bg-white/35 px-3 py-4 text-sm text-[#5f7d9c]">
                        Areas will appear here once businesses are available for this city.
                      </div>
                    )}
                  </div>
                </div>

                <div className="bento-row-lanes">
                  <div className={cn(cell, "px-5 py-5")}>
                    <div className="mb-1 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#7d94b0]">
                      Quick search
                    </div>
                    <div
                      className="mb-3.5 text-[1.05rem] font-bold text-[#20385f]"
                      style={{ fontFamily: '"Playfair Display", serif' }}
                    >
                      Popular lanes
                    </div>
                    <div className="flex flex-wrap gap-[7px]">
                      {laneFilters.map((lane, index) => (
                        <motion.button
                          key={lane.label}
                          type="button"
                          onClick={() => runSearch({ searchQuery: lane.query, searchLocation: city })}
                          className={cn(
                            "rounded-full border px-[14px] py-[6px] text-[12px] font-bold transition hover:-translate-y-0.5 hover:scale-[1.04] hover:shadow-[0_6px_16px_rgba(86,128,165,0.15)]",
                            lane.className,
                          )}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.45 + index * 0.05 }}
                        >
                          {lane.label}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <div className="bento-stat-pair">
                    <div className={cn(cell, "flex flex-col items-center justify-center px-4 py-5 text-center")}>
                      <div
                        className="text-[2rem] font-black leading-none text-[#20385f]"
                        style={{ fontFamily: '"Playfair Display", serif' }}
                      >
                        {averageRating}
                      </div>
                      <div className="mt-1 flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "size-3",
                              averageRatingValue >= star
                                ? "fill-[#aa7110] text-[#aa7110]"
                                : "fill-[#e5d5bc] text-[#e5d5bc]",
                            )}
                          />
                        ))}
                      </div>
                      <div className="mt-2 text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#7d94b0]">
                        Avg rating
                      </div>
                    </div>

                    <div className={cn(cell, "flex flex-col items-center justify-center gap-2 px-4 py-5 text-center")}>
                      <div className="flex size-[36px] items-center justify-center rounded-full bg-[#e9f4ff]">
                        <TrendingUp className="size-4 text-[#4b86f6]" />
                      </div>
                      <div
                        className="text-[1.6rem] font-black leading-none text-[#20385f]"
                        style={{ fontFamily: '"Playfair Display", serif' }}
                      >
                        {totalListingsLabel}
                      </div>
                      <div className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#7d94b0]">
                        Total listings
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34 }}
                className="w-full"
              >
                <HomepageDiscoveryHighlights city={city} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.36 }}
                className="flex w-full flex-col items-start gap-4 rounded-[1.5rem] border border-white/45 bg-white/26 px-5 py-5 text-left shadow-[0_16px_48px_rgba(86,128,165,0.12),inset_0_1px_0_rgba(255,255,255,0.55)] backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div>
                  <div className="mb-1 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#5d7d9f]">
                    <Star className="size-3.5 fill-[#4b86f6] text-[#4b86f6]" />
                    Business onboarding
                  </div>
                  <div
                    className="text-[1.2rem] font-bold leading-[1.3] text-[#20385f]"
                    style={{ fontFamily: '"Playfair Display", serif' }}
                  >
                    List your business with a cleaner
                    <br className="hidden sm:block" /> lead capture flow.
                  </div>
                </div>
                <Link
                  href="/add-business"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_100%)] px-5 py-3 text-[13px] font-bold text-white shadow-[0_12px_28px_rgba(75,134,246,0.35)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(75,134,246,0.42)] sm:w-auto"
                >
                  <Building2 className="size-4" />
                  List free
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
