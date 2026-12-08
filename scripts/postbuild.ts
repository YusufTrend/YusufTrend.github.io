// After `vite build`: prerender one static HTML file per stable route (home, sections, 32 countries),
// plus sitemap.xml, robots.txt and 404.html. Content comes only from public/data/snapshot.json (real data).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { pageMeta, STATIC_ROUTES } from "../src/lib/seo.js";
const SITE = (process.env.SITE_URL || "https://YusufTrend.github.io").replace(/\/+$/, "");
const BASE = (process.env.BASE_PATH || "/").replace(/\/?$/, "/");
const snap = JSON.parse(readFileSync("dist/data/snapshot.json", "utf8"));
const tpl = readFileSync("dist/index.html", "utf8");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const countries = snap.countries as { iso: string; en: string; ar: string }[];
const day = String(snap.generated_at).slice(0, 10);
const pathOf = (r: string) => r.replace(/^#\/?/, "") + (r.length > 2 ? "/" : "");
const routes = [...STATIC_ROUTES, ...countries.map((c) => `#/country/${c.iso}`)];
const nav = `<nav>${STATIC_ROUTES.map((r) => `<a href="${BASE}${pathOf(r)}">${esc(pageMeta(r, countries, "ar").title.split(" | ")[0])}</a>`).join(" ")}</nav>`;
function body(r: string): string {
  const m = pageMeta(r, countries, "ar");
  const iso = r.startsWith("#/country/") ? r.split("/")[2] : "";
  let main = `<h1>${esc(m.title.split(" | ")[0])}</h1><p>${esc(m.description)}</p>`;
  if (iso) {
    const items = (snap.trends as any[]).filter((t) => t.countries.includes(iso)).slice(0, 10);
    main += `<ol>${items.map((t) => `<li>${esc(t.term)}</li>`).join("")}</ol><p>Source: Google Trends Trending now RSS (unofficial feed). Updated ${esc(snap.generated_at)}.</p>`;
  } else if (r === "#/") main += `<p>Source data last updated ${esc(snap.generated_at)}. JavaScript is needed for filters and search.</p>`;
  else if (r === "#/countries") main += `<ul>${countries.map((c) => `<li><a href="${BASE}country/${c.iso}/">${esc(c.ar)} / ${esc(c.en)}</a></li>`).join("")}</ul>`;
  return nav + `<main>${main}</main>`;
}
function ld(r: string) {
  const iso = r.startsWith("#/country/") ? r.split("/")[2] : "";
  const m = pageMeta(r, countries, "ar");
  if (iso) { const items = (snap.trends as any[]).filter((t) => t.countries.includes(iso)).slice(0, 10);
    return { "@context": "https://schema.org", "@type": "CollectionPage", name: m.title, description: m.description, url: `${SITE}${BASE}country/${iso}/`, inLanguage: "ar", isPartOf: { "@type": "WebSite", name: "YusufTrend", url: SITE + "/" }, mainEntity: { "@type": "ItemList", itemListElement: items.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.term })) } }; }
  return { "@context": "https://schema.org", "@type": "WebSite", name: "YusufTrend", url: SITE + "/", inLanguage: ["ar", "en"], description: m.description };
}
for (const r of routes) {
  const m = pageMeta(r, countries, "ar"); const url = `${SITE}${BASE}${pathOf(r)}`;
  let h = tpl.replaceAll("__SITE__/", url.endsWith("/") ? url : url + "/").replaceAll("__SITE__", SITE);
  h = h.replace(/<title>.*?<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/(name="description" content=")[^"]*/, `$1${esc(m.description)}`)
    .replace(/(property="og:title" content=")[^"]*/, `$1${esc(m.title)}`).replace(/(property="og:description" content=")[^"]*/, `$1${esc(m.description)}`)
    .replace(/(name="twitter:title" content=")[^"]*/, `$1${esc(m.title)}`).replace(/(name="twitter:description" content=")[^"]*/, `$1${esc(m.description)}`)
    .replaceAll(`${url.endsWith("/") ? url : url + "/"}icon-only-on-black.png`, `${SITE}${BASE}icon-only-on-black.png`)
    .replace("__JSONLD__", JSON.stringify(ld(r)).replace(/</g, "\\u003c")).replace("__PRERENDER__", body(r));
  const dir = "dist/" + pathOf(r); mkdirSync(dir, { recursive: true }); writeFileSync(dir + "index.html", h);
}
const urls = routes.map((r) => `  <url><loc>${SITE}${BASE}${pathOf(r)}</loc><lastmod>${day}</lastmod></url>`).join("\n");
writeFileSync("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
writeFileSync("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}${BASE}sitemap.xml\n`);
writeFileSync("dist/404.html", `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>404 | YusufTrend</title></head><body style="font-family:system-ui;background:#060B1A;color:#E6ECFF;padding:2rem"><h1>404</h1><p>الصفحة غير موجودة / Page not found.</p><p><a style="color:#A78BFA" href="${BASE}">YusufTrend</a></p></body></html>`);
console.log(`prerendered ${routes.length} pages, sitemap with ${routes.length} urls (site ${SITE}${BASE})`);
