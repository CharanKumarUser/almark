"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, Pencil, Trash2, XCircle } from "lucide-react";
import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Business } from "@/src/lib/businesses";
import type { AdminAccess } from "@/src/lib/admin-auth";

interface AdminListingsViewProps {
  admin: AdminAccess;
}

export function AdminListingsView({ admin }: AdminListingsViewProps) {
  const router = useRouter();
  const [items, setItems] = useState<Business[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const canDelete = admin.role === "OWNER" || admin.role === "ADMIN";

  const loadListings = useCallback(async () => {
    setIsLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "25",
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (sourceFilter) params.set("sourceType", sourceFilter);

      const response = await fetch(`/api/admin/listings?${params}`, { cache: "no-store" });
      const payload = await response.json();

      if (response.status === 401) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(payload.message ?? "Failed to load listings.");
      }

      setItems(payload.items ?? []);
      setTotal(payload.pagination?.total ?? 0);
      setTotalPages(payload.pagination?.totalPages ?? 1);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, router, search, sourceFilter, status]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const handleEdit = async (business: Business) => {
    const description = window.prompt(
      `Edit description for ${business.name}`,
      business.description,
    );

    if (description === null) {
      return;
    }

    const response = await fetch(`/api/admin/businesses/${business.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description }),
    });

    if (response.ok) {
      void loadListings();
    }
  };

  const handleDelete = (business: Business) => {
    const confirmed = window.confirm(
      `Delete "${business.name}"? This permanently removes the listing.`,
    );

    if (!confirmed) {
      return;
    }

    void runAction(business, "delete");
  };

  const runAction = async (
    business: Business,
    action: "approve" | "reject" | "delete",
  ) => {
    setBusyId(business.id);

    const endpoint =
      action === "delete"
        ? `/api/admin/businesses/${business.id}`
        : `/api/admin/businesses/${business.id}/${action}`;

    const response = await fetch(endpoint, {
      method: action === "delete" ? "DELETE" : "PATCH",
      headers: action === "reject" ? { "Content-Type": "application/json" } : undefined,
      body:
        action === "reject"
          ? JSON.stringify({ reason: "Rejected from listings panel." })
          : undefined,
    });

    setBusyId(null);

    if (response.ok) {
      void loadListings();
    }
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Listings"
        description="Server-paginated listing management for 100,000+ records. Use filters to narrow results."
      />

      <div className="sticky top-0 z-10 -mx-1 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur">
        <div className="grid gap-3 md:grid-cols-5">
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, phone, city..."
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-300 md:col-span-2"
          />
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm outline-none"
          >
            <option value="">All statuses</option>
            <option value="APPROVED">Approved</option>
            <option value="PENDING">Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm outline-none"
          >
            <option value="">All sources</option>
            <option value="IMPORT">Imports only</option>
            <option value="MANUAL">Manual</option>
          </select>
          <p className="flex items-center text-sm text-slate-500">
            {total.toLocaleString()} listings
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoaderCircle className="size-6 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((business) => (
                  <tr key={business.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{business.name}</p>
                      <p className="text-xs text-slate-500">{business.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-medium">
                        {business.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {business.city}
                      {business.state ? `, ${business.state}` : ""}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-1 text-xs font-bold uppercase",
                          business.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700"
                            : business.status === "REJECTED"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700",
                        )}
                      >
                        {business.status ?? "PENDING"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {business.status !== "APPROVED" ? (
                          <Button
                            size="xs"
                            onClick={() => void runAction(business, "approve")}
                            disabled={busyId === business.id}
                          >
                            <CheckCircle2 className="size-3" />
                          </Button>
                        ) : null}
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => void runAction(business, "reject")}
                          disabled={busyId === business.id}
                        >
                          <XCircle className="size-3" />
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => void handleEdit(business)}
                          disabled={busyId === business.id}
                          title="Edit description"
                        >
                          <Pencil className="size-3" />
                        </Button>
                        {canDelete ? (
                          <Button
                            size="xs"
                            variant="destructive"
                            onClick={() => handleDelete(business)}
                            disabled={busyId === business.id}
                            title="Delete listing"
                          >
                            <Trash2 className="size-3" />
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Previous
        </Button>
        <p className="text-sm text-slate-500">
          Page {page} of {totalPages}
        </p>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
