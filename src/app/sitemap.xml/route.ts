import { buildSitemap } from "@/src/lib/sitemap";
import { escapeXml } from "@/src/lib/sitemap-xml";
import { getAbsoluteUrl } from "@/src/lib/site";
import { fetchSitemapLastId, fetchSitemapWindow, SITEMAP_ID_WINDOW } from "@/src/lib/supabase-businesses";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const rawPage = new URL(request.url).searchParams.get("page");
  const page = rawPage === null ? null : Number(rawPage);
  if (rawPage !== null && (!/^(0|[1-9]\d*)$/.test(rawPage) ||
      !Number.isSafeInteger(page) || !Number.isSafeInteger((page! + 1) * SITEMAP_ID_WINDOW))) {
    return new Response("Invalid sitemap page", { status: 404 });
  }
  const header = '<?xml version="1.0" encoding="UTF-8"?>';
  const namespace = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  try {
    let xml: string;
    if (page === null) {
      // Only fetch one ID. Never enumerate the inventory to serve the index.
      const lastId = await fetchSitemapLastId();
      const count = Math.max(1, Math.ceil(lastId / SITEMAP_ID_WINDOW));
      if (count > 50000) throw new Error("Sitemap index requires additional partitioning");
      const entries = Array.from({ length: count }, (_, index) =>
        `<sitemap><loc>${escapeXml(getAbsoluteUrl(`/sitemap.xml?page=${index}`))}</loc></sitemap>`);
      xml = `${header}<sitemapindex ${namespace}>${entries.join("")}</sitemapindex>`;
    } else {
      // One projected database query per child; no full inventory read.
      const businesses = await fetchSitemapWindow(page);
      const routes = await buildSitemap(businesses);
      if (routes.length > 50000) throw new Error("Sitemap window exceeds URL limit");
      const entries = routes.map((route) => `<url><loc>${escapeXml(route.url)}</loc></url>`);
      xml = `${header}<urlset ${namespace}>${entries.join("")}</urlset>`;
    }
    return new Response(xml, { headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
    } });
  } catch (error) {
    console.error("[sitemap] generation failed", { page, error });
    return new Response("Sitemap temporarily unavailable", {
      status: 503, headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
}
