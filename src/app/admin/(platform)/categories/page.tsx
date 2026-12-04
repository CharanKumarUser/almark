import type { Metadata } from "next";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";
import { AdminCategoriesView } from "@/src/views/admin/AdminCategoriesView";

export const metadata: Metadata = {
  title: "Categories | Allmark Admin",
};

export default async function AdminCategoriesPage() {
  await requireAdminPageAccess(["OWNER"]);
  return <AdminCategoriesView />;
}

