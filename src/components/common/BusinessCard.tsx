"use client";

import {
  BadgeCheck,
  Clock3,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { stripImportMetadata } from "@/src/lib/listing-description";
import { getListingProfileTypeLabel } from "@/src/lib/listing-profiles";
import type { Business } from "../../lib/businesses";
import {
  buildWhatsAppLink,
  getBusinessYearsInOperation,
  isBusinessOpenNow,
  isBusinessQuickResponder,
  isBusinessVerified,
} from "../../lib/businesses";
import { useAppState } from "../app-state";
import { LeadActionButton, LeadIntentModalButton } from "./LeadCapture";
import { SmartImage } from "./SmartImage";

interface BusinessCardProps {
  key?: string;
  business: Business;
  layout?: "grid" | "list";
  compact?: boolean;
  variant?: "default" | "search-grid";
}

export function BusinessCard({
  business,
  layout = "grid",
  compact = false,
  variant = "default",
}: BusinessCardProps) {
  const { isFavorite, toggleFavorite } = useAppState();
  const favorite = isFavorite(business.slug);
  const isList = layout === "list";
  const isCompact = compact && !isList;
  const isSearchGrid = isCompact && variant === "search-grid";
  const isOpenNow = isBusinessOpenNow(business);
  const yearsInBusiness = getBusinessYearsInOperation(business);
  const isVerified = isBusinessVerified(business);
  const isQuickResponse = isBusinessQuickResponder(business);
  const cleanPhone = (business.phone || business.whatsapp || "").replace(/[^\d+]/g, "");
  const whatsappLink = buildWhatsAppLink(business.whatsapp || business.phone, business.name);
  const profileTypeLabel = getListingProfileTypeLabel(business.profileType);
  const profileSkills =
    business.skills && business.skills.length > 0 ? business.skills : business.services;
  const serviceChips = [...new Set(profileSkills)].filter(
    (chip) => chip.trim().toLowerCase() !== "import-test",
  );
  const summaryText =
    business.specialization ||
    business.functionalArea ||
    business.resumeTitle ||
    business.description;
  const cleanedSummaryText = stripImportMetadata(
    summaryText,
    "Profile details available on listing page.",
  );

  return (
    <Card
      className={cn(
        "overflow-hidden border border-border/60 bg-card/90 shadow-[0_20px_50px_-24px_rgba(15,23,42,0.22)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_65px_-24px_rgba(15,23,42,0.3)]",
        isCompact && "shadow-[0_16px_36px_-24px_rgba(15,23,42,0.2)]",
        isSearchGrid && "max-w-[22rem]",
        isList && "md:flex md:items-stretch",
      )}
    >
      <div
        className={cn(
          "relative",
          isList ? "md:w-[320px]" : isSearchGrid ? "aspect-[16/8.5]" : isCompact ? "aspect-[16/10]" : "aspect-[16/11]",
        )}
      >
        <SmartImage
          src={business.imageUrl}
          alt={business.name}
          className={cn(
            "h-full w-full object-cover",
            isList
              ? "min-h-[240px] md:min-h-full"
              : isSearchGrid
                ? "aspect-[16/8.5]"
                : isCompact
                  ? "aspect-[16/10]"
                  : "aspect-[16/11]",
          )}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/10 to-transparent" />
        <div className={cn("absolute left-4 top-4 flex flex-wrap items-center gap-2", isCompact && "left-3 top-3")}>
          {business.profileType && business.profileType !== "BUSINESS" ? (
            <span
              className={cn(
                "rounded-full border border-white/20 bg-white/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur",
                isCompact && "px-2.5 py-1 text-[10px]",
              )}
            >
              {profileTypeLabel}
            </span>
          ) : null}
          <span
            className={cn(
              "rounded-full border border-white/20 bg-black/35 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur",
              isCompact && "px-2.5 py-1 text-[10px]",
            )}
          >
            {business.category}
          </span>
          {business.subcategory ? (
            <span
              className={cn(
                "rounded-full border border-white/20 bg-white/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur",
                isCompact && "px-2.5 py-1 text-[10px]",
              )}
            >
              {business.subcategory}
            </span>
          ) : null}
          {business.featured ? (
            <span
              className={cn(
                "rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#31527d]",
                isCompact && "px-2.5 py-1 text-[10px]",
              )}
            >
              Featured
            </span>
          ) : null}
        </div>
        <button
          type="button"
          aria-label={favorite ? "Remove from saved" : "Save business"}
          onClick={() => toggleFavorite(business.slug)}
          className={cn(
            "absolute right-4 top-4 inline-flex items-center justify-center rounded-full border border-white/20 bg-white/15 text-white backdrop-blur transition hover:scale-105 hover:bg-white/25",
            isCompact ? "size-9" : "size-10",
            favorite && "bg-primary text-primary-foreground",
          )}
        >
          <Heart className={cn("size-4", favorite && "fill-current")} />
        </button>
        <div className={cn("absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2", isCompact && "bottom-3 left-3 right-3")}>
          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-sm font-semibold text-[#213a64]",
              isCompact && "px-2.5 py-1 text-xs",
            )}
          >
            <Star className={cn("size-4 fill-[#f5b21d] text-[#f5b21d]", isCompact && "size-3.5")} />
            {business.rating.toFixed(1)}
            {business.reviewCount ? <span className="text-[#6c89a5]">({business.reviewCount})</span> : null}
          </div>
          {typeof isOpenNow === "boolean" ? (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#10213a]/72 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur",
                isCompact && "px-2.5 text-[10px]",
              )}
            >
              <Clock3 className="size-3.5" />
              {isOpenNow ? "Open now" : "Closed"}
            </span>
          ) : null}
        </div>
      </div>

      <CardContent
        className={cn(
          "flex flex-1 flex-col gap-5 p-5 md:p-6",
          isCompact && "gap-4 p-4",
          isSearchGrid && "gap-3 p-3.5",
          isList && "justify-between",
        )}
      >
        <div className={cn(isSearchGrid ? "space-y-2.5" : isCompact ? "space-y-3" : "space-y-4")}>
          <div className="space-y-2">
            <div
              className={cn(
                "flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground",
                isCompact && "text-[10px]",
                isSearchGrid && "text-[9px]",
              )}
            >
              {business.subcategory ? <span>{business.subcategory}</span> : null}
              {business.subcategory ? <span className="size-1 rounded-full bg-border" /> : null}
              <span>{business.city}</span>
              <span className="size-1 rounded-full bg-border" />
              <span>{business.area}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {isVerified ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700",
                    isSearchGrid && "text-[9px]",
                  )}
                >
                  <BadgeCheck className="size-3" />
                  Verified
                </span>
              ) : null}
              {isQuickResponse ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-semibold text-sky-700",
                    isSearchGrid && "text-[9px]",
                  )}
                >
                  <Zap className="size-3" />
                  Quick response
                </span>
              ) : null}
              {yearsInBusiness ? (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border border-[#d7e6f4] bg-[#f8fbff] px-2.5 py-1 text-[10px] font-semibold text-[#4c6a8c]",
                    isSearchGrid && "text-[9px]",
                  )}
                >
                  {yearsInBusiness}+ years
                </span>
              ) : null}
            </div>
            <Link href={`/business/${business.slug}`} className="block">
              <h3
                className={cn(
                  "font-display font-semibold tracking-tight text-foreground transition hover:text-primary",
                  isSearchGrid ? "text-[1.1rem] leading-tight" : isCompact ? "text-[1.35rem] leading-tight" : "text-2xl",
                )}
              >
                {business.name}
              </h3>
            </Link>
            <p
              className={cn(
                "text-muted-foreground",
                isSearchGrid
                  ? "line-clamp-2 text-[12px] leading-5"
                  : isCompact
                    ? "text-[13px] leading-5"
                    : "text-sm leading-7",
              )}
            >
              {cleanedSummaryText}
            </p>
            {business.specialization || business.functionalArea || business.industry ? (
              <p
                className={cn(
                  "text-[#486885]",
                  isSearchGrid ? "text-[11px] leading-5" : "text-sm leading-6",
                )}
              >
                {[business.specialization, business.functionalArea, business.industry]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            ) : null}
          </div>

          <div
            className={cn(
              "flex flex-wrap items-center gap-3 text-sm text-muted-foreground",
              isCompact && "text-[13px]",
              isSearchGrid && "text-[12px]",
            )}
          >
            <span className={cn("inline-flex items-center gap-2", isSearchGrid && "line-clamp-1")}>
              <MapPin className="size-4 text-primary" />
              {business.address}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {serviceChips.slice(0, isSearchGrid ? 2 : isCompact ? 3 : 4).map((service) => (
              <span
                key={service}
                className={cn(
                  "rounded-full border border-border/70 bg-background px-3 py-1 text-xs font-semibold text-muted-foreground",
                  isCompact && "px-2.5 py-1 text-[11px]",
                  isSearchGrid && "px-2 py-1 text-[10px]",
                )}
              >
                {service}
              </span>
            ))}
          </div>

          <div
            className={cn(
              "rounded-[1.1rem] bg-[#f6fbff] px-4 py-3 text-sm text-[#486885]",
              isSearchGrid && "px-3 py-2 text-[12px]",
            )}
          >
            {typeof isOpenNow === "boolean" ? (
              <span className="font-semibold text-[#244970]">
                {isOpenNow ? "Open now" : "Closed now"}
              </span>
            ) : null}{" "}
            {business.openingTime} to {business.closingTime}
          </div>
        </div>

        <div className={cn("flex flex-wrap items-center gap-3", isCompact && "gap-2", isSearchGrid && "gap-1.5")}>
          <Link
            href={`/business/${business.slug}`}
            className={cn(
              buttonVariants({ variant: "default", size: "lg" }),
              isSearchGrid ? "h-9 rounded-full px-3.5 text-[13px]" : isCompact ? "h-10 rounded-full px-4 text-sm" : "h-11 rounded-full px-5",
            )}
          >
            View details
          </Link>
          {cleanPhone ? (
            <LeadActionButton
              businessId={business.id}
              businessName={business.name}
              businessState={business.state ?? undefined}
              href={`tel:${cleanPhone}`}
              leadType="call_click"
              ariaLabel={`Call ${business.name}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                isSearchGrid ? "h-9 rounded-full px-3.5 text-[13px]" : isCompact ? "h-10 rounded-full px-4 text-sm" : "h-11 rounded-full px-5",
              )}
            >
              <Phone className="size-4" />
              Call
            </LeadActionButton>
          ) : null}
          <LeadIntentModalButton
            businessId={business.id}
            businessName={business.name}
            businessState={business.state ?? undefined}
            businessCity={business.city}
            businessCategory={business.subcategory ?? business.category}
            leadType="enquiry"
            label="Send Enquiry"
            leadSource="search_card"
            variant={isCompact ? "outline" : "ghost"}
            className={cn(
              "justify-center",
              isSearchGrid ? "h-9 px-3.5 text-[13px]" : isCompact ? "h-10 px-4 text-sm" : "h-11 px-5",
              isCompact
                ? "border-[#d7e5f0] bg-white text-[#1f3f66] hover:bg-[#f5faff]"
                : "border border-[#d7e5f0] bg-[#f8fbff] text-[#37587f] hover:bg-[#eef5fb] hover:text-[#173456]",
            )}
          />
          {!isSearchGrid && (business.whatsapp || business.phone) ? (
            <LeadActionButton
              businessId={business.id}
              businessName={business.name}
              businessState={business.state ?? undefined}
              href={whatsappLink}
              leadType="whatsapp_click"
              ariaLabel={`WhatsApp ${business.name}`}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                isCompact ? "h-10 rounded-full px-4 text-sm" : "h-11 rounded-full px-5",
              )}
            >
              <MessageCircle className="size-4" />
              WhatsApp
            </LeadActionButton>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
