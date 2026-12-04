import {
  categories,
  majorCityOptions,
  stateOptions,
  type Business,
  type BusinessPlanType,
  type BusinessStatus,
  type SearchFilters,
  type SortOption,
} from "./businesses";
import {
  buildBusinessStorageFileName,
  BUSINESS_IMAGE_FALLBACK_URL,
  getBusinessImageValidationError,
  MAX_BUSINESS_IMAGES,
} from "./business-images";
import {
  normalizeListingProfileType,
  normalizeListingSourceType,
  normalizeListingVerificationStatus,
} from "./listing-profiles";
import { getSupabaseClient } from "./supabase";
import { resolveCategoryValue } from "./category-taxonomy";

const BUSINESS_SELECT_COLUMNS =
  "id, name, slug, owner_id, profile_type, category, subcategory, state, city, area, address, phone, whatsapp, email, description, rating, image_url, opening_time, closing_time, skills, specialization, functional_area, industry, tags, experience_years, verification_status, source_type, imported_at, resume_title, contact_person, created_at, status, approved_at, rejected_at, rejection_reason, is_featured, plan_type";
const BUSINESS_IMAGE_SELECT_COLUMNS =
  "id, business_id, image_url, is_cover, created_at";
const BUSINESS_IMAGE_BUCKET = "business-images";
export { BUSINESS_IMAGE_ACCEPT } from "./business-images";
export {
  getBusinessImageValidationError,
  MAX_BUSINESS_IMAGES,
  MAX_BUSINESS_IMAGE_SIZE_BYTES,
} from "./business-images";

interface SupabaseBusinessRow {
  id: number;
  name: string | null;
  slug: string | null;
  owner_id?: string | null;
  profile_type?: string | null;
  category: string | null;
  subcategory?: string | null;
  state?: string | null;
  city: string | null;
  area: string | null;
  address: string | null;
  phone: string | null;
  whatsapp?: string | null;
  email?: string | null;
  description: string | null;
  rating: number | null;
  image_url: string | null;
  opening_time: string | null;
  closing_time: string | null;
  skills?: string[] | null;
  specialization?: string | null;
  functional_area?: string | null;
  industry?: string | null;
  tags?: string[] | null;
  experience_years?: number | null;
  verification_status?: string | null;
  source_type?: string | null;
  imported_at?: string | null;
  resume_title?: string | null;
  contact_person?: string | null;
  created_at: string | null;
  status: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  is_featured: boolean | null;
  plan_type: string | null;
}

interface SupabaseBusinessInsertRow {
  name: string;
  slug: string;
  owner_id?: string | null;
  profile_type?: string;
  category: string;
  subcategory?: string | null;
  state?: string | null;
  city: string;
  area: string;
  address: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  description: string;
  rating: number | null;
  image_url: string;
  opening_time: string;
  closing_time: string;
  skills?: string[];
  specialization?: string | null;
  functional_area?: string | null;
  industry?: string | null;
  tags?: string[];
  experience_years?: number | null;
  verification_status?: string;
  source_type?: string;
  imported_at?: string | null;
  resume_title?: string | null;
  contact_person?: string | null;
  status: BusinessStatus;
  approved_at: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  is_featured: boolean;
  plan_type: BusinessPlanType;
}

interface SupabaseBusinessUpdateRow {
  name?: string;
  profile_type?: string;
  category?: string;
  subcategory?: string | null;
  state?: string | null;
  city?: string;
  area?: string;
  address?: string;
  phone?: string;
  whatsapp?: string | null;
  email?: string | null;
  description?: string;
  opening_time?: string;
  closing_time?: string;
  skills?: string[];
  specialization?: string | null;
  functional_area?: string | null;
  industry?: string | null;
  tags?: string[];
  experience_years?: number | null;
  verification_status?: string;
  source_type?: string;
  imported_at?: string | null;
  resume_title?: string | null;
  contact_person?: string | null;
  status?: BusinessStatus;
  approved_at?: string | null;
  rejected_at?: string | null;
  rejection_reason?: string | null;
  is_featured?: boolean;
  image_url?: string;
  plan_type?: BusinessPlanType;
}

interface SupabaseBusinessImageRow {
  id: number | null;
  business_id: number | null;
  image_url: string | null;
  is_cover: boolean | null;
  created_at: string | null;
}

interface SupabaseBusinessImageInsertRow {
  business_id: number;
  image_url: string;
  is_cover: boolean;
}

export interface BusinessImageRecord {
  id: number;
  businessId: number;
  imageUrl: string;
  isCover: boolean;
  createdAt?: string;
}

export interface UploadedBusinessImage {
  imageUrl: string;
  isCover: boolean;
  storagePath: string;
}

export interface CreateBusinessInput {
  name: string;
  slug: string;
  ownerId?: string | null;
  profileType?: string | null;
  category: string;
  subcategory?: string | null;
  state?: string | null;
  city: string;
  area: string;
  address: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  description: string;
  openingTime: string;
  closingTime: string;
  imageUrl?: string;
  imageFiles?: File[];
  skills?: string[];
  specialization?: string | null;
  functionalArea?: string | null;
  industry?: string | null;
  tags?: string[];
  experienceYears?: number | null;
  verificationStatus?: string | null;
  sourceType?: string | null;
  importedAt?: string | null;
  resumeTitle?: string | null;
  contactPerson?: string | null;
  rating?: number | null;
  planType?: BusinessPlanType | null;
}

export interface UpdateOwnerBusinessInput {
  name: string;
  profileType?: string | null;
  category: string;
  subcategory?: string | null;
  state?: string | null;
  city: string;
  area: string;
  address: string;
  phone: string;
  whatsapp?: string | null;
  email?: string | null;
  description: string;
  openingTime: string;
  closingTime: string;
  skills?: string[];
  specialization?: string | null;
  functionalArea?: string | null;
  industry?: string | null;
  tags?: string[];
  experienceYears?: number | null;
}

export interface OwnedBusinessRecord extends Business {
  ownerId?: string | null;
  images: BusinessImageRecord[];
}

export interface AdminBusinessStats {
  totalBusinesses: number;
  pendingApprovals: number;
  approvedBusinesses: number;
  rejectedBusinesses: number;
  featuredBusinesses: number;
}

export interface AdminBusinessesPayload {
  businesses: Business[];
  stats: AdminBusinessStats;
}

export class BusinessSubmissionError extends Error {
  code:
    | "DUPLICATE_SLUG"
    | "INSERT_FAILED"
    | "IMAGE_UPLOAD_FAILED"
    | "INVALID_IMAGE_FILE";

  constructor(
    message: string,
    code:
      | "DUPLICATE_SLUG"
      | "INSERT_FAILED"
      | "IMAGE_UPLOAD_FAILED"
      | "INVALID_IMAGE_FILE",
  ) {
    super(message);
    this.name = "BusinessSubmissionError";
    this.code = code;
  }
}

const BUSINESS_SUBMISSION_ENDPOINT = "/api/businesses";
const PUBLIC_BUSINESS_STATUS: BusinessStatus = "APPROVED";
const DEFAULT_SUBMISSION_STATUS: BusinessStatus = "APPROVED";
const DEFAULT_PLAN_TYPE: BusinessPlanType = "FREE";
const FALLBACK_IMAGE = BUSINESS_IMAGE_FALLBACK_URL;

const DEFAULT_OPENING_TIME = "9:00 AM";
const DEFAULT_CLOSING_TIME = "6:00 PM";
const CITY_CANONICAL_MAP: Record<string, string> = {
  bangalore: "Bengaluru",
  bengaluru: "Bengaluru",
};
const categoryServiceFallbacks: Record<string, string[]> = {
  accommodation: ["Booking Support", "Stay Planning", "Check-in Help", "Guest Assistance"],
  "automobiles & two wheelers": [
    "Service Booking",
    "Diagnostics",
    "Pickup Support",
    "Customer Assistance",
  ],
  "beauty, fitness & sports": [
    "Appointments",
    "Consultation",
    "Packages",
    "Customer Support",
  ],
  education: ["Enquiry Support", "Admissions", "Mentoring", "Scheduling"],
  "food & restaurants": ["Dine-in", "Takeaway", "Reservations", "Family Seating"],
  "health & medical": ["Consultation", "Appointments", "Follow-up Care", "Patient Support"],
  "home services": ["Site Visits", "Service Booking", "Estimates", "Customer Support"],
  "loans & finance": ["Quick Response", "Application Support", "Documentation", "Consultation"],
  "real estate": ["Site Visits", "Property Guidance", "Verified Contacts", "Consultation"],
};

function normalizeText(value: string | null | undefined, fallback: string) {
  const nextValue = value?.trim();
  return nextValue && nextValue.length > 0 ? nextValue : fallback;
}

function normalizeCityLabel(value: string | null | undefined, fallback: string) {
  const nextValue = value?.trim();

  if (!nextValue) {
    return fallback;
  }

  return CITY_CANONICAL_MAP[nextValue.toLowerCase()] ?? nextValue;
}

function normalizeBusinessStatus(value: string | null | undefined): BusinessStatus {
  switch (value?.trim().toUpperCase()) {
    case "PENDING":
      return "PENDING";
    case "REJECTED":
      return "REJECTED";
    case "APPROVED":
    default:
      return "APPROVED";
  }
}

