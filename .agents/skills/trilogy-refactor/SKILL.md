---
name: trilogy-refactor
description: Plan and execute large or multi-file Trilogy Trading refactors as small, reviewable batches. Use when an agent is asked for an overhaul, broad modernization, architecture change, or parallel work plan.
---

# Trilogy refactor workflow

## Goal

Deliver substantial changes without losing the existing site behavior, route coverage, prerender compatibility, security boundaries, or reviewer ability to understand each change.

## Before editing

1. Read the root `AGENTS.md`, applicable skill(s), `package.json`, relevant tests, and source files in the exact flow being changed. Inspect the active branch and current diff; never overwrite existing work.
2. Verify repository state and deployment assumptions. The checked-in `.github/workflows/deploy.yml` documents a Hostinger FTPS path; metadata also lists a Vercel URL. Do not decide which one serves a named domain without separate evidence.
3. Translate the request into an outcome, scope, non-goals, dependencies, security/data risks, and observable acceptance criteria. Separate must-fix defects from optional polish.
4. For broad work, write a plan in `plans/` before coding. Give each batch a small purpose, touched areas, dependencies, tests, rollback/compatibility concerns, and exit criteria. Update an existing plan index if relevant.
5. Split by independent user-visible or technical vertical slices, not by arbitrary file count. Prefer sequential implementation for shared architecture and data contracts. Parallelize only tasks with disjoint files and independently testable outcomes.

## Implementation loop

For each batch:

1. Re-read the current implementation and its callers. Use targeted changes; do not replace working infrastructure because a new pattern is fashionable.
2. Preserve routes, URL contracts, analytics event meaning, Firebase collection/schema/rules behavior, English/Arabic locale routing, and server/API contracts unless the user explicitly requests a migration.
3. Keep secrets and privileged behavior server-side. Do not add a direct browser call to a paid/private API or loosen Firestore/storage rules as a shortcut.
4. Add or adapt behavior-oriented tests. Cover the regression, failure state, keyboard interaction, locale where relevant, and responsive edge case. Do not claim coverage from test names alone.
5. Run the smallest relevant test during iteration, then the documented final gates: lint, unit tests, TypeScript, build; run E2E for browser-facing changes where environment allows. CI's `SKIP_PRERENDER=1` build does not verify the full local postbuild prerender path.
6. Inspect generated files and the complete diff. Avoid bundling unrelated lockfile, generated sitemap, or style churn. Report tests that could not run.

## Batch boundaries and handoff

- Avoid simultaneous edits to the same component, CSS token file, router, Firebase service, rules, or shared test helper.
- Do not create a long-lived generic "rewrite" branch as a substitute for incremental pull requests. A batch should have a coherent review title and explicit acceptance results.
- Keep production deployment, secret rotation, merging, and upstream `main` mutations outside the refactor unless the user separately authorizes them.
- A PR description should state: intent, behavior changes, non-goals, files/areas, security/data impact, checks run, known limitations, and deployment/rollback considerations.
- Stop and ask only when the next decision is material and cannot be resolved from repository evidence or the user's request. Otherwise proceed with a narrow, reversible choice and label assumptions.

## Plan template

```markdown
# <Outcome>

## Goal and acceptance criteria
- [ ] <Observable result>

## Scope
- In:
- Out:

## Risks and invariants
- <Route/data/security/prerender/locale concerns>

## Batches
1. <Slice> — files/areas; checks; exit criteria.

## Final verification
- Commands:
- Manual/browser checks:
- Not run and why:
```
