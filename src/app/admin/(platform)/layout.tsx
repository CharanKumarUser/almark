import type { ReactNode } from "react";
import { AdminPlatformLayout } from "@/src/components/admin/AdminPlatformLayout";
import { requireAdminPageAccess } from "@/src/lib/admin-auth";

export default async function AdminPlatformRouteLayout({ children }: { children: ReactNode }) {
  const access = await requireAdminPageAccess();

  return <AdminPlatformLayout admin={access}>{children}</AdminPlatformLayout>;
}
