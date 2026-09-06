---
name: trilogy-hostinger-deploy
description: Deploy and troubleshoot the Trilogy Trading static site on Hostinger through GitHub Actions and FTP, including document-root diagnosis, safe secret handling, run monitoring, and live-site verification. Use for Trilogy production deployment failures, stale Hostinger files, or local-versus-live asset differences.
---

# Trilogy Hostinger Deploy

Operate on the Trilogy Trading repository and its existing `.github/workflows/deploy.yml`. Understand the current workflow and repository state before editing. Preserve unrelated working-tree changes; use an isolated worktree when the active tree is dirty or not on `main`.

## Safety

- Never print, read back, store, commit, or ask the user to paste FTP passwords or other secrets.
- Refer users to GitHub repository Actions secrets for `FTP_HOST`, `FTP_USERNAME`, and `FTP_PASSWORD`.
- Treat a push to `main`, a workflow dispatch, a secret update, and a production upload as external mutations. Confirm that the user requested deployment before performing them.
- Do not commit or push unrelated files. Inspect the full diff before committing.
- Stop after two FTP retries with the same failure; diagnose instead of looping.
- Preserve server-only files excluded by the existing workflow, especially API configuration and runtime cache files.

## Determine the remote root

Do not guess `server-dir` from the folder name visible in File Manager. Check the selected FTP account's full Directory in Hostinger hPanel:

- If the FTP account directory ends in `/public_html`, the login is already rooted at the live document root. Use `server-dir: ./`.
- If the FTP account directory is the parent containing `public_html`, use `server-dir: ./public_html/`.

The GitHub `FTP_USERNAME` must match that exact FTP account. A successful FTP action can still update the wrong location when credentials or the remote root belong to another account.

## Workflow

1. Inspect `AGENTS.md`, repository status, the deploy workflow, branch, remote, and recent Actions runs.
2. Diagnose before editing:
   - A control-socket timeout is connectivity or FTP protocol/host trouble, not proof of a bad build.
   - A green upload with unchanged live files usually means the wrong FTP account/root or a Hostinger cache.
   - Folder modification dates do not prove whether files inside were replaced; inspect `index.html` and hashed assets.
3. Make the smallest workflow change. For code changes, run the repository's documented verification gates; for a deployment-path-only YAML change, use `git diff --check` and inspect the full diff.
4. Push or dispatch only when authorized. Monitor the exact run through build and FTP completion.
5. Verify production independently after a green run:
   - Request the live HTML with a cache-busting query parameter.
   - Extract its hashed CSS or JS asset URL and request that asset with cache busting.
   - Confirm the asset hash/content and `Last-Modified` values match the intended deployment.
   - For typography fixes, test for the expected generated CSS and confirm the old rule is absent.
6. If Hostinger serves old content while `index.html` in the correct `public_html` is new, use Hostinger **No Cache Preview**, then purge **Cache Manager** and flush **CDN**.
7. Report the commit, Actions run result, live evidence, files changed, and verification performed. Clean up any temporary worktree without touching the user's original changes.

## Current Trilogy invariant

The dedicated Trilogy FTP account shown in hPanel is scoped directly to the domain's `public_html` directory, so the expected workflow target is `server-dir: ./`. Re-check hPanel if the FTP account changes; do not assume this remains true forever.
