import { getSupabaseServiceRoleClient } from "./supabase";

export type CrmLeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CONVERTED" | "LOST";

interface CrmLeadRow {
  id: number;
  lead_name: string;
  assigned_to: string;
  status: string;
  source: string | null;
  created_at: string;
}

export interface CrmLeadRecord {
  id: number;
  leadName: string;
  assignedTo: string;
  status: string;
  source: string | null;
  createdAt: string;
}

function mapLead(row: CrmLeadRow): CrmLeadRecord {
  return {
    id: row.id,
    leadName: row.lead_name,
    assignedTo: row.assigned_to,
    status: row.status,
    source: row.source,
    createdAt: row.created_at,
  };
}

export async function fetchScopedCrmLeads(employeeIds: string[]) {
  const supabase = getSupabaseServiceRoleClient();
  let query = supabase
    .from("crm_leads")
    .select("id, lead_name, assigned_to, status, source, created_at")
    .order("created_at", { ascending: false });

  if (employeeIds.length > 0) {
    query = query.in("assigned_to", employeeIds);
  } else {
    query = query.limit(0);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return ((data ?? []) as CrmLeadRow[]).map(mapLead);
}

export async function updateCrmLeadStatus(leadId: number, status: string, allowedEmployeeIds: string[]) {
  const supabase = getSupabaseServiceRoleClient();
  const { data, error } = await supabase
    .from("crm_leads")
    .update({ status })
    .eq("id", leadId)
    .in("assigned_to", allowedEmployeeIds)
    .select("id, lead_name, assigned_to, status, source, created_at")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("Lead not found or you do not have access.");
  return mapLead(data as CrmLeadRow);
}
