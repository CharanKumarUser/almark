import { getSupabaseClient } from "./supabase";
import {
  CRM_LEAD_STATUSES,
  normalizeCrmLeadStatus,
  type CrmLeadStatus,
  type CrmRole,
} from "./crm-rbac";

export type LeadType =
  | "enquiry"
  | "get_quote"
  | "request_callback"
  | "whatsapp_lead"
  | "whatsapp_click"
  | "call_click";

export type LeadStatus = CrmLeadStatus;

interface SupabaseLeadRow {
  id: number | null;
  business_id: number | null;
  name: string | null;
  phone: string | null;
  email: string | null;
  state?: string | null;
  city?: string | null;
  category?: string | null;
  message: string | null;
  source?: string | null;
  lead_source?: string | null;
  lead_type: string | null;
  status?: string | null;
  area?: string | null;
  assigned_to?: string | null;
  assigned_to_user_id?: string | null;
  assigned_by_user_id?: string | null;
  assigned_at?: string | null;
  current_owner_role?: string | null;
  remarks?: string | null;
  follow_up_date?: string | null;
  last_updated_by?: string | null;
  created_at: string | null;
  assigned_employee?:
    | {
        id: string | null;
        name: string | null;
        employee_id: string | null;
        role: string | null;
      }
    | Array<{
        id: string | null;
        name: string | null;
        employee_id: string | null;
        role: string | null;
      }>
    | null;
  businesses?:
    | {
        name: string | null;
        city?: string | null;
        area?: string | null;
        category?: string | null;
        owner_id?: string | null;
      }
    | Array<{
        name: string | null;
        city?: string | null;
        area?: string | null;
        category?: string | null;
        owner_id?: string | null;
      }>
    | null;
}

interface SupabaseLeadInsertRow {
  business_id: number;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  state?: string | null;
  city?: string | null;
  area?: string | null;
  category?: string | null;
  message?: string | null;
  source?: string | null;
  lead_source?: string | null;
  lead_type?: string | null;
  status?: LeadStatus;
  assigned_to?: string | null;
  assigned_to_user_id?: string | null;
  assigned_by_user_id?: string | null;
  assigned_at?: string | null;
  current_owner_role?: string | null;
}

export interface LeadRecord {
  id: number;
  businessId: number;
  businessName?: string;
  businessCity?: string | null;
  businessArea?: string | null;
  businessCategory?: string | null;
  businessOwnerId?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  state?: string | null;
  city?: string | null;
  area?: string | null;
  category?: string | null;
  message?: string | null;
  source: string;
  leadSource: string;
  leadType: LeadType | string;
  status: LeadStatus;
  assignedTo?: string | null;
  assignedBy?: string | null;
  assignedAt?: string | null;
  currentOwnerRole?: CrmRole | string | null;
  remarks?: string | null;
  followUpDate?: string | null;
  lastUpdatedBy?: string | null;
  assignedEmployee?: {
    id: string;
    name: string;
    employeeId: string;
    role: string;
  } | null;
  createdAt?: string;
}

export interface CreateLeadInput {
  businessId: number;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  state?: string | null;
  city?: string | null;
  area?: string | null;
  category?: string | null;
  message?: string | null;
  source?: string | null;
  leadSource?: string | null;
  leadType?: LeadType;
}

export class LeadSubmissionError extends Error {
  code: "INVALID_INPUT" | "INSERT_FAILED";

  constructor(message: string, code: "INVALID_INPUT" | "INSERT_FAILED") {
    super(message);
    this.name = "LeadSubmissionError";
    this.code = code;
  }
}

function normalizeOptionalText(value?: string | null) {
  const normalizedValue = value?.trim();
  return normalizedValue ? normalizedValue : null;
}

function normalizeLeadStatus(value: string | null | undefined): LeadStatus {
  return normalizeCrmLeadStatus(value);
}

function extractLeadErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error !== null && "message" in error) {
    const message = (error as Record<string, unknown>).message;
    return typeof message === "string" ? message : "Unknown lead error.";
  }

  return "Unknown lead error.";
}

function isMissingLeadsSchemaError(error: unknown) {
  const message = extractLeadErrorMessage(error).toLowerCase();

  return (
    message.includes("leads") &&
    (message.includes("relation") ||
      message.includes("does not exist") ||
      message.includes("schema cache") ||
      message.includes("table") ||
      message.includes("column"))
  );
}

function mapLeadRow(row: SupabaseLeadRow): LeadRecord {
  const relatedBusiness =
    Array.isArray(row.businesses) ? row.businesses[0] : row.businesses;
  const assignedEmployee =
    Array.isArray(row.assigned_employee) ? row.assigned_employee[0] : row.assigned_employee;

  return {
    id:
      typeof row.id === "number"
        ? row.id
        : Number.isFinite(Number(row.id))
          ? Number(row.id)
          : 0,
    businessId:
      typeof row.business_id === "number"
        ? row.business_id
        : Number.isFinite(Number(row.business_id))
          ? Number(row.business_id)
          : 0,
    businessName: relatedBusiness?.name ?? undefined,
    businessCity: relatedBusiness?.city ?? null,
    businessArea: relatedBusiness?.area ?? null,
    businessCategory: relatedBusiness?.category ?? null,
    businessOwnerId: relatedBusiness?.owner_id ?? null,
    name: row.name ?? null,
    phone: row.phone ?? null,
    email: row.email ?? null,
    state: row.state ?? null,
    city: row.city ?? null,
    area: row.area ?? relatedBusiness?.area ?? null,
    category: row.category ?? null,
    message: row.message ?? null,
    source: row.source?.trim() || "website",
    leadSource: row.lead_source?.trim() || row.source?.trim() || "website",
    leadType: row.lead_type?.trim() || "enquiry",
    status: normalizeLeadStatus(row.status),
    assignedTo: row.assigned_to_user_id ?? null,
    assignedBy: row.assigned_by_user_id ?? null,
    assignedAt: row.assigned_at ?? null,
    currentOwnerRole: row.current_owner_role ?? assignedEmployee?.role ?? null,
    remarks: row.remarks ?? null,
    followUpDate: row.follow_up_date ?? null,
    lastUpdatedBy: row.last_updated_by ?? null,
    assignedEmployee:
      assignedEmployee?.id && assignedEmployee.name && assignedEmployee.employee_id && assignedEmployee.role
        ? {
            id: assignedEmployee.id,
            name: assignedEmployee.name,
            employeeId: assignedEmployee.employee_id,
            role: assignedEmployee.role,
          }
        : null,
    createdAt: row.created_at ?? undefined,
  };
}

const LEADS_SELECT =
  "id, business_id, name, phone, email, state, city, area, category, message, source, lead_source, lead_type, status, assigned_to_user_id, assigned_by_user_id, assigned_at, current_owner_role, remarks, follow_up_date, last_updated_by, created_at, businesses(name, city, area, category, owner_id), assigned_employee:crm_employees!leads_assigned_to_user_id_fkey(id, name, employee_id, role)";

async function fetchLeadsWithBusinessesFromSupabase(options?: {
  assignedTo?: string[];
  includeUnassigned?: boolean;
}) {
  const supabase = getSupabaseClient();
  let query = supabase
    .from("leads")
    .select(LEADS_SELECT)
    .order("created_at", { ascending: false, nullsFirst: false });

  if (options?.assignedTo) {
    if (options.assignedTo.length === 0) {
      query = query.limit(0);
    } else if (options.includeUnassigned) {
      query = query.or(`assigned_to.is.null,assigned_to.in.(${options.assignedTo.join(",")})`);
    } else {
      query = query.in("assigned_to", options.assignedTo);
    }
  }

  const { data, error } = await query;

  if (error) {
    if (isMissingLeadsSchemaError(error)) {
      throw new Error(
        "The leads schema is missing required columns. Run the latest Allmark leads SQL before viewing lead inboxes.",
      );
    }

    throw new Error(extractLeadErrorMessage(error));
  }

  return ((data ?? []) as SupabaseLeadRow[]).map(mapLeadRow);
}

