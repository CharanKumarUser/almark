"use client";

import { Heart, Search } from "lucide-react";
import Link from "next/link";
import { useAppState } from "../components/app-state";
import { BusinessCard } from "../components/common/BusinessCard";
import { businesses } from "../lib/businesses";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Favorites() {
  const { favorites } = useAppState();
  const savedBusinesses = businesses.filter((business) => favorites.includes(business.slug));

  return (
    <div className="pb-20 pt-28">
      <section className="container">
        <div className="relative overflow-hidden rounded-[2.2rem] border border-[#cfe4f1] bg-[linear-gradient(135deg,#edf9ff_0%,#ffffff_52%,#eefaf4_100%)] p-5 shadow-[0_28px_70px_rgba(86,128,165,0.13)] sm:p-6 md:p-10 lg:p-12">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(76,135,246,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(76,135,246,0.05)_1px,transparent_1px)] bg-[size:42px_42px]" />
          <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-3xl space-y-4">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/90 bg-white/88 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-[#4b86f6] shadow-[0_12px_24px_rgba(86,128,165,0.08)]">
                <Heart className="size-4 text-[#4b86f6]" />
                Saved shortlist
              </span>
              <h1 className="text-3xl font-display font-semibold tracking-tight text-foreground sm:text-[2.4rem] md:text-5xl">
                Keep your best leads and local picks in one place.
              </h1>
              <p className="text-sm leading-7 text-[#607fa1] md:text-base lg:text-lg">
                Save businesses while you browse so you can compare them later, call them back, or
                keep a cleaner shortlist for follow-up.
              </p>
              <div className="flex flex-wrap gap-3">
                <div className="rounded-full border border-white/90 bg-white/86 px-4 py-2 text-sm font-semibold text-[#31486c]">
                  {savedBusinesses.length} saved
                </div>
                <div className="rounded-full border border-white/90 bg-white/86 px-4 py-2 text-sm font-semibold text-[#31486c]">
                  Ready for callbacks
                </div>
              </div>
            </div>
            <Link
              href="/search"
              className={cn(
                buttonVariants({ variant: "default", size: "lg" }),
                "w-full justify-center rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] px-6 text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98] sm:w-auto",
              )}
            >
              <Search className="size-4" />
              Explore listings
            </Link>
          </div>
        </div>
      </section>

      <section className="container mt-10">
        {savedBusinesses.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {savedBusinesses.map((business) => (
              <BusinessCard key={business.slug} business={business} compact />
            ))}
          </div>
        ) : (
          <div className="rounded-[2rem] border border-dashed border-border bg-card/70 p-6 text-center shadow-sm sm:p-8 md:p-10">
            <div className="mx-auto mb-5 inline-flex size-16 items-center justify-center rounded-2xl bg-secondary">
              <Heart className="size-7 text-primary" />
            </div>
            <h2 className="text-2xl font-display font-semibold">No saved businesses yet</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-muted-foreground md:text-base">
              Use the heart button on any business card to start building a shortlist for quick
              comparison and follow-up.
            </p>
            <Link
              href="/search"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "mt-6 rounded-full px-6",
              )}
            >
              Browse the directory
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

