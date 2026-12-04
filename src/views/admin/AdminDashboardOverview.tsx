"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Clock3,
  ListChecks,
  LoaderCircle,
  MapPin,
  PieChart,
  ShieldCheck,
  UserRound,
  Upload,
  Users,
} from "lucide-react";
import { AdminStatCard } from "@/src/components/admin/AdminStatCard";
import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";
import { cn } from "@/lib/utils";
import type { AdminAccess } from "@/src/lib/admin-auth";

interface DashboardStats {
  totalListings: number;
  totalLeads: number;
  newImports: number;
  pendingApprovals: number;
  approvedListings: number;
  categoryDistribution: Array<{ label: string; count: number }>;
  stateDistribution: Array<{ label: string; count: number }>;
  recentActivity: Array<{ id: string; type: string; label: string; createdAt: string }>;
}

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

function DistributionBar({
  items,
  emptyLabel,
}: {
  items: Array<{ label: string; count: number }>;
  emptyLabel: string;
}) {
  const max = Math.max(...items.map((item) => item.count), 1);

  if (items.length === 0) {
    return <p className="text-sm text-slate-500">{emptyLabel}</p>;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-slate-700">{item.label}</span>
            <span className="tabular-nums text-slate-500">{item.count}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500"
              style={{ width: `${Math.round((item.count / max) * 100)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmployeeCrmDashboard({ admin }: { admin: AdminAccess }) {
  const crmRole = admin.crmRole ?? (admin.role === "ADMIN" ? "ASM" : "RM");
  const roleLabel: Record<string, string> = {
    NSM: "National Sales Manager",
    RSM: "Regional Sales Manager",
    ASM: "Area Sales Manager",
    RM: "Relationship Manager",
  };
  const dashboardCopy: Record<string, string> = {
    NSM: "National overview, regional performance, conversion analytics, and team metrics.",
    RSM: "Regional overview, ASM performance, lead allocation, and conversion trends.",
    ASM: "Team leads, RM performance, conversion rate, and lead distribution.",
    RM: "My leads, follow-ups, today's calls, converted leads, and pending work.",
  };
  const scopeLabel = dashboardCopy[crmRole] ?? "Lead visibility follows the reporting hierarchy.";

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`${roleLabel[crmRole] ?? "Sales"} workspace`}
        description={scopeLabel}
        actions={
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <ListChecks className="size-4" />
            Open my leads
          </Link>
        }
      />

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UserRound className="size-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Employee</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {admin.displayName || admin.username || admin.email}
          </p>
          <p className="mt-1 text-sm text-slate-500">{admin.email}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="size-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">CRM access</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{crmRole}</p>
          <p className="mt-1 text-sm text-slate-500">Permissions are role and hierarchy based.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Users className="size-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Lead scope</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {crmRole === "RM" ? "Own leads" : "Team leads"}
          </p>
          <p className="mt-1 text-sm text-slate-500">Visibility follows reporting hierarchy.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-slate-900">What you can do</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            "View leads assigned to you and your reporting team.",
            "Update lead status after follow-ups.",
            "Track your sales work without platform admin clutter.",
            "Ask the super admin for employee, listing, import, or settings changes.",
          ].map((item) => (
            <div key={item} className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function OwnerPlatformDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch("/api/admin/stats", { cache: "no-store" });
        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.message ?? "Failed to load dashboard stats.");
        }

        setStats(payload.stats);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Failed to load stats.");
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoaderCircle className="size-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
        {error ?? "Dashboard unavailable."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Platform overview"
        description="Monitor listings, leads, imports, and geographic distribution across Allmark."
        actions={
          <>
            <Link
              href="/admin/imports"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Upload className="size-4" />
              New import
            </Link>
            <Link
              href="/admin/listings"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Manage listings
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard label="Total listings" value={stats.totalListings} icon={Building2} />
        <AdminStatCard
          label="Total leads"
          value={stats.totalLeads}
          icon={Users}
          accent="from-violet-500 to-purple-600"
        />
        <AdminStatCard
          label="New imports (7d)"
          value={stats.newImports}
          icon={Upload}
          accent="from-emerald-500 to-teal-600"
        />
        <AdminStatCard
          label="Pending review"
          value={stats.pendingApprovals}
          icon={Clock3}
          accent="from-amber-400 to-orange-500"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <PieChart className="size-4 text-blue-600" />
            <h3 className="font-semibold text-slate-900">Category distribution</h3>
          </div>
          <DistributionBar items={stats.categoryDistribution} emptyLabel="No listings yet." />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <MapPin className="size-4 text-blue-600" />
            <h3 className="font-semibold text-slate-900">State distribution</h3>
          </div>
          <DistributionBar items={stats.stateDistribution} emptyLabel="No state data yet." />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold text-slate-900">Recent activity</h3>
        <div className="mt-4 divide-y divide-slate-100">
          {stats.recentActivity.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">No recent activity.</p>
          ) : (
            stats.recentActivity.map((item) => (
              <div key={item.id} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{item.label}</p>
                  <p
                    className={cn(
                      "mt-0.5 text-xs font-semibold uppercase tracking-wide",
                      item.type === "lead" ? "text-violet-600" : "text-blue-600",
                    )}
                  >
                    {item.type}
                  </p>
                </div>
                <p className="shrink-0 text-xs text-slate-500">
                  {dateFormatter.format(new Date(item.createdAt))}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminDashboardOverview({ admin }: { admin: AdminAccess }) {
  return admin.role === "OWNER" ? <OwnerPlatformDashboard /> : <EmployeeCrmDashboard admin={admin} />;
}
