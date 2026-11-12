# Glossary

Domain vocabulary for Trilogy Trading. Use these terms as written in issues, specs, tests and code. Decisions that fix a term's meaning live in `docs/adr/`.

- **Lead** — one record in the Firestore `leads` collection: a visitor who identified themselves and asked for something. Every lead has a **source** and passes `isValidLead()`. Not "enquiry", "contact", or "submission".
- **Source** — where a lead came from: `chat` (Trade Desk), `voice`, `contact_form` (Contact page wizard), `datasheet` (a datasheet request). Each source has a display name in the Telegram alert.
- **RFQ** — a lead viewed from the sales side, with a **status** (`new` → `quoted` → `in_progress` → `closed`) set in `/admin/rfqs`. Same document as the lead; "RFQ" is the admin's word, "lead" is the system's.
- **Lead alert** — the Telegram message sent for a new lead. Best-effort: a failed alert never loses the lead.
- **Trade Desk** — the rule-based, bilingual chat widget. Deterministic slot-filling; no model, no paid API.
- **Product** — one of the 8 catalogue entries on `/products` (e.g. fertilizers, pozzolana, metals), each with its own detail page.
- **Datasheet** — the commercial specification of one tradeable grade of a product (e.g. *Rock Phosphate 70–72*): HS code, source, physical and chemical tables, in EN/AR/ZH. Rendered publicly as HTML on the product page; also produced as a **datasheet PDF**.
- **Datasheet PDF** — the branded, downloadable form of one datasheet, generated at build time from a print route and shipped under `/datasheets/`. Not indexed.
- **Datasheet request** — a lead with source `datasheet`: the visitor gave name, company and work email to download a datasheet PDF. One request per browser per 30 days; further downloads in that window are **repeat downloads** and create no lead.
- **Repeat download** — a datasheet PDF download by a browser that already made a datasheet request within 30 days. Logged to GA4 (`datasheet_download`), no lead, no alert.
- **Green** — `pnpm test` and `pnpm build` pass locally and CI passes (PHP is linted and tested only in CI).
