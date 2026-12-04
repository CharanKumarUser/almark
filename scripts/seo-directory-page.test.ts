import assert from "node:assert/strict";
import { test } from "node:test";

test("directory filters before pagination and returns the database total", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://directory-test.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-only";
  const originalFetch = globalThis.fetch;
  const urls: URL[] = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input)); urls.push(url);
    assert.equal(url.searchParams.get("status"), "eq.APPROVED");
    assert.equal(url.searchParams.get("category"), "ilike.Engineers");
    assert.equal(url.searchParams.get("limit"), "24");
    assert.equal(url.searchParams.get("offset"), "24");
    assert.match(url.searchParams.get("or")!, /city.ilike."Bengaluru"/);
    assert.match(url.searchParams.get("or")!, /state.ilike./);
    assert.match(new Headers(init?.headers).get("prefer")!, /count=exact/);
    return new Response(JSON.stringify([{id: 5001, name: "Engineer", slug: "engineer", category: "Engineers", city: "Bengaluru"}]), {headers: {"Content-Type":"application/json", "Content-Range":"24-24/125"}});
  };
  try {
    const { loadDirectoryPage, readDirectoryPage } = await import("../src/lib/seo-directory");
    const result = await loadDirectoryPage("category", "Engineers", "bangalore", 2);
    assert.equal(urls.length, 1);
    assert.equal(result.items.length, 1);
    assert.equal(result.total, 125);
    assert.equal(result.page, 2);
    assert.equal(readDirectoryPage("-1"), 1);
    assert.equal(readDirectoryPage("2"), 2);
  } finally { globalThis.fetch = originalFetch; }
});
