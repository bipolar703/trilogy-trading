# Next.js + Vercel rebuild plan

**Status:** proposed execution plan; no production provider/domain changes are authorized by this document.  
**Working branch:** `copilot/quality-and-ux-roadmap`  
**Source of truth:** inspect the current upstream `main` and approved content again before each implementation batch.

## Objective

Rebuild Trilogy Trading as a Vercel-native Next.js App Router application while preserving the existing customer-facing behavior, URLs, bilingual English/Arabic experience, lead data contracts, admin capabilities, security controls, SEO coverage, and brand design. Use the existing React/Vite application as a behavioral reference and the current GitHub repository as the review surface; do not copy a starter's sample product/site or overwrite project history.

## Verified starting point

The checked-in app is React 18 + TypeScript + Vite + React Router, Tailwind, Framer Motion, Firebase, i18next, Vitest, and Playwright. `src/App.tsx` defines English and Arabic route families, public pages, admin/login routes, widgets, analytics, a deferred footer, and lazy imports. `scripts/prerender.ts` and `scripts/inject-schemas.mjs` affect built HTML.

The repository contains four PHP endpoints in `public/api/`:

| Endpoint | Observed responsibility | Migration risk |
|---|---|---|
| `prices.php` | Fetches Alpha Vantage and FRED data, server-side API keys, filesystem cache/stale fallback and single-flight lock | A stateless/serverless runtime cannot safely rely on local files for durable shared cache or locking; preserve quota protection, stale behavior and secret isolation with a suitable shared store. |
| `lead-alert.php` | Validates lead payload and sends Telegram alerts; filesystem-backed daily and per-IP caps | Preserve payload contract, privacy, proxy-aware client identity and abuse controls. Use a distributed atomic limiter/idempotency mechanism, not per-instance memory or local files. |
| `generate.php` | Verifies Firebase ID-token signature/admin claim, caps paid DeepSeek calls daily, validates topic/category, returns bilingual structured draft | Keep strict admin authorization, server-only model key, atomic spend cap, request limits, response schema and safe HTML handling. Never move the model key into browser code. |
| `config.sample.php` | Documents server configuration shape | Replace runtime config with deployment-managed secrets; never commit live values. |

Firestore rules define exact `leads` and `blogPosts` data contracts and admin custom-claim checks. `leadsService.ts` writes leads to Firestore and sends a best-effort Telegram alert; `tradeDeskAgent.ts` is a deterministic local, bilingual slot-filling flow that explicitly does not make model API calls. Do not silently replace it with an LLM.

The existing `.github/workflows/deploy.yml` is named **Deploy to Hostinger** and uploads `dist/` via FTPS after successful CI. Repository metadata advertises a Vercel URL, but that alone does not establish which provider serves the custom domain or whether a Vercel project is linked to this repository. Verify these facts before cutover.

## Target architecture (decision to validate during implementation)

- Next.js App Router, TypeScript, server-rendered/static-rendered routes where appropriate, and Node.js Route Handlers for server APIs.
- Vercel-managed Next.js deployment with PR preview deployments, protected production branch/environment, and explicit production promotion.
- Preserve Firebase Auth/Firestore and existing security rules initially; use Firebase Admin SDK only on trusted server routes where needed. Do not introduce a new database/ORM solely because a starter includes it.
- Keep the existing PHP implementation available as a reference during parity work. Replace endpoints one by one with tested Node handlers, or retain them on a separately hosted API only if architecture/security checks prove that is the safer short-term boundary.
- Keep English URLs unprefixed and Arabic URLs under `/ar`; preserve legacy URLs and add redirects where the route inventory proves they are needed.
- Use the existing design system and approved business copy. No unapproved facts, fabricated prices, performance claims, or partnership/certification assertions.

### Starter selection

Use the official Next.js starter as the minimal framework baseline, then integrate only the libraries actually needed by this application. Consider `create-t3-app` only if a documented requirement justifies its bundled choices. The current backend is Firebase, not Prisma/Drizzle; tRPC and a replacement auth/database stack are not presumed benefits. Before scaffolding, verify the current stable Next.js version, official migration guidance, supported Node runtime, Vercel deployment behavior, and CLI flags from official sources. Do not use canary releases or copy arbitrary template code without provenance and license review.

