"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Heart,
  LayoutDashboard,
  Languages,
  LogOut,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import { useAppState } from "../app-state";
import { useOwnerAuth } from "../owner-auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { locationSuggestionOptions } from "../../lib/businesses";
import { languageOptions, translate, type TranslationKey } from "../../lib/i18n";
import { cn } from "@/lib/utils";
import { BrandLogo } from "./BrandLogo";

const navigation = [
  { labelKey: "explore" as TranslationKey, to: "/search" },
  { labelKey: "categories" as TranslationKey, to: "/categories" },
  { labelKey: "aboutUs" as TranslationKey, to: "/about-us" },
  { labelKey: "favorites" as TranslationKey, to: "/favorites" },
];

function isLinkActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname.startsWith(href);
}

function LanguageSelector({
  value,
  onChange,
  className,
}: {
  value: string;
  onChange: (value: "en" | "kn" | "hi" | "ta" | "te" | "ml") => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-11 items-center gap-2 rounded-full border border-border/60 bg-background/70 px-4 text-sm text-foreground",
        className,
      )}
    >
      <Languages className="size-4 text-primary" />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as "en" | "kn" | "hi" | "ta" | "te" | "ml")}
        className="bg-transparent pr-2 text-sm font-medium outline-none"
        aria-label="Select language"
      >
        {languageOptions.map((language) => (
          <option key={language.value} value={language.value}>
            {language.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const {
    favorites,
    preferredCity,
    selectedLanguage,
    setPreferredCity,
    setSelectedLanguage,
  } = useAppState();
  const { user, isLoading: isAuthLoading, logout } = useOwnerAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navbarLocationListId = "allmark-navbar-location-options";

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const handleOwnerLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    router.replace("/login");
    router.refresh();
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        isScrolled ? "px-2 pt-2" : "px-0 pt-0",
      )}
    >
      <div
        className={cn(
          "container transition-all duration-300",
          isScrolled && "rounded-[1.5rem] border border-border/70 bg-card/88 shadow-[0_20px_48px_-28px_rgba(68,118,167,0.34)] backdrop-blur-xl",
        )}
      >
        <div className="flex items-center justify-between gap-4 py-3">
          <div className="flex min-w-0 items-center gap-3 md:gap-6">
            <Link href="/" className="group flex shrink-0 items-center gap-3">
              <BrandLogo imageClassName="h-11 transition-transform duration-300 group-hover:scale-105 md:h-14" markClassName="size-11 transition-transform duration-300 group-hover:scale-105 md:size-14" />
            </Link>

            <nav className="hidden min-w-0 items-center gap-2 lg:flex">
              <Link
                href="/"
                className={cn(
                  "relative whitespace-nowrap px-1 py-2 text-sm font-semibold transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-primary after:transition-all after:duration-200",
                  pathname === "/"
                    ? "text-foreground after:w-full"
                    : "text-muted-foreground after:w-0 hover:text-foreground hover:after:w-full",
                )}
              >
                {translate(selectedLanguage, "home")}
              </Link>
              {navigation.map((item) => (
                <Link
                  key={item.to}
                  href={item.to}
                  className={cn(
                    "relative whitespace-nowrap px-1 py-2 text-sm font-semibold transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:rounded-full after:bg-primary after:transition-all after:duration-200",
                    isLinkActive(pathname, item.to)
                      ? "text-foreground after:w-full"
                      : "text-muted-foreground after:w-0 hover:text-foreground hover:after:w-full",
                  )}
                >
                  {translate(selectedLanguage, item.labelKey)}
                </Link>
              ))}
            </nav>
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <div
              className={cn(
                "flex h-11 w-36 items-center gap-2 rounded-full border border-border/60 bg-background/70 px-3 text-sm text-foreground xl:w-40",
              )}
            >
              <MapPin className="size-4 shrink-0 text-primary" />
              <Input
                value={preferredCity}
                onChange={(event) => setPreferredCity(event.target.value)}
                list={navbarLocationListId}
                autoComplete="off"
                className="h-auto min-w-0 flex-1 border-0 bg-transparent px-0 py-0 text-sm font-medium shadow-none outline-none focus-visible:ring-0"
                aria-label="Select preferred location"
              />
              <datalist id={navbarLocationListId}>
                {locationSuggestionOptions.map((location) => (
                  <option key={location} value={location} />
                ))}
              </datalist>
            </div>

            <LanguageSelector value={selectedLanguage} onChange={setSelectedLanguage} />

            <Link
              href="/favorites"
              className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), "relative rounded-full")}
              aria-label={translate(selectedLanguage, "favorites")}
            >
              <Heart className="size-4" />
              {favorites.length > 0 && (
                <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                  {favorites.length}
                </span>
              )}
            </Link>

            {!isAuthLoading ? (
              user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
                  >
                    <LayoutDashboard className="size-4" />
                    {translate(selectedLanguage, "dashboard")}
                  </Link>
                  <button
                    type="button"
                    onClick={handleOwnerLogout}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground"
                  >
                    <LogOut className="size-4" />
                    {translate(selectedLanguage, "logout")}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-muted-foreground transition hover:text-foreground"
                  >
                    {translate(selectedLanguage, "login")}
                  </Link>
                  <Link
                    href="/signup"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "h-11 rounded-full border-border/60 bg-background/70 px-5 text-sm font-semibold",
                    )}
                  >
                    {translate(selectedLanguage, "signup")}
                  </Link>
                </>
              )
            ) : null}
            <Link
              href="/add-business"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "relative h-11 overflow-hidden rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] px-5 text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98] hover:-translate-y-0.5 transition-all duration-200",
              )}
            >
              <span className="pointer-events-none absolute inset-y-0 left-[-60%] w-1/3 bg-white/20 blur-md" style={{ animation: "shimmerSlide 3s ease-in-out infinite" }} />
              <Building2 className="size-4" />
              {translate(selectedLanguage, "addBusiness")}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((current) => !current)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-border/60 bg-card/80 text-foreground lg:hidden"
            aria-label="Open menu"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="container lg:hidden"
          >
            <div className="mt-3 rounded-[1.5rem] border border-border/60 bg-card/95 p-4 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.55)] backdrop-blur-xl sm:p-5">
              <div className="grid gap-2">
                <Link href="/" className="rounded-2xl px-4 py-3 text-sm font-semibold hover:bg-secondary">
                  {translate(selectedLanguage, "home")}
                </Link>
                {navigation.map((item) => (
                  <Link
                    key={item.to}
                    href={item.to}
                    className="rounded-2xl px-4 py-3 text-sm font-semibold hover:bg-secondary"
                  >
                    {translate(selectedLanguage, item.labelKey)}
                  </Link>
                ))}
                <Link
                  href="/add-business"
                  className="rounded-2xl px-4 py-3 text-sm font-semibold hover:bg-secondary"
                >
                  {translate(selectedLanguage, "addBusiness")}
                </Link>
                {!isAuthLoading ? (
                  user ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="rounded-2xl px-4 py-3 text-sm font-semibold hover:bg-secondary"
                      >
                        {translate(selectedLanguage, "dashboard")}
                      </Link>
                      <button
                        type="button"
                        onClick={handleOwnerLogout}
                        className="rounded-2xl px-4 py-3 text-left text-sm font-semibold hover:bg-secondary"
                      >
                        {translate(selectedLanguage, "logout")}
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="rounded-2xl px-4 py-3 text-sm font-semibold hover:bg-secondary"
                      >
                        {translate(selectedLanguage, "login")}
                      </Link>
                      <Link
                        href="/signup"
                        className="rounded-2xl px-4 py-3 text-sm font-semibold hover:bg-secondary"
                      >
                        {translate(selectedLanguage, "signup")}
                      </Link>
                    </>
                  )
                ) : null}
              </div>

              <div className="mt-5 grid gap-3">
                <div className="flex items-center gap-2 rounded-2xl border border-border bg-background/80 px-4 py-3">
                  <MapPin className="size-4 text-primary" />
                  <select
                    value={preferredCity}
                    onChange={(event) => setPreferredCity(event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm font-medium outline-none"
                    aria-label="Select preferred location"
                  >
                    {locationSuggestionOptions.map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                  </select>
                </div>
                <LanguageSelector
                  value={selectedLanguage}
                  onChange={setSelectedLanguage}
                  className="w-full justify-between"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer() {
  const pathname = usePathname() ?? "/";
  const { selectedLanguage } = useAppState();
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState("");

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const handleNewsletterSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFeedback("Enter a valid email to join updates.");
      return;
    }

    setFeedback("You are on the list.");
    setEmail("");
  };

  return (
    <footer className="border-t border-border/70 bg-card/55 py-16 backdrop-blur-sm">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr]">
          <div className="space-y-5">
            <Link href="/" className="flex items-center gap-3 group">
              <BrandLogo
                imageClassName="h-10"
                markClassName="size-10"
                titleClassName="text-lg"
              />
            </Link>
            <p className="max-w-md text-sm leading-7 text-muted-foreground">
              A local discovery platform for trusted listings, merchant onboarding, and faster
              customer connections.
            </p>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold">Discover</h4>
            <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
              <Link href="/search" className="transition hover:text-foreground">
                Explore all listings
              </Link>
              <Link href="/about-us" className="transition hover:text-foreground">
                {translate(selectedLanguage, "aboutUs")}
              </Link>
              <Link
                href={`/search?category=${encodeURIComponent("Food & Restaurants")}&subcategory=${encodeURIComponent("Restaurants")}`}
                className="transition hover:text-foreground"
              >
                Restaurants
              </Link>
              <Link
                href={`/search?category=${encodeURIComponent("Food & Restaurants")}&subcategory=${encodeURIComponent("Cafes")}`}
                className="transition hover:text-foreground"
              >
                Cafes
              </Link>
              <Link href="/favorites" className="transition hover:text-foreground">
                Saved shortlist
              </Link>
            </div>
          </div>

          <div>
            <h4 className="font-display text-lg font-semibold">Launch</h4>
            <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
              <Link href="/categories" className="transition hover:text-foreground">
                {translate(selectedLanguage, "categories")}
              </Link>
              <Link href="/add-business" className="transition hover:text-foreground">
                Add your business
              </Link>
              <Link href="/login" className="transition hover:text-foreground">
                Account access
              </Link>
              <Link href="/search?sort=rating" className="transition hover:text-foreground">
                Top rated
              </Link>
              <Link href="/categories" className="transition hover:text-foreground">
                Category hub
              </Link>
            </div>
          </div>

          <div>
  <h4 className="font-display text-lg font-semibold">Contact Us</h4>
  <div className="mt-4 grid gap-3 text-sm text-muted-foreground">
    <a
      href="tel:+918550000739"
      className="transition hover:text-foreground"
    >
      +91 85500 00739
    </a>
  </div>
</div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>Copyright 2026 Allmark by CLG Techsoft Pvt. Ltd.</p>
          <div className="flex flex-wrap gap-5">
            <Link href="/about-us" className="transition hover:text-foreground">
              {translate(selectedLanguage, "aboutUs")}
            </Link>
            <Link href="/add-business" className="transition hover:text-foreground">
              Business onboarding
            </Link>
            <Link href="/search" className="transition hover:text-foreground">
              Search directory
            </Link>
            <Link href="/login" className="transition hover:text-foreground">
              Account access
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