function normalizePlanType(value: string | null | undefined): BusinessPlanType {
  switch (value?.trim().toUpperCase()) {
    case "BASIC":
      return "BASIC";
    case "PREMIUM":
      return "PREMIUM";
    case "FREE":
    default:
      return "FREE";
  }
}

function isBusinessSubmissionErrorCode(
  value: unknown,
): value is BusinessSubmissionError["code"] {
  return (
    value === "DUPLICATE_SLUG" ||
    value === "INSERT_FAILED" ||
    value === "IMAGE_UPLOAD_FAILED" ||
    value === "INVALID_IMAGE_FILE"
  );
}

function isLikelySupabasePermissionError(error: unknown) {
  const details = extractSupabaseErrorDetails(error);
  const message = [details.message, details.details, details.hint]
    .filter((value): value is string => Boolean(value))
    .join(" ")
    .toLowerCase();

  return (
    details.code === "42501" ||
    details.status === 401 ||
    details.status === 403 ||
    message.includes("permission denied") ||
    message.includes("row-level security") ||
    message.includes("violates row-level security") ||
    message.includes("not allowed")
  );
}

function extractMissingColumnName(error: unknown) {
  const details = extractSupabaseErrorDetails(error);
  const message = [details.message, details.details, details.hint]
    .filter((value): value is string => Boolean(value))
    .join(" ");

  const match = message.match(/could not find the ['"]([^'"]+)['"] column/i);

  if (match?.[1]) {
    return match[1].toLowerCase();
  }

  const lowered = message.toLowerCase();

  if (
    lowered.includes("schema cache") ||
    lowered.includes("does not exist") ||
    lowered.includes("column")
  ) {
    const columnMatch = lowered.match(/['"]([a-z_]+)['"]/);
    return columnMatch?.[1] ?? null;
  }

  return null;
}

function appendPreservedImportField(description: string, label: string, value: unknown) {
  if (value === null || value === undefined) {
    return description;
  }

  if (Array.isArray(value)) {
    const joined = value
      .map((item) => String(item).trim())
      .filter(Boolean)
      .join(", ");

    if (!joined) {
      return description;
    }

    const line = `${label}: ${joined}`;
    return description.trim() ? `${description.trim()}\n${line}` : line;
  }

  const text = String(value).trim();

  if (!text) {
    return description;
  }

  const line = `${label}: ${text}`;
  return description.trim() ? `${description.trim()}\n${line}` : line;
}

const PRESERVE_FIELDS_ON_STRIP: Record<string, string> = {
  contact_person: "Contact person",
  resume_title: "Resume title",
  specialization: "Specialization",
  functional_area: "Functional area",
  industry: "Industry",
  experience_years: "Experience (years)",
  skills: "Skills",
  tags: "Tags",
  whatsapp: "WhatsApp",
  email: "Email",
  state: "State",
  profile_type: "Profile type",
  verification_status: "Verification",
  source_type: "Source",
  imported_at: "Imported at",
};

function preserveStrippedColumnInPayload(
  payload: Record<string, unknown>,
  column: string,
  removedValue: unknown,
) {
  const label = PRESERVE_FIELDS_ON_STRIP[column];

  if (!label || removedValue === null || removedValue === undefined) {
    return;
  }

  payload.description = appendPreservedImportField(
    typeof payload.description === "string" ? payload.description : "",
    label,
    removedValue,
  );
}

async function mutateBusinessRowWithSchemaFallback<
  T extends Record<string, unknown>,
>({
  initialPayload,
  mutate,
}: {
  initialPayload: T;
  mutate: (payload: T) => Promise<{ data: unknown; error: unknown }>;
}) {
  let current: Record<string, unknown> = { ...initialPayload };
  const maxAttempts = 24;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const result = await mutate(current as T);

    if (!result.error) {
      return result;
    }

    const missingColumn = extractMissingColumnName(result.error);

    if (!missingColumn || !(missingColumn in current)) {
      return result;
    }

    const removedValue = current[missingColumn];
    preserveStrippedColumnInPayload(current, missingColumn, removedValue);
    const { [missingColumn]: _removed, ...nextPayload } = current;
    current = nextPayload;
  }

  return mutate(current as T);
}

async function mutateBusinessRowsWithSchemaFallback<
  T extends Record<string, unknown>,
>({
  initialRows,
  mutate,
}: {
  initialRows: T[];
  mutate: (rows: T[]) => Promise<{ data: unknown; error: unknown }>;
}) {
  let current = initialRows.map((row) => ({ ...row })) as Array<Record<string, unknown>>;
  const maxAttempts = 24;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const result = await mutate(current as T[]);

    if (!result.error) {
      return result;
    }

    const missingColumn = extractMissingColumnName(result.error);

    if (!missingColumn || !current.some((row) => missingColumn in row)) {
      return result;
    }

    current = current.map((row) => {
      if (!(missingColumn in row)) {
        return row;
      }

      const removedValue = row[missingColumn];
      preserveStrippedColumnInPayload(row, missingColumn, removedValue);
      const { [missingColumn]: _removed, ...nextRow } = row;
      return nextRow;
    });
  }

  return mutate(current as T[]);
}

function extractSupabaseErrorDetails(error: unknown) {
  if (error instanceof Error) {
    const baseError = error as Error & {
      code?: string;
      details?: string;
      hint?: string;
      status?: number;
    };

    return {
      name: baseError.name,
      message: baseError.message,
      code: baseError.code,
      details: baseError.details,
      hint: baseError.hint,
      status: baseError.status,
      stack: baseError.stack,
    };
  }

  if (typeof error === "object" && error !== null) {
    const value = error as Record<string, unknown>;

    return {
      name: typeof value.name === "string" ? value.name : undefined,
      message: typeof value.message === "string" ? value.message : undefined,
      code: typeof value.code === "string" ? value.code : undefined,
      details: typeof value.details === "string" ? value.details : undefined,
      hint: typeof value.hint === "string" ? value.hint : undefined,
      status: typeof value.status === "number" ? value.status : undefined,
      error: value,
    };
  }

  return {
    message: typeof error === "string" ? error : "Unknown Supabase error",
    error,
  };
}

function formatSupabaseErrorMessage(error: unknown) {
  const details = extractSupabaseErrorDetails(error);
  const parts = [details.message, details.details, details.hint].filter(
    (value): value is string => Boolean(value),
  );

  if (parts.length === 0) {
    return "Unknown Supabase error.";
  }

  return parts.join(" ");
}

function logSupabaseError(context: string, error: unknown, details?: Record<string, unknown>) {
  console.error(`[supabase-businesses] ${context}`, {
    details,
    error: extractSupabaseErrorDetails(error),
  });
}

function buildBusinessSubmissionFormData(input: CreateBusinessInput) {
  const formData = new FormData();

  formData.set("name", input.name);
  formData.set("slug", input.slug);
  formData.set("category", input.category);

  if (input.subcategory) {
    formData.set("subcategory", input.subcategory);
  }

  formData.set("city", input.city);
  formData.set("area", input.area);
  formData.set("address", input.address);
  formData.set("phone", input.phone);
  formData.set("description", input.description);
  formData.set("openingTime", input.openingTime);
  formData.set("closingTime", input.closingTime);

  if (input.imageUrl) {
    formData.set("imageUrl", input.imageUrl);
  }

  if (typeof input.rating === "number") {
    formData.set("rating", String(input.rating));
  }

  if (input.planType) {
    formData.set("planType", input.planType);
  }

  for (const imageFile of input.imageFiles ?? []) {
    formData.append("imageFiles", imageFile);
  }

  return formData;
}

