# SEO and routing (v0.3)
## The hash-route problem
Old URLs looked like `/#/country/SA`. Search engines treat everything after `#` as one page, so countries could not be indexed separately.
## Fix implemented
- Real paths: `/country/SA/`, `/sources/`, `/methodology/`, `/about/`, `/countries/`. The app uses the History API; links are real `<a href>` so crawlers can follow them.
- Old `#/...` links are moved to real paths on load (no broken bookmarks).
- Prerender at build time (`scripts/postbuild.ts`): one static HTML file per stable route (37 pages), each with its own title, description, canonical, Open Graph and Twitter tags, JSON-LD, an h1 and a plain-HTML content summary (top 10 trends per country from the real snapshot). The React app then takes over in the browser.
- `sitemap.xml` (37 URLs, lastmod = data date), `robots.txt` (allow all, sitemap line), `404.html` (noindex).
- Works on a root site (`BASE_PATH=/`, default) or a project path (`BASE_PATH=/repo/`). Hosts without rewrite support (GitHub Pages) work because every route is a real file.
## Decisions
- No per-trend pages. Trends change every few hours; one page per trend would be thin, short-lived content. Country pages are the stable indexable unit.
- No hreflang: Arabic and English share one URL (language toggle). Prerendered text is Arabic. Separate /en/ URLs are a later option.
- JSON-LD: WebSite on the home page; CollectionPage with ItemList (trend names only) on country pages. No claims we cannot support (no ratings, no organisation data).
## Verified locally (2026-12-08)
- `npm run check:dist`: 37 pages, unique titles, canonical = sitemap URL, h1, JSON-LD, robots and sitemap consistent.
- Raw HTML of /country/SA/ contains the trend list without running JS (checked with curl). With JS, country and legacy `#/sources` URLs render the right page and title.
## NOT verified (cannot be before it is live)
- Whether Google or Bing actually index the pages. That needs the public URL plus Search Console / Bing Webmaster (accounts, not approved). Do not claim indexing until then.
- Social preview rendering (needs the live URL).
- Prerendered content is a snapshot from build time; it is refreshed on each build.