export async function createLeadInSupabase(input: CreateLeadInput) {
  if (!Number.isInteger(input.businessId) || input.businessId <= 0) {
    throw new LeadSubmissionError("A valid business id is required.", "INVALID_INPUT");
  }

  const payload: SupabaseLeadInsertRow = {
    business_id: input.businessId,
    name: normalizeOptionalText(input.name),
    phone: normalizeOptionalText(input.phone),
    email: normalizeOptionalText(input.email),
    state: normalizeOptionalText(input.state),
    city: normalizeOptionalText(input.city),
    area: normalizeOptionalText(input.area),
    category: normalizeOptionalText(input.category),
    message: normalizeOptionalText(input.message),
    source: normalizeOptionalText(input.source) || "website",
    lead_source: normalizeOptionalText(input.leadSource) || normalizeOptionalText(input.source) || "website",
    lead_type: input.leadType ?? "enquiry",
    status: "NEW",
  };

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("leads")
      .insert(payload)
      .select(LEADS_SELECT)
      .single();

    if (error) {
      if (isMissingLeadsSchemaError(error)) {
        throw new LeadSubmissionError(
          "The leads table or required lead columns are missing. Run the latest leads SQL before testing lead capture.",
          "INSERT_FAILED",
        );
      }

      throw new LeadSubmissionError(extractLeadErrorMessage(error), "INSERT_FAILED");
    }

    return mapLeadRow(data as SupabaseLeadRow);
  } catch (error) {
    if (error instanceof LeadSubmissionError) {
      throw error;
    }

    throw new LeadSubmissionError(extractLeadErrorMessage(error), "INSERT_FAILED");
  }
}

export async function fetchAdminLeadsFromSupabase() {
  return fetchLeadsWithBusinessesFromSupabase();
}

export async function fetchScopedAdminLeadsFromSupabase({
  employeeIds,
  includeUnassigned = false,
}: {
  employeeIds?: string[];
  includeUnassigned?: boolean;
}) {
  return fetchLeadsWithBusinessesFromSupabase(
    employeeIds ? { assignedTo: employeeIds, includeUnassigned } : undefined,
  );
}

export async function fetchOwnerLeadsFromSupabase(ownerId: string) {
  const leads = await fetchLeadsWithBusinessesFromSupabase();
  return leads.filter((lead) => lead.businessOwnerId === ownerId);
}

export async function fetchLeadByIdFromSupabase(leadId: number) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("leads")
    .select(LEADS_SELECT)
    .eq("id", leadId)
    .maybeSingle();

  if (error) throw new Error(extractLeadErrorMessage(error));
  return data ? mapLeadRow(data as SupabaseLeadRow) : null;
}

export async function updateLeadStatusInSupabase({
  leadId,
  status,
  remarks,
  followUpDate,
  updatedBy,
}: {
  leadId: number;
  status: LeadStatus;
  remarks?: string | null;
  followUpDate?: string | null;
  updatedBy?: string | null;
}) {
  const updates: Record<string, unknown> = { status };
  if (remarks !== undefined) updates.remarks = remarks;
  if (followUpDate !== undefined) updates.follow_up_date = followUpDate;
  if (updatedBy !== undefined) updates.last_updated_by = updatedBy;

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("leads")
    .update(updates)
    .eq("id", leadId)
    .select(LEADS_SELECT)
    .single();

  if (error) {
    if (isMissingLeadsSchemaError(error)) {
      throw new Error(
        "The leads table is missing required status columns. Run the latest leads SQL before updating lead status.",
      );
    }

    throw new Error(extractLeadErrorMessage(error));
  }

  return mapLeadRow(data as SupabaseLeadRow);
}