async function submitBusinessViaApi(input: CreateBusinessInput) {
  try {
    const response = await fetch(BUSINESS_SUBMISSION_ENDPOINT, {
      method: "POST",
      body: buildBusinessSubmissionFormData(input),
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          business?: Business;
          code?: unknown;
          message?: unknown;
        }
      | null;

    if (!response.ok) {
      const code = isBusinessSubmissionErrorCode(payload?.code)
        ? payload.code
        : "INSERT_FAILED";
      const message =
        typeof payload?.message === "string" && payload.message.trim().length > 0
          ? payload.message
          : "We couldn't submit this business right now. Please try again.";

      throw new BusinessSubmissionError(message, code);
    }

    if (!payload?.business) {
      throw new BusinessSubmissionError(
        "The business submission service did not return the created business.",
        "INSERT_FAILED",
      );
    }

    return payload.business;
  } catch (error) {
    if (error instanceof BusinessSubmissionError) {
      throw error;
    }

    throw new BusinessSubmissionError(
      "We couldn't reach the business submission service right now. Please try again.",
      "INSERT_FAILED",
    );
  }
}

async function fetchBusinessesViaApi() {
  try {
    const response = await fetch(BUSINESS_SUBMISSION_ENDPOINT, {
      method: "GET",
      cache: "no-store",
    });

    const payload = (await response.json().catch(() => null)) as
      | {
          businesses?: Business[];
          message?: unknown;
        }
      | null;

    if (!response.ok) {
      throw new Error(
        typeof payload?.message === "string" && payload.message.trim().length > 0
          ? payload.message
          : "We couldn't load live businesses right now. Please try again shortly.",
      );
    }

    return Array.isArray(payload?.businesses) ? payload.businesses : [];
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error("We couldn't load live businesses right now. Please try again shortly.");
  }
}

function normalizeValue(value: string) {
  return value.trim();
}

function normalizeOptionalValue(value?: string | null) {
  return value?.trim() ?? "";
}

function normalizeOptionalArray(values?: string[] | null) {
  if (!Array.isArray(values)) {
    return [];
  }

  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

export function generateBusinessSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function toDisplayTime(value: string | null | undefined, fallback: string) {
  const rawValue = value?.trim();

  if (!rawValue) {
    return fallback;
  }

  const meridiemMatch = rawValue.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);

  if (meridiemMatch) {
    const [, hours, minutes, meridiem] = meridiemMatch;
    return `${Number(hours)}:${minutes} ${meridiem.toUpperCase()}`;
  }

  const twentyFourHourMatch = rawValue.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

  if (!twentyFourHourMatch) {
    return fallback;
  }

  const [, rawHours, minutes] = twentyFourHourMatch;
  const hours = Number(rawHours);
  const meridiem = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;

  return `${displayHours}:${minutes} ${meridiem}`;
}

function createFallbackServices(
  category: string,
  subcategory: string | null | undefined,
  city: string,
  area: string,
) {
  const categoryKey = category.trim().toLowerCase();
  const baseServices = categoryServiceFallbacks[categoryKey] ?? [
    "Verified Listing",
    subcategory || category,
    city,
    area,
  ];

  return [...new Set([subcategory, ...baseServices].filter(Boolean))].slice(0, 4) as string[];
}

function mapBusinessImageRow(row: SupabaseBusinessImageRow): BusinessImageRecord {
  const id =
    typeof row.id === "number"
      ? row.id
      : Number.isFinite(Number(row.id))
        ? Number(row.id)
        : 0;
  const businessId =
    typeof row.business_id === "number"
      ? row.business_id
      : Number.isFinite(Number(row.business_id))
        ? Number(row.business_id)
        : 0;

  return {
    id,
    businessId,
    imageUrl: normalizeText(row.image_url, FALLBACK_IMAGE),
    isCover: Boolean(row.is_cover),
    createdAt: row.created_at ?? undefined,
  };
}

function applyGalleryToBusiness(
  business: Business,
  images: Array<Pick<BusinessImageRecord, "imageUrl" | "isCover">>,
) {
  if (images.length === 0) {
    return business;
  }

  const orderedImages = images
    .slice()
    .sort((left, right) => Number(right.isCover) - Number(left.isCover));
  const gallery = orderedImages.map((image) => image.imageUrl);

  return {
    ...business,
    imageUrl: gallery[0] ?? business.imageUrl,
    gallery,
  };
}

function buildOwnedBusinessRecord(
  business: Business,
  images: BusinessImageRecord[] = [],
): OwnedBusinessRecord {
  const hydratedBusiness = images.length > 0 ? applyGalleryToBusiness(business, images) : business;

  return {
    ...hydratedBusiness,
    ownerId: business.ownerId ?? null,
    images,
  };
}

function mapBusinessRow(row: SupabaseBusinessRow): Business {
  const id =
    typeof row.id === "number"
      ? row.id
      : Number.isFinite(Number(row.id))
        ? Number(row.id)
        : 0;
  const name = normalizeText(row.name, "Untitled Business");
  const slug = normalizeText(row.slug, name.toLowerCase().replace(/\s+/g, "-"));
  const resolvedCategory = resolveCategoryValue(row.category, row.subcategory);
  const category = resolvedCategory.category;
  const subcategory = resolvedCategory.subcategory;
  const city = normalizeCityLabel(row.city, "Unknown City");
  const state = normalizeOptionalValue(row.state) || null;
  const area = normalizeText(row.area, "Unknown Area");
  const address = normalizeText(row.address, "Address not available");
  const rating =
    typeof row.rating === "number"
      ? row.rating
      : Number.isFinite(Number(row.rating))
        ? Number(row.rating)
        : 0;
  const skills = normalizeOptionalArray(row.skills);
  const tags = normalizeOptionalArray(row.tags);
  const services = skills.length > 0 ? skills : createFallbackServices(category, subcategory, city, area);

  return {
    id,
    name,
    slug,
    ownerId: row.owner_id ?? null,
    profileType: normalizeListingProfileType(row.profile_type),
    category,
    subcategory,
    state,
    city,
    area,
    address,
    phone: normalizeText(row.phone, "Phone not available"),
    whatsapp: normalizeOptionalValue(row.whatsapp) || normalizeText(row.phone, "Phone not available"),
    email: normalizeOptionalValue(row.email) || null,
    description: normalizeText(
      row.description,
      "Trusted local business listed on Allmark and ready for customer enquiries.",
    ),
    rating,
    imageUrl: normalizeText(row.image_url, FALLBACK_IMAGE),
    openingTime: toDisplayTime(row.opening_time, DEFAULT_OPENING_TIME),
    closingTime: toDisplayTime(row.closing_time, DEFAULT_CLOSING_TIME),
    services,
    skills,
    specialization: normalizeOptionalValue(row.specialization) || null,
    functionalArea: normalizeOptionalValue(row.functional_area) || null,
    industry: normalizeOptionalValue(row.industry) || null,
    tags,
    experienceYears:
      typeof row.experience_years === "number"
        ? row.experience_years
        : Number.isFinite(Number(row.experience_years))
          ? Number(row.experience_years)
          : null,
    verificationStatus: normalizeListingVerificationStatus(row.verification_status),
    sourceType: normalizeListingSourceType(row.source_type),
    importedAt: row.imported_at ?? null,
    resumeTitle: normalizeOptionalValue(row.resume_title) || null,
    contactPerson: normalizeOptionalValue(row.contact_person) || null,
    gallery: [normalizeText(row.image_url, FALLBACK_IMAGE)],
    createdAt: row.created_at ?? undefined,
    featured: Boolean(row.is_featured),
    status: normalizeBusinessStatus(row.status),
    approvedAt: row.approved_at ?? undefined,
    rejectedAt: row.rejected_at ?? undefined,
    rejectionReason: row.rejection_reason ?? null,
    planType: normalizePlanType(row.plan_type),
  };
}

async function selectBusinesses({
  includeAllStatuses = false,
  maxRows,
}: {
  includeAllStatuses?: boolean;
  maxRows?: number;
} = {}) {
  try {
    const supabase = getSupabaseClient();
    const rowLimit =
      typeof maxRows === "number" && Number.isFinite(maxRows)
        ? Math.max(1, Math.floor(maxRows))
        : null;
    const pageSize = rowLimit ? Math.min(200, rowLimit) : 200;
    let lastId: number | null = null;
    const rows: SupabaseBusinessRow[] = [];

    for (let from = 0; ; from += pageSize) {
      const remainingRows = rowLimit ? rowLimit - rows.length : pageSize;
      if (remainingRows <= 0) {
        break;
      }
      const nextPageSize = rowLimit ? Math.min(pageSize, remainingRows) : pageSize;
      let query = supabase
        .from("businesses")
        .select(BUSINESS_SELECT_COLUMNS);

      if (rowLimit) {
        query = query
          .order("rating", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false, nullsFirst: false })
          .order("id", { ascending: true })
          .range(from, from + nextPageSize - 1);
      } else {
        // Walk the primary-key index; deep offsets repeatedly sort and skip rows.
        query = query.order("id", { ascending: true }).limit(nextPageSize);
        if (lastId !== null) query = query.gt("id", lastId);
      }

      if (!includeAllStatuses) {
        query = query.eq("status", PUBLIC_BUSINESS_STATUS);
      }

      const { data, error } = await query;

      if (error) {
        logSupabaseError("selectBusinesses query failed", error, {
          table: "businesses",
          columns: BUSINESS_SELECT_COLUMNS,
          includeAllStatuses,
          from,
          to: from + nextPageSize - 1,
        });
        throw new Error(error.message);
      }

      const batchRows = (data ?? []) as SupabaseBusinessRow[];
      rows.push(...batchRows);
      if (!rowLimit && batchRows.length) lastId = batchRows[batchRows.length - 1].id;

      if (batchRows.length < nextPageSize || (rowLimit && rows.length >= rowLimit)) {
        break;
      }
    }

    console.info("[supabase-businesses] selectBusinesses succeeded", {
      rowCount: rows.length,
      slugs: rows.slice(0, 5).map((row) => row.slug),
    });

    if (!rowLimit) {
      rows.sort((a, b) =>
        (b.rating ?? -Infinity) - (a.rating ?? -Infinity) ||
        (Date.parse(b.created_at ?? "") || 0) - (Date.parse(a.created_at ?? "") || 0) ||
        a.id - b.id);
    }
    return rows;
  } catch (error) {
    logSupabaseError("selectBusinesses threw", error);
    throw error instanceof Error
      ? error
      : new Error("Unknown error while loading businesses from Supabase.");
  }
}

export async function fetchBusinessesFromSupabase(options?: { maxRows?: number }) {
  if (typeof window !== "undefined") {
    return fetchBusinessesViaApi();
  }

  const rows = await selectBusinesses({ maxRows: options?.maxRows });
  return rows.map(mapBusinessRow);
}

export async function fetchAdminBusinessesFromSupabase() {
  const rows = await selectBusinesses({ includeAllStatuses: true });
  return rows.map(mapBusinessRow);
}

function escapeSearchTerm(value: string) {
  return value.trim().replace(/[%_]/g, "\\$&");
}

