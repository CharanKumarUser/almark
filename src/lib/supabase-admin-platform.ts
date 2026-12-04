import { getSupabaseClient } from "./supabase";
import { getLocationAliasEntries } from "./location-normalization";
import { categoryDefinitions } from "./category-taxonomy";

export interface PlatformCategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  profileType: string | null;
  parentId: string | null;
  aliases: string[];
  isActive: boolean;
  listingCount: number;
  subcategories: Array<{ id: string; name: string; slug: string; aliases: string[] }>;
}

export interface LocationAliasRecord {
  id: string;
  alias: string;
  canonicalName: string;
  kind: "city" | "state" | "area";
  stateName: string | null;
  isActive: boolean;
}

export interface ImportBatchRecord {
  id: string;
  fileName: string;
  fileType: string;
  status: string;
  totalRows: number;
  readyRows: number;
  duplicateRows: number;
  errorRows: number;
  insertedRows: number;
  failedRows: number;
  detectedCategory: string | null;
  detectedCity: string | null;
  detectedState: string | null;
  createdAt: string;
  committedAt: string | null;
}

function isMissingTableError(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  const message = (error.message ?? "").toLowerCase();
  return error.code === "42P01" || message.includes("does not exist") || message.includes("relation");
}

function fallbackCategories(): PlatformCategoryRecord[] {
  return categoryDefinitions.slice(0, 24).map((cat, index) => ({
    id: `fallback-${cat.slug}`,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    profileType: null,
    parentId: null,
    aliases: [cat.name.toLowerCase()],
    isActive: true,
    listingCount: 0,
    subcategories: cat.subcategories.slice(0, 6).map((sub, subIndex) => ({
      id: `fallback-${cat.slug}-${subIndex}`,
      name: sub,
      slug: sub.toLowerCase().replace(/\s+/g, "-"),
      aliases: [],
    })),
  }));
}

function fallbackLocationAliases(): LocationAliasRecord[] {
  return getLocationAliasEntries().map((entry, index) => ({
    id: `fallback-loc-${index}`,
    alias: entry.alias,
    canonicalName: entry.canonicalName,
    kind: entry.kind,
    stateName: entry.stateName,
    isActive: true,
  }));
}

export async function fetchPlatformCategories() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("platform_categories")
    .select("id, name, slug, description, profile_type, parent_id, aliases, is_active, listing_count")
    .order("name");

  if (isMissingTableError(error)) {
    return fallbackCategories();
  }

  if (error) {
    throw new Error(error.message);
  }

  const categories = (data ?? []) as Array<{
    id: string;
    name: string;
    slug: string;
    description: string | null;
    profile_type: string | null;
    parent_id: string | null;
    aliases: string[];
    is_active: boolean;
    listing_count: number;
  }>;

  const { data: subData, error: subError } = await supabase
    .from("platform_subcategories")
    .select("id, category_id, name, slug, aliases")
    .order("name");

  if (subError && !isMissingTableError(subError)) {
    throw new Error(subError.message);
  }

  const subcategories = (subData ?? []) as Array<{
    id: string;
    category_id: string;
    name: string;
    slug: string;
    aliases: string[];
  }>;

  return categories.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    profileType: row.profile_type,
    parentId: row.parent_id,
    aliases: row.aliases ?? [],
    isActive: row.is_active,
    listingCount: row.listing_count ?? 0,
    subcategories: subcategories
      .filter((sub) => sub.category_id === row.id)
      .map((sub) => ({
        id: sub.id,
        name: sub.name,
        slug: sub.slug,
        aliases: sub.aliases ?? [],
      })),
  }));
}

