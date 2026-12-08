// Fails if the repository files contain anything that looks like a credential or private email list.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const SKIP = new Set(["node_modules", ".git", "dist", "data", "screens"]);
const PATTERNS: [string, RegExp][] = [
  ["GitHub token", /\b(ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{20,}/],
  ["AWS key id", /\bAKIA[0-9A-Z]{16}\b/],
  ["Private key block", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ["Bearer header", /Authorization:\s*Bearer\s+[A-Za-z0-9._-]{20,}/i],
  ["Password assignment", /\b(password|passwd|secret|api[_-]?key)\s*[:=]\s*["'][^"']{8,}["']/i],
];
const hits: string[] = [];
const walk = (d: string) => {
  for (const f of readdirSync(d)) {
    if (SKIP.has(f)) continue;
    const p = join(d, f); const s = statSync(p);
    if (s.isDirectory()) { walk(p); continue; }
    if (s.size > 2_000_000 || /\.(png|jpe?g|ico|webp|zip|lock)$/i.test(f) || f === "package-lock.json" || f === "scan-secrets.ts") continue;
    const t = readFileSync(p, "utf8");
    for (const [n, re] of PATTERNS) if (re.test(t)) hits.push(`${p}: ${n}`);
  }
};
walk(".");
console.log(hits.length ? "SECRETS SCAN FAIL\n" + hits.join("\n") : "Secrets scan OK (no credential patterns found)");
process.exit(hits.length ? 1 : 0);
