"use client";

import { useEffect, useMemo, useState, type ReactElement } from "react";
import {
  ChevronDown,
  ChevronRight,
  KeyRound,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import type { AdminRole } from "@/src/lib/admin-auth";
import { CRM_ROLES, type CrmEmployeeStatus, type CrmRole } from "@/src/lib/crm-rbac";

interface AdminUsersViewProps {
  role: AdminRole;
}

interface EmployeeRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  employeeId: string;
  role: CrmRole;
  reportingTo: string | null;
  stateScope: string | null;
  cityScope: string | null;
  teamCode: string | null;
  designation: string | null;
  status: CrmEmployeeStatus;
  createdAt?: string;
  updatedAt?: string;
}

interface EmployeeFormState {
  name: string;
  email: string;
  phone: string;
  employeeId: string;
  role: CrmRole;
  reportingTo: string;
  stateScope: string;
  cityScope: string;
  teamCode: string;
  designation: string;
  password: string;
  status: CrmEmployeeStatus;
}

const emptyForm: EmployeeFormState = {
  name: "",
  email: "",
  phone: "",
  employeeId: "",
  role: "RM",
  reportingTo: "",
  stateScope: "",
  cityScope: "",
  teamCode: "",
  designation: "",
  password: "",
  status: "ACTIVE",
};

const ROLE_LEVEL: Record<CrmRole, number> = {
  SUPER_ADMIN: 5,
  NSM: 4,
  RSM: 3,
  ASM: 2,
  RM: 1,
};

const pageSize = 8;

function isEmployeeRecord(value: unknown): value is EmployeeRecord {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.email === "string" &&
    typeof item.employeeId === "string" &&
    CRM_ROLES.includes(item.role as CrmRole)
  );
}

function toForm(employee: EmployeeRecord): EmployeeFormState {
  return {
    name: employee.name,
    email: employee.email,
    phone: employee.phone ?? "",
    employeeId: employee.employeeId,
    role: employee.role,
    reportingTo: employee.reportingTo ?? "",
    stateScope: employee.stateScope ?? "",
    cityScope: employee.cityScope ?? "",
    teamCode: employee.teamCode ?? "",
    designation: employee.designation ?? "",
    password: "",
    status: employee.status,
  };
}

function statusClass(status: CrmEmployeeStatus) {
  return status === "ACTIVE"
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : "border-slate-200 bg-slate-100 text-slate-500";
}

