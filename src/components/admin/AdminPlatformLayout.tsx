"use client";

import type { ReactNode } from "react";
import type { AdminAccess } from "@/src/lib/admin-auth";
import { AdminPlatformShell } from "./AdminPlatformShell";

interface AdminPlatformLayoutProps {
  admin: AdminAccess;
  children: ReactNode;
}

export function AdminPlatformLayout({ admin, children }: AdminPlatformLayoutProps) {
  return <AdminPlatformShell admin={admin}>{children}</AdminPlatformShell>;
}
