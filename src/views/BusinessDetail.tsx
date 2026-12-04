import Link from "next/link";
import {
  ArrowLeft,
  Clock3,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Sparkles,
  Star,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BusinessCard } from "../components/common/BusinessCard";
import { SmartImage } from "../components/common/SmartImage";
import {
  LeadActionButton,
  LeadIntentModalButton,
} from "../components/common/LeadCapture";
import { buildWhatsAppLink, type Business } from "../lib/businesses";
import { stripImportMetadata } from "../lib/listing-description";

interface BusinessDetailProps {
  business: Business;
  relatedBusinesses?: Business[];
}

interface DetailSectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}

function DetailSectionHeader({
  eyebrow,
  title,
  description,
  className,
}: DetailSectionHeaderProps) {
  return (
    <div className={className}>
      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#6d89a6]">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-[1.65rem] font-display font-semibold leading-tight text-[#173456] md:text-[1.85rem]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#66819d]">{description}</p>
      ) : null}
    </div>
  );
}

export default function BusinessDetail({ business, relatedBusinesses = [] }: BusinessDetailProps) {
  const gallery = business.gallery?.length ? business.gallery : [business.imageUrl];
  const coverImage = gallery[0] ?? business.imageUrl;
  const previewThumbnails = gallery.slice(1, 4);
  const directionsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    business.address,
  )}`;
  const cleanPhone = business.phone.replace(/[^\d+]/g, "");
  const quickFacts = [
    {
      label: "Rating",
      value: `${business.rating.toFixed(1)} / 5`,
      icon: Star,
      iconClassName: "fill-[#f5b21d] text-[#f5b21d]",
    },
    {
      label: "Hours",
      value: `${business.openingTime} - ${business.closingTime}`,
      icon: Clock3,
      iconClassName: "text-[#3e6fb6]",
    },
    {
      label: "Area",
      value: business.area,
      icon: MapPin,
      iconClassName: "text-[#3e6fb6]",
    },
    {
      label: "Contact",
      value: business.phone,
      icon: Phone,
      iconClassName: "text-[#3e6fb6]",
    },
  ];
  const whatsappLink = buildWhatsAppLink(business.phone, business.name);
  const cleanDescription = stripImportMetadata(
    business.description,
    "Business profile details are available.",
  );

  return (
    <div className="relative overflow-hidden pb-20 pt-24">
      <div className="absolute inset-0 -z-20 bg-[#f6fbff]" />
      <div className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(circle_at_top_left,rgba(204,229,255,0.95)_0%,rgba(204,229,255,0.48)_32%,rgba(246,251,255,0)_72%)]" />
      <div className="absolute inset-x-0 top-20 -z-10 h-[360px] bg-[radial-gradient(circle_at_top_right,rgba(122,187,158,0.22)_0%,rgba(122,187,158,0)_62%)]" />

      <section className="container directory-container">
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="rounded-[2rem] border border-[#d7e7f2] bg-white/88 p-5 shadow-[0_30px_70px_-38px_rgba(47,92,138,0.35)] backdrop-blur md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/search"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "rounded-full border border-[#d7e5f0] bg-[#f8fbff] px-4 text-[#37587f] hover:bg-[#eef5fb] hover:text-[#173456]",
                )}
              >
                <ArrowLeft className="size-4" />
                Back to search
              </Link>

              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-[#dbe8f3] bg-[#f8fbff] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#527092]">
                  {business.category}
                </span>
                {business.subcategory ? (
                  <span className="rounded-full border border-[#dbe8f3] bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#527092]">
                    {business.subcategory}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="mt-7 space-y-6">
              <div className="space-y-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#dce8f3] bg-[#f8fbff] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#4b6b8f]">
                  <Sparkles className="size-3.5 text-[#4b86f6]" />
                  Local business listing
                </span>
                <div>
                  <h1 className="max-w-3xl text-[2.25rem] font-display font-semibold tracking-tight text-[#173456] md:text-[3.05rem]">
                    {business.name}
                  </h1>
                  <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5f7a97] md:text-[15px]">
                    {cleanDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 text-sm">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#eef5ff] px-3.5 py-2 font-semibold text-[#244970]">
                  <Star className="size-4 fill-[#f5b21d] text-[#f5b21d]" />
                  {business.rating.toFixed(1)} rating
                </span>
                {business.subcategory ? (
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#f6fafe] px-3.5 py-2 font-medium text-[#4f6f92]">
                    {business.subcategory}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-2 rounded-full bg-[#f6fafe] px-3.5 py-2 font-medium text-[#4f6f92]">
                  <MapPin className="size-4 text-[#4b86f6]" />
                  {business.area}, {business.city}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#f6fafe] px-3.5 py-2 font-medium text-[#4f6f92]">
                  <Phone className="size-4 text-[#4b86f6]" />
                  {business.phone}
                </span>
              </div>

              <div className="grid gap-3 sm:flex sm:flex-wrap">
                <LeadIntentModalButton
                  businessId={business.id}
                  businessName={business.name}
                  businessCity={business.city}
                  businessCategory={business.subcategory ?? business.category}
                  leadType="enquiry"
                  label="Send Enquiry"
                  leadSource="business_hero"
                  className="justify-center px-5"
                />
                <LeadActionButton
                  businessId={business.id}
                  businessName={business.name}
                  href={`tel:${cleanPhone}`}
                  leadType="call_click"
                  ariaLabel="Call business"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "justify-center rounded-full border-[#d7e5f0] bg-white px-5 text-[#1f3f66] hover:bg-[#f5faff]",
                  )}
                >
                  <Phone className="size-4" />
                  Call
                </LeadActionButton>
                <LeadActionButton
                  businessId={business.id}
                  businessName={business.name}
                  href={whatsappLink}
                  leadType="whatsapp_click"
                  ariaLabel="WhatsApp business"
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "justify-center rounded-full border border-[#d7e5f0] bg-[#f8fbff] px-5 text-[#37587f] hover:bg-[#eef5fb] hover:text-[#173456]",
                  )}
                >
                  <MessageCircle className="size-4" />
                  WhatsApp
                </LeadActionButton>
                <a
                  href={directionsLink}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "justify-center rounded-full border border-[#d7e5f0] bg-[#f8fbff] px-5 text-[#37587f] hover:bg-[#eef5fb] hover:text-[#173456]",
                  )}
                >
                  <Navigation className="size-4" />
                  Directions
                </a>
              </div>

              <div className="flex flex-wrap gap-2">
                {business.services.slice(0, 5).map((service) => (
                  <span
                    key={service}
                    className="rounded-full border border-[#dce8f3] bg-[#fbfdff] px-3 py-1.5 text-xs font-semibold text-[#607d99]"
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-[#d7e7f2] bg-white/84 p-3 shadow-[0_26px_60px_-40px_rgba(47,92,138,0.35)] backdrop-blur">
            <div className="overflow-hidden rounded-[1.6rem] bg-[#ecf4fb]">
              <SmartImage
                src={coverImage}
                alt={business.name}
                className="aspect-[4/4.65] w-full object-cover"
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3 px-1">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#7d97b1]">
                  Photo preview
                </p>
                <p className="mt-1 text-sm font-semibold text-[#183659]">
                  {gallery.length} {gallery.length === 1 ? "image" : "images"}
                </p>
              </div>
              <span className="rounded-full bg-[#0f2742] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white">
                Cover
              </span>
            </div>

            {previewThumbnails.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {previewThumbnails.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="overflow-hidden rounded-[1rem] border border-[#deebf5] bg-[#f8fbff]"
                  >
                    <SmartImage
                      src={image}
                      alt={`${business.name} preview ${index + 2}`}
                      className="aspect-[4/3] w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-[1.25rem] border border-dashed border-[#d9e7f2] bg-[#f9fcff] px-4 py-3 text-xs leading-6 text-[#6c86a2]">
                Add a few more gallery photos and this page will feel even more complete.
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container directory-container mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {quickFacts.map((fact) => (
              <div
                key={fact.label}
                className="rounded-[1.5rem] border border-[#dbe8f3] bg-white/92 p-4 shadow-[0_20px_45px_-34px_rgba(47,92,138,0.28)]"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#eef5ff]">
                    <fact.icon className={cn("size-4", fact.iconClassName)} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7892ad]">
                      {fact.label}
                    </p>
                    <p className="mt-1 text-sm font-semibold leading-6 text-[#183659]">
                      {fact.value}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_0.95fr]">
            <div className="rounded-[1.9rem] border border-[#dbe8f3] bg-white/90 p-5 shadow-[0_24px_55px_-40px_rgba(47,92,138,0.3)] sm:p-6">
              <DetailSectionHeader
                eyebrow="Overview"
                title="About this business"
              />
              <p className="mt-5 text-sm leading-7 text-[#5f7a97] md:text-[15px]">
                {cleanDescription}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {business.services.map((service) => (
                  <span
                    key={service}
                    className="rounded-full border border-[#dce8f3] bg-[#fbfdff] px-3 py-1.5 text-xs font-semibold text-[#607d99]"
                  >
                    {service}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[1.9rem] border border-[#dbe8f3] bg-white/90 p-5 shadow-[0_24px_55px_-40px_rgba(47,92,138,0.3)] sm:p-6">
              <DetailSectionHeader
                eyebrow="Location"
                title="Address"
              />

              <div className="mt-5 rounded-[1.5rem] border border-[#dce9f4] bg-[linear-gradient(135deg,#eff7ff_0%,#f9fcff_100%)] p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#7690ab]">
                  Full address
                </p>
                <p className="mt-3 text-base font-semibold leading-7 text-[#183659]">
                  {business.address}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#466788]">
                    {business.area}
                  </span>
                  <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#466788]">
                    {business.city}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid gap-3">
                <a
                  href={directionsLink}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "justify-center rounded-full border-[#d7e5f0] bg-white text-[#1f3f66] hover:bg-[#f5faff]",
                  )}
                >
                  <Navigation className="size-4" />
                  Open directions
                </a>
                <LeadActionButton
                  businessId={business.id}
                  businessName={business.name}
                  href={`tel:${cleanPhone}`}
                  leadType="call_click"
                  ariaLabel="Call for quick help"
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "lg" }),
                    "justify-center rounded-full border border-[#d7e5f0] bg-[#f8fbff] text-[#37587f] hover:bg-[#eef5fb] hover:text-[#173456]",
                  )}
                >
                  <Phone className="size-4" />
                  Call for quick help
                </LeadActionButton>
              </div>
            </div>
          </div>

          <div className="rounded-[1.9rem] border border-[#dbe8f3] bg-white/90 p-5 shadow-[0_24px_55px_-40px_rgba(47,92,138,0.3)] sm:p-6">
            <DetailSectionHeader
              eyebrow="Gallery"
              title="Business photos"
            />

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((image, index) => (
                <div
                  key={`${image}-${index}`}
                  className="overflow-hidden rounded-[1.35rem] border border-[#deebf5] bg-[#f8fbff]"
                >
                  <div className="relative">
                    <SmartImage
                      src={image}
                      alt={`${business.name} image ${index + 1}`}
                      className="aspect-[4/3] w-full object-cover"
                      loading="lazy"
                    />
                    {index === 0 ? (
                      <span className="absolute left-3 top-3 rounded-full bg-[#0f2742]/88 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                        Cover
                      </span>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {relatedBusinesses.length > 0 ? (
            <div className="space-y-5">
              <DetailSectionHeader
                eyebrow="Nearby options"
                title="More listings worth checking"
                description="Related businesses are shown in a tighter layout so the page keeps its rhythm and does not feel heavy."
              />
              <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                {relatedBusinesses.map((item) => (
                  <BusinessCard key={item.slug} business={item} compact />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <aside className="space-y-5 xl:sticky xl:top-28 xl:self-start">
          <div className="overflow-hidden rounded-[1.9rem] border border-[#173456] bg-[linear-gradient(160deg,#0f2742_0%,#173b63_58%,#20507f_100%)] p-5 text-white shadow-[0_34px_75px_-42px_rgba(10,26,46,0.7)] sm:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/65">
              Contact
            </p>
            <h2 className="mt-2 text-[1.7rem] font-display font-semibold leading-tight">
              {business.name}
            </h2>
            <p className="mt-2 text-sm leading-7 text-white/76">
              {business.area}, {business.city}
            </p>

            <div className="mt-5 space-y-4 border-t border-white/12 pt-5 text-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">
                  Phone
                </p>
                <p className="mt-1 font-semibold text-white">{business.phone}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">
                  Address
                </p>
                <p className="mt-1 leading-7 text-white/82">{business.address}</p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">
                  Hours
                </p>
                <p className="mt-1 text-white/82">
                  {business.openingTime} to {business.closingTime}
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <LeadActionButton
                businessId={business.id}
                businessName={business.name}
                href={`tel:${cleanPhone}`}
                leadType="call_click"
                ariaLabel="Call business"
                className={cn(
                  buttonVariants({ variant: "secondary", size: "lg" }),
                  "justify-center rounded-full bg-white text-[#173456] hover:bg-white/90",
                )}
              >
                <Phone className="size-4" />
                Call business
              </LeadActionButton>
              <LeadActionButton
                businessId={business.id}
                businessName={business.name}
                href={whatsappLink}
                leadType="whatsapp_click"
                ariaLabel="WhatsApp business"
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "justify-center rounded-full border-white/20 bg-white/8 text-white hover:bg-white/14 hover:text-white",
                )}
              >
                <MessageCircle className="size-4" />
                WhatsApp business
              </LeadActionButton>
              <a
                href={directionsLink}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "justify-center rounded-full border border-white/14 bg-transparent text-white/90 hover:bg-white/10 hover:text-white",
                )}
              >
                <Navigation className="size-4" />
                Get directions
              </a>
            </div>
          </div>

        </aside>
      </section>
    </div>
  );
}
