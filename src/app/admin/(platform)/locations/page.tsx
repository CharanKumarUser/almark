import type { Metadata } from "next";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";
import { AdminLocationsView } from "@/src/views/admin/AdminLocationsView";

export const metadata: Metadata = {
  title: "Locations | Allmark Admin",
};

export default async function AdminLocationsPage() {
  await requireAdminPageAccess(["OWNER"]);
  return <AdminLocationsView />;
}

