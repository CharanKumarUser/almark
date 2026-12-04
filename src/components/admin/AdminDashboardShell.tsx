"use client";

import type { ElementType, ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, LoaderCircle, LogOut } from "lucide-react";
import { AdminSidebarBrand } from "@/src/components/admin/AdminSidebarBrand";
import type { AdminPanel } from "@/src/lib/admin-panels";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AdminNavItem {
  value: AdminPanel;
  label: string;
  icon: ElementType;
  count: number;
}

interface AdminDashboardShellProps {
  activePanel: AdminPanel;
  onPanelChange: (panel: AdminPanel) => void;
  navItems: AdminNavItem[];
  currentTime: Date;
  currentAdmin: {
    email: string;
    role: string;
    displayName?: string | null;
    username?: string | null;
  } | null;
  onLogout: () => void;
  isLoggingOut: boolean;
  children: ReactNode;
}

export function AdminDashboardShell({
  activePanel,
  onPanelChange,
  navItems,
  currentTime,
  currentAdmin,
  onLogout,
  isLoggingOut,
  children,
}: AdminDashboardShellProps) {
  const clockFormatter = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
  const adminDisplayName =
    currentAdmin?.displayName?.trim() ||
    currentAdmin?.username?.trim() ||
    currentAdmin?.email ||
    "";
  const canOpenImport =
    currentAdmin?.role === "OWNER" || currentAdmin?.role === "ADMIN";

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-[100dvh]">
        <div className="border-b border-slate-100 px-5 py-5">
          <AdminSidebarBrand />
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePanel === item.value;

            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onPanelChange(item.value)}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition",
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className={cn("size-4", isActive ? "text-blue-600" : "text-slate-400")} />
                  {item.label}
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                    isActive ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500",
                  )}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>

        {currentAdmin ? (
          <div className="border-t border-slate-100 p-4">
            <p className="truncate text-xs font-medium text-slate-900">{adminDisplayName}</p>
            {adminDisplayName !== currentAdmin.email ? (
              <p className="mt-0.5 truncate text-[0.72rem] text-slate-500">{currentAdmin.email}</p>
            ) : null}
            <p className="mt-0.5 text-[0.68rem] font-semibold uppercase tracking-wider text-slate-400">
              {currentAdmin.role}
            </p>
          </div>
        ) : null}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="shrink-0 border-b border-slate-200/80 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                Admin workspace
              </p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                Control center
              </h1>
              <p className="mt-1 text-sm text-slate-500">Listings and leads at a glance.</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                <CalendarDays className="size-3.5 text-blue-600" />
                {clockFormatter.format(currentTime)}
              </span>
              {canOpenImport ? (
                <Link
                  href="/admin/import-businesses"
                  className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Import businesses
                </Link>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onLogout}
                disabled={isLoggingOut}
                className="rounded-full border-slate-200 bg-white text-slate-700"
              >
                {isLoggingOut ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Signing out...
                  </>
                ) : (
                  <>
                    <LogOut className="size-4" />
                    Sign out
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePanel === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onPanelChange(item.value)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    isActive
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  <Icon className="size-3.5" />
                  {item.label}
                  <span className="rounded-full bg-white/80 px-1.5 tabular-nums">{item.count}</span>
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex flex-1 flex-col p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
