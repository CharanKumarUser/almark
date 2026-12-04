"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Plus } from "lucide-react";
import { AdminPageHeader } from "@/src/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlatformCategoryRecord } from "@/src/lib/supabase-admin-platform";

export function AdminCategoriesView() {
  const [categories, setCategories] = useState<PlatformCategoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [aliases, setAliases] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const load = async () => {
    const response = await fetch("/api/admin/categories");
    const payload = await response.json();
    setCategories(payload.categories ?? []);
    setIsLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async () => {
    if (!name.trim() || !slug.trim()) return;

    setIsSaving(true);
    await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        slug: slug.trim(),
        aliases: aliases
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),
      }),
    });
    setName("");
    setSlug("");
    setAliases("");
    setIsSaving(false);
    void load();
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Categories"
        description="Add categories, map aliases for search and import classification, and manage subcategories."
      />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900">Add category</h3>
        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" />
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug" />
          <Input
            value={aliases}
            onChange={(e) => setAliases(e.target.value)}
            placeholder="aliases, comma separated"
            className="md:col-span-2"
          />
          <Button onClick={() => void handleCreate()} disabled={isSaving}>
            <Plus className="size-4" />
            Add
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoaderCircle className="size-6 animate-spin text-blue-600" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <h4 className="font-semibold text-slate-900">{category.name}</h4>
              <p className="mt-1 text-xs text-slate-500">{category.slug}</p>
              {category.aliases.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1">
                  {category.aliases.map((alias) => (
                    <span
                      key={alias}
                      className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
                    >
                      {alias}
                    </span>
                  ))}
                </div>
              ) : null}
              {category.subcategories.length > 0 ? (
                <p className="mt-3 text-xs text-slate-500">
                  {category.subcategories.length} subcategories
                </p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
