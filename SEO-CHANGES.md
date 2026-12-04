# SEO directory fixes

These changes are local; they have not been deployed to Vercel.

## What changed

- Category, category/city, service/city and city-directory detail pages filter in the database and return 24 records plus the matching total. Previous/Next links expose subsequent pages. Metadata and page rendering share the query within a request. The category overview still uses a complete inventory read.
- A stable ID tie-breaker avoids ambiguous ordering across database pages.
- Empty category, category/city, service/city and city-directory pages have `noindex, follow`. Invalid routes retain their existing 404 behavior. Database errors are not treated as a successful empty inventory by metadata generation.
- Directory metadata includes page-specific canonical and Open Graph URLs.
- Category counts normalize case and whitespace consistently with category landing pages.
- Sitemap directory entries use the same matching functions as the pages. All eligible business records are included, with duplicate URLs removed.
- `/sitemap.xml` is a small index built from one highest-ID query. Each `/sitemap.xml?page=N` independently queries one fixed window of 200 business IDs, with only fields required for URL generation and directory matching. Empty ID windows are valid. Directory URLs may appear in several child sitemaps when different windows contain matching listings. Successful responses are cached for five minutes.
- Sitemap database failures return HTTP 503 with a retry hint, rather than HTTP 200 with missing listings. Artificial modification timestamps were removed.

## Upload and deploy

1. Copy the changed files to the GitHub repository, preserving their paths.
2. **Delete the old `src/app/sitemap.ts`.** It is replaced by `src/app/sitemap.xml/route.ts`. Do not leave both in the repository.
3. Keep the existing Production `NEXT_PUBLIC_SITE_URL=https://www.almark.in` Vercel setting.
4. Commit to the connected deployment branch and wait for the production build to finish.
5. Verify `/sitemap.xml`. If it is an index, open its child sitemap URLs to inspect business entries.
6. Verify a populated directory has its own canonical and `index, follow`. Verify a genuinely empty valid directory has `noindex, follow` and is absent from the sitemap.
7. Compare a category count with all approved database records matching that category, including records beyond the first 120.

## Verification commands

```text
npm ci
npm run lint
node node_modules/tsx/dist/cli.mjs --test scripts/seo-regression.test.ts scripts/seo-pagination.test.ts scripts/seo-sitemap-route.test.ts
npm run build
```

## Limits

Live database credentials are not present in this downloaded project, so actual inventory counts must be verified after deployment. No records were changed or deleted. The category overview still uses the existing complete-inventory reader for correctness; it reads in database batches but still retains the full inventory in server memory. Large inventories may require a later database-side aggregation and pagination implementation. This patch does not resolve incorrect source classifications, duplicate database records, or discrepancies in unrelated search/homepage counters.

Directory results now use newest business ID ordering for a stable, inexpensive paginated query. City aliases from the taxonomy are included in the filter. Database text values must be normalized consistently; whitespace and legacy classification differences still need a data audit. Live query latency has not been measured from this workspace.
