import type { Metadata } from "next";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";
import { AdminSettingsView } from "@/src/views/admin/AdminSettingsView";

export const metadata: Metadata = {
  title: "Settings | Allmark Admin",
};

export default async function AdminSettingsPage() {
  await requireAdminPageAccess(["OWNER"]);
  return <AdminSettingsView />;
}

