import type { MetadataRoute } from "next";

export const SITEMAP_PAGE_SIZE = 10000;

export function escapeXml(value: string) {
  return value.replace(/[<>&"']/g, (character) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;",
  })[character]!);
}

export function renderSitemap(routes: MetadataRoute.Sitemap, baseUrl: string, page: number | null) {
  const header = '<?xml version="1.0" encoding="UTF-8"?>';
  const namespace = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';
  if (page === null && routes.length > SITEMAP_PAGE_SIZE) {
    const entries = Array.from({ length: Math.ceil(routes.length / SITEMAP_PAGE_SIZE) }, (_, index) =>
      `<sitemap><loc>${escapeXml(`${baseUrl}?page=${index}`)}</loc></sitemap>`);
    return `${header}<sitemapindex ${namespace}>${entries.join("")}</sitemapindex>`;
  }
  const start = (page ?? 0) * SITEMAP_PAGE_SIZE;
  if (page !== null && (page < 0 || !Number.isSafeInteger(page) || start >= routes.length)) return null;
  const entries = routes.slice(start, start + SITEMAP_PAGE_SIZE).map((route) =>
    `<url><loc>${escapeXml(route.url)}</loc></url>`);
  return `${header}<urlset ${namespace}>${entries.join("")}</urlset>`;
}
