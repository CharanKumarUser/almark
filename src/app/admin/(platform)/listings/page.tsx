import type { Metadata } from "next";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";
import { AdminListingsView } from "@/src/views/admin/AdminListingsView";

export const metadata: Metadata = {
  title: "Listings | Allmark Admin",
};

export default async function AdminListingsPage() {
  const access = await requireAdminPageAccess(["OWNER"]);
  return <AdminListingsView admin={access} />;
}