## Non-goals and guardrails

- No direct push/merge to `zexc66/trilogy-trading:main`, production deployment, custom-domain cutover, DNS mutation, secret rotation, or paid-service changes within this implementation plan.
- Do not delete the Vite app, public PHP endpoints, image assets, Firebase rules, tests, content, or scripts until route/API parity and references are audited and verified. Keep a rollback point and separate deletion into a final reviewable batch.
- Do not expose private keys via `NEXT_PUBLIC_*`, `VITE_*`, source maps, logs, generated static HTML, or public manifests.
- Do not assume filesystem cache/locks, process memory, or background timers persist across Vercel function instances.
- Do not claim that Next.js alone guarantees SEO, performance, accessibility, or feature parity.

## Phased batches and exit criteria

### Batch 0 — Baseline, inventory, and release ownership

- Verify fork/upstream commit ancestry and get the latest upstream `main` before coding.
- Inventory every public route in `src/App.tsx`, generated sitemap and prerender output, redirects, page metadata/schema, all `fetch()`/API calls, PHP endpoints, Firebase collections/rules, auth claims, assets, environment variables by name only, analytics events, and current tests.
- Establish currently served custom domain/provider, Vercel project link/owner, preview/prod branch configuration, and current successful deploy path through accessible public/project metadata. Mark credentials/dashboard-only facts as unknown if unavailable; request no secret values.
- Record baseline build/test and route screenshots or browser checks when runtime access exists.
- Exit: an evidence-linked route/API/data/secret map, risk register, and approved target deployment diagram.

### Batch 1 — Next.js shell and routing parity

- Create the Next.js App Router foundation on this feature branch; do not edit production workflow yet.
- Establish root layout, providers, fonts, error/not-found/loading UI, metadata defaults, CSP/security header strategy, and route groups.
- Map all current public routes, parameterized product/blog routes, landing pages, `/login`, `/admin/rfqs`, and `/blog/admin`; preserve auth boundaries and intentional locale behavior.
- Ensure Arabic route resolution sets `lang=ar` and `dir=rtl` in the initial response, not only after hydration. Verify canonical/hreflang pairs and internal links.
- Exit: route matrix has a page or deliberate redirect/404 decision for every old route; mobile, desktop, EN, AR smoke tests pass.

### Batch 2 — Shared design system and primary customer flows

- Port tokens, fonts, shell, navbar/drawer, footer, home, products/product details, services, markets, projects, about, and contact/RFQ as independent slices.
- Rebuild form validation, first-error focus, errors/loading/success states, keyboard behavior, and mobile input layout. Keep lead fields and Firestore schema exact until an intentional, versioned data migration is reviewed.
- Rebuild the deterministic rule-based Trade Desk flow without introducing paid model calls. Preserve chat/voice transcript capture and lead extraction behavior, with consent/privacy review.
- Exit: route-level functional parity tests, field-contract tests, Arabic RTL checks, and accessibility keyboard checks pass.

### Batch 3 — Server API migration (one endpoint per slice)

**Lead persistence and alerts:** Keep Firestore as the durable source of truth. Preserve App Check/auth and rules behavior. Make Telegram alert best-effort after successful lead persistence; add deduplication/retry observability without exposing visitor PII in logs. Rate limit using a durable/shared atomic store or a well-defined provider service. Validate proxy headers only according to the trusted platform's documented forwarding behavior.

**Market prices:** Move Alpha Vantage/FRED requests behind a Node server route. Store keys only in server environment. Preserve response shape, scheduled/TTL refresh behavior, upstream quota budget, single-flight protection, stale-on-failure behavior, timeouts, schema validation, and cache-control. Select and document a shared cache/lock design before coding; ephemeral function disk is not the cache.

**Admin blog generation:** Move DeepSeek calls behind a Node server route only after verifying the current Next/Vercel function timeout/runtime limits. Verify Firebase ID tokens and admin custom claims with trusted server-side code. Keep request validation, content schema, per-day spend ceiling, concurrency-safe quota accounting, timeout, provider error handling, logging redaction, and Arabic draft behavior. Sanitize generated HTML before display/storage; never trust model-produced markup.

