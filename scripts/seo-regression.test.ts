import assert from "node:assert/strict";
import { test } from "node:test";
import type { Business } from "../src/lib/businesses";
import { buildSitemap } from "../src/lib/sitemap";
import { getBusinessesForCategory } from "../src/lib/seo-directory";
import { renderSitemap, SITEMAP_PAGE_SIZE } from "../src/lib/sitemap-xml";

const business = (id: number, city = "Bangalore") => ({
  id, slug: `business-${id}`, name: `Business ${id}`, category: "Home Services",
  city, state: "Karnataka", services: [], description: "", rating: 0,
}) as unknown as Business;

test("category matching includes listings beyond the old 120-record cutoff and city aliases", () => {
  const rows = Array.from({ length: 120 }, (_, i) => business(i, "Hyderabad"));
  rows.push(business(120, "Bengaluru"));
  assert.equal(getBusinessesForCategory(rows, " home services ", "bangalore").length, 1);
});

test("sitemap includes businesses beyond 1000 and excludes empty directory combinations", async () => {
  const routes = await buildSitemap(Array.from({ length: 1001 }, (_, i) => business(i)));
  const paths = routes.map((route) => new URL(route.url).pathname);
  assert.equal(paths.filter((path) => path.startsWith("/business/")).length, 1001);
  assert.ok(paths.includes("/categories/home-services/bangalore"));
  assert.ok(!paths.includes("/categories/home-services/hyderabad"));
  assert.ok(!paths.includes("/categories/government-services"));
  assert.equal(new Set(paths).size, paths.length);
});

test("empty inventory produces no business or directory landing URLs", async () => {
  const routes = await buildSitemap([]);
  assert.ok(routes.every((route) => !new URL(route.url).pathname.startsWith("/categories/")));
  assert.ok(routes.every((route) => !route.url.includes("/business/")));
});

test("large sitemaps split without losing the final entry; XML escapes URLs", () => {
  const routes = Array.from({ length: SITEMAP_PAGE_SIZE + 1 }, (_, i) => ({ url: `https://www.almark.in/business/${i}?a=1&b=2` }));
  const base = "https://www.almark.in/sitemap.xml";
  assert.match(renderSitemap(routes, base, null)!, /<sitemapindex/);
  assert.match(renderSitemap(routes, base, null)!, /\?page=1/);
  const last = renderSitemap(routes, base, 1)!;
  assert.equal((last.match(/<url>/g) ?? []).length, 1);
  assert.match(last, /10000\?a=1&amp;b=2/);
  assert.equal(renderSitemap(routes, base, 2), null);
  assert.equal(renderSitemap(routes, base, -1), null);
});
