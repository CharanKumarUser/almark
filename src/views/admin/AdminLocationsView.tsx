"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { LocationAliasRecord } from "@/src/lib/supabase-admin-platform";

export function AdminLocationsView() {
  const [aliases, setAliases] = useState<LocationAliasRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [alias, setAlias] = useState("");
  const [canonicalName, setCanonicalName] = useState("");
  const [kind, setKind] = useState<"city" | "state" | "area">("city");
  const [stateName, setStateName] = useState("");

  const load = async () => {
    const response = await fetch("/api/admin/locations");
    const payload = await response.json();
    setAliases(payload.aliases ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async () => {
    if (!alias.trim() || !canonicalName.trim()) return;

    await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        alias: alias.trim(),
        canonicalName: canonicalName.trim(),
        kind,
        stateName: stateName.trim() || undefined,
      }),
    });

    setAlias("");
    setCanonicalName("");
    setStateName("");
    void load();
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Locations"
        description="Normalize city and state aliases (AP → Andhra Pradesh, BLR → Bengaluru, Bombay → Mumbai)."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-3 md:grid-cols-5">
          <Input value={alias} onChange={(e) => setAlias(e.target.value)} placeholder="Alias (e.g. HYD)" />
          <Input
            value={canonicalName}
            onChange={(e) => setCanonicalName(e.target.value)}
            placeholder="Canonical (Hyderabad)"
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value as "city" | "state" | "area")}
            className="h-10 rounded-xl border border-slate-200 px-3 text-sm"
          >
            <option value="city">City</option>
            <option value="state">State</option>
            <option value="area">Area</option>
          </select>
          <Input
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            placeholder="State (optional)"
          />
          <Button onClick={() => void handleCreate()}>
            <Plus className="size-4" />
            Add alias
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoaderCircle className="size-6 animate-spin text-blue-600" />
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 text-left">Alias</th>
                <th className="px-4 py-3 text-left">Canonical</th>
                <th className="px-4 py-3 text-left">Kind</th>
                <th className="px-4 py-3 text-left">State</th>
              </tr>
            </thead>
            <tbody>
              {aliases.map((row) => (
                <tr key={row.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium">{row.alias}</td>
                  <td className="px-4 py-3">{row.canonicalName}</td>
                  <td className="px-4 py-3 capitalize">{row.kind}</td>
                  <td className="px-4 py-3 text-slate-500">{row.stateName ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