function tokenizeSearchTerm(value: string | null | undefined) {
  return (value ?? "")
    .toLowerCase()
    .replace(/[^\w\s]+/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .slice(0, 8);
}

function applySortToBusinessQuery<T extends { order: (...args: unknown[]) => T }>(
  query: T,
  sort: SortOption | undefined,
) {
  if (sort === "name") {
    return query.order("name", { ascending: true });
  }

  if (sort === "newest") {
    return query.order("created_at", { ascending: false, nullsFirst: false });
  }

  return query
    .order("is_featured", { ascending: false, nullsFirst: false })
    .order("rating", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false, nullsFirst: false });
}

function applyBusinessSearchFilters<T extends {
  eq: (...args: unknown[]) => T;
  gte: (...args: unknown[]) => T;
  ilike: (...args: unknown[]) => T;
  or: (...args: unknown[]) => T;
  contains: (...args: unknown[]) => T;
}>(
  query: T,
  filters: SearchFilters,
) {
  let nextQuery = query.eq("status", PUBLIC_BUSINESS_STATUS);
  const textQuery = filters.query || filters.keyword || "";

  for (const token of tokenizeSearchTerm(textQuery)) {
    const term = `%${escapeSearchTerm(token)}%`;
    nextQuery = nextQuery.or(
      [
        `name.ilike.${term}`,
        `category.ilike.${term}`,
        `subcategory.ilike.${term}`,
        `city.ilike.${term}`,
        `area.ilike.${term}`,
        `state.ilike.${term}`,
        `description.ilike.${term}`,
        `specialization.ilike.${term}`,
        `functional_area.ilike.${term}`,
        `industry.ilike.${term}`,
        `resume_title.ilike.${term}`,
      ].join(","),
    );
  }

  if (filters.state?.trim()) {
    nextQuery = nextQuery.ilike("state", filters.state.trim());
  }

  if (filters.city?.trim()) {
    nextQuery = nextQuery.ilike("city", filters.city.trim());
  }

  if (filters.area?.trim()) {
    nextQuery = nextQuery.ilike("area", filters.area.trim());
  }

  if (filters.location?.trim()) {
    for (const token of tokenizeSearchTerm(filters.location)) {
      const term = `%${escapeSearchTerm(token)}%`;
      nextQuery = nextQuery.or(
        [`state.ilike.${term}`, `city.ilike.${term}`, `area.ilike.${term}`, `address.ilike.${term}`].join(","),
      );
    }
  }

  if (filters.category?.trim()) {
    nextQuery = nextQuery.ilike("category", filters.category.trim());
  }

  if (filters.subcategory?.trim()) {
    nextQuery = nextQuery.ilike("subcategory", filters.subcategory.trim());
  }

  if (filters.profileType?.trim()) {
    nextQuery = nextQuery.eq("profile_type", filters.profileType.trim().toUpperCase());
  }

  if (typeof filters.rating === "number" && filters.rating > 0) {
    nextQuery = nextQuery.gte("rating", filters.rating);
  }

  if (filters.topRated) {
    nextQuery = nextQuery.gte("rating", 4.5);
  }

  for (const skill of filters.skills ?? []) {
    if (skill.trim()) {
      nextQuery = nextQuery.contains("skills", [skill.trim()]);
    }
  }

  for (const tag of filters.tags ?? []) {
    if (tag.trim()) {
      nextQuery = nextQuery.contains("tags", [tag.trim()]);
    }
  }

  if (filters.verified) {
    nextQuery = nextQuery.eq("verification_status", "VERIFIED");
  }

  return nextQuery;
}

export interface SearchBusinessesPage {
  items: Business[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
  facets: {
    states: string[];
    cities: string[];
    areas: string[];
    categories: string[];
    subcategories: string[];
    profileTypes: string[];
  };
}

export async function searchBusinessesInSupabase({
  filters,
  page = 1,
  pageSize = 25,
}: {
  filters: SearchFilters;
  page?: number;
  pageSize?: number;
}): Promise<SearchBusinessesPage> {
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
  const from = (safePage - 1) * safePageSize;
  const to = from + safePageSize - 1;
  const supabase = getSupabaseClient();

  let query = supabase
    .from("businesses")
    .select(BUSINESS_SELECT_COLUMNS, { count: "exact" });

  query = applyBusinessSearchFilters(query, filters);
  query = applySortToBusinessQuery(query, filters.sort);

  const { data, error, count } = await query.range(from, to);

  if (error) {
    logSupabaseError("searchBusinessesInSupabase failed", error, { filters, from, to });
    throw new Error(error.message);
  }

  const items = ((data ?? []) as SupabaseBusinessRow[]).map(mapBusinessRow);
  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));

  return {
    items,
    pagination: {
      page: Math.min(safePage, totalPages),
      pageSize: safePageSize,
      total,
      totalPages,
      hasPreviousPage: safePage > 1,
      hasNextPage: safePage < totalPages,
    },
    facets: {
      states: stateOptions,
      cities: [...new Set([...majorCityOptions, ...items.map((business) => business.city).filter(Boolean)])].sort(),
      areas: [...new Set(items.map((business) => business.area).filter(Boolean))].sort(),
      categories,
      subcategories: [...new Set(items.map((business) => business.subcategory).filter(Boolean) as string[])].sort(),
      profileTypes: [
        "BUSINESS",
        "SERVICE",
        "FREELANCER",
        "CONSULTANT",
        "ENGINEER",
        "NGO",
        "REAL_ESTATE_AGENT",
        "EDUCATION_PROVIDER",
        "CONTRACTOR",
        "AGENCY",
      ],
    },
  };
}

export async function fetchBusinessesForDuplicateCheck({
  slugs,
  phones,
  emails,
}: {
  slugs: string[];
  phones: string[];
  emails: string[];
}) {
  const supabase = getSupabaseClient();
  const orParts = [
    slugs.length > 0 ? `slug.in.(${slugs.map((slug) => `"${slug.replace(/"/g, '\\"')}"`).join(",")})` : "",
    phones.length > 0 ? `phone.in.(${phones.map((phone) => `"${phone.replace(/"/g, '\\"')}"`).join(",")})` : "",
    emails.length > 0 ? `email.in.(${emails.map((email) => `"${email.replace(/"/g, '\\"')}"`).join(",")})` : "",
  ].filter(Boolean);

  if (orParts.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT_COLUMNS)
    .or(orParts.join(","))
    .limit(1000);

  if (error) {
    logSupabaseError("fetchBusinessesForDuplicateCheck failed", error);
    throw new Error(error.message);
  }

  return ((data ?? []) as SupabaseBusinessRow[]).map(mapBusinessRow);
}

async function selectBusinessBySlug(
  slug: string,
  {
    includeAllStatuses = false,
  }: {
    includeAllStatuses?: boolean;
  } = {},
) {
  const supabase = getSupabaseClient();
  let query = supabase
    .from("businesses")
    .select(BUSINESS_SELECT_COLUMNS)
    .eq("slug", slug);

  if (!includeAllStatuses) {
    query = query.eq("status", PUBLIC_BUSINESS_STATUS);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    logSupabaseError("selectBusinessBySlug query failed", error, {
      slug,
      includeAllStatuses,
    });
    throw new Error(error.message);
  }

  return data as SupabaseBusinessRow | null;
}

async function selectBusinessById(id: number) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT_COLUMNS)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    logSupabaseError("selectBusinessById query failed", error, { id });
    throw new Error(error.message);
  }

  return data as SupabaseBusinessRow | null;
}

async function selectBusinessesByOwnerId(ownerId: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT_COLUMNS)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false, nullsFirst: false });

  if (error) {
    logSupabaseError("selectBusinessesByOwnerId query failed", error, { ownerId });
    throw new Error(error.message);
  }

  return (data ?? []) as SupabaseBusinessRow[];
}

async function selectOwnedBusinessById(ownerId: string, id: number) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT_COLUMNS)
    .eq("id", id)
    .eq("owner_id", ownerId)
    .maybeSingle();

  if (error) {
    logSupabaseError("selectOwnedBusinessById query failed", error, { ownerId, id });
    throw new Error(error.message);
  }

  return data as SupabaseBusinessRow | null;
}

export async function getBusinessImages(businessId: number) {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("business_images")
      .select(BUSINESS_IMAGE_SELECT_COLUMNS)
      .eq("business_id", businessId)
      .order("is_cover", { ascending: false })
      .order("created_at", { ascending: true, nullsFirst: false });

    if (error) {
      logSupabaseError("getBusinessImages query failed", error, { businessId });
      throw new Error(error.message);
    }

    return ((data ?? []) as SupabaseBusinessImageRow[]).map(mapBusinessImageRow);
  } catch (error) {
    logSupabaseError("getBusinessImages threw", error, { businessId });
    throw error instanceof Error
      ? error
      : new Error(`Unknown error while loading business images for business ${businessId}.`);
  }
}

async function selectBusinessImageById(businessId: number, imageId: number) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("business_images")
    .select(BUSINESS_IMAGE_SELECT_COLUMNS)
    .eq("business_id", businessId)
    .eq("id", imageId)
    .maybeSingle();

  if (error) {
    logSupabaseError("selectBusinessImageById query failed", error, {
      businessId,
      imageId,
    });
    throw new Error(error.message);
  }

  return data as SupabaseBusinessImageRow | null;
}

