"use client";

import {
  CheckCircle2,
  Clock3,
  LoaderCircle,
  MapPin,
  Phone,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Business } from "@/src/lib/businesses";

type DashboardTab = "PENDING" | "APPROVED" | "REJECTED";
type AdminRole = "OWNER" | "ADMIN" | "REVIEWER";

function getStatusValue(business: Business): DashboardTab {
  if (business.status === "APPROVED" || business.status === "REJECTED") {
    return business.status;
  }
  return "PENDING";
}

function getStatusBadgeClassName(status: DashboardTab) {
  if (status === "APPROVED") return "border border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "REJECTED") return "border border-rose-200 bg-rose-50 text-rose-700";
  return "border border-amber-200 bg-amber-50 text-amber-700";
}

function getStatusLabel(status: DashboardTab) {
  if (status === "APPROVED") return "APPROVED";
  if (status === "REJECTED") return "REJECTED";
  return "PENDING";
}

function canDeleteListing(role: AdminRole | null | undefined) {
  return role === "OWNER" || role === "ADMIN";
}

function formatBusinessDate(value: string | undefined, formatter: Intl.DateTimeFormat) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "—";
  return formatter.format(parsed);
}

interface AdminBusinessDetailPaneProps {
  business: Business | null;
  rejectionReason: string;
  onChangeRejectionReason: (value: string) => void;
  onApprove: (business: Business) => void;
  onReject: (business: Business) => void;
  onDelete: (business: Business) => void;
  busyAction: { businessId: number; action: "approve" | "reject" | "delete" | "logout" } | null;
  currentAdminRole: AdminRole | null | undefined;
  dateFormatter: Intl.DateTimeFormat;
}

export function AdminBusinessDetailPane({
  business,
  rejectionReason,
  onChangeRejectionReason,
  onApprove,
  onReject,
  onDelete,
  busyAction,
  currentAdminRole,
  dateFormatter,
}: AdminBusinessDetailPaneProps) {
  if (!business) {
    return (
      <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 p-6 text-center text-sm text-slate-500">
        Select a listing to view details.
      </div>
    );
  }

  const status = getStatusValue(business);
  const isBusy = busyAction?.businessId === business.id;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-semibold text-slate-900">{business.name}</h3>
          {business.description ? (
            <p className="mt-1 line-clamp-2 text-sm text-slate-500">{business.description}</p>
          ) : null}
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-bold",
            getStatusBadgeClassName(status),
          )}
        >
          {getStatusLabel(status)}
        </span>
      </div>

      <dl className="space-y-3 text-sm">
        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Category</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              {business.category}
            </span>
            {business.subcategory ? (
              <span className="rounded-full border border-slate-200 px-2.5 py-0.5 text-xs text-slate-600">
                {business.subcategory}
              </span>
            ) : null}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Location</dt>
          <dd className="mt-1 flex items-start gap-2 text-slate-700">
            <MapPin className="mt-0.5 size-3.5 shrink-0 text-blue-500" />
            <span>
              {business.address}, {business.area}, {business.city}
            </span>
          </dd>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Phone</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-slate-700">
              <Phone className="size-3.5 text-blue-500" />
              {business.phone}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Hours</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-slate-700">
              <Clock3 className="size-3.5 text-blue-500" />
              <span className="text-xs">
                {business.openingTime} – {business.closingTime}
              </span>
            </dd>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
          <div>
            <dt className="text-xs text-slate-400">Rating</dt>
            <dd className="mt-0.5 flex items-center gap-1 font-semibold text-slate-900">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {business.rating.toFixed(1)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Reviews</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">{business.reviewCount ?? 0}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Submitted</dt>
            <dd className="mt-0.5 text-xs text-slate-700">
              {formatBusinessDate(business.createdAt, dateFormatter)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-400">Approved</dt>
            <dd className="mt-0.5 text-xs text-slate-700">
              {formatBusinessDate(business.approvedAt, dateFormatter)}
            </dd>
          </div>
        </div>
      </dl>

      <div className="space-y-3 border-t border-slate-100 pt-4">
        <p className="text-sm font-semibold text-slate-900">Moderation</p>
        <div className="flex flex-wrap gap-2">
          {status !== "APPROVED" ? (
            <Button
              size="sm"
              onClick={() => onApprove(business)}
              disabled={isBusy}
              className="rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {isBusy && busyAction?.action === "approve" ? (
                <LoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              Approve
            </Button>
          ) : null}
          {canDeleteListing(currentAdminRole) ? (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onDelete(business)}
              disabled={isBusy}
              className="rounded-full"
            >
              {isBusy && busyAction?.action === "delete" ? (
                <LoaderCircle className="size-3.5 animate-spin" />
              ) : (
                <Trash2 className="size-3.5" />
              )}
              Delete
            </Button>
          ) : null}
        </div>
        <textarea
          value={rejectionReason}
          onChange={(e) => onChangeRejectionReason(e.target.value)}
          rows={3}
          placeholder="Rejection reason (required to reject)"
          disabled={isBusy}
          className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-100"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => onReject(business)}
          disabled={isBusy || rejectionReason.trim().length === 0}
          className="w-full rounded-full border-rose-200 text-rose-700 hover:bg-rose-50"
        >
          {isBusy && busyAction?.action === "reject" ? (
            <LoaderCircle className="size-3.5 animate-spin" />
          ) : (
            <XCircle className="size-3.5" />
          )}
          Reject listing
        </Button>
        {status === "REJECTED" && business.rejectionReason ? (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">
            {business.rejectionReason}
          </p>
        ) : null}
      </div>
    </div>
  );
}
