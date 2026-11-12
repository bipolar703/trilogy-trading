# ADR-0001: Datasheet PDFs are soft-gated static files

**Status:** accepted, 2026-11-12

## Context

Datasheet tables are public HTML on each product page and should stay so for SEO. The downloadable form, the datasheet PDF, is the thing worth asking a visitor's identity for (a datasheet request). Two gate strengths were considered:

- **Soft gate**: the PDF is a static file under `/datasheets/`, excluded from the sitemap and `robots.txt`; the UI reveals the link only after the datasheet request is saved.
- **Hard gate**: PHP serves the file only against a signed token issued when the lead is saved.

## Decision

Soft gate. PDFs are generated at build time (the prerender step already drives Chromium) and shipped as plain static files. No server code is involved in a download.

## Consequences

- Zero runtime cost and nothing new to run on Hostinger, in line with the zero paid-API constraint.
- A download never depends on Firestore, PHP or Telegram being up; the lead save and the download are independent.
- URLs are guessable by someone who looks for them. Accepted: the audience is B2B buyers, and the loss is one uncounted lead, not a leaked secret. Do not re-raise a hard gate unless there is evidence of bulk scraping of `/datasheets/`.
