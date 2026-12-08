# GitHub Actions (workflow: .github/workflows/pages.yml)
Target: https://YusufTrend.github.io/ (org YusufTrend, repo YusufTrend.github.io, Pages source = GitHub Actions).

## Jobs and order (the deploy job runs only if every build step passed)
1. checkout (no persisted credentials), Node 22, `npm ci --ignore-scripts`
2. `scripts/scan-secrets.ts` (token / key / password patterns)
3. `npm run collect` (throttled, kill switches in collectors/config.json)
4. `npm run score` (writes public/data/snapshot.json)
5. `scripts/validate-data.ts` (fresh, 32 countries, >= 50 items, no duplicate ids, well-formed items, at least one enabled source healthy)
6. `npm test` (21 tests), `npm run build`, `npm run check:dist` (37 pages, sitemap, canonical, robots, 404)
7. upload `dist` as the Pages artifact, then deploy job (`pages: write`, `id-token: write`, environment github-pages)

A failed source never wipes good data: generated data is not committed, and any failed check blocks the deploy, so the last good deployment stays up.

## Triggers and cadence
- push to main, manual (workflow_dispatch).
- Schedule `17 */3 * * *` (every 3 hours, 8 runs and deploys per day at most). It does nothing unless the repository variable `SCHEDULE_ENABLED` is `true`. Delete the variable to stop it with no commit.
- One run at a time (concurrency group, no cancel mid-deploy).

## Security
Top-level permissions are `contents: read`. Only the deploy job gets Pages and OIDC write. All actions are pinned by commit SHA. No repository secrets are used or needed (all sources are keyless). The contact email in the User-Agent is public by design.
