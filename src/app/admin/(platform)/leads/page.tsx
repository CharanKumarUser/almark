import type { Metadata } from "next";
import { AdminLeadsView } from "@/src/views/admin/AdminLeadsView";

export const metadata: Metadata = {
  title: "Leads | Allmark Admin",
};

export default function AdminLeadsPage() {
  return <AdminLeadsView />;
}