async function hydrateBusinessGallery(business: Business, context: string) {
  try {
    const galleryImages = await getBusinessImages(business.id);
    return applyGalleryToBusiness(business, galleryImages);
  } catch (error) {
    logSupabaseError(`${context} gallery fallback failed`, error, {
      businessId: business.id,
      slug: business.slug,
    });
    return business;
  }
}

async function hydrateOwnedBusinessGallery(business: Business, context: string) {
  try {
    const galleryImages = await getBusinessImages(business.id);
    return buildOwnedBusinessRecord(business, galleryImages);
  } catch (error) {
    logSupabaseError(`${context} gallery fallback failed`, error, {
      businessId: business.id,
      slug: business.slug,
    });
    return buildOwnedBusinessRecord(business, []);
  }
}

async function removeBusinessStorageFiles(storagePaths: string[]) {
  if (storagePaths.length === 0) {
    return;
  }

  const supabase = getSupabaseClient();
  const { error } = await supabase.storage
    .from(BUSINESS_IMAGE_BUCKET)
    .remove(storagePaths);

  if (error) {
    logSupabaseError("removeBusinessStorageFiles failed", error, { storagePaths });
  }
}

async function rollbackCreatedBusiness(businessId: number, storagePaths: string[] = []) {
  const supabase = getSupabaseClient();

  if (storagePaths.length > 0) {
    await removeBusinessStorageFiles(storagePaths);
  }

  const { error: imageDeleteError } = await supabase
    .from("business_images")
    .delete()
    .eq("business_id", businessId);

  if (imageDeleteError) {
    logSupabaseError("rollbackCreatedBusiness image cleanup failed", imageDeleteError, {
      businessId,
    });
  }

  const { error: businessDeleteError } = await supabase
    .from("businesses")
    .delete()
    .eq("id", businessId);

  if (businessDeleteError) {
    logSupabaseError("rollbackCreatedBusiness business cleanup failed", businessDeleteError, {
      businessId,
    });
  }
}

export async function uploadBusinessImages({
  businessId,
  slug,
  files,
  firstImageIsCover = true,
}: {
  businessId: number;
  slug: string;
  files: File[];
  firstImageIsCover?: boolean;
}) {
  if (files.length === 0) {
    return [];
  }

  const validationError = getBusinessImageValidationError({
    files,
    requireAtLeastOne: false,
  });

  if (validationError) {
    throw new BusinessSubmissionError(validationError, "INVALID_IMAGE_FILE");
  }

  const supabase = getSupabaseClient();
  const uploadedImages: UploadedBusinessImage[] = [];

  try {
    for (const [index, file] of files.entries()) {
      const timestamp = Date.now() + index;
      const fileName = buildBusinessStorageFileName(file.name, file.type);
      const storagePath = `businesses/${slug}/${timestamp}-${fileName}`;

      const { error } = await supabase.storage
        .from(BUSINESS_IMAGE_BUCKET)
        .upload(storagePath, file, {
          cacheControl: "3600",
          contentType: file.type || undefined,
          upsert: false,
        });

      if (error) {
        logSupabaseError("uploadBusinessImages storage upload failed", error, {
          businessId,
          slug,
          storagePath,
          fileName: file.name,
        });

        if (isLikelySupabasePermissionError(error)) {
          throw new BusinessSubmissionError(
            "Supabase blocked the image upload. Add a storage insert policy for the `business-images` bucket or set `SUPABASE_SERVICE_ROLE_KEY` in the root `.env.local` so the server route can upload securely.",
            "IMAGE_UPLOAD_FAILED",
          );
        }

        throw new BusinessSubmissionError(
          "We couldn't upload the business images right now. Please try again.",
          "IMAGE_UPLOAD_FAILED",
        );
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(BUSINESS_IMAGE_BUCKET).getPublicUrl(storagePath);

      uploadedImages.push({
        imageUrl: publicUrl,
        isCover: firstImageIsCover && index === 0,
        storagePath,
      });
    }

    const imageRows: SupabaseBusinessImageInsertRow[] = uploadedImages.map((image) => ({
      business_id: businessId,
      image_url: image.imageUrl,
      is_cover: image.isCover,
    }));

    const { error } = await supabase.from("business_images").insert(imageRows);

    if (error) {
      logSupabaseError("uploadBusinessImages gallery insert failed", error, {
        businessId,
        slug,
        imageCount: uploadedImages.length,
      });

      if (isLikelySupabasePermissionError(error)) {
        throw new BusinessSubmissionError(
          "Supabase blocked the image gallery insert. Add an insert policy for the `business_images` table or set `SUPABASE_SERVICE_ROLE_KEY` in the root `.env.local` so the server route can save gallery records securely.",
          "IMAGE_UPLOAD_FAILED",
        );
      }

      throw new BusinessSubmissionError(
        "We couldn't save the business gallery right now. Please try again.",
        "IMAGE_UPLOAD_FAILED",
      );
    }

    console.info("[supabase-businesses] uploadBusinessImages succeeded", {
      businessId,
      slug,
      imageCount: uploadedImages.length,
    });

    return uploadedImages;
  } catch (error) {
    await removeBusinessStorageFiles(uploadedImages.map((image) => image.storagePath));

    throw error instanceof BusinessSubmissionError
      ? error
      : new BusinessSubmissionError(
          "We couldn't upload the business images right now. Please try again.",
          "IMAGE_UPLOAD_FAILED",
        );
  }
}

export async function fetchBusinessBySlug(slug: string) {
  try {
    const data = await selectBusinessBySlug(slug);

    if (!data) {
      return null;
    }

    const business = mapBusinessRow(data as SupabaseBusinessRow);
    return hydrateBusinessGallery(business, "fetchBusinessBySlug");
  } catch (error) {
    logSupabaseError("fetchBusinessBySlug threw", error, { slug });
    throw error instanceof Error
      ? error
      : new Error(`Unknown error while loading business slug "${slug}".`);
  }
}

export async function fetchAdminBusinessById(id: number) {
  try {
    const data = await selectBusinessById(id);

    if (!data) {
      return null;
    }

    const business = mapBusinessRow(data as SupabaseBusinessRow);
    return hydrateBusinessGallery(business, "fetchAdminBusinessById");
  } catch (error) {
    logSupabaseError("fetchAdminBusinessById threw", error, { id });
    throw error instanceof Error
      ? error
      : new Error(`Unknown error while loading admin business ${id}.`);
  }
}

export async function fetchOwnerBusinessesFromSupabase(ownerId: string) {
  const rows = await selectBusinessesByOwnerId(ownerId);
  return Promise.all(
    rows.map((row) => hydrateOwnedBusinessGallery(mapBusinessRow(row), "fetchOwnerBusinessesFromSupabase")),
  );
}

export async function fetchOwnerBusinessByIdFromSupabase(ownerId: string, id: number) {
  try {
    const data = await selectOwnedBusinessById(ownerId, id);

    if (!data) {
      return null;
    }

    return hydrateOwnedBusinessGallery(
      mapBusinessRow(data),
      "fetchOwnerBusinessByIdFromSupabase",
    );
  } catch (error) {
    logSupabaseError("fetchOwnerBusinessByIdFromSupabase threw", error, { ownerId, id });
    throw error instanceof Error
      ? error
      : new Error(`Unknown error while loading owner business ${id}.`);
  }
}

export function createAdminBusinessStats(businesses: Business[]): AdminBusinessStats {
  return {
    totalBusinesses: businesses.length,
    pendingApprovals: businesses.filter((business) => business.status === "PENDING").length,
    approvedBusinesses: businesses.filter((business) => business.status === "APPROVED").length,
    rejectedBusinesses: businesses.filter((business) => business.status === "REJECTED").length,
    featuredBusinesses: businesses.filter((business) => business.featured).length,
  };
}

function extractBusinessImageStoragePath(imageUrl: string) {
  try {
    const url = new URL(imageUrl);
    const marker = `/storage/v1/object/public/${BUSINESS_IMAGE_BUCKET}/`;
    const markerIndex = url.pathname.indexOf(marker);

    if (markerIndex === -1) {
      return null;
    }

    return decodeURIComponent(url.pathname.slice(markerIndex + marker.length));
  } catch {
    return null;
  }
}

async function updateBusinessById(
  id: number,
  updates: SupabaseBusinessUpdateRow,
  context: string,
) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("businesses")
    .update(updates)
    .eq("id", id)
    .select(BUSINESS_SELECT_COLUMNS)
    .single();

  if (error) {
    logSupabaseError(`${context} update failed`, error, {
      businessId: id,
      updates,
    });
    throw new Error(error.message);
  }

  return hydrateBusinessGallery(mapBusinessRow(data as SupabaseBusinessRow), context);
}

async function syncBusinessCoverImage(businessId: number, imageUrl: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("businesses")
    .update({ image_url: imageUrl })
    .eq("id", businessId);

  if (error) {
    logSupabaseError("syncBusinessCoverImage failed", error, {
      businessId,
      imageUrl,
    });
    throw new Error(error.message);
  }
}

