"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Download, LoaderCircle } from "lucide-react";
import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import type { AdminRole } from "@/src/lib/admin-auth";
import { CRM_LEAD_STATUSES, type LeadRecord, type LeadStatus } from "@/src/lib/supabase-leads";

const leadStatusOptions: LeadStatus[] = [...CRM_LEAD_STATUSES];

interface AssignableEmployee {
  id: string;
  name: string;
  employeeId: string;
  role: string;
  reportingTo: string | null;
}

export function AdminLeadsView() {
  const router = useRouter();
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [assignableEmployees, setAssignableEmployees] = useState<AssignableEmployee[]>([]);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [busyLeadId, setBusyLeadId] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [leadDrafts, setLeadDrafts] = useState<Record<number, { remarks: string; followUpDate: string }>>({});

  const loadLeads = async () => {
    const response = await fetch("/api/admin/leads", { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));

    if (response.status === 401) {
      router.replace("/admin/login");
      return;
    }

    setLeads(Array.isArray(payload.leads) ? payload.leads : []);
    setAssignableEmployees(
      Array.isArray(payload.assignableEmployees) ? payload.assignableEmployees : [],
    );
    setAdminRole(
      payload.admin?.role === "OWNER" ||
        payload.admin?.role === "ADMIN" ||
        payload.admin?.role === "REVIEWER"
        ? payload.admin.role
        : null,
    );
    setMessage(typeof payload.message === "string" && !response.ok ? payload.message : "");
    setLeadDrafts((current) => {
      const next = { ...current };
      for (const lead of Array.isArray(payload.leads) ? payload.leads : []) {
        next[lead.id] = {
          remarks: typeof lead.remarks === "string" ? lead.remarks : "",
          followUpDate: typeof lead.followUpDate === "string" ? lead.followUpDate.slice(0, 10) : "",
        };
      }
      return next;
    });
    setIsLoading(false);
  };

  useEffect(() => {
    void loadLeads();
  }, [router]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return leads.filter((lead) => {
      const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
      const matchesSearch =
        !q ||
        [
          lead.name,
          lead.phone,
          lead.email,
          lead.businessName,
          lead.city,
          lead.area,
          lead.businessArea,
          lead.assignedEmployee?.name,
          lead.assignedEmployee?.employeeId,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [leads, search, statusFilter]);

  const updateLeadWork = async (leadId: number, status: LeadStatus) => {
    setBusyLeadId(leadId);
    setMessage("");
    const draft = leadDrafts[leadId] ?? { remarks: "", followUpDate: "" };
    const response = await fetch(`/api/admin/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        remarks: draft.remarks,
        followUpDate: draft.followUpDate,
      }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusyLeadId(null);

    if (payload.lead) {
      setLeads((current) => current.map((lead) => (lead.id === leadId ? payload.lead : lead)));
    } else {
      setMessage(payload.message ?? "We couldn't update that lead.");
    }
  };

  const assignLead = async (leadId: number, assignedTo: string) => {
    setBusyLeadId(leadId);
    setMessage("");
    const response = await fetch(`/api/admin/leads/${leadId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedTo: assignedTo || null }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusyLeadId(null);

    if (payload.lead) {
      setLeads((current) => current.map((lead) => (lead.id === leadId ? payload.lead : lead)));
    } else {
      setMessage(payload.message ?? "We couldn't assign that lead.");
    }
  };

  const updateDraft = (leadId: number, patch: Partial<{ remarks: string; followUpDate: string }>) => {
    setLeadDrafts((current) => ({
      ...current,
      [leadId]: {
        remarks: current[leadId]?.remarks ?? "",
        followUpDate: current[leadId]?.followUpDate ?? "",
        ...patch,
      },
    }));
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title={adminRole === "OWNER" ? "Lead Assignment" : "Sales Leads"}
        description={
          adminRole === "OWNER"
            ? "Assign incoming leads across the sales hierarchy, track transfers, and monitor conversion."
            : "Lead access follows SUPER_ADMIN, NSM, RSM, ASM, and RM reporting hierarchy."
        }
        actions={
          <Button variant="outline" size="sm" disabled={filtered.length === 0}>
            <Download className="size-4" />
            Export
          </Button>
        }
      />

      <div className="sticky top-0 z-10 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, city, area, employee"
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm outline-none md:col-span-2"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "all")}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          >
            <option value="all">All statuses</option>
            {leadStatusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
        {message ? (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {message}
          </p>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="size-6 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] border-collapse text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Business</th>
                  <th className="px-4 py-3 text-left">Area / City</th>
                  <th className="px-4 py-3 text-left">Type</th>
                  <th className="px-4 py-3 text-left">Assigned To</th>
                  <th className="px-4 py-3 text-left">Follow-up / Remarks</th>
                  <th className="px-4 py-3 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                      No leads found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((lead) => (
                    <tr key={lead.id} className="border-t border-slate-100">
                      <td className="px-4 py-3">
                        <p className="font-medium">{lead.name || "-"}</p>
                        <p className="text-xs text-slate-500">{lead.phone || "-"}</p>
                        {lead.email ? <p className="text-xs text-slate-500">{lead.email}</p> : null}
                      </td>
                      <td className="px-4 py-3">
                        <p>{lead.businessName ?? `ID ${lead.businessId}`}</p>
                        <p className="text-xs text-slate-500">
                          {lead.category || lead.businessCategory || "-"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p>{lead.area || lead.businessArea || "-"}</p>
                        <p className="text-xs text-slate-500">
                          {[lead.city || lead.businessCity, lead.state].filter(Boolean).join(", ") || "-"}
                        </p>
                      </td>
                      <td className="px-4 py-3">{lead.leadType}</td>
                      <td className="px-4 py-3">
                        {assignableEmployees.length > 0 ? (
                          <select
                            value={lead.assignedTo ?? ""}
                            disabled={busyLeadId === lead.id}
                            onChange={(e) => void assignLead(lead.id, e.target.value)}
                            className="h-9 rounded-full border border-slate-200 px-3 text-xs"
                          >
                            <option value="">Unassigned</option>
                            {assignableEmployees.map((employee) => (
                              <option key={employee.id} value={employee.id}>
                                {employee.name} ({employee.role})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div>
                            <p>{lead.assignedEmployee?.name ?? "Unassigned"}</p>
                            {lead.assignedEmployee ? (
                              <p className="text-xs text-slate-500">
                                {lead.assignedEmployee.employeeId} - {lead.assignedEmployee.role}
                              </p>
                            ) : null}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <CalendarClock className="size-4 text-slate-400" />
                            <input
                              type="date"
                              value={leadDrafts[lead.id]?.followUpDate ?? ""}
                              disabled={busyLeadId === lead.id}
                              onChange={(e) => updateDraft(lead.id, { followUpDate: e.target.value })}
                              className="h-8 rounded-lg border border-slate-200 px-2 text-xs"
                            />
                          </div>
                          <input
                            value={leadDrafts[lead.id]?.remarks ?? ""}
                            disabled={busyLeadId === lead.id}
                            onChange={(e) => updateDraft(lead.id, { remarks: e.target.value })}
                            placeholder="Add remark"
                            className="h-8 w-full rounded-lg border border-slate-200 px-2 text-xs"
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={lead.status}
                          disabled={busyLeadId === lead.id}
                          onChange={(e) => void updateLeadWork(lead.id, e.target.value as LeadStatus)}
                          className="h-9 rounded-full border border-slate-200 px-3 text-xs"
                        >
                          {leadStatusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
