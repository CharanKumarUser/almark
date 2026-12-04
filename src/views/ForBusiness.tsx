"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Building2,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  Sparkles,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { SectionTitle } from "../components/common/SectionTitle";
import {
  areaOptions,
  categories,
  defaultCity,
  getSubcategoryOptions,
  locationSuggestionOptions,
} from "../lib/businesses";
import {
  BusinessSubmissionError,
  BUSINESS_IMAGE_ACCEPT,
  MAX_BUSINESS_IMAGES,
  MAX_BUSINESS_IMAGE_SIZE_BYTES,
  createBusinessInSupabase,
  generateBusinessSlug,
  getBusinessImageValidationError,
} from "../lib/supabase-businesses";

interface AddBusinessForm {
  name: string;
  slug: string;
  category: string;
  subcategory: string;
  city: string;
  area: string;
  address: string;
  phone: string;
  description: string;
  openingTime: string;
  closingTime: string;
  rating: string;
}

type FormErrors = Partial<Record<keyof AddBusinessForm, string>>;

const initialForm: AddBusinessForm = {
  name: "",
  slug: "",
  category: "",
  subcategory: "",
  city: defaultCity,
  area: "",
  address: "",
  phone: "",
  description: "",
  openingTime: "",
  closingTime: "",
  rating: "",
};

const benefits = [
  "Every submission is saved securely and published on Allmark right away",
  "Listings can still be reviewed later from the admin dashboard if needed",
  "Images and business details go live as soon as the upload finishes",
];

function isValidPhoneNumber(value: string) {
  return /^\+?[\d\s-]{10,}$/.test(value.trim());
}

interface SelectedImagePreview {
  id: string;
  file: File;
  previewUrl: string;
}

function formatFileSize(size: number) {
  const sizeInMb = size / (1024 * 1024);
  return `${sizeInMb.toFixed(sizeInMb >= 1 ? 1 : 2)} MB`;
}

function validateImageFiles(files: File[]) {
  return getBusinessImageValidationError({
    files,
    requireAtLeastOne: true,
  });
}

function validateForm(form: AddBusinessForm) {
  const errors: FormErrors = {};
  const availableSubcategories = getSubcategoryOptions(form.category);

  if (!form.name.trim()) {
    errors.name = "Business name is required.";
  }

  if (!form.slug.trim()) {
    errors.slug = "Slug is required.";
  } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
    errors.slug = "Use lowercase letters, numbers, and hyphens only.";
  }

  if (!form.category.trim()) {
    errors.category = "Category is required.";
  }

  if (availableSubcategories.length > 0 && !form.subcategory.trim()) {
    errors.subcategory = "Subcategory is required.";
  }

  if (!form.city.trim()) {
    errors.city = "City is required.";
  }

  if (!form.area.trim()) {
    errors.area = "Area is required.";
  }

  if (!form.address.trim()) {
    errors.address = "Full address is required.";
  }

  if (!form.phone.trim()) {
    errors.phone = "Phone number is required.";
  } else if (!isValidPhoneNumber(form.phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!form.description.trim()) {
    errors.description = "Description is required.";
  }

  if (!form.openingTime.trim()) {
    errors.openingTime = "Opening time is required.";
  }

  if (!form.closingTime.trim()) {
    errors.closingTime = "Closing time is required.";
  }

  if (form.rating.trim()) {
    const rating = Number(form.rating);

    if (Number.isNaN(rating) || rating < 0 || rating > 5) {
      errors.rating = "Rating must be between 0 and 5.";
    }
  }

  return errors;
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-xs font-medium text-rose-600">{message}</p>;
}