async function setBusinessCoverImage(businessId: number, imageId: number) {
  const image = await selectBusinessImageById(businessId, imageId);

  if (!image) {
    throw new Error("We couldn't find that business image.");
  }

  const supabase = getSupabaseClient();
  const clearCoverResult = await supabase
    .from("business_images")
    .update({ is_cover: false })
    .eq("business_id", businessId);

  if (clearCoverResult.error) {
    logSupabaseError("setBusinessCoverImage clear covers failed", clearCoverResult.error, {
      businessId,
      imageId,
    });
    throw new Error(clearCoverResult.error.message);
  }

  const setCoverResult = await supabase
    .from("business_images")
    .update({ is_cover: true })
    .eq("business_id", businessId)
    .eq("id", imageId);

  if (setCoverResult.error) {
    logSupabaseError("setBusinessCoverImage target update failed", setCoverResult.error, {
      businessId,
      imageId,
    });
    throw new Error(setCoverResult.error.message);
  }

  await syncBusinessCoverImage(businessId, normalizeText(image.image_url, FALLBACK_IMAGE));
}

export async function approveBusinessInSupabase(id: number) {
  return updateBusinessById(
    id,
    {
      status: "APPROVED",
      approved_at: new Date().toISOString(),
      rejected_at: null,
      rejection_reason: null,
    },
    "approveBusinessInSupabase",
  );
}

export async function rejectBusinessInSupabase(id: number, rejectionReason: string) {
  const normalizedReason = rejectionReason.trim();

  if (!normalizedReason) {
    throw new Error("Rejection reason is required.");
  }

  return updateBusinessById(
    id,
    {
      status: "REJECTED",
      approved_at: null,
      rejected_at: new Date().toISOString(),
      rejection_reason: normalizedReason,
    },
    "rejectBusinessInSupabase",
  );
}

export async function setBusinessFeaturedInSupabase(id: number, isFeatured: boolean) {
  return updateBusinessById(
    id,
    {
      is_featured: isFeatured,
    },
    "setBusinessFeaturedInSupabase",
  );
}

export interface AdminBusinessUpdateInput {
  name?: string;
  category?: string;
  subcategory?: string | null;
  city?: string;
  state?: string | null;
  phone?: string;
  email?: string | null;
  description?: string;
}

export async function updateAdminBusinessInSupabase(
  businessId: number,
  input: AdminBusinessUpdateInput,
) {
  const existingBusiness = await selectBusinessById(businessId);

  if (!existingBusiness) {
    return null;
  }

  const resolvedCategory = input.category
    ? resolveCategoryValue(input.category, input.subcategory)
    : null;

  const updates: Record<string, unknown> = {};

  if (input.name !== undefined) updates.name = normalizeValue(input.name);
  if (resolvedCategory) {
    updates.category = normalizeValue(resolvedCategory.category);
    updates.subcategory = resolvedCategory.subcategory
      ? normalizeValue(resolvedCategory.subcategory)
      : null;
  }
  if (input.city !== undefined) updates.city = normalizeValue(input.city);
  if (input.state !== undefined) updates.state = input.state ? normalizeValue(input.state) : null;
  if (input.phone !== undefined) updates.phone = normalizeValue(input.phone);
  if (input.email !== undefined) updates.email = input.email ? normalizeValue(input.email) : null;
  if (input.description !== undefined) {
    updates.description = normalizeValue(input.description);
  }

  if (Object.keys(updates).length === 0) {
    return mapBusinessRow(existingBusiness);
  }

  const supabase = getSupabaseClient();
  const updateResult = await mutateBusinessRowWithSchemaFallback({
    initialPayload: updates,
    mutate: async (updatePayload) =>
      supabase
        .from("businesses")
        .update(updatePayload as SupabaseBusinessUpdateRow)
        .eq("id", businessId)
        .select(BUSINESS_SELECT_COLUMNS)
        .single(),
  });

  if (updateResult.error) {
    logSupabaseError("updateAdminBusinessInSupabase failed", updateResult.error, {
      businessId,
      updates,
    });
    throw new Error(
      updateResult.error instanceof Error
        ? updateResult.error.message
        : "We couldn't update this listing right now.",
    );
  }

  return hydrateBusinessGallery(
    mapBusinessRow(updateResult.data as SupabaseBusinessRow),
    "updateAdminBusinessInSupabase",
  );
}

export async function deleteBusinessInSupabase(id: number) {
  const business = await fetchAdminBusinessById(id);

  if (!business) {
    return null;
  }

  const supabase = getSupabaseClient();
  const galleryImages = await getBusinessImages(id).catch((error) => {
    logSupabaseError("deleteBusinessInSupabase getBusinessImages failed", error, {
      businessId: id,
    });
    return [];
  });
  const storagePaths = galleryImages
    .map((image) => extractBusinessImageStoragePath(image.imageUrl))
    .filter((value): value is string => Boolean(value));

  if (storagePaths.length > 0) {
    await removeBusinessStorageFiles(storagePaths);
  }

  const { error: imageDeleteError } = await supabase
    .from("business_images")
    .delete()
    .eq("business_id", id);

  if (imageDeleteError) {
    logSupabaseError("deleteBusinessInSupabase image delete failed", imageDeleteError, {
      businessId: id,
    });
    throw new Error(imageDeleteError.message);
  }

  const { error: businessDeleteError } = await supabase
    .from("businesses")
    .delete()
    .eq("id", id);

  if (businessDeleteError) {
    logSupabaseError("deleteBusinessInSupabase business delete failed", businessDeleteError, {
      businessId: id,
    });
    throw new Error(businessDeleteError.message);
  }

  return business;
}

export async function deleteBusinessesBySlugsInSupabase(slugs: string[]) {
  const normalizedSlugs = [...new Set(slugs.map((slug) => slug.trim()).filter(Boolean))];

  if (normalizedSlugs.length === 0) {
    return 0;
  }

  const supabase = getSupabaseClient();
  const { error, count } = await supabase
    .from("businesses")
    .delete({ count: "exact" })
    .in("slug", normalizedSlugs);

  if (error) {
    logSupabaseError("deleteBusinessesBySlugsInSupabase failed", error, { slugs: normalizedSlugs });
    throw new Error(error.message);
  }

  return count ?? 0;
}

export async function updateOwnerBusinessInSupabase({
  ownerId,
  businessId,
  input,
}: {
  ownerId: string;
  businessId: number;
  input: UpdateOwnerBusinessInput;
}) {
  const existingBusiness = await selectOwnedBusinessById(ownerId, businessId);

  if (!existingBusiness) {
    return null;
  }

  const resolvedCategory = resolveCategoryValue(input.category, input.subcategory);
  const updates: SupabaseBusinessUpdateRow = {
    name: normalizeValue(input.name),
    profile_type: input.profileType ? normalizeListingProfileType(input.profileType) : undefined,
    category: normalizeValue(resolvedCategory.category),
    subcategory: resolvedCategory.subcategory
      ? normalizeValue(resolvedCategory.subcategory)
      : null,
    state: input.state ? normalizeValue(input.state) : undefined,
    city: normalizeValue(input.city),
    area: normalizeValue(input.area),
    address: normalizeValue(input.address),
    phone: normalizeValue(input.phone),
    whatsapp: input.whatsapp ? normalizeValue(input.whatsapp) : undefined,
    email: input.email ? normalizeValue(input.email) : undefined,
    description: normalizeValue(input.description),
    opening_time: normalizeValue(input.openingTime),
    closing_time: normalizeValue(input.closingTime),
    skills: Array.isArray(input.skills) ? normalizeOptionalArray(input.skills) : undefined,
    specialization: input.specialization ? normalizeValue(input.specialization) : null,
    functional_area: input.functionalArea ? normalizeValue(input.functionalArea) : null,
    industry: input.industry ? normalizeValue(input.industry) : null,
    tags: Array.isArray(input.tags) ? normalizeOptionalArray(input.tags) : undefined,
    experience_years:
      typeof input.experienceYears === "number" ? input.experienceYears : null,
  };

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("businesses")
    .update(updates)
    .eq("id", businessId)
    .eq("owner_id", ownerId)
    .select(BUSINESS_SELECT_COLUMNS)
    .single();

  if (error) {
    logSupabaseError("updateOwnerBusinessInSupabase failed", error, {
      ownerId,
      businessId,
      updates,
    });
    throw new Error(error.message);
  }

  return hydrateOwnedBusinessGallery(
    mapBusinessRow(data as SupabaseBusinessRow),
    "updateOwnerBusinessInSupabase",
  );
}

export async function addOwnerBusinessImagesInSupabase({
  ownerId,
  businessId,
  files,
}: {
  ownerId: string;
  businessId: number;
  files: File[];
}) {
  const business = await fetchOwnerBusinessByIdFromSupabase(ownerId, businessId);

  if (!business) {
    return null;
  }

  const existingImages = business.images;

  if (existingImages.length + files.length > MAX_BUSINESS_IMAGES) {
    throw new Error(`Upload up to ${MAX_BUSINESS_IMAGES} images only.`);
  }

  await uploadBusinessImages({
    businessId: business.id,
    slug: business.slug,
    files,
    firstImageIsCover: existingImages.length === 0,
  });

  if (existingImages.length === 0) {
    const nextImages = await getBusinessImages(business.id);
    const nextCover = nextImages.find((image) => image.isCover) ?? nextImages[0];

    if (nextCover) {
      await syncBusinessCoverImage(business.id, nextCover.imageUrl);
    }
  }

  return fetchOwnerBusinessByIdFromSupabase(ownerId, businessId);
}

