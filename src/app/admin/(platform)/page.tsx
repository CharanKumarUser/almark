import type { Metadata } from "next";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";
import { AdminDashboardOverview } from "@/src/views/admin/AdminDashboardOverview";

export const metadata: Metadata = {
  title: "Dashboard | Allmark Admin",
  description: "Platform overview for listings, leads, imports, and distribution metrics.",
};

export default async function AdminDashboardPage() {
  const access = await requireAdminPageAccess();
  return <AdminDashboardOverview admin={access} />;
}
