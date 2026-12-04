import type { Metadata } from "next";
import OwnerDashboard from "@/src/views/OwnerDashboard";
import { requireOwnerPageAccess } from "@/src/lib/owner-auth";
import { fetchOwnerBusinessesFromSupabase } from "@/src/lib/supabase-businesses";

export const metadata: Metadata = {
  title: "Owner Dashboard | Allmark",
  description: "Manage the businesses connected to your Allmark owner account.",
};

export default async function DashboardPage() {
  const owner = await requireOwnerPageAccess();
  const businesses = await fetchOwnerBusinessesFromSupabase(owner.userId);

  return <OwnerDashboard owner={owner} initialBusinesses={businesses} />;
}
