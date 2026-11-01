# Security Audit — Trilogy Trading (trilogy-starter)
Date: 2026-08-09
Stage: live (Hostinger static hosting, prerendered SPA + Firebase backend)

## Summary
Overall posture is solid: Firestore Security Rules (the real access-control layer for this Firebase-backed SPA) are schema-validated and admin-claim-gated with no leftover `allow read, write: if true` wildcards, App Check is wired to a genuine reCAPTCHA v3 site key (not a debug token), and the blog's only `dangerouslySetInnerHTML` surface is properly sanitized with DOMPurify. The **one launch-blocking issue** is a live, billable Google Gemini API key that ships in cleartext inside a publicly-fetchable client JS bundle — the client-side auth check that "protects" the admin page it lives on does not actually prevent anyone from downloading the JS file itself. A secondary access-control gap lets any visitor enumerate the entire `shipments` collection instead of only looking up a single tracking ref.

Findings by severity: **Critical 1 · High 1 · Medium 2 · Low 2** (plus 3 informational/false-positive scanner hits, downgraded below with reasoning)

Scan coverage: secret_scan.py ran · dependency_audit.py ran (fell back to direct `npm audit` — the script's bundled tool-detection reported "tool not found" on this Windows/pnpm setup) · config_check.py ran · manual review ran (firestore.rules, sanitizeHtml.ts, WhatsAppButton.tsx, ContactForm.tsx, leadsService.ts, blogGenerator.ts, BlogAdmin.tsx, Track.tsx, prices.php, git history)

## Phase 1 — Test Plan
- **App**: Trilogy Trading — B2B commodity trading site (React 18 + TypeScript + Vite SPA, prerendered via Playwright, deployed statically to Hostinger — not Firebase Hosting).
- **Backend**: Firebase (Auth, Firestore, App Check) is the only backend; Cloud Functions are intentionally undeployed (billing off by design). Live commodity prices come from a separate PHP endpoint (`public/api/prices.php`) on the Hostinger box with file-based caching.
- **Top 3 assets an attacker would want**:
  1. The Gemini API key (billable, quota-bound Google Cloud credential) — turns out to be the actual exposed asset, see F-01.
  2. The `leads` collection (RFQ/contact submissions — names, emails, phone numbers, deal intent) — protected by admin-claim-gated reads, held.
  3. The `shipments` collection (active trade routes, vessel names, cargo volumes, BL numbers) — business intelligence, not personal data, but over-exposed, see F-02.
- **Most likely attack paths given this stack**: since there's no custom server, the entire attack surface is (a) what's embedded in the public JS bundle, and (b) what Firestore Security Rules permit directly from any browser holding the (intentionally public) Firebase client config. This is a "no-code/BaaS"-shaped risk profile even though the frontend is hand-coded.
- **Testing plan actually run in this pass**: secret scan → config/misconfig scan → dependency audit → line-by-line `firestore.rules` review → code-level trace of every `dangerouslySetInnerHTML` and Firestore write path → git history check for historical secret leaks. Skipped (explicitly, not silently): Phases 5–8, which need live traffic / a running instance — see bottom of report.

## Phase 2 — Attack Surface
- **Public entry points**:
  - Firebase Auth (email/password login at `/login`, gates `/blog/admin` — client-side route guard only, see F-01).
  - Firestore, called directly from the browser using the public client config: `leads` (create-only from client), `shipments` (read), `blogPosts` (read + admin-gated create), `newsletter` (create-only).
  - App Check (`initAppCheck()` in `src/lib/firebase.ts:41`), deferred and called at each Firestore entry point per the in-code contract (`blog.ts`, `Track.tsx`, `leadsService.ts`).
  - `public/api/prices.php` on Hostinger — no query parameters accepted at all (verified below), so effectively no client-controlled input surface.
  - Contact/RFQ wizard (`src/components/contact/ContactForm.tsx` → `src/services/leadsService.ts`), chat/voice trade-desk widget (also writes to `leads`).
  - Blog admin content generator (`src/pages/BlogAdmin.tsx` → `src/lib/blogGenerator.ts`), calling the Gemini API **directly from the browser**.
- **Where data lives**: Firestore (`leads`, `shipments`, `blogPosts`, `newsletter`), EmailJS (best-effort lead notification emails, public key by design), browser `import.meta.env` (baked into the static JS bundle at build time — this is where F-01 originates), Hostinger filesystem (`prices-cache.json`, `config.php` — both correctly `.gitignore`'d).
- **Dependency risk** (from `npm audit`, see Phase 4 for the full ranked breakdown): 18 known advisories, but only 2 packages with advisories are in `dependencies` (shipped to real visitors) — `dompurify` and `react-router-dom`. The other 16 are `devDependencies`/build tooling never bundled to the browser.

## Phase 3 — Hacker-Style Testing
Live traffic testing wasn't possible (no URL/instance provided for this pass — see Phase 1). The two testable-by-reasoning attack paths below were traced at the code level instead, per the audit brief.

| ID | OWASP Cat. | Attack path | How it was tested | Result | Exploitability | Impact | Severity |
|---|---|---|---|---|---|---|---|
| F-01 | A02 Cryptographic Failures | Extract `VITE_GEMINI_API_KEY` from the public JS bundle by fetching the `BlogAdmin` chunk directly, bypassing the client-side login redirect | Traced `src/App.tsx:40` (`lazy(() => import('./pages/BlogAdmin'))`) → `BlogAdmin.tsx:61-75` (auth check is an `onAuthStateChanged` redirect that only runs *after* the chunk's JS has already been downloaded and executed) → `blogGenerator.ts:53` (`import.meta.env.VITE_GEMINI_API_KEY` gets inlined into that chunk by Vite at build time) | **Failed to hold** — Vite's static-asset hosting on Hostinger has no server-side gate on which JS files can be downloaded; the auth check is a UI redirect, not an access control | Trivial | Severe | **Critical** |
| F-02 | A01 Broken Access Control | Enumerate the entire `shipments` collection instead of looking up one ref | Compared `firestore.rules:23` (`allow read: if true` on `match /shipments/{shipmentId}`, no split between `get`/`list`) against `src/pages/Track.tsx:5,79+` (app code only ever calls `getDoc(doc(db,'shipments',ref))`, never a collection query) | **Failed to hold** — the rule is written at the collection-wildcard level with unconditional `read`, so `getDocs(collection(db,'shipments'))` from any browser console (using the intentionally-public Firebase config) returns every shipment document, not just the one a real user searched for | Trivial | Moderate | **High** |

## Phase 4 — Common Mistakes

| ID | OWASP Cat. | Finding | Source | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| F-01 | A02 | Gemini API key shipped in a publicly-fetchable client bundle chunk; the page's login gate is cosmetic (client-side redirect, not an access boundary for static assets) | Manual review — `src/lib/blogGenerator.ts:53-57`, `src/pages/BlogAdmin.tsx:61-75`, `src/App.tsx:40` | **Critical** | Move Gemini calls behind a real server-side boundary (a Cloud Function with `request.auth` verification, or re-enable a minimal billed function just for this one authenticated call) — do not call `GoogleGenAI` from browser code at all. Rotate the current key immediately since it must be treated as already compromised (it has been in every production build). Until a server boundary exists, restrict the key in Google Cloud Console to the Generative Language API only and set a hard daily quota cap to bound worst-case billing exposure. | Open |
| F-02 | A01 | `firestore.rules:23` — `shipments` collection allows unrestricted `list`, not just `get`, letting anyone dump every shipment record in one call | Manual review + `config_check.py` flagged the same line as "Permissive Firebase/Firestore rule" | High | Split the rule: `allow get: if true; allow list: if false;` — this preserves the Track page's actual behavior (look up one ref you were given) while removing the ability to enumerate the collection. If a future feature needs a public shipments feed, add `list` back deliberately with pagination/limits, not implicitly via `read`. | Open |
| F-03 | A02 | Firebase Admin SDK service-account private key (`onyx-park-464719-g2-firebase-adminsdk-fbsvc-eaebcfa1e2.json`) sits unencrypted in the project working directory. Correctly `.gitignore`'d (`*firebase-adminsdk*.json`, `.gitignore:13`) and confirmed **never committed** (`git log --all -S"BEGIN PRIVATE KEY"` and `git log --all --diff-filter=A --name-only \| grep adminsdk` both returned zero hits) — but this key grants full admin bypass of every Firestore rule in this report, and it's sitting as a plaintext file rather than in a secrets manager/keychain. | Manual review + `secret_scan.py` (flagged the file, correctly, as a Generic Private Key Block) | Medium | Move the file out of the project directory (e.g., into OS keychain-backed storage or a password manager) and reference it only via `GOOGLE_APPLICATION_CREDENTIALS` pointing outside the repo when running `scripts/seedShipments.cjs`. Rotate the key if the laptop is ever shared, backed up to a non-encrypted location, or the folder is zipped for any reason (the repo's own `.gitignore` comments show this project *does* get zipped for Hostinger deploys — worth double-checking that workflow never includes this file). | Open |
| F-04 | A06 | `dompurify` resolves to `<=3.4.12`, which is exactly the library performing the app's only defense against stored XSS in blog content (`sanitizeBlogHtml`). Two known moderate advisories, one of which is itself an XSS bypass (GHSA-55q2-fjhq-7xh7: "IN_PLACE hook removal leaves a detached subtree executable, causing XSS"). | `npm audit` (dependency_audit.py's bundled tool-detection failed with "tool not found" on this Windows/pnpm environment; ran `npm audit` directly as a fallback) | Medium | `npm audit fix` (or the pnpm equivalent, since this project uses pnpm per FIX_REPORT.md) to pull the patched release. Low-effort, do it regardless of exploitability debate — it's the one dependency directly in the XSS trust boundary. | Open |
| F-05 | A06 | `react-router-dom` has moderate advisories (open redirect via backslash in `<Link>`/`useNavigate`; an SSR-hydration issue that likely doesn't apply since this is a CSR-only SPA, not SSR). No user-controlled redirect target was found in this codebase's own routing code during this pass. | `npm audit` | Low | `npm audit fix` — cheap, no breaking change expected at the patch level. | Open |
| F-06 | A06 | 16 further `npm audit` advisories (`postcss`, `esbuild`/`vite`, `sharp`, `brace-expansion`, `js-yaml`, `hono`, `ip-address`, `fast-uri`, `protobufjs`, `nanoid`, `body-parser`, `@hono/node-server`, `@modelcontextprotocol/sdk`, `shadcn`) are all in `devDependencies` — build tooling, never shipped in the production browser bundle. Not a live attack surface against site visitors. | `npm audit` | Low | Routine `npm audit fix` when convenient; this is supply-chain/build-machine hygiene, not a site-visitor risk. Not a blocker. | Open |

**Scanner hits reviewed and downgraded (not counted above — reported here for transparency, per audit ground rules):**
- `secret_scan.py` flagged `.env.local:3`/`.env.production:1` (`VITE_FIREBASE_API_KEY`) and `.env.production:8` (`VITE_RECAPTCHA_SITE_KEY`) as **CRITICAL Google API Key**. Both are the standard Firebase Web SDK client config and a reCAPTCHA v3 **site** key — both are designed to be public and ship in every Firebase web app's JS bundle by definition; Firestore Security Rules are the actual access-control layer, not this value's secrecy. `.env.production` is deliberately git-tracked with an explicit comment confirming this ("Public client config — needed by CI builds (values ship in the JS bundle anyway)"). **Downgraded to Informational — no action needed, correctly configured.** This also directly answers the audit brief's App Check verification requirement: `src/lib/firebase.ts:41-50` wires a genuine `ReCaptchaV3Provider(recaptchaSiteKey)` using this real site key, not a debug token, and `initAppCheck()` is called at every Firestore entry point per the in-code contract comment.
- `secret_scan.py` flagged `vitest.config.ts:17` (`VITE_GEMINI_API_KEY: 'test-gemini-key'`) as a **HIGH hardcoded password/secret literal**. This is an obvious placeholder string fed to the test environment, not a real credential. **False positive — no action needed.**
- `secret_scan.py` flagged `.env.local:2` (`VERCEL_OIDC_TOKEN`) as **MEDIUM**. Decoded the JWT: issued 2026-05-22, expired 2026-05-23 (12-hour TTL, a Vercel CLI dev-session token) — already expired as of this audit's date (2026-08-09), and the file is correctly excluded from git (`.env.local` is git-ignored; confirmed not in `git ls-files`). **Downgraded to Informational — stale, local-only, non-live.**

Full risk register (all findings from every phase, sorted by severity):

| ID | Phase | OWASP Cat. | Finding | Severity | Status |
|---|---|---|---|---|---|
| F-01 | 3/4 | A02 | Gemini API key exposed in public client bundle via cosmetic auth gate | Critical | Open |
| F-02 | 3/4 | A01 | `shipments` Firestore rule allows full collection enumeration, not just get-by-ref | High | Open |
| F-03 | 4 | A02 | Admin SDK private key file unencrypted on local disk (git-clean, never committed) | Medium | Open |
| F-04 | 4 | A06 | Outdated `dompurify` — the app's own XSS sanitizer — has 2 moderate CVEs | Medium | Open |
| F-05 | 4 | A06 | Outdated `react-router-dom` — moderate open-redirect CVE, no confirmed sink found | Low | Open |
| F-06 | 4 | A06 | 16 devDependency-only advisories, not shipped to browsers | Low | Open |

**Pre-launch checklist** (auth · data access · secrets · rate limits):
- [ ] **Auth**: `BlogAdmin` route guard is client-side only — does not gate the underlying JS asset. Not a blocker for the *page* (nothing else sensitive lives there besides the key itself), but is the direct cause of F-01.
- [ ] **Data access**: `leads`/`newsletter`/`blogPosts` rules — held under manual review, schema-validated, admin-claim-gated where appropriate. `shipments` — did not hold (F-02).
- [ ] **Secrets**: Firebase client config and reCAPTCHA site key — correctly public, verified. Gemini key — **not** safe to be public, currently is (F-01). Admin SDK key — safe today, but process-fragile (F-03).
- [ ] **Rate limits**: `leadsService.ts` has a 30-second client-side cooldown per source (`SAVE_COOLDOWN_MS`) — this is trivially bypassable (it's `localStorage`-free, in-memory JS state reset on page reload) and is not a real rate limit, but Firestore Security Rules' schema validation (field caps, enum checks) bounds the *damage* of spam writes even if it doesn't stop volume. No App Check + Firestore combination stops a scripted flood of `leads` creates today — acceptable for a B2B RFQ form at current traffic, worth revisiting if spam becomes an actual problem (not scored as a standalone finding here since it wasn't part of the requested checks and there's no evidence of it being exploited).

## Phase 5 — Load / Stress Test
Not yet run — requires live traffic data / a reachable deployment, which wasn't available in this pass.

## Phase 6 — QA Process
Not yet run — requires an established feature-change cadence to observe; out of scope for this pass.

## Phase 7 — Security Posture
Not yet run in full workshop form (walking the user through it interactively), but the raw material is above: strengths are the Firestore rules design and the DOMPurify usage pattern; the one real weakness worth internalizing is that **"the button is behind a login screen" is not the same claim as "the file behind that login screen is inaccessible"** for anything built as a static SPA — every JS chunk Vite produces is a public file the moment it's deployed, login screens included.

## Phase 8 — Launch Readiness
Not yet run as a full pass (no live URL for the "will this embarrass me" browser-based checks or monitoring setup review), but based purely on what Phase 3/4 found:

**Final verdict: NOT YET — F-01 (exposed, billable Gemini key reachable by anyone, no auth required to download the file that contains it) is a stop-ship issue on its own.** Rotate the key and move Gemini calls server-side before treating this as launched, even though the site is already live — this is an active exposure, not a pre-launch checklist item. F-02 should be fixed in the same pass since it's a one-line rule change. F-03 through F-06 are real but not urgent — days-to-weeks timeframe is fine.
