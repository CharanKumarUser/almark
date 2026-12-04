import type { ElementType } from "react";
import { cn } from "@/lib/utils";

interface AdminStatCardProps {
  label: string;
  value: number | string;
  icon: ElementType;
  accent?: string;
  hint?: string;
}

export function AdminStatCard({
  label,
  value,
  icon: Icon,
  accent = "from-blue-500 to-indigo-600",
  hint,
}: AdminStatCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm transition hover:border-blue-200/80 hover:shadow-md">
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
            accent,
          )}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-slate-900">{value}</p>
          <p className="mt-0.5 truncate text-sm text-slate-500">{label}</p>
          {hint ? <p className="mt-1 text-xs text-slate-400">{hint}</p> : null}
        </div>
      </div>
    </div>
  );
}
