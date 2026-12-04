import assert from "node:assert/strict";
import { test } from "node:test";

test("index and child each use a single bounded query even for 100000 IDs", async () => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://sitemap-test.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-only";
  process.env.NEXT_PUBLIC_SITE_URL = "https://www.almark.in";
  const originalFetch = globalThis.fetch;
  const requests: URL[] = [];
  let fail = false;
  globalThis.fetch = async (input) => {
    const url = new URL(String(input));
    requests.push(url);
    if (fail) return new Response(JSON.stringify({message: "statement timeout", code: "57014"}), {status: 400});
    assert.equal(url.searchParams.get("status"), "eq.APPROVED");
    assert.equal(url.searchParams.get("offset"), null);
    if (url.searchParams.get("select") === "id") {
      assert.equal(url.searchParams.get("limit"), "1");
      assert.equal(url.searchParams.get("order"), "id.desc");
      return Response.json([{id: 100000}]);
    }
    assert.equal(url.searchParams.get("limit"), "200");
    assert.deepEqual(url.searchParams.getAll("id"), ["gt.4000", "lte.4200"]);
    assert.ok(!url.searchParams.get("select")!.includes("image_url"));
    return Response.json([{id: 4001, slug: "test-business", name: "Test", category: "Home Services", city: "Bangalore", status: "APPROVED"}]);
  };
  try {
    const { GET } = await import("../src/app/sitemap.xml/route");
    const index = await GET(new Request("https://www.almark.in/sitemap.xml"));
    assert.equal(index.status, 200);
    assert.equal(requests.length, 1);
    const xml = await index.text();
    assert.equal((xml.match(/<sitemap>/g) ?? []).length, 500);
    assert.ok(xml.includes("?page=499"));
    const child = await GET(new Request("https://www.almark.in/sitemap.xml?page=20"));
    assert.equal(child.status, 200);
    assert.equal(requests.length, 2);
    assert.match(await child.text(), /https:\/\/www.almark.in\/business\/test-business/);
    const invalid = await GET(new Request("https://www.almark.in/sitemap.xml?page=-1"));
    assert.equal(invalid.status, 404);
    assert.equal(requests.length, 2);
    fail = true;
    const failure = await GET(new Request("https://www.almark.in/sitemap.xml"));
    assert.equal(failure.status, 503);
    assert.equal(failure.headers.get("Cache-Control"), "no-store");
  } finally { globalThis.fetch = originalFetch; }
});