export async function updateLeadStatusScopedInSupabase({
  leadId,
  status,
  allowedEmployeeIds,
  allowAll = false,
  remarks,
  followUpDate,
  updatedBy,
}: {
  leadId: number;
  status: LeadStatus;
  allowedEmployeeIds: string[];
  allowAll?: boolean;
  remarks?: string | null;
  followUpDate?: string | null;
  updatedBy?: string | null;
}) {
  const updates: Record<string, unknown> = { status };
  if (remarks !== undefined) updates.remarks = remarks;
  if (followUpDate !== undefined) updates.follow_up_date = followUpDate;
  if (updatedBy !== undefined) updates.last_updated_by = updatedBy;

  const supabase = getSupabaseClient();
  let query = supabase
    .from("leads")
    .update(updates)
    .eq("id", leadId);

  if (!allowAll) {
    query = query.in("assigned_to", allowedEmployeeIds);
  }

  const { data, error } = await query.select(LEADS_SELECT).maybeSingle();

  if (error) {
    if (isMissingLeadsSchemaError(error)) {
      throw new Error(
        "The leads table is missing required CRM assignment columns. Run the latest lead assignment SQL before updating lead status.",
      );
    }

    throw new Error(extractLeadErrorMessage(error));
  }

  if (!data) {
    throw new Error("Lead not found or you do not have access.");
  }

  return mapLeadRow(data as SupabaseLeadRow);
}

export async function assignLeadInSupabase({
  leadId,
  assignedTo,
  assignedBy,
  ownerRole,
}: {
  leadId: number;
  assignedTo: string | null;
  assignedBy?: string | null;
  ownerRole?: CrmRole | null;
}) {
  const now = new Date().toISOString();
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("leads")
    .update({
      assigned_to: assignedTo,
      assigned_to_user_id: assignedTo,
      assigned_by_user_id: assignedBy ?? null,
      assigned_at: assignedTo ? now : null,
      current_owner_role: assignedTo ? ownerRole : null,
      status: assignedTo ? "ASSIGNED" : "NEW",
      last_updated_by: assignedBy ?? null,
    })
    .eq("id", leadId)
    .select(LEADS_SELECT)
    .single();

  if (error) {
    if (isMissingLeadsSchemaError(error)) {
      throw new Error(
        "The leads table is missing assigned_to. Run the latest lead assignment SQL before assigning leads.",
      );
    }

    throw new Error(extractLeadErrorMessage(error));
  }

  return mapLeadRow(data as SupabaseLeadRow);
}

export async function transferLeadInSupabase({
  leadId,
  oldOwner,
  newOwner,
  transferReason,
  transferredBy,
  ownerRole,
}: {
  leadId: number;
  oldOwner: string | null;
  newOwner: string;
  transferReason: string | null;
  transferredBy: string;
  ownerRole: CrmRole;
}) {
  const supabase = getSupabaseClient();
  const transferredAt = new Date().toISOString();

  const { error: historyError } = await supabase.from("transfer_history").insert({
    lead_id: leadId,
    old_owner: oldOwner,
    new_owner: newOwner,
    transfer_reason: transferReason,
    transferred_by: transferredBy,
    transferred_at: transferredAt,
  });
  if (historyError) throw new Error(extractLeadErrorMessage(historyError));

  const { data, error } = await supabase
    .from("leads")
    .update({
      assigned_to: newOwner,
      assigned_to_user_id: newOwner,
      assigned_by_user_id: transferredBy,
      assigned_at: transferredAt,
      current_owner_role: ownerRole,
      status: "ASSIGNED",
      last_updated_by: transferredBy,
    })
    .eq("id", leadId)
    .select(LEADS_SELECT)
    .single();

  if (error) throw new Error(extractLeadErrorMessage(error));
  return mapLeadRow(data as SupabaseLeadRow);
}

export { CRM_LEAD_STATUSES };
