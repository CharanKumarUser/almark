import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";

export function AdminSettingsView() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Settings"
        description="Platform configuration for imports, search, and listing defaults."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900">Import defaults</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>Default import status: Approved (live)</li>
            <li>Supported formats: CSV, XLSX</li>
            <li>Auto-classification from filename, sheet, and row fields</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-semibold text-slate-900">Search engine</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li>Natural queries: freelancer hyderabad, engineers in ap</li>
            <li>City, state, category, and alias token matching</li>
            <li>Server-side pagination on listings API</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
