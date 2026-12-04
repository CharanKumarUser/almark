import type { Metadata } from "next";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";
import { AdminImportsPage } from "@/src/views/admin/AdminImportsPage";

export const metadata: Metadata = {
  title: "Imports | Allmark Admin",
};

export default async function AdminImportsRoutePage() {
  await requireAdminPageAccess(["OWNER"]);
  return <AdminImportsPage />;
}

