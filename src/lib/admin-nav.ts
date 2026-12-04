import type { ElementType } from "react";
import {
  FolderTree,
  LayoutDashboard,
  List,
  MapPin,
  Network,
  Settings,
  Upload,
  Users,
} from "lucide-react";
import type { AdminRole } from "./admin-auth";

export const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, roles: ["OWNER", "ADMIN", "REVIEWER"] as const },
  { href: "/admin/listings", label: "Listings", icon: List, roles: ["OWNER"] as const },
  { href: "/admin/imports", label: "Imports", icon: Upload, roles: ["OWNER"] as const },
  { href: "/admin/leads", label: "My Leads", icon: Users, roles: ["OWNER", "ADMIN", "REVIEWER"] as const },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, roles: ["OWNER"] as const },
  { href: "/admin/locations", label: "Locations", icon: MapPin, roles: ["OWNER"] as const },
  { href: "/admin/users", label: "Employee Portal", icon: Network, roles: ["OWNER"] as const },
  { href: "/admin/settings", label: "Settings", icon: Settings, roles: ["OWNER"] as const },
] as const;

export type AdminNavHref = (typeof ADMIN_NAV_ITEMS)[number]["href"];

export interface AdminNavItem {
  href: AdminNavHref;
  label: string;
  icon: ElementType;
}

export function getAdminNavForRole(role: AdminRole | string | null | undefined): AdminNavItem[] {
  const normalized = role?.trim().toUpperCase() ?? "REVIEWER";

  return ADMIN_NAV_ITEMS.filter((item) =>
    (item.roles as readonly string[]).includes(normalized),
  ).map(({ href, label, icon }) => ({
    href,
    label: href === "/admin/leads" && normalized === "OWNER" ? "Lead Assignment" : label,
    icon,
  }));
}

export function isAdminNavActive(pathname: string, href: AdminNavHref) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