export async function setOwnerBusinessCoverImageInSupabase({
  ownerId,
  businessId,
  imageId,
}: {
  ownerId: string;
  businessId: number;
  imageId: number;
}) {
  const business = await fetchOwnerBusinessByIdFromSupabase(ownerId, businessId);

  if (!business) {
    return null;
  }

  await setBusinessCoverImage(businessId, imageId);
  return fetchOwnerBusinessByIdFromSupabase(ownerId, businessId);
}

export async function deleteOwnerBusinessImageInSupabase({
  ownerId,
  businessId,
  imageId,
}: {
  ownerId: string;
  businessId: number;
  imageId: number;
}) {
  const business = await fetchOwnerBusinessByIdFromSupabase(ownerId, businessId);

  if (!business) {
    return null;
  }

  const existingImages = business.images;
  const image = existingImages.find((item) => item.id === imageId);

  if (!image) {
    throw new Error("We couldn't find that business image.");
  }

  if (existingImages.length <= 1) {
    throw new Error("Keep at least one business image on the listing.");
  }

  const supabase = getSupabaseClient();
  const storagePath = extractBusinessImageStoragePath(image.imageUrl);

  if (storagePath) {
    await removeBusinessStorageFiles([storagePath]);
  }

  const { error } = await supabase
    .from("business_images")
    .delete()
    .eq("business_id", businessId)
    .eq("id", imageId);

  if (error) {
    logSupabaseError("deleteOwnerBusinessImageInSupabase failed", error, {
      ownerId,
      businessId,
      imageId,
    });
    throw new Error(error.message);
  }

  if (image.isCover) {
    const remainingImages = await getBusinessImages(businessId);
    const nextCover = remainingImages[0];

    if (nextCover) {
      await setBusinessCoverImage(businessId, nextCover.id);
    }
  }

  return fetchOwnerBusinessByIdFromSupabase(ownerId, businessId);
}

export async function createBusinessInSupabase(input: CreateBusinessInput) {
  if (typeof window !== "undefined") {
    return submitBusinessViaApi(input);
  }

  const supabase = getSupabaseClient();
  const normalizedSlug = generateBusinessSlug(input.slug || input.name);

  if (!normalizedSlug) {
    throw new BusinessSubmissionError("Business slug is required.", "INSERT_FAILED");
  }

  const existingBusiness = await selectBusinessBySlug(normalizedSlug, {
    includeAllStatuses: true,
  });

  if (existingBusiness) {
    throw new BusinessSubmissionError(
      "A business with this slug already exists. Try a different slug.",
      "DUPLICATE_SLUG",
    );
  }

  const resolvedCategory = resolveCategoryValue(input.category, input.subcategory);
  const payload: SupabaseBusinessInsertRow = {
    name: normalizeValue(input.name),
    slug: normalizedSlug,
    owner_id: input.ownerId ?? null,
    profile_type: normalizeListingProfileType(input.profileType),
    category: normalizeValue(resolvedCategory.category),
    state: input.state ? normalizeValue(input.state) : null,
    city: normalizeValue(input.city),
    area: normalizeValue(input.area),
    address: normalizeValue(input.address),
    phone: normalizeValue(input.phone),
    whatsapp: input.whatsapp ? normalizeValue(input.whatsapp) : null,
    email: input.email ? normalizeValue(input.email) : null,
    description: normalizeValue(input.description),
    rating: typeof input.rating === "number" ? input.rating : 0,
    image_url: normalizeOptionalValue(input.imageUrl) || FALLBACK_IMAGE,
    opening_time: normalizeValue(input.openingTime),
    closing_time: normalizeValue(input.closingTime),
    skills: normalizeOptionalArray(input.skills),
    specialization: input.specialization ? normalizeValue(input.specialization) : null,
    functional_area: input.functionalArea ? normalizeValue(input.functionalArea) : null,
    industry: input.industry ? normalizeValue(input.industry) : null,
    tags: normalizeOptionalArray(input.tags),
    experience_years:
      typeof input.experienceYears === "number" ? input.experienceYears : null,
    verification_status: normalizeListingVerificationStatus(input.verificationStatus),
    source_type: normalizeListingSourceType(input.sourceType),
    imported_at: input.importedAt ?? null,
    resume_title: input.resumeTitle ? normalizeValue(input.resumeTitle) : null,
    contact_person: input.contactPerson ? normalizeValue(input.contactPerson) : null,
    status: DEFAULT_SUBMISSION_STATUS,
    approved_at: new Date().toISOString(),
    rejected_at: null,
    rejection_reason: null,
    is_featured: false,
    plan_type: input.planType ?? DEFAULT_PLAN_TYPE,
  };

  if (resolvedCategory.subcategory) {
    payload.subcategory = normalizeValue(resolvedCategory.subcategory);
  }

  const insertResult = await mutateBusinessRowWithSchemaFallback({
    initialPayload: payload as unknown as Record<string, unknown>,
    mutate: async (insertPayload) =>
      supabase
        .from("businesses")
        .insert(insertPayload as unknown as SupabaseBusinessInsertRow)
        .select(BUSINESS_SELECT_COLUMNS)
        .single(),
  });

  const data = insertResult.data as SupabaseBusinessRow | null;
  const error = insertResult.error;

  if (error) {
    logSupabaseError("createBusinessInSupabase insert failed", error, {
      slug: normalizedSlug,
      city: payload.city,
      category: payload.category,
      subcategory: payload.subcategory ?? null,
      area: payload.area,
      openingTime: payload.opening_time,
      closingTime: payload.closing_time,
      imageFileCount: input.imageFiles?.length ?? 0,
      hasImageUrl: Boolean(payload.image_url),
    });

    const errorDetails = extractSupabaseErrorDetails(error);

    if (errorDetails.code === "23505") {
      throw new BusinessSubmissionError(
        "A business with this slug already exists. Try a different slug.",
        "DUPLICATE_SLUG",
      );
    }

    if (isLikelySupabasePermissionError(error)) {
      throw new BusinessSubmissionError(
        "Supabase blocked the business insert. Add an insert policy for the `businesses` table or set `SUPABASE_SERVICE_ROLE_KEY` in the root `.env.local` so the server route can write securely.",
        "INSERT_FAILED",
      );
    }

    throw new BusinessSubmissionError(
      `We couldn't submit this business right now. ${formatSupabaseErrorMessage(error)}`,
      "INSERT_FAILED",
    );
  }

  const createdBusiness = mapBusinessRow(data as SupabaseBusinessRow);
  const imageFiles = input.imageFiles ?? [];

  if (imageFiles.length === 0) {
    return createdBusiness;
  }

  let uploadedImages: UploadedBusinessImage[] = [];

  try {
    uploadedImages = await uploadBusinessImages({
      businessId: createdBusiness.id,
      slug: normalizedSlug,
      files: imageFiles,
      firstImageIsCover: true,
    });

    const coverImageUrl =
      uploadedImages.find((image) => image.isCover)?.imageUrl ?? createdBusiness.imageUrl;
    const { data: updatedBusinessRow, error: coverUpdateError } = await supabase
      .from("businesses")
      .update({ image_url: coverImageUrl })
      .eq("id", createdBusiness.id)
      .select(BUSINESS_SELECT_COLUMNS)
      .single();

    if (coverUpdateError) {
      logSupabaseError("createBusinessInSupabase cover update failed", coverUpdateError, {
        businessId: createdBusiness.id,
        slug: normalizedSlug,
      });
      throw new BusinessSubmissionError(
        "We couldn't finalize the business gallery right now. Please try again.",
        "IMAGE_UPLOAD_FAILED",
      );
    }

    const updatedBusiness = mapBusinessRow(updatedBusinessRow as SupabaseBusinessRow);
    const galleryImages = await getBusinessImages(createdBusiness.id).catch((error) => {
      logSupabaseError("createBusinessInSupabase getBusinessImages failed after upload", error, {
        businessId: createdBusiness.id,
        slug: normalizedSlug,
      });

      return uploadedImages.map((image, index) => ({
        id: index + 1,
        businessId: createdBusiness.id,
        imageUrl: image.imageUrl,
        isCover: image.isCover,
      }));
    });

    return applyGalleryToBusiness(updatedBusiness, galleryImages);
  } catch (error) {
    await rollbackCreatedBusiness(
      createdBusiness.id,
      uploadedImages.map((image) => image.storagePath),
    );

    throw error instanceof BusinessSubmissionError
      ? error
      : new BusinessSubmissionError(
          "We couldn't upload the business images right now. Please try again.",
          "IMAGE_UPLOAD_FAILED",
        );
  }
}

