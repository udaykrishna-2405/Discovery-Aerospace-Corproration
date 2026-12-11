# Security

Contact for security issues: info@discoveryaerospace.aero (subject "Security").

## Principles

Deny by default · least privilege · collect and keep the minimum · never trust input · defence in depth · public content (Sanity) and private data (D1/R2) never mix.

## What is in place

| Area | Control | Where |
|---|---|---|
| Transport | HTTPS only (HTTP redirected), HSTS 2 years with preload | `worker.ts`, `public/_headers`, Cloudflare "Always Use HTTPS" |
| Browser | CSP with a fresh nonce per request, no `unsafe-inline`/`unsafe-eval` on the site; `frame-ancestors 'none'`, nosniff, strict referrer, Permissions-Policy (no camera/mic/geolocation), COOP same-origin | `src/lib/security.ts` |
| CSP exception | The embedded content editor (`/admin`, Sanity Studio) needs inline styles. It sits behind Cloudflare Access. `/admin/ops` has no exception. | `src/lib/security.ts` |
| Forms | Server-side Zod validation of every field (types, lengths, option lists), unknown fields dropped, generic errors, no stack traces | `src/forms/`, `src/app/api/forms/[form]/route.ts` |
| CSRF | Origin must be this site; cross-site `Sec-Fetch-Site` refused | `src/server/guards.ts` |
| Bots | Cloudflare Turnstile + hidden honeypot field | same |
| Abuse | 5 submissions per IP per 10 minutes; IP stored only as a salted SHA-256 hash | same |
| Uploads | PDF/DOC/DOCX (and JPEG/PNG photos) only, extension and magic bytes must agree, max 5 MB, photo metadata (EXIF/XMP) stripped, random UUID names, private R2 bucket in the EU | `src/server/files.ts` |
| Data | D1 and R2 created with EU jurisdiction; parameterised SQL only | `migrations/`, `src/server/store.ts` |
| Logs and email | No personal data in logs, URLs or Sanity. Notifications to info@ carry only form type, reference and an admin link. | `src/server/mail.ts` |
| Cookies | None set by the site. Turnstile may set a strictly necessary cookie. Analytics is cookie-free. | |
| Secrets | Cloudflare secrets only; `.dev.vars` and `.env*` are git-ignored | `.gitignore` |
| Dependencies | Lockfile, `npm audit --audit-level=high` fails CI, Dependabot weekly | `.github/` |
| Admin | Cloudflare Access on `/admin*`; Phase 2 adds server-side JWT verification and an audit log for every write | `docs/DEPLOY.md` §11 |
| Backups | D1 Time Travel + weekly export to `backups/` in the private bucket | `src/server/backup.ts` |

Dependency note: `package.json` `overrides` pin patched versions of `tar`, `ws`, `js-yaml` and `smol-toml`, which come in through Sanity's command-line tools. Remove an override once Sanity ships the fix itself.

## Known gap (documented, not solved)

Uploaded files are **not virus-scanned**. Open CVs, certificates and trace documents only on a protected, up-to-date device. Do not open macro-enabled documents.

## Breach plan

1. **Contain**: rotate the affected secret (`npx wrangler secret put …`), remove the person's Access, or take the form offline (deploy with the form removed). Use D1 Time Travel if data was altered.
2. **Assess**: what data, whose, how many people, since when. Use Cloudflare logs (no personal data in them) and the Phase 2 audit log.
3. **Notify the ICO within 72 hours** of becoming aware, where the breach is likely to risk people's rights and freedoms (https://ico.org.uk/for-organisations/report-a-breach/).
4. **Notify affected people** without undue delay where the risk is high: what happened, what data, what we are doing, what they should do.
5. **Record** every breach, even ones not reported, with facts, effects and actions taken.

## Data retention (defaults to confirm with the company)

- Rejected applications (consultants, suppliers, part offers): deleted 12 months after rejection.
- CVs: deleted when a consultant leaves the panel or asks.
- Enquiries and RFQs: TODO(content), proposed 24 months after the last contact.
- Weekly backups: TODO(content), proposed 90 days.

Deletion and data export screens arrive with the Phase 2 admin. Until then, handle requests with `wrangler d1 execute` (see `docs/DEPLOY.md`).
