// Validates collected and scored data before build/deploy. Exit 1 blocks the deploy,
// so the previously deployed (good) site stays up. Never lets empty or partial data through.
import { readFileSync } from "node:fs";
const errs: string[] = [];
const raw = JSON.parse(readFileSync("data/raw.json", "utf8"));
const snap = JSON.parse(readFileSync("public/data/snapshot.json", "utf8"));
const age = Date.now() - Date.parse(snap.generated_at);
if (!(age >= 0 && age < 3 * 3600_000)) errs.push(`snapshot generated_at is not fresh: ${snap.generated_at}`);
if (!Array.isArray(snap.items) || snap.items.length < 50) errs.push(`too few items: ${snap.items?.length}`);
if (!Array.isArray(snap.countries) || snap.countries.length !== 32) errs.push(`countries != 32: ${snap.countries?.length}`);
for (const k of ["sources", "categories", "trends", "weights"]) if (!snap[k]) errs.push("missing key " + k);
const bad = (snap.items ?? []).filter((i: any) => !i.id || !i.term || (i.score !== null && (typeof i.score !== "number" || i.score < 0 || i.score > 100)) || !Array.isArray(i.sources) || !i.sources.length);
if (bad.length) errs.push(`${bad.length} malformed items`);
const ids = new Set((snap.items ?? []).map((i: any) => i.id));
if (ids.size !== (snap.items ?? []).length) errs.push("duplicate item ids");
const enabled = Object.values(raw.runs ?? {}).filter((r: any) => r.enabled) as any[];
const good = enabled.filter((r) => r.ok > 0 && r.items > 0);
if (!good.length) errs.push("no enabled source returned data");
for (const r of enabled) console.log(`source ${r.id}: ok=${r.ok} fail=${r.fail} items=${r.items}`);
// A source with zero data is a warning, not a failure, as long as another source is healthy.
for (const r of enabled) if (!(r.ok > 0)) console.log(`::warning::source ${r.id} returned no data this run`);
console.log(errs.length ? "DATA VALIDATION FAIL\n" + errs.join("\n") : `Data OK: ${snap.items.length} items, ${snap.countries.length} countries, ${good.length}/${enabled.length} enabled sources healthy`);
process.exit(errs.length ? 1 : 0);
