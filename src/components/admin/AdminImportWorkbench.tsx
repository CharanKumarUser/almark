"use client";

import { useMemo, useRef, useState, type DragEvent } from "react";
import {
  FileSpreadsheet,
  LoaderCircle,
  UploadCloud,
  AlertTriangle,
  CheckCircle2,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { categories } from "@/src/lib/businesses";
import { getListingProfileTypeLabel } from "@/src/lib/listing-profiles";

interface NormalizedImportListing {
  name: string;
  slug: string;
  profileType: string;
  category: string;
  subcategory?: string | null;
  state?: string | null;
  city: string;
  area: string;
  phone: string;
  email?: string | null;
  skills: string[];
}

interface ImportPreviewRow {
  rowNumber: number;
  status: "ready" | "duplicate" | "error";
  issues: string[];
  duplicateReason?: string | null;
  source: Record<string, string>;
  normalized: NormalizedImportListing;
}

interface ImportPreviewResponse {
  fileName: string;
  detectedHeaders: string[];
  rows: ImportPreviewRow[];
  summary: {
    totalRows: number;
    readyRows: number;
    duplicateRows: number;
    errorRows: number;
  };
}

function readResponseMessage(payload: unknown) {
  if (
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }

  return null;
}

function downloadCsv(fileName: string, rows: string[][]) {
  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function AdminImportWorkbench() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [preview, setPreview] = useState<ImportPreviewResponse | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [failedRows, setFailedRows] = useState<Array<{ rowNumber: number; reason: string; slug: string }>>([]);
  const [importSummary, setImportSummary] = useState<{
    attemptedRows: number;
    insertedRows: number;
    skippedRows: number;
    failedRows: number;
    rolledBackRows?: number;
  } | null>(null);

  const readyRows = useMemo(
    () => preview?.rows.filter((row) => row.status === "ready") ?? [],
    [preview],
  );

  const previewRows = useMemo(() => preview?.rows.slice(0, 25) ?? [], [preview]);

  const handleFileSelection = (file: File | null) => {
    setSelectedFile(file);
    setPreview(null);
    setFailedRows([]);
    setImportSummary(null);
    setFeedback(null);
    setImportProgress(0);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    handleFileSelection(event.dataTransfer.files[0] ?? null);
  };

  const handlePreview = async () => {
    if (!selectedFile) {
      setFeedback({ tone: "error", message: "Choose a CSV or XLSX file before previewing." });
      return;
    }

    setIsPreviewing(true);
    setFeedback(null);

    try {
      const formData = new FormData();
      formData.set("file", selectedFile);
      formData.set("defaultCategory", selectedCategory);
      formData.set("categoryFilter", selectedCategory);

      const response = await fetch("/api/admin/import-listings/preview", {
        method: "POST",
        body: formData,
      });
      const payload = (await response.json().catch(() => null)) as
        | ImportPreviewResponse
        | { message?: string }
        | null;

      if (!response.ok || !payload || !("rows" in payload)) {
        throw new Error(
          readResponseMessage(payload) ?? "We couldn't preview this import file right now.",
        );
      }

      setPreview(payload);
      setFeedback({
        tone: "success",
        message: `Preview ready. ${payload.summary.readyRows} rows can be imported immediately.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't preview this import file right now.",
      });
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleImport = async () => {
    if (readyRows.length === 0) {
      setFeedback({ tone: "error", message: "There are no ready rows to import." });
      return;
    }

    setIsImporting(true);
    setImportProgress(0);
    setFeedback(null);
    setFailedRows([]);
    setImportSummary(null);

    try {
      const chunks: ImportPreviewRow[][] = [];

      for (let index = 0; index < readyRows.length; index += 250) {
        chunks.push(readyRows.slice(index, index + 250));
      }

      let insertedRows = 0;
      let skippedRows = 0;
      let rolledBackRows = 0;
      const nextFailedRows: Array<{ rowNumber: number; reason: string; slug: string }> = [];

      for (let chunkIndex = 0; chunkIndex < chunks.length; chunkIndex += 1) {
        const response = await fetch("/api/admin/import-listings/commit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ rows: chunks[chunkIndex] }),
        });
        const payload = (await response.json().catch(() => null)) as
          | {
              createdRows?: Array<{ rowNumber: number; slug: string; name: string }>;
              skippedRows?: Array<{ rowNumber: number; reason: string; slug: string }>;
              failedRows?: Array<{ rowNumber: number; reason: string; slug: string }>;
              summary?: {
                attemptedRows: number;
                insertedRows: number;
                skippedRows: number;
                failedRows: number;
                rolledBackRows?: number;
              };
              message?: string;
            }
          | null;

        if (!response.ok) {
          throw new Error(
            typeof payload?.message === "string"
              ? payload.message
              : "We couldn't complete this import batch right now.",
          );
        }

        insertedRows += payload?.summary?.insertedRows ?? 0;
        skippedRows += payload?.summary?.skippedRows ?? 0;
        rolledBackRows += payload?.summary?.rolledBackRows ?? 0;
        nextFailedRows.push(...(payload?.failedRows ?? []));
        setImportProgress(Math.round(((chunkIndex + 1) / chunks.length) * 100));
      }

      setFailedRows(nextFailedRows);
      setImportSummary({
        attemptedRows: readyRows.length,
        insertedRows,
        skippedRows,
        failedRows: nextFailedRows.length,
        rolledBackRows,
      });
      setFeedback({
        tone: nextFailedRows.length > 0 ? "error" : "success",
        message:
          nextFailedRows.length > 0
            ? `${insertedRows} inserted, ${skippedRows} skipped, ${nextFailedRows.length} failed.`
            : `${insertedRows} inserted. ${skippedRows} skipped as duplicates.`,
      });
    } catch (error) {
      setFeedback({
        tone: "error",
        message:
          error instanceof Error
            ? error.message
            : "We couldn't finish this import right now.",
      });
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-[#d8e8f3] bg-white/92 p-5 shadow-[0_18px_40px_rgba(86,128,165,0.08)] md:p-6">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#6d89a6]">
              Bulk import
            </p>
            <h2 className="mt-2 text-3xl font-display font-semibold text-[#173456]">
              Import discovery listings from CSV or XLSX
            </h2>
            <p className="mt-3 text-sm leading-7 text-[#607fa1]">
              Upload Excel or CSV files, preview mapped listings, skip duplicates automatically,
              and import in progress-aware batches without breaking live business flows.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 xl:min-w-[320px]">
            <div className="rounded-[1.2rem] border border-[#d8e8f3] bg-[#f8fbff] px-3 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                Total rows
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#173456]">
                {preview?.summary.totalRows ?? 0}
              </p>
            </div>
            <div className="rounded-[1.2rem] border border-emerald-200 bg-emerald-50 px-3 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Ready
              </p>
              <p className="mt-2 text-2xl font-semibold text-emerald-800">
                {preview?.summary.readyRows ?? 0}
              </p>
            </div>
            <div className="rounded-[1.2rem] border border-amber-200 bg-amber-50 px-3 py-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
                Review
              </p>
              <p className="mt-2 text-2xl font-semibold text-amber-800">
                {(preview?.summary.errorRows ?? 0) + (preview?.summary.duplicateRows ?? 0)}
              </p>
            </div>
          </div>
        </div>

        {feedback ? (
          <div
            className={`mt-5 rounded-[1.2rem] px-4 py-3 text-sm ${
              feedback.tone === "success"
                ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {feedback.message}
          </div>
        ) : null}

        <div className="mt-6">
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            className="rounded-[1.5rem] border border-dashed border-[#b7d3ea] bg-[linear-gradient(135deg,#f8fbff_0%,#eef7ff_55%,#f6fcf7_100%)] p-5"
          >
            <div className="flex size-12 items-center justify-center rounded-2xl bg-white text-[#4b86f6] shadow-sm">
              <UploadCloud className="size-6" />
            </div>
            <h3 className="mt-3 text-xl font-display font-semibold text-[#173456]">
              Upload your import file
            </h3>
            <p className="mt-2 text-sm leading-6 text-[#607fa1]">
              Supports `.csv` and `.xlsx`. We use the category and location already present in the
              Excel sheet.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-full border-[#d8e8f3] bg-white"
                onClick={() => fileInputRef.current?.click()}
              >
                <FileSpreadsheet className="size-4" />
                Choose file
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx"
                className="sr-only"
                onChange={(event) => handleFileSelection(event.target.files?.[0] ?? null)}
              />
              {selectedFile ? (
                <span className="rounded-full border border-[#d8e8f3] bg-white px-4 py-2 text-sm font-medium text-[#244970]">
                  {selectedFile.name}
                </span>
              ) : null}
            </div>

            <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6d89a6]">
                Category Filter
              </label>
              <p className="text-xs leading-5 text-[#607fa1]">
                Optional. Leave empty to import all categories from the sheet.
              </p>
              <select
                value={selectedCategory}
                onChange={(event) => setSelectedCategory(event.target.value)}
                className="h-12 w-full rounded-2xl border border-[#d8e8f3] bg-white px-4 text-sm outline-none"
              >
                <option value="">Use all categories from sheet</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              </div>

              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Button
                  type="button"
                  onClick={handlePreview}
                  disabled={isPreviewing}
                  className="rounded-full border-0 bg-[linear-gradient(135deg,#4b86f6_0%,#35b35d_64%,#f5b21d_100%)] text-white"
                >
                  {isPreviewing ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Previewing...
                    </>
                  ) : (
                    "Preview import"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleImport}
                  disabled={isImporting || readyRows.length === 0}
                  className="rounded-full border-[#d8e8f3] bg-white"
                >
                  {isImporting ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    "Start import"
                  )}
                </Button>
              </div>
            </div>

            <p className="mt-3 text-xs leading-5 text-[#607fa1]">
              Leave category empty to import all rows from the sheet.
            </p>

            {isImporting ? (
              <div className="mt-4 rounded-[1rem] border border-[#d8e8f3] bg-white px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#173456]">Import progress</p>
                  <p className="text-sm font-semibold text-[#4b86f6]">{importProgress}%</p>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e6eff7]">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#4b86f6_0%,#35b35d_70%,#f5b21d_100%)] transition-all"
                    style={{ width: `${importProgress}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div>

          {false ? <div className="grid content-start gap-4 rounded-[1.5rem] border border-[#d8e8f3] bg-[#f8fbff] p-5">
            <div>
              <p className="text-sm font-semibold text-[#173456]">Website category filter</p>
              <p className="mt-1 text-xs leading-6 text-[#607fa1]">
                Use these defaults when imported files don’t include complete discovery fields yet.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[#6d89a6]">
                Category
              </label>
              <p className="text-xs leading-5 text-[#607fa1]">
                Choose one website category only if you want this upload filtered to that category.
              </p>
            </div>

            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="h-12 rounded-2xl border border-[#d8e8f3] bg-white px-4 text-sm outline-none"
            >
              <option value="">Use all categories from sheet</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <div className="rounded-[1.2rem] border border-[#d8e8f3] bg-white/85 px-4 py-4 text-sm leading-7 text-[#607fa1]">
              Leave the category empty to support mixed Excel files with multiple listing types.
              Choose a category only when you want matching rows from this upload.
            </div>

            {isImporting ? (
              <div className="rounded-[1rem] border border-[#d8e8f3] bg-white px-4 py-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#173456]">Import progress</p>
                  <p className="text-sm font-semibold text-[#4b86f6]">{importProgress}%</p>
                </div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e6eff7]">
                  <div
                    className="h-full rounded-full bg-[linear-gradient(90deg,#4b86f6_0%,#35b35d_70%,#f5b21d_100%)] transition-all"
                    style={{ width: `${importProgress}%` }}
                  />
                </div>
              </div>
            ) : null}
          </div> : null}
        </div>
      </div>

      {preview ? (
        <div className="rounded-[1.75rem] border border-[#d8e8f3] bg-white/92 p-6 shadow-[0_18px_40px_rgba(86,128,165,0.08)]">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6d89a6]">
                Preview
              </p>
              <h3 className="mt-2 text-2xl font-display font-semibold text-[#173456]">
                {preview.fileName}
              </h3>
              <p className="mt-2 text-sm leading-7 text-[#607fa1]">
                Showing the first 25 rows. Duplicate and invalid rows are kept out of the import
                batch automatically.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-full border-[#d8e8f3] bg-white"
                onClick={() =>
                  downloadCsv("allmark-import-errors.csv", [
                    ["row_number", "status", "issues", "duplicate_reason", "name", "category", "city", "state"],
                    ...preview.rows
                      .filter((row) => row.status !== "ready")
                      .map((row) => [
                        String(row.rowNumber),
                        row.status,
                        row.issues.join(" | "),
                        row.duplicateReason ?? "",
                        row.normalized.name,
                        row.normalized.category,
                        row.normalized.city,
                        row.normalized.state ?? "",
                      ]),
                  ])
                }
              >
                <Download className="size-4" />
                Download error CSV
              </Button>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto rounded-[1.35rem] border border-[#d8e8f3]">
            <table className="min-w-[940px] w-full border-collapse bg-white">
              <thead className="bg-[#f7fbff]">
                <tr className="text-left text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                  <th className="px-4 py-3">Row</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Profile</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">City / State</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Skills</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((row) => (
                  <tr key={row.rowNumber} className="border-t border-[#eef4f8] align-top">
                    <td className="px-4 py-4 text-sm font-semibold text-[#173456]">
                      {row.rowNumber}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          row.status === "ready"
                            ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                            : row.status === "duplicate"
                              ? "border border-amber-200 bg-amber-50 text-amber-700"
                              : "border border-rose-200 bg-rose-50 text-rose-700"
                        }`}
                      >
                        {row.status === "ready" ? (
                          <CheckCircle2 className="mr-1 size-3.5" />
                        ) : (
                          <AlertTriangle className="mr-1 size-3.5" />
                        )}
                        {row.status}
                      </span>
                      {row.issues.length > 0 ? (
                        <p className="mt-2 text-xs leading-5 text-rose-600">
                          {row.issues.join(" ")}
                        </p>
                      ) : row.duplicateReason ? (
                        <p className="mt-2 text-xs leading-5 text-amber-700">
                          {row.duplicateReason}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-sm text-[#244970]">{row.normalized.name}</td>
                    <td className="px-4 py-4 text-sm text-[#244970]">
                      {getListingProfileTypeLabel(row.normalized.profileType)}
                    </td>
                    <td className="px-4 py-4 text-sm text-[#244970]">
                      <div>{row.normalized.category}</div>
                      {row.normalized.subcategory ? (
                        <div className="text-xs text-[#607fa1]">{row.normalized.subcategory}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-4 text-sm text-[#244970]">
                      <div>{row.normalized.city}</div>
                      <div className="text-xs text-[#607fa1]">{row.normalized.state ?? "-"}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-[#244970]">
                      <div>{row.normalized.phone || "-"}</div>
                      <div className="text-xs text-[#607fa1]">{row.normalized.email ?? "-"}</div>
                    </td>
                    <td className="px-4 py-4 text-sm text-[#244970]">
                      {row.normalized.skills.slice(0, 3).join(", ") || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {importSummary ? (
        <div className="rounded-[1.75rem] border border-[#d8e8f3] bg-white/92 p-6 shadow-[0_18px_40px_rgba(86,128,165,0.08)]">
          <h3 className="text-2xl font-display font-semibold text-[#173456]">Import summary</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-4">
            <div className="rounded-[1.2rem] border border-[#d8e8f3] bg-[#f8fbff] px-4 py-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6d89a6]">
                Attempted
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#173456]">
                {importSummary.attemptedRows}
              </p>
            </div>
            <div className="rounded-[1.2rem] border border-emerald-200 bg-emerald-50 px-4 py-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
                Inserted
              </p>
              <p className="mt-2 text-2xl font-semibold text-emerald-800">
                {importSummary.insertedRows}
              </p>
            </div>
            <div className="rounded-[1.2rem] border border-amber-200 bg-amber-50 px-4 py-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
                Skipped
              </p>
              <p className="mt-2 text-2xl font-semibold text-amber-800">
                {importSummary.skippedRows}
              </p>
            </div>
            <div className="rounded-[1.2rem] border border-rose-200 bg-rose-50 px-4 py-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">
                Failed
              </p>
              <p className="mt-2 text-2xl font-semibold text-rose-800">
                {importSummary.failedRows}
              </p>
            </div>
          </div>

          {failedRows.length > 0 ? (
            <div className="mt-5 rounded-[1.35rem] border border-rose-200 bg-rose-50/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-rose-700">
                  Failed rows after import
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full border-rose-200 bg-white text-rose-700"
                  onClick={() =>
                    downloadCsv("allmark-import-failures.csv", [
                      ["row_number", "reason", "slug"],
                      ...failedRows.map((row) => [String(row.rowNumber), row.reason, row.slug]),
                    ])
                  }
                >
                  <Download className="size-4" />
                  Download failures
                </Button>
              </div>
              <div className="mt-4 grid gap-3">
                {failedRows.slice(0, 10).map((row) => (
                  <div
                    key={`${row.rowNumber}-${row.slug}`}
                    className="rounded-[1rem] border border-rose-200 bg-white px-4 py-3 text-sm text-rose-700"
                  >
                    Row {row.rowNumber}: {row.reason}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
