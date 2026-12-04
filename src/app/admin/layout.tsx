import type { ReactNode } from "react";
import { AdminLightLock } from "@/src/components/admin/AdminLightLock";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <AdminLightLock>{children}</AdminLightLock>;
}
