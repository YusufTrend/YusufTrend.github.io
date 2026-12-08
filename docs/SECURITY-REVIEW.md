# Code and security review (local, 2026-12-08)
Method: text search of all source, config, data and docs (excluding node_modules, dist, images) for keys, tokens, passwords, bearer strings, emails, cookies and auth headers; manual read of every `fetch`, `localStorage` and `href` use; `npm audit --omit=dev`.
| # | Result |
|---|---|
| Secrets | None found. No .env file, no keys, no npm credentials. Collectors use no auth. |
| Data files | data/raw.json and snapshot.json contain no cookies or auth headers. |
| npm audit (production deps) | 0 vulnerabilities. Dev tooling not separately audited. |
| S1 (fixed) | Links from feeds (news, HN, source URLs) were rendered as hrefs without a scheme check. Now `safeUrl` allows only http(s). Test 21. |
| XSS | No dangerouslySetInnerHTML/innerHTML/eval. React escapes text. |
| External links | All use rel="noreferrer noopener". |
| Network | The app fetches only its own `./data/snapshot.json`. Only collectors call external hosts (Google Trends, Wikimedia, Hacker News). |
| Storage | localStorage only: lang, theme, saved filters/searches, favorite categories. Nothing leaves the browser. Stated in the UI. |
| Contact | User-Agent now carries the project contact email (public by design). |
| Not reviewed | Dependencies' licenses, CSP headers (depend on hosting), dev-dependency audit, accessibility. |

## CI review (2026-12-08)
| # | Result |
|---|---|
| Workflow permissions | Read-only by default; Pages/OIDC write only in the deploy job. |
| Third-party actions | Only 5 official `actions/*`, pinned by commit SHA. |
| Secrets | None used. `scan-secrets.ts` runs first and fails the run on credential patterns. |
| Triggers | No `pull_request_target`, no untrusted input interpolated into shell. |
| Credentials | `persist-credentials: false` on checkout. |
| Found by the new gates | Duplicate item ids when two terms differ only by dash type (fixed: ids made unique). Test 11 depended on the live snapshot date (fixed: fixed reference time). |
