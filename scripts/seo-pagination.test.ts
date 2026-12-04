import assert from "node:assert/strict";
import { test } from "node:test";

test("full inventory uses ID cursors past 4000 without offsets or omissions", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://seo-test.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-only-key";
  const originalFetch = globalThis.fetch;
  const cursors: number[] = [];
  globalThis.fetch = async (input) => {
    const url = new URL(String(input));
    assert.equal(url.searchParams.get("order"), "id.asc");
    assert.equal(url.searchParams.get("offset"), null);
    assert.equal(url.searchParams.get("status"), "eq.APPROVED");
    const after = Number((url.searchParams.get("id") ?? "gt.0").slice(3));
    const limit = Number(url.searchParams.get("limit"));
    assert.equal(limit, 200);
    cursors.push(after);
    const rows = Array.from({length: Math.min(limit, 4201 - after)}, (_, i) => ({
      id: after + i + 1, name: "Test", slug: `test-${after + i + 1}`,
      category: "Home Services", city: "Bangalore", rating: 1, status: "APPROVED",
    }));
    return new Response(JSON.stringify(rows), {headers: {"Content-Type": "application/json"}});
  };
  try {
    const { fetchBusinessesFromSupabase } = await import("../src/lib/supabase-businesses");
    const result = await fetchBusinessesFromSupabase();
    assert.equal(result.length, 4201);
    assert.equal(new Set(result.map(row => row.id)).size, 4201);
    assert.ok(cursors.includes(4000));
    assert.ok(cursors.includes(4200));
  } finally { globalThis.fetch = originalFetch; }
});
