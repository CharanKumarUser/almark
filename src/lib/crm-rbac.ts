export const CRM_ROLES = ["SUPER_ADMIN", "NSM", "RSM", "ASM", "RM"] as const;
export const CRM_LEAD_STATUSES = [
  "NEW",
  "ASSIGNED",
  "CONTACTED",
  "FOLLOW_UP",
  "INTERESTED",
  "NOT_INTERESTED",
  "CALL_BACK",
  "CONVERTED",
  "CLOSED",
  "SPAM",
] as const;

export type CrmRole = (typeof CRM_ROLES)[number];
export type CrmLeadStatus = (typeof CRM_LEAD_STATUSES)[number];
export type CrmEmployeeStatus = "ACTIVE" | "INACTIVE";

export interface CrmEmployee {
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
  createdAt: string;
  updatedAt: string;
}

const ROLE_LEVEL: Record<CrmRole, number> = {
  SUPER_ADMIN: 5,
  NSM: 4,
  RSM: 3,
  ASM: 2,
  RM: 1,
};

export function normalizeCrmRole(value: string | null | undefined): CrmRole | null {
  const normalized = value?.trim().toUpperCase();
  if (!normalized) {
    return null;
  }
  return CRM_ROLES.find((role) => role === normalized) ?? null;
}

export function isCrmManagerRole(role: CrmRole) {
  return role === "SUPER_ADMIN" || role === "NSM" || role === "RSM" || role === "ASM";
}

export function canManageEmployees(role: CrmRole) {
  return role === "SUPER_ADMIN";
}

export function canAssignReporter(managerRole: CrmRole, reporteeRole: CrmRole) {
  return ROLE_LEVEL[managerRole] > ROLE_LEVEL[reporteeRole];
}

export function normalizeCrmLeadStatus(value: string | null | undefined): CrmLeadStatus {
  const normalized = value?.trim().toUpperCase();
  return CRM_LEAD_STATUSES.find((status) => status === normalized) ?? "NEW";
}

export function canAssignLeadToRole(actorRole: CrmRole, targetRole: CrmRole) {
  if (actorRole === "SUPER_ADMIN") return true;
  if (actorRole === "NSM") return targetRole === "RSM";
  if (actorRole === "RSM") return targetRole === "ASM";
  if (actorRole === "ASM") return targetRole === "RM";
  return false;
}

export function canTransferBetweenRoles(actorRole: CrmRole, oldOwnerRole: CrmRole | null, newOwnerRole: CrmRole) {
  if (actorRole === "SUPER_ADMIN") return true;
  if (actorRole === "NSM") return oldOwnerRole === "RSM" && newOwnerRole === "RSM";
  if (actorRole === "RSM") return oldOwnerRole === "ASM" && newOwnerRole === "ASM";
  if (actorRole === "ASM") return oldOwnerRole === "RM" && newOwnerRole === "RM";
  return false;
}

export function canEditLeadDetails(role: CrmRole) {
  return role === "SUPER_ADMIN" || role === "ASM";
}

export function canViewAllLeads(role: CrmRole) {
  return role === "SUPER_ADMIN";
}

export function isAncestorInHierarchy(
  employees: CrmEmployee[],
  ancestorId: string,
  employeeId: string,
): boolean {
  const byId = new Map(employees.map((employee) => [employee.id, employee]));
  let current = byId.get(employeeId);

  while (current?.reportingTo) {
    if (current.reportingTo === ancestorId) {
      return true;
    }
    current = byId.get(current.reportingTo);
  }

  return false;
}

export function getDescendantEmployeeIds(employees: CrmEmployee[], rootEmployeeId: string) {
  const childrenByParent = new Map<string, string[]>();
  for (const employee of employees) {
    if (!employee.reportingTo) continue;
    const existing = childrenByParent.get(employee.reportingTo) ?? [];
    existing.push(employee.id);
    childrenByParent.set(employee.reportingTo, existing);
  }

  const output = new Set<string>();
  const queue = [rootEmployeeId];

  while (queue.length > 0) {
    const next = queue.shift();
    if (!next) continue;
    const children = childrenByParent.get(next) ?? [];
    for (const childId of children) {
      if (output.has(childId)) continue;
      output.add(childId);
      queue.push(childId);
    }
  }

  return [...output];
}

export function buildHierarchyTree(employees: CrmEmployee[]) {
  const byId = new Map(employees.map((employee) => [employee.id, { ...employee, children: [] as string[] }]));
  const roots: string[] = [];

  for (const employee of employees) {
    if (employee.reportingTo && byId.has(employee.reportingTo)) {
      byId.get(employee.reportingTo)?.children.push(employee.id);
    } else {
      roots.push(employee.id);
    }
  }

  return { roots, byId };
}
