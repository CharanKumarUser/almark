"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, LoaderCircle, LogOut } from "lucide-react";
import { AdminSidebarBrand } from "@/src/components/admin/AdminSidebarBrand";
import type { AdminAccess } from "@/src/lib/admin-auth";
import { getAdminNavForRole, isAdminNavActive } from "@/src/lib/admin-nav";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AdminPlatformShellProps {
  admin: AdminAccess;
  children: React.ReactNode;
}

export function AdminPlatformShell({ admin, children }: AdminPlatformShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = getAdminNavForRole(admin.role);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => setCurrentTime(new Date()), 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const clockFormatter = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

  const adminDisplayName =
    admin.displayName?.trim() || admin.username?.trim() || admin.email;

  const activeItem = navItems.find((item) => isAdminNavActive(pathname, item.href));

  const handleLogout = async () => {
    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/admin/login", { method: "DELETE" });

      if (!response.ok) {
        throw new Error("Sign out failed.");
      }

      router.replace("/admin/login");
      router.refresh();
    } catch {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#eef2f7]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-[100dvh]">
        <div className="border-b border-slate-100 px-5 py-5">
          <AdminSidebarBrand />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isAdminNavActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <Icon className={cn("size-4", isActive ? "text-blue-600" : "text-slate-400")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <p className="truncate text-xs font-medium text-slate-900">{adminDisplayName}</p>
          <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400">
            {admin.crmRole ?? admin.role}
          </p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 border-b border-slate-200/80 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                Allmark Admin
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900">
                {activeItem?.label ?? "Platform"}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                <CalendarDays className="size-3.5 text-blue-600" />
                {clockFormatter.format(currentTime)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="rounded-full"
              >
                {isLoggingOut ? (
                  <LoaderCircle className="size-4 animate-spin" />
                ) : (
                  <LogOut className="size-4" />
                )}
                Sign out
              </Button>
            </div>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = isAdminNavActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold",
                    isActive
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
