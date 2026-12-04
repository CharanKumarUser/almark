import type { Metadata } from "next";
import AdminLogin from "@/src/views/AdminLogin";
import { redirectAuthenticatedAdmin } from "@/src/lib/admin-auth";

export const metadata: Metadata = {
  title: "Admin Login | Allmark",
  description: "Secure access for the Allmark listing review dashboard.",
};

export default async function AdminLoginPage() {
  await redirectAuthenticatedAdmin();

  return <AdminLogin />;
}