export default function ForBusiness() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const selectedImagesRef = useRef<SelectedImagePreview[]>([]);
  const [form, setForm] = useState<AddBusinessForm>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [selectedImages, setSelectedImages] = useState<SelectedImagePreview[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const availableSubcategories = getSubcategoryOptions(form.category);
  const businessLocationListId = "allmark-business-location-options";
  const businessAreaListId = "allmark-business-area-options";

  useEffect(() => {
    if (isSlugEdited) {
      return;
    }

    const generatedSlug = generateBusinessSlug(form.name);

    setForm((current) => {
      if (current.slug === generatedSlug) {
        return current;
      }

      return { ...current, slug: generatedSlug };
    });
  }, [form.name, isSlugEdited]);

  useEffect(() => {
    selectedImagesRef.current = selectedImages;
  }, [selectedImages]);

  useEffect(() => {
    return () => {
      selectedImagesRef.current.forEach((image) => {
        URL.revokeObjectURL(image.previewUrl);
      });
    };
  }, []);

  const clearFieldError = (field: keyof AddBusinessForm) => {
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const updateField =
    (field: keyof AddBusinessForm) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const value = event.target.value;
      setForm((current) => {
        if (field === "category") {
          return { ...current, category: value, subcategory: "" };
        }

        return { ...current, [field]: value };
      });
      clearFieldError(field);

      if (field === "category") {
        clearFieldError("subcategory");
      }

      setFeedback(null);
    };

  const handleSlugChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextSlug = generateBusinessSlug(event.target.value);
    const generatedFromName = generateBusinessSlug(form.name);

    setForm((current) => ({ ...current, slug: nextSlug }));
    setIsSlugEdited(nextSlug !== generatedFromName);
    clearFieldError("slug");
    setFeedback(null);
  };

  const handleImageSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const incomingFiles = Array.from(event.target.files ?? []);

    if (incomingFiles.length === 0) {
      return;
    }

    const nextFiles = [...selectedImages.map((image) => image.file), ...incomingFiles];
    const validationError = validateImageFiles(nextFiles);

    if (validationError) {
      setImageError(validationError);
      setFeedback({
        tone: "error",
        message: validationError,
      });
      event.target.value = "";
      return;
    }

    const nextImages = incomingFiles.map((file, index) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${index}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setSelectedImages((current) => [...current, ...nextImages]);
    setImageError(null);
    setFeedback(null);
    event.target.value = "";
  };

  const handleRemoveImage = (imageId: string) => {
    setSelectedImages((current) => {
      const imageToRemove = current.find((image) => image.id === imageId);

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.previewUrl);
      }

      return current.filter((image) => image.id !== imageId);
    });

    const remainingFiles = selectedImages
      .filter((image) => image.id !== imageId)
      .map((image) => image.file);
    const validationError = remainingFiles.length > 0 ? validateImageFiles(remainingFiles) : null;

    setImageError(validationError);
    setFeedback(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const resetSelectedImages = () => {
    selectedImagesRef.current.forEach((image) => {
      URL.revokeObjectURL(image.previewUrl);
    });
    selectedImagesRef.current = [];
    setSelectedImages([]);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const validationErrors = validateForm(form);
    const imageValidationError = validateImageFiles(selectedImages.map((image) => image.file));

    if (Object.keys(validationErrors).length > 0 || imageValidationError) {
      setErrors(validationErrors);
      setImageError(imageValidationError);
      setFeedback({
        tone: "error",
        message: "Please fix the highlighted fields and try again.",
      });
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);
    setErrors({});

    try {
      await createBusinessInSupabase({
        name: form.name.trim(),
        slug: form.slug.trim(),
        category: form.category.trim(),
        subcategory: form.subcategory.trim() || undefined,
        city: form.city.trim(),
        area: form.area.trim(),
        address: form.address.trim(),
        phone: form.phone.trim(),
        description: form.description.trim(),
        openingTime: form.openingTime.trim(),
        closingTime: form.closingTime.trim(),
        imageFiles: selectedImages.map((image) => image.file),
        rating: form.rating.trim() ? Number(form.rating) : undefined,
      });

      resetSelectedImages();
      setForm(initialForm);
      setImageError(null);
      setIsSlugEdited(false);
      setFeedback({
        tone: "success",
        message: "Your business has been published successfully and is now live on Allmark.",
      });
    } catch (error) {
      console.error("[for-business] failed to submit Supabase business", error);
      if (error instanceof BusinessSubmissionError && error.code === "DUPLICATE_SLUG") {
        setErrors((current) => ({
          ...current,
          slug: "This slug already exists. Try a different slug.",
        }));
        setFeedback({
          tone: "error",
          message: "A business with this slug already exists. Update the slug and try again.",
        });
      } else {
        setFeedback({
          tone: "error",
          message:
            error instanceof Error
              ? error.message
              : "We couldn't submit this business right now. Please try again.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBusy = isSubmitting;

  return (
    <div className="pb-24 pt-28">
      <section className="container">
        <div className="relative overflow-hidden rounded-[2rem] border border-[#cfe4f1] bg-[linear-gradient(135deg,#edf9ff_0%,#ffffff_50%,#eefaf4_100%)] p-5 shadow-[0_22px_60px_rgba(86,128,165,0.12)] md:p-6">
          <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#4b86f6_0%,#35b35d_54%,#f5b21d_100%)]" />

          <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="space-y-6 pt-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#eaf4ff] px-4 py-2 text-[0.72rem] font-bold uppercase tracking-[0.2em] text-[#4b86f6]">
                <Sparkles className="size-4 text-[#4b86f6]" />
                Add Business
              </div>

              <SectionTitle
                title="Add your business directly to Allmark"
                description="This onboarding flow validates the listing, uploads the business assets, and publishes the page live as soon as the submission completes."
              />

              <div className="grid gap-4 md:grid-cols-3">
                {benefits.map((benefit) => (
                  <div
                    key={benefit}
                    className="rounded-[1.35rem] border border-[#d8e8f3] bg-white/80 p-4"
                  >
                    <CheckCircle2 className="mb-3 size-5 text-primary" />
                    <p className="text-sm leading-7 text-muted-foreground">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="rounded-[1.75rem] border border-[#d8e8f3] bg-white/88 p-5 shadow-[0_16px_40px_rgba(86,128,165,0.14)] md:p-6"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#edf6ff]">
                  <Building2 className="size-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-display font-semibold text-foreground">
                    Business form
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Publish a listing directly to Allmark. It goes live as soon as the upload finishes.
                  </p>
                </div>
              </div>

              {feedback ? (
                <div
                  className={cn(
                    "mb-5 rounded-2xl px-4 py-3 text-sm",
                    feedback.tone === "success"
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border border-rose-200 bg-rose-50 text-rose-700",
                  )}
                >
                  {feedback.message}
                </div>
              ) : null}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Business name</label>
                  <Input
                    value={form.name}
                    onChange={updateField("name")}
                    className="h-12 rounded-2xl"
                    placeholder="Apollo Clinic"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.name)}
                  />
                  <FieldError message={errors.name} />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Slug</label>
                  <Input
                    value={form.slug}
                    onChange={handleSlugChange}
                    className="h-12 rounded-2xl"
                    placeholder="apollo-clinic"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.slug)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Auto-generated from the business name. You can adjust it before submitting.
                  </p>
                  <FieldError message={errors.slug} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Category</label>
                  <select
                    value={form.category}
                    onChange={updateField("category")}
                    disabled={isBusy}
                    className={cn(
                      "h-12 w-full rounded-2xl border bg-background px-4 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/30",
                      errors.category ? "border-rose-300" : "border-input",
                    )}
                    aria-invalid={Boolean(errors.category)}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.category} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Subcategory</label>
                  {form.category ? (
                    <>
                      <select
                        value={form.subcategory}
                        onChange={updateField("subcategory")}
                        disabled={isBusy}
                        className={cn(
                          "h-12 w-full rounded-2xl border bg-background px-4 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/30",
                          errors.subcategory ? "border-rose-300" : "border-input",
                        )}
                        aria-invalid={Boolean(errors.subcategory)}
                      >
                        <option value="">Select subcategory</option>
                        {availableSubcategories.map((subcategory) => (
                          <option key={subcategory} value={subcategory}>
                            {subcategory}
                          </option>
                        ))}
                      </select>
                      <FieldError message={errors.subcategory} />
                    </>
                  ) : (
                    <div className="rounded-[1rem] border border-dashed border-[#d8e8f3] bg-[#f9fcff] px-4 py-3 text-sm text-muted-foreground">
                      Choose a main category first to unlock subcategory options.
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Phone</label>
                  <Input
                    type="tel"
                    value={form.phone}
                    onChange={updateField("phone")}
                    className="h-12 rounded-2xl"
                    placeholder="+91 98xxxxxxx"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.phone)}
                  />
                  <FieldError message={errors.phone} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">City / State</label>
                  <Input
                    value={form.city}
                    onChange={updateField("city")}
                    list={businessLocationListId}
                    disabled={isBusy}
                    className="h-12 rounded-2xl"
                    placeholder="Start typing Bengaluru, Andhra Pradesh, Telangana..."
                    aria-invalid={Boolean(errors.city)}
                    autoComplete="off"
                  />
                  <datalist id={businessLocationListId}>
                    {locationSuggestionOptions.map((location) => (
                      <option key={location} value={location} />
                    ))}
                  </datalist>
                  <FieldError message={errors.city} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Area / Locality</label>
                  <Input
                    value={form.area}
                    onChange={updateField("area")}
                    list={businessAreaListId}
                    className="h-12 rounded-2xl"
                    placeholder="Whitefield"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.area)}
                    autoComplete="off"
                  />
                  <datalist id={businessAreaListId}>
                    {areaOptions.map((area) => (
                      <option key={area} value={area} />
                    ))}
                  </datalist>
                  <FieldError message={errors.area} />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Full address</label>
                  <Input
                    value={form.address}
                    onChange={updateField("address")}
                    className="h-12 rounded-2xl"
                    placeholder="Graphite India Road, Whitefield, Bengaluru"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.address)}
                  />
                  <FieldError message={errors.address} />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Description</label>
                  <textarea
                    value={form.description}
                    onChange={updateField("description")}
                    rows={4}
                    disabled={isBusy}
                    className={cn(
                      "w-full rounded-2xl border bg-background px-4 py-3 text-sm outline-none transition focus:border-ring focus:ring-4 focus:ring-ring/30",
                      errors.description ? "border-rose-300" : "border-input",
                    )}
                    placeholder="Describe the business, services, and what makes it useful."
                    aria-invalid={Boolean(errors.description)}
                  />
                  <FieldError message={errors.description} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Opening time</label>
                  <Input
                    type="time"
                    value={form.openingTime}
                    onChange={updateField("openingTime")}
                    className="h-12 rounded-2xl"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.openingTime)}
                  />
                  <FieldError message={errors.openingTime} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Closing time</label>
                  <Input
                    type="time"
                    value={form.closingTime}
                    onChange={updateField("closingTime")}
                    className="h-12 rounded-2xl"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.closingTime)}
                  />
                  <FieldError message={errors.closingTime} />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold">Business images</label>
                  <div
                    className={cn(
                      "rounded-[1.35rem] border bg-background p-4",
                      imageError ? "border-rose-300" : "border-input",
                    )}
                  >
                    <label className="flex w-full cursor-pointer flex-col items-start gap-3 sm:flex-row sm:items-center">
                      <div className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf6ff]">
                        <ImagePlus className="size-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground">
                          Upload up to {MAX_BUSINESS_IMAGES} images
                        </p>
                        <p className="text-xs leading-6 text-muted-foreground">
                          Use JPG, PNG, or WebP images up to{" "}
                          {formatFileSize(MAX_BUSINESS_IMAGE_SIZE_BYTES)} each. Avoid HEIC or Live
                          Photos so the listing works reliably on phones and desktop screens.
                        </p>
                      </div>
                      <span className="rounded-full border border-[#d8e8f3] bg-[#f9fcff] px-4 py-2 text-xs font-semibold text-foreground">
                        Choose files
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={BUSINESS_IMAGE_ACCEPT}
                        multiple
                        onChange={handleImageSelection}
                        className="sr-only"
                        disabled={isBusy}
                      />
                    </label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    The first image becomes the cover photo shown across Allmark.
                  </p>
                  <FieldError message={imageError ?? undefined} />
                </div>

                {selectedImages.length > 0 ? (
                  <div className="md:col-span-2">
                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {selectedImages.map((image, index) => (
                        <div
                          key={image.id}
                          className="overflow-hidden rounded-[1.25rem] border border-[#d8e8f3] bg-[#f9fcff]"
                        >
                          <div className="relative">
                            <img
                              src={image.previewUrl}
                              alt={`${form.name || "Business"} preview ${index + 1}`}
                              className="h-40 w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(image.id)}
                              disabled={isBusy}
                              className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full border border-white/70 bg-white/90 text-[#516b8a] shadow-sm transition hover:bg-white"
                              aria-label={`Remove ${image.file.name}`}
                            >
                              <X className="size-4" />
                            </button>
                            {index === 0 ? (
                              <span className="absolute left-3 top-3 rounded-full bg-[#10213a]/80 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-white">
                                Cover
                              </span>
                            ) : null}
                          </div>
                          <div className="flex items-center justify-between gap-3 px-4 py-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-foreground">
                                {image.file.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatFileSize(image.file.size)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveImage(image.id)}
                              disabled={isBusy}
                              className="text-xs font-semibold text-[#4b86f6] transition hover:text-[#355fae]"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="md:col-span-2 rounded-[1.25rem] border border-dashed border-[#d8e8f3] bg-[#f9fcff] px-4 py-5 text-sm text-muted-foreground">
                    Upload at least one business image to publish the listing. The first image will
                    be used as the main cover across Allmark.
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-semibold">Rating (optional)</label>
                  <Input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={updateField("rating")}
                    className="h-12 rounded-2xl"
                    placeholder="4.5"
                    disabled={isBusy}
                    aria-invalid={Boolean(errors.rating)}
                  />
                  <FieldError message={errors.rating} />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isBusy}
                className="mt-6 h-12 w-full rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-sm font-semibold text-white shadow-[0_16px_28px_-18px_rgba(75,135,246,0.58)] hover:brightness-[0.98]"
              >
                {isBusy ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    {selectedImages.length > 0
                      ? "Saving business and uploading images..."
                      : "Saving business..."}
                  </>
                ) : (
                  "Publish business"
                )}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
