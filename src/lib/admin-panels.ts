export const ADMIN_PANELS = ["businesses", "queue", "leads", "team"] as const;

export type AdminPanel = (typeof ADMIN_PANELS)[number];

const REVIEWER_DEFAULT_PANELS: AdminPanel[] = ["businesses", "queue", "leads"];

export function normalizeAdminPanels(
  value: unknown,
  fallback: readonly AdminPanel[] = REVIEWER_DEFAULT_PANELS,
) {
  const sourceValues = Array.isArray(value) ? value : [];
  const normalized = sourceValues
    .map((panel) => (typeof panel === "string" ? panel.trim().toLowerCase() : ""))
    .filter((panel): panel is AdminPanel => ADMIN_PANELS.includes(panel as AdminPanel));

  const uniquePanels = [...new Set(normalized)];

  if (uniquePanels.length > 0) {
    return ADMIN_PANELS.filter((panel) => uniquePanels.includes(panel));
  }

  return ADMIN_PANELS.filter((panel) => fallback.includes(panel));
}

export function getDefaultPanelsForAdminRole(role: string | null | undefined) {
  const normalizedRole = role?.trim().toUpperCase();

  if (normalizedRole === "OWNER" || normalizedRole === "ADMIN") {
    return [...ADMIN_PANELS];
  }

  return [...REVIEWER_DEFAULT_PANELS];
}
