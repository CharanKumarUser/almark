"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  Building2,
  Camera,
  CheckCircle2,
  Clock3,
  ImagePlus,
  LoaderCircle,
  MapPin,
  MessageSquare,
  PencilLine,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SmartImage } from "@/src/components/common/SmartImage";
import {
  areaOptions,
  categories,
  getSubcategoryOptions,
  locationSuggestionOptions,
} from "@/src/lib/businesses";
import type { OwnerAccess } from "@/src/lib/owner-auth";
import {
  BUSINESS_IMAGE_ACCEPT,
  getBusinessImageValidationError,
  MAX_BUSINESS_IMAGES,
  MAX_BUSINESS_IMAGE_SIZE_BYTES,
  type OwnedBusinessRecord,
} from "@/src/lib/supabase-businesses";
import type { LeadRecord } from "@/src/lib/supabase-leads";

interface OwnerDashboardProps {
  owner: OwnerAccess;
  initialBusinesses: OwnedBusinessRecord[];
}

interface BusinessFormState {
  id: number;
  name: string;
  category: string;
  subcategory: string;
  city: string;
  area: string;
  address: string;
  phone: string;
  description: string;
  openingTime: string;
  closingTime: string;
}

interface DashboardFeedback {
  tone: "success" | "error";
  message: string;
}

function formatFileSize(size: number) {
  const sizeInMb = size / (1024 * 1024);
  return `${sizeInMb.toFixed(sizeInMb >= 1 ? 1 : 2)} MB`;
}

function toInputTime(value: string | undefined) {
  const match = value?.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);

  if (!match) {
    return "";
  }

  const [, rawHours, minutes, meridiem] = match;
  let hours = Number(rawHours);

  if (meridiem.toUpperCase() === "PM" && hours < 12) {
    hours += 12;
  }

  if (meridiem.toUpperCase() === "AM" && hours === 12) {
    hours = 0;
  }

  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

function createFormState(business: OwnedBusinessRecord): BusinessFormState {
  return {
    id: business.id,
    name: business.name,
    category: business.category,
    subcategory: business.subcategory ?? "",
    city: business.city,
    area: business.area,
    address: business.address,
    phone: business.phone,
    description: business.description,
    openingTime: toInputTime(business.openingTime),
    closingTime: toInputTime(business.closingTime),
  };
}

function formatStatus(status: string | undefined) {
  return (status ?? "APPROVED").toUpperCase();
}

function validateBusinessForm(form: BusinessFormState) {
  if (
    !form.name.trim() ||
    !form.category.trim() ||
    !form.city.trim() ||
    !form.area.trim() ||
    !form.address.trim() ||
    !form.phone.trim() ||
    !form.description.trim() ||
    !form.openingTime.trim() ||
    !form.closingTime.trim()
  ) {
    return "Complete all required business fields before saving.";
  }

  return null;
}

function validateImageFiles(files: File[]) {
  return getBusinessImageValidationError({
    files,
    requireAtLeastOne: true,
  });
}

function parseBusinessResponse(payload: unknown) {
  if (!payload || typeof payload !== "object" || !("business" in payload)) {
    return null;
  }

  return (payload as { business?: OwnedBusinessRecord | null }).business ?? null;
}