export async function createPlatformCategory(input: {
  name: string;
  slug: string;
  description?: string;
  profileType?: string;
  aliases?: string[];
}) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("platform_categories")
    .insert({
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      profile_type: input.profileType ?? null,
      aliases: input.aliases ?? [],
    })
    .select("id, name, slug")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function fetchLocationAliases() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("location_aliases")
    .select("id, alias, canonical_name, kind, state_name, is_active")
    .order("alias");

  if (isMissingTableError(error)) {
    return fallbackLocationAliases();
  }

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as Array<{
    id: string;
    alias: string;
    canonical_name: string;
    kind: "city" | "state" | "area";
    state_name: string | null;
    is_active: boolean;
  }>).map((row) => ({
    id: row.id,
    alias: row.alias,
    canonicalName: row.canonical_name,
    kind: row.kind,
    stateName: row.state_name,
    isActive: row.is_active,
  }));
}

export async function createLocationAlias(input: {
  alias: string;
  canonicalName: string;
  kind: "city" | "state" | "area";
  stateName?: string;
}) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("location_aliases")
    .insert({
      alias: input.alias.toLowerCase(),
      canonical_name: input.canonicalName,
      kind: input.kind,
      state_name: input.stateName ?? null,
    })
    .select("id, alias, canonical_name")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function fetchImportBatches(limit = 20) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("import_batches")
    .select(
      "id, file_name, file_type, status, total_rows, ready_rows, duplicate_rows, error_rows, inserted_rows, failed_rows, detected_category, detected_city, detected_state, created_at, committed_at",
    )
    .order("created_at", { ascending: false })
    .limit(limit);

  if (isMissingTableError(error)) {
    return [] as ImportBatchRecord[];
  }

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    id: String(row.id),
    fileName: String(row.file_name),
    fileType: String(row.file_type),
    status: String(row.status),
    totalRows: Number(row.total_rows ?? 0),
    readyRows: Number(row.ready_rows ?? 0),
    duplicateRows: Number(row.duplicate_rows ?? 0),
    errorRows: Number(row.error_rows ?? 0),
    insertedRows: Number(row.inserted_rows ?? 0),
    failedRows: Number(row.failed_rows ?? 0),
    detectedCategory: row.detected_category ? String(row.detected_category) : null,
    detectedCity: row.detected_city ? String(row.detected_city) : null,
    detectedState: row.detected_state ? String(row.detected_state) : null,
    createdAt: String(row.created_at),
    committedAt: row.committed_at ? String(row.committed_at) : null,
  }));
}

export async function createImportBatch(input: {
  fileName: string;
  fileType: "csv" | "xlsx";
  sheetName?: string;
  detectedCategory?: string;
  detectedCity?: string;
  detectedState?: string;
  totalRows: number;
  readyRows: number;
  duplicateRows: number;
  errorRows: number;
  createdBy?: string;
}) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("import_batches")
    .insert({
      file_name: input.fileName,
      file_type: input.fileType,
      sheet_name: input.sheetName ?? null,
      detected_category: input.detectedCategory ?? null,
      detected_city: input.detectedCity ?? null,
      detected_state: input.detectedState ?? null,
      total_rows: input.totalRows,
      ready_rows: input.readyRows,
      duplicate_rows: input.duplicateRows,
      error_rows: input.errorRows,
      created_by: input.createdBy ?? null,
      status: "preview",
    })
    .select("id")
    .single();

  if (isMissingTableError(error)) {
    return null;
  }

  if (error) {
    throw new Error(error.message);
  }

  return data?.id ? String(data.id) : null;
}

export async function commitImportBatch(
  batchId: string,
  summary: { insertedRows: number; failedRows: number },
) {
  const supabase = getSupabaseClient();
  const status =
    summary.failedRows > 0 && summary.insertedRows > 0
      ? "partial"
      : summary.failedRows > 0
        ? "failed"
        : "committed";

  const { error } = await supabase
    .from("import_batches")
    .update({
      status,
      inserted_rows: summary.insertedRows,
      failed_rows: summary.failedRows,
      committed_at: new Date().toISOString(),
    })
    .eq("id", batchId);

  if (error && !isMissingTableError(error)) {
    throw new Error(error.message);
  }
}
