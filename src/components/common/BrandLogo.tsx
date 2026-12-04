"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

interface BrandLogoProps {
  className?: string;
  markClassName?: string;
  imageClassName?: string;
  titleClassName?: string;
  subtitleClassName?: string;
  subtitle?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  const gradientId = useId();
  return (
    <svg viewBox="0 0 96 96" aria-hidden="true" className={cn("size-12 shrink-0", className)} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id={gradientId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(48 48) rotate(90) scale(44)">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.72" stopColor="#F5FCFF" />
          <stop offset="1" stopColor="#DDF2FB" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="44" fill={`url(#${gradientId})`} />
      <path d="M73 24C67.6 17.8 59.8 14 51.2 14C35.1 14 22 27.1 22 43.2C22 59.3 35.1 72.4 51.2 72.4C57.5 72.4 63.4 70.4 68.2 67" stroke="#4B86F6" strokeWidth="13" strokeLinecap="round" />
      <path d="M49.2 26.4C42.4 42 38.1 57.2 36.3 72C42.3 76.1 51 77.4 59.9 75.1L66.2 24.8C60.5 23.4 54.5 24 49.2 26.4Z" fill="#35B35D" />
      <path d="M64.5 50.3H44L50.4 60" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M53.5 74.4C65.8 74.4 76 70.6 84 63V42.6H62.3" stroke="#F5B21D" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BrandLogo({
  className,
  markClassName,
  imageClassName,
  titleClassName,
  subtitleClassName,
  subtitle = "Local Discovery",
}: BrandLogoProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <img
        src="/brand/allmark-logo.png"
        alt="Allmark"
        className={cn("h-16 w-auto object-contain", markClassName, imageClassName)}
      />
      <div className="flex flex-col leading-none">
        <p
          className={cn(
            "inline-flex items-center gap-[0.2em] whitespace-nowrap text-[1.58rem] font-black uppercase leading-none tracking-[0.12em]",
            titleClassName,
          )}
          style={{ fontFamily: '"Barlow Condensed", sans-serif' }}
        >
          <span className="text-[#20385f]">ALL</span>
          <span
            style={{
              background: "linear-gradient(90deg, #4b86f6 0%, #2497d5 48%, #35b35d 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            MARK
          </span>
        </p>
        {subtitle ? (
          <p
            className={cn(
              "mt-[3px] text-[0.5rem] font-bold uppercase tracking-[0.28em] text-muted-foreground",
              subtitleClassName,
            )}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
