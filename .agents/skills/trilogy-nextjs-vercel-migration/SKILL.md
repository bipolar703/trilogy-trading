---
name: trilogy-nextjs-vercel-migration
description: Migrate the Trilogy Trading Vite/Firebase/PHP website to a Vercel-native Next.js App Router architecture without losing routes, lead contracts, bilingual RTL, admin safety, market data, SEO, or deployment rollback. Use for the requested full rebuild and Vercel cutover planning.
---

# Trilogy Next.js and Vercel migration

## Read first

Read `AGENTS.md`, `.agents/manifest.json`, `docs/agent-playbook.md`, `.impeccable.md`, `CLAUDE.md`, `DEPLOY.md`, and `plans/nextjs-vercel-overhaul.md`. Inspect current source, workflow, branch, tests, and upstream before every batch. The repository instructions are project guidance, not permission to deploy.

## Verify framework and platform facts

- Before scaffolding, verify the current stable, supported Next.js release and migration instructions at official Next.js sources; verify the selected Node.js runtime and package-manager/Node compatibility. Pin a stable supported release and commit its lockfile; never select canary just because it is newer.
- Verify Vercel's current first-party function runtimes, deployment methods, function duration/body/size limits, caching options, region availability, and pricing from current official documentation. Do not use stale versioned docs or a search snippet as the sole authority.
- Do not assume `.php` files under `public/` become serverless handlers on Vercel. Do not add the community `vercel-php` runtime unless its current maintenance, support, security and compatibility have been directly verified and explicitly approved.
- Treat Vercel containers as an option to evaluate, not an automatic answer. Compare operational complexity, execution model, limits, persistent cache, filesystem behavior, cold starts, region/data, cost, monitoring, and rollback with native Node Route Handlers or a separately hosted API.
- Treat the current repository as the source of product behavior and contracts, not as the required final architecture. Use upstream/latest starter repositories only as implementation references after checking activity, license, version, security and fit. Do not copy template features, branding or data wholesale.
- T3 is optional, not the default: this app already uses Firebase/Auth/Firestore. Do not add Prisma, Drizzle, tRPC, a new auth provider, or a new database without a concrete requirement and migration plan.

## Migration rules

1. Build on a feature branch in the existing fork; refresh from `zexc66/trilogy-trading:main` before starting a new batch. Keep PRs small enough for upstream review.
2. First create the route/data/API/security inventory and parity matrix in the migration plan. Do not start by deleting Vite or PHP code.
3. Build Next routes and shared shell in isolated slices. Preserve English URLs, `/ar/...` URLs, dynamic product/blog slugs, metadata, canonical/hreflang, structured data, redirects, 404 behavior, admin noindex/auth constraints, and customer-facing copy.
4. Use Server Components by default for static/read-only presentation; use Client Components only where browser interaction/state is needed. Keep server secrets, Firebase Admin, paid provider clients and privileged operations out of the client module graph. Validate inputs at server boundaries and return stable, typed error responses.
5. Keep Firestore collections and exact document contracts/rules unchanged until explicit migration design, compatibility tests, and rollback are ready. Verify Firebase ID token signature, audience/issuer/expiry, and admin claims on server endpoints using supported trusted libraries; never merely decode a JWT.
6. Migrate PHP endpoints separately:
   - `prices.php`: preserve shape, source keys server-side, quota-aware refresh, shared TTL/stale cache, timeout and single-flight semantics. File cache/lock and process memory are not cross-instance storage.
   - `lead-alert.php`: preserve schema validation and Telegram delivery; keep PII out of logs; make alert secondary to durable lead write; use a durable atomic rate limiter/idempotency strategy. Trust proxy IP headers only according to verified Vercel ingress behavior.
   - `generate.php`: admin-claim auth, strict schema/size limits, provider timeout, concurrency-safe daily spend ceiling, safe HTML treatment, bilingual output and redacted errors must remain. Check Vercel execution-duration limits before selecting synchronous generation; consider asynchronous job/polling only if needed and preserve UI flow.
7. Preserve the deterministic local `tradeDeskAgent.ts` behavior unless an LLM replacement is separately requested and reviewed. Do not create paid API calls by changing UI wiring.
8. Re-evaluate the Vite capture/prerender approach instead of mechanically porting flags. Verify Next-generated output route-by-route; maintain correct initial Arabic metadata and avoid hydration mismatch, CLS, and hidden lazy content.
9. Keep Hostinger deployment active as the production rollback path during parity and preview validation. Do not modify deployment workflows, secrets, domains, DNS, production branch, or cutover behavior until the user separately authorizes that exact operation.
10. Use PR Preview with non-production credentials/data. Never expose secrets in `NEXT_PUBLIC_*`, built HTML, logs, fixtures, screenshots, commit messages, or agent responses.

## Batch gates

For each migration batch:

- Add behavior tests before or with the change; test both success and failure paths for APIs.
- Run relevant lint, typecheck, unit tests, build, and E2E/browser checks. Report commands actually run; no shell access means no claim that checks passed.
- Inspect generated HTML, headers, route output, client bundle for secret leakage, and source maps/chunks as applicable.
- Test representative EN and AR routes on narrow mobile and desktop, plus keyboard/reduced motion for interactive UI.
- Keep a list of source routes, API contracts, Firebase rules, and feature gates satisfied and remaining.
- Review the full diff and protect unrelated work. Do not batch a route rewrite, API rewrite, data migration, dependency refresh and deployment cutover into one unreviewable commit.

## Completion definition

The rebuild is not complete because the homepage renders. Completion requires the migration plan's entire route/API/data/security/SEO/accessibility/performance matrix to pass, an upstream-reviewed preview, tested rollback to the current production path, approved target-domain/project configuration, and separate explicit authorization for production cutover.
