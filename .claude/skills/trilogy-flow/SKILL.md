---
name: trilogy-flow
description: Trilogy Trading's development flow on Matt Pocock's skills — which skill for which job, wired to this repo's deploy, review and verification rules.
disable-model-invocation: true
---

# Trilogy flow

`/mattpocock-skills:ask-matt` is the map: the main flow (idea → grill → spec → tickets → implement → review → PR → retro), its on-ramps and phase boundaries. This skill is the **Trilogy overlay**: only the places where this repo changes a step. Read `ask-matt`, then the target skill's SKILL.md, before running a step.

Matt's skills are plugin skills: every `/name` below runs as `/mattpocock-skills:name` (e.g. `/mattpocock-skills:grill-with-docs`). `trilogy-hostinger-deploy` is a project skill and runs unprefixed.

## Precondition

`docs/agents/issue-tracker.md` missing → run `/mattpocock-skills:setup-matt-pocock-skills` first. Recommend **GitHub** (`origin` is `zexc66/trilogy-trading`) and single-context domain docs (`GLOSSARY.md` + `docs/adr/` at the root).

## Ground truth for every branch

- **`main` is production.** CI passing on `main` triggers the Hostinger deploy to trilogytradingllc.com. Work on a `feat/*` or `fix/*` branch; a merge to `main` waits for the owner's explicit yes.
- **Server code is PHP.** New server behaviour goes in `public/api/*.php` with a `scripts/*.test.php` beside it. Cloud Functions are dead (billing off), and the trade desk is rule-based: zero Gemini or other paid-API calls is a hard constraint on every plan.
- **Green** = `pnpm test` and `pnpm build` (build runs `tsc`) locally, plus CI for PHP: `php` is not installed on this machine; CI lints `public/api/*.php` and runs the PHP tests. A PHP change is green only once CI is.
- **One sub-agent at a time** (owner rule). Where a Matt skill fans out in parallel, run its agents sequentially: `/code-review` runs Standards, then Spec. Work tickets with `/implement` one at a time rather than `/implement-spec`.
- **Matt skills own their steps.** When one covers the step, run it in place of the overlapping superpowers / ecc / oh-my-claudecode skill (brainstorming, planning, tdd, code-review variants), so each step runs one process.

## Branches

| Situation | Skill | Trilogy note |
|---|---|---|
| New feature, page, or product idea | `/grill-with-docs` | Terms like *lead*, *RFQ*, *source*, product/commodity names land in `GLOSSARY.md`. |
| Question only runnable code answers (a UI look, a state model) | `/prototype` | Branch `prototype/<name>` off `main`; never merged. |
| More than one session of work | `/to-spec` → `/to-tickets` → `/implement` per ticket | Tickets become GitHub issues; `/clear` (built-in, no prefix) between tickets. |
| One session of work | `/implement`, or `/tdd` for one behaviour | Vitest for TS (`src/test/`), `scripts/*.test.php` for PHP. |
| Something broken or slow | `/diagnosing-bugs` | Pick the *tight* loop from CLAUDE.md: CLS/FOUC/LCP → throttled Lighthouse (`--throttling-method=devtools --throttling.requestLatencyMs=150`); prerender → build then inspect `dist/<route>/index.html`; PHP → its `scripts/*.test.php`. Clear the PWA service worker before any browser check. |
| Branch ready to merge | `/code-review main` → `/pr` | Standards source: `CLAUDE.md` (no lint config exists). Spec source: the GitHub issue; fallback the branch's commit messages. |
| A step only a human can do (Hostinger panel, GitHub secrets, Firebase console, Telegram bot) | `/wizard` | Secrets go to GitHub secrets → `config.php` at deploy; never `VITE_*` (inlined into the public bundle). Deploy failures → `trilogy-hostinger-deploy`. |
| Facts about a third-party API (Telegram, Firebase, Hostinger, prices sources) | `/research` | Output under `docs/research/`; feed it into `/grill-with-docs`. |
| Spare time for upkeep | `/improve-codebase-architecture` → `/codebase-design` | A picked opportunity re-enters the flow at `/grill-with-docs`. |
| Session went sideways | `/retro` | Its standards land in `CLAUDE.md`, which `/code-review` enforces next time. |
| Editing `CLAUDE.md` or a skill | `/writing-for-agents` | |

Every other Matt skill (`triage`, `wayfinder`, `domain-modeling`, `handoff`, `grill-me`, `wait-what`, `teach`, `to-questionnaire`) runs as `ask-matt` describes, with only the ground truth above layered on.

## Done

A unit of work is done when it is **green**, `/code-review` has reported with every finding fixed or explicitly deferred by the owner, and `/pr` has written the PR body. Pushing and merging are the owner's call; ask, naming that merge = live deploy.