export function AdminUsersView({ role }: AdminUsersViewProps) {
  const [employees, setEmployees] = useState<EmployeeRecord[]>([]);
  const [form, setForm] = useState<EmployeeFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<CrmRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<CrmEmployeeStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const editingEmployee = useMemo(
    () => employees.find((employee) => employee.id === editingId) ?? null,
    [editingId, employees],
  );

  const byId = useMemo(
    () => new Map(employees.map((employee) => [employee.id, employee])),
    [employees],
  );

  const byManager = useMemo(() => {
    const map = new Map<string, EmployeeRecord[]>();
    for (const employee of employees) {
      const manager = employee.reportingTo ?? "__root__";
      const list = map.get(manager) ?? [];
      list.push(employee);
      map.set(manager, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => ROLE_LEVEL[b.role] - ROLE_LEVEL[a.role] || a.name.localeCompare(b.name));
    }
    return map;
  }, [employees]);

  const descendantIds = useMemo(() => {
    const walk = (employeeId: string, output = new Set<string>()) => {
      for (const child of byManager.get(employeeId) ?? []) {
        if (output.has(child.id)) continue;
        output.add(child.id);
        walk(child.id, output);
      }
      return output;
    };

    const map = new Map<string, Set<string>>();
    for (const employee of employees) {
      map.set(employee.id, walk(employee.id));
    }
    return map;
  }, [byManager, employees]);

  const teamCount = (employeeId: string) => descendantIds.get(employeeId)?.size ?? 0;

  const managerOptions = useMemo(() => {
    const blocked = editingId ? descendantIds.get(editingId) ?? new Set<string>() : new Set<string>();
    return employees.filter((employee) => {
      if (employee.id === editingId || blocked.has(employee.id)) return false;
      return ROLE_LEVEL[employee.role] > ROLE_LEVEL[form.role];
    });
  }, [descendantIds, editingId, employees, form.role]);

  const summary = useMemo(() => {
    const base: Record<CrmRole, number> = {
      SUPER_ADMIN: 0,
      NSM: 0,
      RSM: 0,
      ASM: 0,
      RM: 0,
    };
    for (const employee of employees) {
      base[employee.role] += 1;
    }
    return base;
  }, [employees]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((employee) => {
      const manager = employee.reportingTo ? byId.get(employee.reportingTo) : null;
      const matchesSearch =
        !q ||
        [employee.name, employee.email, employee.employeeId, employee.phone, manager?.name]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(q));
      const matchesRole = roleFilter === "all" || employee.role === roleFilter;
      const matchesStatus = statusFilter === "all" || employee.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [byId, employees, roleFilter, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleEmployees = filtered.slice((page - 1) * pageSize, page * pageSize);

  const loadEmployees = async () => {
    setIsLoading(true);
    const response = await fetch("/api/admin/users", { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    setEmployees(Array.isArray(payload.employees) ? payload.employees.filter(isEmployeeRecord) : []);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadEmployees();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search, roleFilter, statusFilter]);

  useEffect(() => {
    setPage((current) => Math.min(current, totalPages));
  }, [totalPages]);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const updateFormField = <Key extends keyof EmployeeFormState>(
    field: Key,
    value: EmployeeFormState[Key],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setMessage("");
  };

  const submitEmployee = async () => {
    setMessage("");
    if (!form.name.trim() || !form.email.trim() || !form.employeeId.trim()) {
      setMessage("Name, email and employee ID are required.");
      return;
    }
    if (!editingId && form.password.trim().length < 8) {
      setMessage("Password must be at least 8 characters.");
      return;
    }
      const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      employeeId: form.employeeId.trim(),
      stateScope: form.stateScope.trim(),
      cityScope: form.cityScope.trim(),
      teamCode: form.teamCode.trim(),
      designation: form.designation.trim(),
      reportingTo: form.reportingTo || null,
    };
    const response = await fetch(editingId ? `/api/admin/users/${editingId}` : "/api/admin/users", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingId && !form.password ? { ...payload, password: undefined } : payload),
    });
    const result = await response.json().catch(() => ({}));
    setMessage(
      result.message ??
        (response.ok
          ? editingId
            ? "Employee updated."
            : "Employee created."
          : "Employee action failed."),
    );

    if (response.ok) {
      resetForm();
      await loadEmployees();
    }
  };

  const editEmployee = (employee: EmployeeRecord) => {
    setMessage("");
    setEditingId(employee.id);
    setForm(toForm(employee));
  };

  const updateEmployee = async (employee: EmployeeRecord, patch: Partial<EmployeeFormState>) => {
    setBusyId(employee.id);
    setMessage("");
    const response = await fetch(`/api/admin/users/${employee.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...patch,
        reportingTo: patch.reportingTo === "" ? null : patch.reportingTo,
      }),
    });
    const result = await response.json().catch(() => ({}));
    setBusyId(null);
    setMessage(result.message ?? (response.ok ? "Employee updated." : "Employee update failed."));
    if (response.ok) await loadEmployees();
  };

  const resetPassword = async (employee: EmployeeRecord) => {
    const password = window.prompt(`New password for ${employee.name}`);
    if (password === null) return;
    await updateEmployee(employee, { password });
  };

  const deleteEmployee = async (employee: EmployeeRecord) => {
    if (!window.confirm(`Delete ${employee.name}? This cannot be undone.`)) return;
    setBusyId(employee.id);
    setMessage("");
    const response = await fetch(`/api/admin/users/${employee.id}`, { method: "DELETE" });
    const result = await response.json().catch(() => ({}));
    setBusyId(null);
    setMessage(result.message ?? (response.ok ? "Employee deleted." : "Employee delete failed."));
    if (response.ok) {
      if (editingId === employee.id) resetForm();
      await loadEmployees();
    }
  };

  const toggleExpanded = (employeeId: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(employeeId)) {
        next.delete(employeeId);
      } else {
        next.add(employeeId);
      }
      return next;
    });
  };

  const renderNode = (managerId: string | null, depth = 0, visited = new Set<string>()): ReactElement[] => {
    const key = managerId ?? "__root__";
    const nodes = byManager.get(key) ?? [];

    return nodes.flatMap((employee) => {
      if (visited.has(employee.id)) return [];
      const nextVisited = new Set(visited);
      nextVisited.add(employee.id);
      const children = byManager.get(employee.id) ?? [];
      const isOpen = expanded.has(employee.id) || depth < 1;
      const count = teamCount(employee.id);

      return [
        <div key={employee.id} className="space-y-2">
          <div
            className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm"
            style={{ marginLeft: Math.min(depth * 18, 72) }}
          >
            <button
              type="button"
              title={children.length > 0 ? "Expand team" : "No direct reports"}
              onClick={() => toggleExpanded(employee.id)}
              disabled={children.length === 0}
              className="flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 disabled:opacity-30"
            >
              {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
            </button>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-slate-900">
                {employee.name} <span className="text-xs text-slate-500">({employee.role})</span>
              </p>
              <p className="truncate text-xs text-slate-500">
                {employee.employeeId} - {employee.email}
              </p>
            </div>
            <span className="rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-500">
              {count} team
            </span>
            <span className={`rounded-md border px-2 py-1 text-xs ${statusClass(employee.status)}`}>
              {employee.status}
            </span>
          </div>
          {isOpen ? renderNode(employee.id, depth + 1, nextVisited) : []}
        </div>,
      ];
    });
  };

  const inputClass = "h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-400";
  const labelClass = "space-y-1 text-xs font-medium text-slate-500";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Employee Portal"
        description={`Manage CRM hierarchy, roles, and employee access. Total employees: ${employees.length}.`}
      />

      <div className="grid gap-3 md:grid-cols-5">
        {CRM_ROLES.map((item) => (
          <div key={item} className="rounded-lg border border-slate-200 bg-white p-3">
            <p className="text-xs font-medium text-slate-500">{item}</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{summary[item]}</p>
          </div>
        ))}
      </div>

      {role !== "OWNER" ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Employee management is restricted to SUPER_ADMIN. You can view the hierarchy for context.
        </div>
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {editingEmployee ? `Edit ${editingEmployee.name}` : "Create Employee"}
              </h3>
              <p className="text-xs text-slate-500">
                Reporting managers must be above the employee role.
              </p>
            </div>
            {editingId ? (
              <Button variant="outline" size="sm" onClick={resetForm}>
                <X className="size-4" />
                Cancel
              </Button>
            ) : null}
          </div>

          <div className="grid gap-3 md:grid-cols-4">
            <label className={labelClass}>
              Name
              <input className={inputClass} value={form.name} onChange={(e) => updateFormField("name", e.target.value)} />
            </label>
            <label className={labelClass}>
              Email
              <input className={inputClass} value={form.email} onChange={(e) => updateFormField("email", e.target.value)} />
            </label>
            <label className={labelClass}>
              Phone
              <input className={inputClass} value={form.phone} onChange={(e) => updateFormField("phone", e.target.value)} />
            </label>
            <label className={labelClass}>
              Employee ID
              <input className={inputClass} value={form.employeeId} onChange={(e) => updateFormField("employeeId", e.target.value)} />
            </label>
            <label className={labelClass}>
              Role
              <select
                className={inputClass}
                value={form.role}
                onChange={(e) => {
                  setForm((s) => ({ ...s, role: e.target.value as CrmRole, reportingTo: "" }));
                  setMessage("");
                }}
              >
                {CRM_ROLES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Reporting To
              <select className={inputClass} value={form.reportingTo} onChange={(e) => updateFormField("reportingTo", e.target.value)}>
                <option value="">No manager</option>
                {managerOptions.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name} ({employee.role})
                  </option>
                ))}
              </select>
            </label>
            <label className={labelClass}>
              Password
              <input
                className={inputClass}
                placeholder={editingId ? "Leave blank to keep" : "Minimum 8 characters"}
                type="password"
                value={form.password}
                onChange={(e) => updateFormField("password", e.target.value)}
              />
            </label>
            <label className={labelClass}>
              Status
              <select className={inputClass} value={form.status} onChange={(e) => updateFormField("status", e.target.value as CrmEmployeeStatus)}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </label>
            <label className={labelClass}>
              State Scope
              <input className={inputClass} value={form.stateScope} onChange={(e) => updateFormField("stateScope", e.target.value)} />
            </label>
            <label className={labelClass}>
              City Scope
              <input className={inputClass} value={form.cityScope} onChange={(e) => updateFormField("cityScope", e.target.value)} />
            </label>
            <label className={labelClass}>
              Team Code
              <input className={inputClass} value={form.teamCode} onChange={(e) => updateFormField("teamCode", e.target.value)} />
            </label>
            <label className={labelClass}>
              Designation
              <input className={inputClass} value={form.designation} onChange={(e) => updateFormField("designation", e.target.value)} />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={() => void submitEmployee()}>
              {editingId ? <Pencil className="size-4" /> : <Plus className="size-4" />}
              {editingId ? "Save Changes" : "Add Employee"}
            </Button>
            {message ? <p className="text-sm text-slate-600">{message}</p> : null}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-slate-200 bg-white">
        <div className="grid gap-3 border-b border-slate-200 p-4 md:grid-cols-[1fr_160px_160px]">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              className="h-10 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-400"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees"
            />
          </label>
          <select className={inputClass} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as CrmRole | "all")}>
            <option value="all">All roles</option>
            {CRM_ROLES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select className={inputClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as CrmEmployeeStatus | "all")}>
            <option value="all">All status</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left">Employee</th>
                <th className="px-4 py-3 text-left">Role</th>
                <th className="px-4 py-3 text-left">Manager</th>
                <th className="px-4 py-3 text-left">Scope</th>
                <th className="px-4 py-3 text-left">Team</th>
                <th className="px-4 py-3 text-left">Status</th>
                {role === "OWNER" ? <th className="px-4 py-3 text-right">Actions</th> : null}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan={role === "OWNER" ? 7 : 6}>
                    Loading employees...
                  </td>
                </tr>
              ) : visibleEmployees.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan={role === "OWNER" ? 7 : 6}>
                    No employees found.
                  </td>
                </tr>
              ) : (
                visibleEmployees.map((employee) => {
                  const manager = employee.reportingTo ? byId.get(employee.reportingTo) : null;
                  return (
                    <tr key={employee.id} className="border-t border-slate-100">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{employee.name}</p>
                        <p className="text-xs text-slate-500">{employee.employeeId} - {employee.email}</p>
                        {employee.phone ? <p className="text-xs text-slate-500">{employee.phone}</p> : null}
                      </td>
                      <td className="px-4 py-3">{employee.role}</td>
                      <td className="px-4 py-3">{manager ? `${manager.name} (${manager.role})` : "None"}</td>
                      <td className="px-4 py-3">
                        <p>{[employee.cityScope, employee.stateScope].filter(Boolean).join(", ") || "-"}</p>
                        <p className="text-xs text-slate-500">{employee.teamCode || employee.designation || "-"}</p>
                      </td>
                      <td className="px-4 py-3">{teamCount(employee.id)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-md border px-2 py-1 text-xs ${statusClass(employee.status)}`}>
                          {employee.status}
                        </span>
                      </td>
                      {role === "OWNER" ? (
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Button title="Edit employee" variant="outline" size="icon-sm" onClick={() => editEmployee(employee)}>
                              <Pencil className="size-4" />
                            </Button>
                            <Button
                              title={employee.status === "ACTIVE" ? "Deactivate employee" : "Activate employee"}
                              variant="outline"
                              size="icon-sm"
                              disabled={busyId === employee.id}
                              onClick={() =>
                                void updateEmployee(employee, {
                                  status: employee.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                                })
                              }
                            >
                              {employee.status === "ACTIVE" ? <UserX className="size-4" /> : <UserCheck className="size-4" />}
                            </Button>
                            <Button title="Reset password" variant="outline" size="icon-sm" disabled={busyId === employee.id} onClick={() => void resetPassword(employee)}>
                              <KeyRound className="size-4" />
                            </Button>
                            <Button title="Delete employee" variant="destructive" size="icon-sm" disabled={busyId === employee.id} onClick={() => void deleteEmployee(employee)}>
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 text-sm text-slate-500">
          <span>
            Showing {visibleEmployees.length} of {filtered.length} employees
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>
              Previous
            </Button>
            <span>
              Page {page} of {totalPages}
            </span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>
              Next
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Hierarchy Tree View</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setExpanded(new Set(employees.map((employee) => employee.id)))}
          >
            Expand All
          </Button>
        </div>
        <div className="space-y-2">{renderNode(null)}</div>
      </div>
    </div>
  );
}