export default function OwnerDashboard({
  owner,
  initialBusinesses,
}: OwnerDashboardProps) {
  const [businesses, setBusinesses] = useState(initialBusinesses);
  const [feedback, setFeedback] = useState<DashboardFeedback | null>(null);
  const [editingBusinessId, setEditingBusinessId] = useState<number | null>(null);
  const [managingImagesBusinessId, setManagingImagesBusinessId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<BusinessFormState | null>(null);
  const [pendingImageFiles, setPendingImageFiles] = useState<File[]>([]);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [ownerLeads, setOwnerLeads] = useState<LeadRecord[]>([]);
  const [isLoadingLeads, setIsLoadingLeads] = useState(true);
  const [leadLoadError, setLeadLoadError] = useState<string | null>(null);

  const editingBusiness = useMemo(
    () => businesses.find((business) => business.id === editingBusinessId) ?? null,
    [businesses, editingBusinessId],
  );
  const imageBusiness = useMemo(
    () => businesses.find((business) => business.id === managingImagesBusinessId) ?? null,
    [businesses, managingImagesBusinessId],
  );
  const availableSubcategories = getSubcategoryOptions(editForm?.category);
  const recentLeads = useMemo(() => ownerLeads.slice(0, 6), [ownerLeads]);
  const ownerLocationListId = "allmark-owner-location-options";
  const ownerAreaListId = "allmark-owner-area-options";

  useEffect(() => {
    let isMounted = true;

    const loadOwnerLeads = async () => {
      setIsLoadingLeads(true);
      setLeadLoadError(null);

      try {
        const response = await fetch("/api/owner/leads", {
          method: "GET",
          cache: "no-store",
        });
        const payload = (await response.json().catch(() => null)) as
          | {
              leads?: LeadRecord[];
              message?: unknown;
            }
          | null;

        if (!response.ok) {
          throw new Error(
            typeof payload?.message === "string"
              ? payload.message
              : "We couldn't load owner leads right now.",
          );
        }

        if (isMounted) {
          setOwnerLeads(Array.isArray(payload?.leads) ? payload.leads : []);
        }
      } catch (error) {
        if (isMounted) {
          setOwnerLeads([]);
          setLeadLoadError(
            error instanceof Error
              ? error.message
              : "We couldn't load owner leads right now.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingLeads(false);
        }
      }
    };

    void loadOwnerLeads();

    return () => {
      isMounted = false;
    };
  }, []);

  const replaceBusiness = (nextBusiness: OwnedBusinessRecord) => {
    setBusinesses((current) =>
      current.map((business) => (business.id === nextBusiness.id ? nextBusiness : business)),
    );
  };

  const openEditDialog = (business: OwnedBusinessRecord) => {
    setFeedback(null);
    setEditingBusinessId(business.id);
    setEditForm(createFormState(business));
  };

  const openImagesDialog = (business: OwnedBusinessRecord) => {
    setFeedback(null);
    setManagingImagesBusinessId(business.id);
    setPendingImageFiles([]);
  };

  const handleEditSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!editForm) {
      return;
    }

    const validationMessage = validateBusinessForm(editForm);

    if (validationMessage) {
      setFeedback({ tone: "error", message: validationMessage });
      return;
    }

    setBusyKey(`save-${editForm.id}`);
    setFeedback(null);

    try {
      const response = await fetch(`/api/owner/businesses/${editForm.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: editForm.name,
          category: editForm.category,
          subcategory: editForm.subcategory,
          city: editForm.city,
          area: editForm.area,
          address: editForm.address,
          phone: editForm.phone,
          description: editForm.description,
          openingTime: editForm.openingTime,
          closingTime: editForm.closingTime,
        }),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof (payload as { message?: unknown } | null)?.message === "string"
            ? (payload as { message: string }).message
            : "We couldn't save those business changes right now.",
        );
      }

      const business = parseBusinessResponse(payload);

      if (!business) {
        throw new Error("The dashboard did not return the updated business.");
      }

      replaceBusiness(business);
      setFeedback({
        tone: "success",
        message: `${business.name} was updated successfully.`,
      });
      setEditingBusinessId(null);
      setEditForm(null);
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't save those business changes right now.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handlePendingImageSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFiles = Array.from(event.target.files ?? []);
    setPendingImageFiles(nextFiles);
    setFeedback(null);
  };

  const handleUploadImages = async () => {
    if (!imageBusiness) {
      return;
    }

    const totalImageCount = imageBusiness.images.length + pendingImageFiles.length;

    if (totalImageCount > MAX_BUSINESS_IMAGES) {
      setFeedback({
        tone: "error",
        message: `Upload up to ${MAX_BUSINESS_IMAGES} images only.`,
      });
      return;
    }

    const validationMessage = validateImageFiles(pendingImageFiles);

    if (validationMessage) {
      setFeedback({ tone: "error", message: validationMessage });
      return;
    }

    setBusyKey(`upload-${imageBusiness.id}`);
    setFeedback(null);

    try {
      const formData = new FormData();

      for (const file of pendingImageFiles) {
        formData.append("imageFiles", file);
      }

      const response = await fetch(`/api/owner/businesses/${imageBusiness.id}/images`, {
        method: "POST",
        body: formData,
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof (payload as { message?: unknown } | null)?.message === "string"
            ? (payload as { message: string }).message
            : "We couldn't upload the business images right now.",
        );
      }

      const business = parseBusinessResponse(payload);

      if (!business) {
        throw new Error("The dashboard did not return the refreshed business images.");
      }

      replaceBusiness(business);
      setPendingImageFiles([]);
      setFeedback({
        tone: "success",
        message: "Business images uploaded successfully.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't upload the business images right now.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleSetCover = async (businessId: number, imageId: number) => {
    setBusyKey(`cover-${imageId}`);
    setFeedback(null);

    try {
      const response = await fetch(`/api/owner/businesses/${businessId}/images/${imageId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isCover: true }),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof (payload as { message?: unknown } | null)?.message === "string"
            ? (payload as { message: string }).message
            : "We couldn't update the cover image right now.",
        );
      }

      const business = parseBusinessResponse(payload);

      if (!business) {
        throw new Error("The dashboard did not return the updated gallery.");
      }

      replaceBusiness(business);
      setFeedback({
        tone: "success",
        message: "Cover image updated successfully.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't update the cover image right now.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteImage = async (businessId: number, imageId: number) => {
    setBusyKey(`delete-image-${imageId}`);
    setFeedback(null);

    try {
      const response = await fetch(`/api/owner/businesses/${businessId}/images/${imageId}`, {
        method: "DELETE",
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof (payload as { message?: unknown } | null)?.message === "string"
            ? (payload as { message: string }).message
            : "We couldn't remove that business image right now.",
        );
      }

      const business = parseBusinessResponse(payload);

      if (!business) {
        throw new Error("The dashboard did not return the refreshed business gallery.");
      }

      replaceBusiness(business);
      setFeedback({
        tone: "success",
        message: "Business image removed successfully.",
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't remove that business image right now.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="pb-24 pt-28">
      <section className="container">
        <div className="relative overflow-hidden rounded-[2rem] border border-[#cfe4f1] bg-[linear-gradient(135deg,#edf9ff_0%,#ffffff_52%,#eefaf4_100%)] p-5 shadow-[0_22px_60px_rgba(86,128,165,0.12)] md:p-6">
          <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#4b86f6_0%,#35b35d_54%,#f5b21d_100%)]" />

          <div className="relative flex flex-col gap-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#eaf4ff] px-4 py-2 text-[0.72rem] font-bold uppercase tracking-[0.2em] text-[#4b86f6]">
                  <Sparkles className="size-4 text-[#4b86f6]" />
                  Owner Dashboard
                </div>
                <div>
                  <h1 className="text-3xl font-display font-semibold tracking-tight text-foreground sm:text-4xl">
                    Manage your Allmark business listings
                  </h1>
                  <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
                    Signed in as <span className="font-semibold text-foreground">{owner.email}</span>.
                    Review the listings connected to your account, update basic details, and manage
                    business images without touching the admin dashboard.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-[1.35rem] border border-[#d8e8f3] bg-white/80 px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                    My businesses
                  </p>
                  <p className="mt-3 text-3xl font-display font-semibold text-[#1f395a]">
                    {businesses.length}
                  </p>
                </div>
                <div className="rounded-[1.35rem] border border-[#d8e8f3] bg-white/80 px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                    Direct publish
                  </p>
                  <p className="mt-3 text-sm font-semibold text-[#1f395a]">
                    New signed-in submissions attach automatically to this dashboard.
                  </p>
                </div>
                <div className="rounded-[1.35rem] border border-[#d8e8f3] bg-white/80 px-5 py-4">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                    Owner leads
                  </p>
                  <p className="mt-3 text-3xl font-display font-semibold text-[#1f395a]">
                    {ownerLeads.length}
                  </p>
                </div>
              </div>
            </div>

            {feedback ? (
              <div
                className={cn(
                  "rounded-2xl px-4 py-3 text-sm",
                  feedback.tone === "success"
                    ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border border-rose-200 bg-rose-50 text-rose-700",
                )}
              >
                {feedback.message}
              </div>
            ) : null}

            <div className="rounded-[1.6rem] border border-[#d8e8f3] bg-white/88 p-5 shadow-[0_16px_40px_rgba(86,128,165,0.08)]">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                    Lead inbox
                  </p>
                  <h2 className="mt-2 text-2xl font-display font-semibold text-[#1f395a]">
                    Leads connected to your businesses
                  </h2>
                </div>
                <p className="max-w-2xl text-sm leading-7 text-[#617d98]">
                  Owners only see enquiries, quote requests, callback requests, and intent actions
                  tied to the businesses attached to their account.
                </p>
              </div>

              <div className="mt-5">
                {isLoadingLeads ? (
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-28 animate-pulse rounded-[1.25rem] border border-[#e2edf5] bg-[#f8fbff]"
                      />
                    ))}
                  </div>
                ) : leadLoadError ? (
                  <div className="rounded-[1.25rem] border border-rose-200 bg-rose-50 px-4 py-4 text-sm text-rose-700">
                    {leadLoadError}
                  </div>
                ) : recentLeads.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {recentLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="rounded-[1.25rem] border border-[#dbe8f3] bg-[#f9fcff] p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-[#1f395a]">
                              {lead.name || "Unknown visitor"}
                            </p>
                            <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[#6f88a3]">
                              {lead.status}
                            </p>
                          </div>
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#486785]">
                            {String(lead.leadType).replace(/_/g, " ")}
                          </span>
                        </div>
                        <div className="mt-4 space-y-2 text-sm text-[#617d98]">
                          <p className="inline-flex items-center gap-2">
                            <MessageSquare className="size-4 text-primary" />
                            {lead.businessName ?? `Business #${lead.businessId}`}
                          </p>
                          <p className="inline-flex items-center gap-2">
                            <MapPin className="size-4 text-primary" />
                            {lead.city || lead.businessCity || "City not provided"}
                          </p>
                          <p className="inline-flex items-center gap-2">
                            <Clock3 className="size-4 text-primary" />
                            {lead.createdAt ? new Date(lead.createdAt).toLocaleString("en-IN") : "Not available"}
                          </p>
                        </div>
                        <p className="mt-4 text-sm leading-7 text-[#617d98]">
                          {lead.message || "No message provided."}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[1.25rem] border border-dashed border-[#d8e8f3] bg-[#fbfdff] px-5 py-8 text-center text-sm leading-7 text-[#617d98]">
                    Lead activity will appear here once customers start sending enquiries or intent
                    actions from your published listings.
                  </div>
                )}
              </div>
            </div>

            {businesses.length === 0 ? (
              <div className="rounded-[1.6rem] border border-dashed border-[#d8e8f3] bg-white/85 px-5 py-10 text-center">
                <Building2 className="mx-auto size-11 text-[#4b86f6]" />
                <h2 className="mt-4 text-2xl font-display font-semibold text-[#1f395a]">
                  No businesses connected yet
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-[#617d98]">
                  Submit a business while signed in and it will appear here automatically with owner
                  access enabled.
                </p>
                <Button
                  asChild
                  className="mt-6 rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-sm font-semibold text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
                >
                  <Link href="/add-business">Add your business</Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-5">
                {businesses.map((business) => (
                  <Card
                    key={business.id}
                    className="overflow-hidden rounded-[1.75rem] border border-[#d8e8f3] bg-white/88 py-0 shadow-[0_16px_40px_rgba(86,128,165,0.1)]"
                  >
                    <CardContent className="grid gap-5 p-5 md:grid-cols-[220px_1fr] md:p-6">
                      <div className="overflow-hidden rounded-[1.35rem] border border-[#d8e8f3] bg-[#f8fbff]">
                        <SmartImage
                          src={business.imageUrl}
                          alt={business.name}
                          className="h-full min-h-44 w-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-2xl font-display font-semibold text-[#1f395a]">
                                {business.name}
                              </h2>
                              <span
                                className={cn(
                                  "rounded-full px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em]",
                                  formatStatus(business.status) === "APPROVED"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : formatStatus(business.status) === "PENDING"
                                      ? "bg-amber-50 text-amber-700"
                                      : "bg-rose-50 text-rose-700",
                                )}
                              >
                                {formatStatus(business.status)}
                              </span>
                            </div>
                            <p className="mt-2 text-sm text-[#5d7894]">
                              {business.category}
                              {business.subcategory ? ` · ${business.subcategory}` : ""}
                            </p>
                            <div className="mt-3 flex flex-wrap gap-4 text-sm text-[#617d98]">
                              <span className="inline-flex items-center gap-2">
                                <MapPin className="size-4 text-primary" />
                                {business.area}, {business.city}
                              </span>
                              <span className="inline-flex items-center gap-2">
                                <Camera className="size-4 text-primary" />
                                {business.images.length} image{business.images.length === 1 ? "" : "s"}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-3">
                            <Button
                              type="button"
                              variant="outline"
                              className="rounded-full border-[#d8e8f3] bg-white"
                              onClick={() => openEditDialog(business)}
                            >
                              <PencilLine className="size-4" />
                              Edit details
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              className="rounded-full border-[#d8e8f3] bg-white"
                              onClick={() => openImagesDialog(business)}
                            >
                              <ImagePlus className="size-4" />
                              Manage images
                            </Button>
                            <Button
                              asChild
                              className="rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
                            >
                              <Link href={`/business/${business.slug}`}>View live page</Link>
                            </Button>
                          </div>
                        </div>

                        <div className="grid gap-3 rounded-[1.35rem] border border-[#d8e8f3] bg-[#f9fcff] p-4 md:grid-cols-2 xl:grid-cols-4">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                              Phone
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#1f395a]">
                              {business.phone}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                              Hours
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#1f395a]">
                              {business.openingTime} to {business.closingTime}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                              Slug
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#1f395a]">
                              {business.slug}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6f88a3]">
                              Address
                            </p>
                            <p className="mt-2 text-sm font-semibold text-[#1f395a]">
                              {business.address}
                            </p>
                          </div>
                        </div>

                        <p className="text-sm leading-7 text-[#617d98]">{business.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <Dialog
        open={Boolean(editingBusinessId && editForm)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingBusinessId(null);
            setEditForm(null);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-[1.75rem] bg-white p-0">
          <div className="p-5 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display text-[#1f395a]">
                Edit business details
              </DialogTitle>
              <DialogDescription>
                Update the core business information shown on the public Allmark listing.
              </DialogDescription>
            </DialogHeader>

            {editForm ? (
              <form onSubmit={handleEditSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Business name</label>
                  <Input
                    value={editForm.name}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, name: event.target.value } : current,
                      )
                    }
                    className="h-12 rounded-2xl"
                    disabled={busyKey === `save-${editForm.id}`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Category</label>
                  <select
                    value={editForm.category}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current
                          ? {
                              ...current,
                              category: event.target.value,
                              subcategory: "",
                            }
                          : current,
                      )
                    }
                    className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/30"
                    disabled={busyKey === `save-${editForm.id}`}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Subcategory</label>
                  <select
                    value={editForm.subcategory}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, subcategory: event.target.value } : current,
                      )
                    }
                    className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/30"
                    disabled={busyKey === `save-${editForm.id}`}
                  >
                    <option value="">Select subcategory</option>
                    {availableSubcategories.map((subcategory) => (
                      <option key={subcategory} value={subcategory}>
                        {subcategory}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Phone</label>
                  <Input
                    value={editForm.phone}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, phone: event.target.value } : current,
                      )
                    }
                    className="h-12 rounded-2xl"
                    disabled={busyKey === `save-${editForm.id}`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">City / State</label>
                  <Input
                    value={editForm.city}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, city: event.target.value } : current,
                      )
                    }
                    list={ownerLocationListId}
                    className="h-12 rounded-2xl"
                    disabled={busyKey === `save-${editForm.id}`}
                    autoComplete="off"
                  />
                  <datalist id={ownerLocationListId}>
                    {locationSuggestionOptions.map((location) => (
                      <option key={location} value={location} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Area / Locality</label>
                  <Input
                    value={editForm.area}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, area: event.target.value } : current,
                      )
                    }
                    list={ownerAreaListId}
                    className="h-12 rounded-2xl"
                    disabled={busyKey === `save-${editForm.id}`}
                    autoComplete="off"
                  />
                  <datalist id={ownerAreaListId}>
                    {areaOptions.map((area) => (
                      <option key={area} value={area} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Address</label>
                  <Input
                    value={editForm.address}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, address: event.target.value } : current,
                      )
                    }
                    className="h-12 rounded-2xl"
                    disabled={busyKey === `save-${editForm.id}`}
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Description</label>
                  <textarea
                    value={editForm.description}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, description: event.target.value } : current,
                      )
                    }
                    rows={4}
                    className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/30"
                    disabled={busyKey === `save-${editForm.id}`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Opening time</label>
                  <Input
                    type="time"
                    value={editForm.openingTime}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, openingTime: event.target.value } : current,
                      )
                    }
                    className="h-12 rounded-2xl"
                    disabled={busyKey === `save-${editForm.id}`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Closing time</label>
                  <Input
                    type="time"
                    value={editForm.closingTime}
                    onChange={(event) =>
                      setEditForm((current) =>
                        current ? { ...current, closingTime: event.target.value } : current,
                      )
                    }
                    className="h-12 rounded-2xl"
                    disabled={busyKey === `save-${editForm.id}`}
                  />
                </div>

                <div className="md:col-span-2 flex justify-end gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-full"
                    onClick={() => {
                      setEditingBusinessId(null);
                      setEditForm(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={busyKey === `save-${editForm.id}`}
                    className="rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
                  >
                    {busyKey === `save-${editForm.id}` ? (
                      <>
                        <LoaderCircle className="size-4 animate-spin" />
                        Saving changes...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="size-4" />
                        Save changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(managingImagesBusinessId && imageBusiness)}
        onOpenChange={(open) => {
          if (!open) {
            setManagingImagesBusinessId(null);
            setPendingImageFiles([]);
          }
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto rounded-[1.75rem] bg-white p-0">
          <div className="p-5 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display text-[#1f395a]">
                Manage business images
              </DialogTitle>
              <DialogDescription>
                Add more images, choose the cover photo, or remove older business gallery items.
              </DialogDescription>
            </DialogHeader>

            {imageBusiness ? (
              <div className="mt-6 space-y-6">
                <div className="rounded-[1.35rem] border border-[#d8e8f3] bg-[#f9fcff] p-4">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-[#1f395a]">{imageBusiness.name}</p>
                      <p className="mt-2 text-xs leading-6 text-[#617d98]">
                        {imageBusiness.images.length} of {MAX_BUSINESS_IMAGES} image slots in use.
                        Keep at least one image on the listing at all times.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#d8e8f3] bg-white px-4 py-2 text-sm font-semibold text-[#1f395a]">
                        <ImagePlus className="size-4 text-primary" />
                        Choose images
                        <input
                          type="file"
                          accept={BUSINESS_IMAGE_ACCEPT}
                          multiple
                          onChange={handlePendingImageSelection}
                          className="sr-only"
                        />
                      </label>
                      <Button
                        type="button"
                        onClick={handleUploadImages}
                        disabled={pendingImageFiles.length === 0 || busyKey === `upload-${imageBusiness.id}`}
                        className="rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
                      >
                        {busyKey === `upload-${imageBusiness.id}` ? (
                          <>
                            <LoaderCircle className="size-4 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <ImagePlus className="size-4" />
                            Upload selected
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {pendingImageFiles.length > 0 ? (
                    <div className="mt-4 rounded-[1rem] border border-[#d8e8f3] bg-white px-4 py-3 text-sm text-[#5d7894]">
                      {pendingImageFiles.length} file{pendingImageFiles.length === 1 ? "" : "s"} ready
                      to upload.
                    </div>
                  ) : (
                    <div className="mt-4 rounded-[1rem] border border-[#d8e8f3] bg-white px-4 py-3 text-sm text-[#5d7894]">
                      Use JPG, PNG, or WebP files up to{" "}
                      {formatFileSize(MAX_BUSINESS_IMAGE_SIZE_BYTES)} each for more reliable
                      display on phones and larger screens.
                    </div>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {imageBusiness.images.map((image) => (
                    <div
                      key={image.id}
                      className="overflow-hidden rounded-[1.35rem] border border-[#d8e8f3] bg-[#f9fcff]"
                    >
                      <div className="relative">
                        <SmartImage
                          src={image.imageUrl}
                          alt={`${imageBusiness.name} gallery`}
                          className="h-52 w-full object-cover"
                          loading="lazy"
                        />
                        {image.isCover ? (
                          <span className="absolute left-3 top-3 rounded-full bg-[#10213a]/80 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-white">
                            Cover
                          </span>
                        ) : null}
                      </div>

                      <div className="space-y-3 px-4 py-4">
                        <div className="flex gap-3">
                          <Button
                            type="button"
                            variant="outline"
                            className="flex-1 rounded-full border-[#d8e8f3] bg-white"
                            disabled={image.isCover || busyKey === `cover-${image.id}`}
                            onClick={() => handleSetCover(imageBusiness.id, image.id)}
                          >
                            {busyKey === `cover-${image.id}` ? (
                              <>
                                <LoaderCircle className="size-4 animate-spin" />
                                Updating...
                              </>
                            ) : (
                              "Make cover"
                            )}
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            className="flex-1 rounded-full border-rose-200 bg-white text-rose-700 hover:bg-rose-50 hover:text-rose-700"
                            disabled={busyKey === `delete-image-${image.id}`}
                            onClick={() => handleDeleteImage(imageBusiness.id, image.id)}
                          >
                            {busyKey === `delete-image-${image.id}` ? (
                              <>
                                <LoaderCircle className="size-4 animate-spin" />
                                Removing...
                              </>
                            ) : (
                              "Remove"
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
