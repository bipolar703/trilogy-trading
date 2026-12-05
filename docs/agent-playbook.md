# Coding-agent playbook

This playbook helps agents turn broad requests into reviewable, testable project changes. It complements `AGENTS.md`; it does not grant deployment, merge, or external-service permissions.

## 1. Select the work mode

| Request | Work mode | Required output |
|---|---|---|
| One defect or behavior | Focused fix | Reproduction, targeted change, regression test |
| Visual/accessibility improvement | UI-quality slice | Affected states/locales/viewports, interaction checks, test evidence |
| Core Web Vitals or loading | Performance investigation | Reproducible baseline, measured hypothesis, before/after evidence |
| Multi-area overhaul | Plan-first batches | `plans/<topic>.md`, independent deliverables, verification per batch |
| Deployment or production issue | Diagnose first | Existing workflow/run evidence, exact deploy target, explicit authorization before mutation |

## 2. Establish the baseline

Before changing code:

- Confirm the current branch, base commit, existing diff, and any open PR context.
- Read `AGENTS.md`, `.impeccable.md`, `CLAUDE.md`, relevant skill files, package scripts, applicable tests, and the production workflow if deployment could be affected.
- Follow the route from router to page to components/services/data; identify callers, locale behavior, error states, prerender output, and security/data contracts.
- Record what is directly observed, what is inferred, and what remains unknown. Search official primary documentation for claims that can change over time.
- Define measurable acceptance criteria. “Improve the UI,” “make it fast,” and “refactor cleanly” are not independently verifiable criteria.

## 3. Batch the overhaul

Use vertical slices with one coherent user or system outcome per batch. For each batch include:

- Goal and explicit non-goals.
- Files/areas likely to change and dependencies on earlier slices.
- Behavior, accessibility, locale, responsive, SEO, security, and prerender risks that apply.
- Tests and manual checks that demonstrate the outcome.
- Exit condition and rollback/review boundary.

Recommended sequence for a broad site overhaul:

1. Baseline/audit and issue ranking; fix security-sensitive or broken behavior first.
2. Shared shell, navigation, layout, design tokens, and responsive primitives.
3. Critical customer flows (product discovery, RFQ/contact, trade desk), with error/loading/success states.
4. Arabic/RTL parity and accessibility interaction pass.
5. Performance/prerender and SEO changes with generated-output verification.
6. Content accuracy, dead links, and final cross-route regression.

This is a suggested dependency order, not permission to change every area. Reorder when actual dependencies and evidence justify it; do not ship speculative redesigns as “required.”

## 4. Avoid merge-conflict-heavy parallelism

Parallel tasks only when file ownership and dependencies are disjoint. Do not have separate agents edit shared global CSS, router, package manifest/lockfile, Firebase service/rules, shared navigation, or the same test helper simultaneously. Have one integrator inspect and validate the combined diff; never accept generated summaries as verification.

## 5. Verification gates

Use the actual pnpm scripts and CI definition. Typical checks:

```bash
pnpm lint
pnpm test
pnpm exec tsc --noEmit
pnpm build
pnpm test:e2e
```

`pnpm build` has prebuild/postbuild lifecycle hooks. CI currently sets `SKIP_PRERENDER=1` on its build job and separately installs Chromium/runs Playwright on pushes to `main`/`master`. A passing CI build with prerender skipped is not evidence that every locally generated prerender route is correct. PHP endpoint lint and `php scripts/lead-alert.test.php` are explicit CI checks. If a command cannot run, report that and why; never present it as passed.

For UI changes check English and Arabic routes, keyboard navigation, reduced motion, phone/email/data LTR rendering, and narrow/mobile plus desktop layouts. For performance claims use identical browser/network/CPU/cache conditions, record real results, and account for service-worker caching. For security-sensitive changes inspect rules and server-side boundaries rather than relying on UI checks.

## 6. Pull request handoff

A complete handoff states:

- User outcome and scope; notable non-goals.
- Changes by batch and any changed data/API/route behavior.
- Tests/commands actually run, including failed/skipped checks.
- Manual checks performed and environment details.
- Known risks, assumptions, and external setup required.
- Whether deploy configuration was touched. Do not merge or deploy; upstream review/approval and production deployment are separate actions.
