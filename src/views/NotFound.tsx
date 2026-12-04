"use client";

import { ArrowLeft, SearchX } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="container flex min-h-[70vh] flex-col items-center justify-center py-24 text-center">
      <div className="rounded-[2rem] border border-border/60 bg-card/80 p-10 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.45)]">
        <div className="mx-auto mb-5 inline-flex size-16 items-center justify-center rounded-2xl bg-secondary">
          <SearchX className="size-7 text-primary" />
        </div>
        <h1 className="text-3xl font-display font-semibold">This page could not be found</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted-foreground md:text-base">
          The route exists in your app shell, but there is no page here yet. Use search or head back
          to the homepage.
        </p>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "default", size: "lg" }), "mt-6 rounded-full px-6")}
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>
      </div>
    </div>
  );
}

