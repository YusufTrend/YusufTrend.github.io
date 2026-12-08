// Validates the built site (run after `npm run build`). Exit 1 on any problem.
import { readFileSync, existsSync } from "node:fs";
const SITE = (process.env.SITE_URL || "https://YusufTrend.github.io").replace(/\/+$/, "");
const snap = JSON.parse(readFileSync("dist/data/snapshot.json", "utf8"));
const sm = readFileSync("dist/sitemap.xml", "utf8");
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const errs: string[] = []; const titles = new Set<string>();
if (locs.length !== 5 + snap.countries.length) errs.push(`sitemap has ${locs.length} urls, expected ${5 + snap.countries.length}`);
for (const loc of locs) {
  const path = loc.replace(SITE, "");
  const f = "dist" + path + "index.html";
  if (!existsSync(f)) { errs.push("missing " + f); continue; }
  const h = readFileSync(f, "utf8");
  const title = h.match(/<title>(.*?)<\/title>/)?.[1] ?? "";
  if (!title) errs.push("no title " + loc); if (titles.has(title)) errs.push("duplicate title " + title); titles.add(title);
  if (!h.includes(`<link rel="canonical" href="${loc}"`)) errs.push("canonical mismatch " + loc);
  if (!/<h1>[^<]+<\/h1>/.test(h)) errs.push("no h1 " + loc);
  if (!h.includes('type="application/ld+json"') || h.includes("__")) errs.push("placeholder or no json-ld " + loc);
  if (!/name="description" content="[^"]{20,}/.test(h)) errs.push("no description " + loc);
}
if (!readFileSync("dist/robots.txt", "utf8").includes(`Sitemap: ${SITE}/sitemap.xml`)) errs.push("robots.txt sitemap line");
if (!snap.items?.length || !snap.generated_at) errs.push("snapshot has no items");
if (!existsSync("dist/404.html")) errs.push("no 404.html");
console.log(errs.length ? "FAIL\n" + errs.join("\n") : `OK: ${locs.length} pages, ${titles.size} unique titles, sitemap/canonical/robots consistent, ${snap.items.length} items`);
process.exit(errs.length ? 1 : 0);
