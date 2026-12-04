import type { Metadata } from "next";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";
import { AdminUsersView } from "@/src/views/admin/AdminUsersView";

export const metadata: Metadata = {
  title: "Admin Users | Allmark Admin",
};

export default async function AdminUsersPage() {
  const access = await requireAdminPageAccess(["OWNER"]);
  return <AdminUsersView role={access.role} />;
}