function buildBusinessInsertPayload(input: CreateBusinessInput, normalizedSlug: string) {
  const resolvedCategory = resolveCategoryValue(input.category, input.subcategory);
  const payload: SupabaseBusinessInsertRow = {
    name: normalizeValue(input.name),
    slug: normalizedSlug,
    owner_id: input.ownerId ?? null,
    profile_type: normalizeListingProfileType(input.profileType),
    category: normalizeValue(resolvedCategory.category),
    state: input.state ? normalizeValue(input.state) : null,
    city: normalizeValue(input.city),
    area: normalizeValue(input.area),
    address: normalizeValue(input.address),
    phone: normalizeValue(input.phone),
    whatsapp: input.whatsapp ? normalizeValue(input.whatsapp) : null,
    email: input.email ? normalizeValue(input.email) : null,
    description: normalizeValue(input.description),
    rating: typeof input.rating === "number" ? input.rating : 0,
    image_url: normalizeOptionalValue(input.imageUrl) || FALLBACK_IMAGE,
    opening_time: normalizeValue(input.openingTime),
    closing_time: normalizeValue(input.closingTime),
    skills: normalizeOptionalArray(input.skills),
    specialization: input.specialization ? normalizeValue(input.specialization) : null,
    functional_area: input.functionalArea ? normalizeValue(input.functionalArea) : null,
    industry: input.industry ? normalizeValue(input.industry) : null,
    tags: normalizeOptionalArray(input.tags),
    experience_years:
      typeof input.experienceYears === "number" ? input.experienceYears : null,
    verification_status: normalizeListingVerificationStatus(input.verificationStatus),
    source_type: normalizeListingSourceType(input.sourceType),
    imported_at: input.importedAt ?? null,
    resume_title: input.resumeTitle ? normalizeValue(input.resumeTitle) : null,
    contact_person: input.contactPerson ? normalizeValue(input.contactPerson) : null,
    status: DEFAULT_SUBMISSION_STATUS,
    approved_at: new Date().toISOString(),
    rejected_at: null,
    rejection_reason: null,
    is_featured: false,
    plan_type: input.planType ?? DEFAULT_PLAN_TYPE,
  };

  if (resolvedCategory.subcategory) {
    payload.subcategory = normalizeValue(resolvedCategory.subcategory);
  }

  return payload;
}

export async function createBusinessesInSupabase(inputs: CreateBusinessInput[]) {
  if (inputs.length === 0) {
    return [];
  }

  const supabase = getSupabaseClient();
  const rows = inputs.map((input) => {
    const normalizedSlug = generateBusinessSlug(input.slug || input.name);

    if (!normalizedSlug) {
      throw new BusinessSubmissionError("Business slug is required.", "INSERT_FAILED");
    }

    return buildBusinessInsertPayload(input, normalizedSlug);
  });

  const insertResult = await mutateBusinessRowsWithSchemaFallback({
    initialRows: rows as unknown as Array<Record<string, unknown>>,
    mutate: async (insertRows) =>
      supabase
        .from("businesses")
        .insert(insertRows as unknown as SupabaseBusinessInsertRow[])
        .select(BUSINESS_SELECT_COLUMNS),
  });

  if (insertResult.error) {
    logSupabaseError("createBusinessesInSupabase bulk insert failed", insertResult.error, {
      rowCount: rows.length,
      firstSlug: rows[0]?.slug,
    });

    const errorDetails = extractSupabaseErrorDetails(insertResult.error);

    if (errorDetails.code === "23505") {
      throw new BusinessSubmissionError(
        "One or more listings already exist. The import will retry those rows individually.",
        "DUPLICATE_SLUG",
      );
    }

    if (isLikelySupabasePermissionError(insertResult.error)) {
      throw new BusinessSubmissionError(
        "Supabase blocked the business insert. Add an insert policy for the `businesses` table or set `SUPABASE_SERVICE_ROLE_KEY` in the root `.env.local` so the server route can write securely.",
        "INSERT_FAILED",
      );
    }

    throw new BusinessSubmissionError(
      `We couldn't import this batch right now. ${formatSupabaseErrorMessage(insertResult.error)}`,
      "INSERT_FAILED",
    );
  }

  return ((insertResult.data ?? []) as SupabaseBusinessRow[]).map(mapBusinessRow);
}

export async function fetchRelatedBusinessesFromSupabase(currentBusiness: Business, limit = 3) {
  const businesses = await fetchBusinessesFromSupabase({ maxRows: 200 });

  return businesses
    .filter(
      (business) =>
        business.slug !== currentBusiness.slug &&
        (business.category === currentBusiness.category || business.city === currentBusiness.city),
    )
    .slice(0, limit);
}

export interface AdminListingsQuery {
  page?: number;
  pageSize?: number;
  status?: string;
  category?: string;
  city?: string;
  state?: string;
  search?: string;
  sourceType?: string;
}

export interface AdminListingsPage {
  items: Business[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export async function fetchAdminListingsPaginated({
  page = 1,
  pageSize = 25,
  status,
  category,
  city,
  state,
  search,
  sourceType,
}: AdminListingsQuery = {}): Promise<AdminListingsPage> {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(100, Math.max(1, pageSize));
  const from = (safePage - 1) * safePageSize;
  const to = from + safePageSize - 1;

  const supabase = getSupabaseClient();
  let query = supabase
    .from("businesses")
    .select(BUSINESS_SELECT_COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false, nullsFirst: false });

  if (status?.trim()) {
    query = query.eq("status", status.trim().toUpperCase());
  }

  if (category?.trim()) {
    query = query.ilike("category", category.trim());
  }

  if (city?.trim()) {
    query = query.ilike("city", city.trim());
  }

  if (state?.trim()) {
    query = query.ilike("state", state.trim());
  }

  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    query = query.or(
      `name.ilike.${term},category.ilike.${term},city.ilike.${term},phone.ilike.${term},email.ilike.${term}`,
    );
  }

  if (sourceType?.trim()) {
    query = query.eq("source_type", sourceType.trim().toUpperCase());
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    logSupabaseError("fetchAdminListingsPaginated failed", error);
    throw new Error(error.message);
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));

  return {
    items: ((data ?? []) as SupabaseBusinessRow[]).map(mapBusinessRow),
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      total,
      totalPages,
    },
  };
}

export interface AdminDashboardAggregates {
  totalListings: number;
  totalLeads: number;
  newImports: number;
  categoryDistribution: Array<{ label: string; count: number }>;
  stateDistribution: Array<{ label: string; count: number }>;
  recentActivity: Array<{ id: string; type: string; label: string; createdAt: string }>;
}

export function buildCategoryDistribution(businesses: Business[], limit = 8) {
  const counts = new Map<string, number>();

  for (const business of businesses) {
    const key = business.category?.trim() || "Uncategorized";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, limit);
}

export function buildStateDistribution(businesses: Business[], limit = 8) {
  const counts = new Map<string, number>();

  for (const business of businesses) {
    const key = business.state?.trim() || "Unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count)
    .slice(0, limit);
}

export function buildRecentListingActivity(businesses: Business[], limit = 8) {
  return businesses
    .slice()
    .sort((left, right) => {
      const leftTime = left.createdAt ? Date.parse(left.createdAt) : 0;
      const rightTime = right.createdAt ? Date.parse(right.createdAt) : 0;
      return rightTime - leftTime;
    })
    .slice(0, limit)
    .map((business) => ({
      id: `listing-${business.id}`,
      type: "listing",
      label: `${business.name} · ${business.category} · ${business.city}`,
      createdAt: business.createdAt ?? new Date().toISOString(),
    }));
}

// Fixed ID windows bound every sitemap request independently of inventory size.
export const SITEMAP_ID_WINDOW = 200;

export async function fetchSitemapLastId() {
  const { data, error } = await getSupabaseClient().from("businesses")
    .select("id").eq("status", PUBLIC_BUSINESS_STATUS)
    .order("id", { ascending: false }).limit(1);
  if (error) throw new Error(error.message);
  return Number(data?.[0]?.id ?? 0);
}

export async function fetchSitemapWindow(page: number) {
  const lower = page * SITEMAP_ID_WINDOW;
  const { data, error } = await getSupabaseClient().from("businesses")
    .select("id,name,slug,profile_type,category,subcategory,state,city,area,description,skills,status")
    .eq("status", PUBLIC_BUSINESS_STATUS)
    .gt("id", lower).lte("id", lower + SITEMAP_ID_WINDOW)
    .order("id", { ascending: true }).limit(SITEMAP_ID_WINDOW);
  if (error) throw new Error(error.message);
  return ((data ?? []) as SupabaseBusinessRow[]).map(mapBusinessRow);
}

export async function fetchDirectoryPage(filters: { category?: string; service?: string; profileType?: string; locations?: string[] }, page = 1) {
  const pageSize = 24;
  const safePage = Number.isSafeInteger(page) && page > 0 ? page : 1;
  let query = getSupabaseClient().from("businesses")
    .select(BUSINESS_SELECT_COLUMNS, { count: "exact" }).eq("status", PUBLIC_BUSINESS_STATUS);
  if (filters.category) query = query.ilike("category", filters.category);
  if (filters.profileType) query = query.eq("profile_type", filters.profileType);
  const literal = (value: string) => JSON.stringify(value);
  if (filters.locations?.length) {
    query = query.or(filters.locations.flatMap(value =>
      [`city.ilike.${literal(value)}`, `state.ilike.${literal(value)}`]).join(","));
  }
  if (filters.service) {
    const service = filters.service;
    query = query.or([
      `subcategory.ilike.${literal(service)}`,
      `name.ilike.${literal(service)}`,
      `description.ilike.${literal("%" + service + "%")}`,
      `skills.cs.${literal("{" + JSON.stringify(service) + "}")}`,
    ].join(","));
  }
  const { data, error, count } = await query.order("id", { ascending: false })
    .range((safePage - 1) * pageSize, safePage * pageSize - 1);
  if (error) throw new Error(error.message);
  return { items: ((data ?? []) as SupabaseBusinessRow[]).map(mapBusinessRow), total: count ?? 0, page: safePage, pageSize };
}
