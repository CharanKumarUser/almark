import type { Metadata } from "next";
import ForBusiness from "@/src/views/ForBusiness";
import { requireOwnerPageAccess } from "@/src/lib/owner-auth";

export const metadata: Metadata = {
  title: "Add Business | Allmark",
  description:
    "Submit a live business listing to Allmark and publish it directly into the directory.",
};

export default async function ForBusinessPage() {
  await requireOwnerPageAccess();

  return <ForBusiness />;
}


