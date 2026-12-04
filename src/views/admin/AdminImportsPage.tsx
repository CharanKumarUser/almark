"use client";

import { useEffect, useState } from "react";
import { AdminImportWorkbench } from "@/src/components/admin/AdminImportWorkbench";
import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";
import type { ImportBatchRecord } from "@/src/lib/supabase-admin-platform";

export function AdminImportsPage() {
  const [history, setHistory] = useState<ImportBatchRecord[]>([]);

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/admin/imports/history?limit=10");
      const payload = await response.json();
      setHistory(payload.batches ?? []);
    };

    void load();
  }, []);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Imports"
        description="Upload CSV or XLSX files, preview rows, validate duplicates, and commit bulk listings."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <AdminImportWorkbench />
        <ImportHistoryPanel batches={history} />
      </div>
    </div>
  );

}

function ImportHistoryPanel({ batches }: { batches: ImportBatchRecord[] }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-semibold text-slate-900">Import history</h3>
      <div className="mt-4 space-y-3">
        {batches.length === 0 ? (
          <p className="text-sm text-slate-500">No imports yet.</p>
        ) : (
          batches.map((batch) => (
            <div key={batch.id} className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <p className="truncate text-sm font-medium text-slate-800">{batch.fileName}</p>
              <p className="mt-1 text-xs text-slate-500">
                {batch.insertedRows}/{batch.totalRows} inserted · {batch.status}
              </p>
              {batch.detectedCategory ? (
                <p className="mt-1 text-xs text-blue-600">{batch.detectedCategory}</p>
              ) : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