- Exit per endpoint: contract tests, auth/authorization tests, validation/abuse tests, timeout/provider-failure tests, secret-isolation check, no PHP contract regression. Keep the old implementation available until the new endpoint is proven and cutover accepted.

### Batch 4 — Content, SEO, prerender replacement, and public discovery

- Replace Vite/Playwright prerender only with a documented Next static/SSR strategy that covers all intended public routes and parameterized content. Verify blog/product data freshness and build-time/runtime boundaries.
- Migrate metadata, Open Graph, canonical/hreflang, JSON-LD, sitemap, robots, redirects, and 404 semantics. Verify actual generated HTML for EN/AR and each SEO-critical page.
- Audit root `llms.txt` as the coding-repository guide and `public/llms.txt` as public company content; correct stale dated facts only with owner-approved source data. Don't treat generated AI disclosure files as technical runtime manifests.
- Exit: SEO route tests, schema validation, sitemap/redirect checks, HTML output checks, no unapproved copy claims.

### Batch 5 — CI, preview deployment, and production cutover proposal

- Add or adapt CI for the Next app: frozen lockfile install, lint, typecheck, unit tests, production build, endpoint tests, and Playwright smoke tests. Avoid exposing production secrets to untrusted PR builds.
- Configure PR Preview deployment after verifying the Vercel project linkage and least-privilege GitHub/Vercel permissions. Preview deployments must use non-production credentials/data or safe mocks.
- Keep current Hostinger production deployment intact until parity, endpoint migration, domain ownership, secret setup, preview review, and rollback plan are accepted. Then submit a separate cutover change that disables the old deploy only after authorization.
- Exit: upstream reviewer approves preview, all gates pass, old-to-new rollback steps are documented, and authorized owner confirms domain/production cutover.

## Feature-parity acceptance matrix

| Area | Acceptance evidence |
|---|---|
| Public route inventory | Every route from the source router and sitemap responds correctly; intended legacy URLs redirect; no accidental admin indexing. |
| EN/AR | English routes and `/ar` counterparts; correct initial HTML `lang`/`dir`; localized links, metadata and reading order; LTR email/phone/code fields. |
| Products and services | Categories, detail slugs, specs/content, CTAs, and approved product facts match the source inventory. |
| RFQ/contact | Same validated fields and mapping to Firestore; keyboard-first validation; success/error states; one durable lead; best-effort alert. |
| Trade Desk | Rule-based bilingual state machine, FAQ behavior, persistence/reset, transcript, extraction and lead handoff preserved; zero unapproved paid API calls. |
| Admin | Firebase login/admin-claim enforcement, RFQ browsing/status updates, blog admin and generation restrictions; non-admin tests deny access. |
| Market data | Same response shape; secrets server-only; cache/quotas/stale response and source attribution retained; upstream failures tested. |
| SEO/content | Metadata, canonical/hreflang, JSON-LD, sitemap, robots, redirects, static HTML and public `llms.txt` reviewed. |
| Security | CSP and headers adapted to actual Next/Vercel scripts/routes; rules tested; rate limits and secrets reviewed; no secrets in client output or logs. |
| Performance | Reproducible baseline/candidate for mobile and desktop, multiple runs; no regressions in LCP/CLS/INP without an explained trade-off. |

## Decision gates before production

1. Confirm Vercel project ownership, repository integration, production branch, domain mapping, preview protection, region/runtime settings, and rollback access.
2. Select durable cache/rate-limit/quota storage and verify pricing/limits and failure mode. Do not silently rely on local filesystem or in-memory state.
3. Set up server-only secrets in the target environment by authorized maintainers; agents must not request or print secret values.
4. Review privacy, data retention, Firebase App Check behavior, admin token verification, Telegram PII delivery, and any cross-origin boundary.
5. Test Preview against a safe Firebase project or approved non-production data. Confirm all route/API contracts before custom-domain cutover.
6. Obtain explicit owner authorization for the production deployment change. PR merge, Vercel preview, production promotion, and DNS/custom-domain changes are separate operations.

## Reporting template

For each batch report: goal; changed paths; behavior/contracts preserved or changed; commands actually run and results; browser/locale/viewport checks; generated-output evidence; known risks and external setup; next batch and its dependencies. Never call the overhaul “complete” until the acceptance matrix and production decision gates are actually satisfied.
