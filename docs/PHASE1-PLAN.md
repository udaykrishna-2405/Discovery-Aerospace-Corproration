# Phase 1 proposal: structure, Sanity schemas, D1 migration

Status: **waiting for approval**. Nothing beyond this file, `migrations/0001_init.sql` and `.gitignore` is written yet.

## 1. Folder structure

```
.
├─ brand/                          logo package (copied in from the project files)
├─ public/                         favicons copied from brand/04_favicon/crimson_tile/
├─ migrations/
│  └─ 0001_init.sql                D1 schema (below)
├─ src/
│  ├─ app/
│  │  ├─ (site)/                   public pages, static/ISR
│  │  │  ├─ layout.tsx             top bar, footer, cookie notice, fonts, plane
│  │  │  ├─ page.tsx               /
│  │  │  ├─ commercial-aviation/page.tsx
│  │  │  ├─ space-systems/page.tsx
│  │  │  ├─ consult-with-us/page.tsx
│  │  │  ├─ suppliers/page.tsx
│  │  │  ├─ contact/page.tsx
│  │  │  └─ privacy/page.tsx
│  │  ├─ (studio)/admin/[[...tool]]/page.tsx   embedded Sanity Studio
│  │  ├─ api/forms/[form]/route.ts one POST handler for all six forms
│  │  ├─ manifest.ts, robots.ts, sitemap.ts
│  ├─ components/                  TopBar, Footer, Hero, Panel (expandable), CrimsonBand,
│  │                               CookieNotice, FlightPath, forms/ (Form, Stepper, fields)
│  ├─ forms/
│  │  ├─ schemas.ts                Zod schemas, shared by client and server
│  │  └─ config.ts                 per form: subject tag, table, upload rules
│  ├─ server/                      db (D1), r2, mail (Resend), turnstile, rate-limit,
│  │                               files (magic bytes, EXIF strip), csrf (Origin check)
│  ├─ sanity/                      client, GROQ queries, schemas/
│  └─ middleware.ts                CSP nonce + security headers
├─ tests/
│  ├─ unit/                        Vitest: schemas, file checks, rate limit, CSRF
│  └─ e2e/                         Playwright: every form, axe on every page
├─ docs/  DEPLOY.md, EDITING-GUIDE.md
├─ .github/  workflows/ci.yml, dependabot.yml
├─ sanity.config.ts, wrangler.jsonc, open-next.config.ts, lighthouserc.json
├─ .dev.vars.example, README.md, SECURITY.md
```

Phase 2 adds `src/app/(ops)/admin/ops/*` (a static segment, so it wins over the Studio catch-all) and the cron handler.

## 2. Sanity schema list

Everything here is public content. No personal data goes into Sanity.

**Singletons (one document each)**

| Document | Fields |
|---|---|
| `siteSettings` | contact email, registered office, `planeEnabled`, cookie notice text, default SEO image |
| `homePage` | hero (media, headline, sub-line), 3 mission one-liners (aviation, space, network), suppliers teaser, contact band |
| `sectorPage` × 2 (`commercial-aviation`, `space-systems`) | hero, full mission paragraph, `capabilities[]` (panel), form intro |
| `consultPage` | hero, intro, globe placeholder text |
| `suppliersPage` | hero, `sourceCards[]`, `requirements[]`, `steps[]` (apply, review, RFQs), supplier terms PDF, quality requirements PDF |
| `contactPage` | hero, intro |
| `privacyPage` | portable text, last-updated date (`TODO(content)` until the company sends wording) |
| `formOptions` | consultant disciplines, "what you supply" list, aircraft and helicopter types, space services of interest, employee bands, revenue bands |

**Reusable objects:** `hero` (image or muted video, headline 2 to 6 words, sub-line up to 15 words, one optional button), `panel` (title, one sentence, expandable detail), `card` (title, short text, image), `seo` (title, description).

The legal footer line stays in code, so it can't be edited by accident.

## 3. D1 migration

See [`migrations/0001_init.sql`](../migrations/0001_init.sql). It creates every table from section 6 now (Phase 2 tables included) so later phases only add, never reshape. Checked by running it in SQLite with foreign keys on and confirming bad enums are rejected.

Choices made beyond the brief:

- **`consultants.email` added.** The consultant form in the brief has no email field, but the confirmation email and the Phase 2 YES/NO emails need one. I'll add a required email field to the form.
- **`enquiries` table** for the Space enquiry and General contact forms. `rfqs` holds only component RFQs, so deals link to real RFQs.
- **Supplier stubs.** "Offer a part" with an unknown email creates a supplier with only `email` and status `applied`, so `legal_name` is nullable. Email matching is unauthenticated: anyone can type a known supplier's email, so the Director must check offers before trusting the link.
- **Money in minor units** (pence/cents) and commission percent in basis points, so no rounding errors.
- **Rate limits in D1.** Cloudflare's built-in Workers rate limiter only supports 10 s or 60 s windows, not 10 minutes. The key is a salted hash of the IP, never the raw IP.
- **Consultant coordinates** stay empty in Phase 1. Phase 2 needs a city-to-coordinates source (open question below).

## 4. Home one-liners (max 12 words, for approval)

1. Aviation: *Asset management and supply chain across the entire aircraft lifecycle.*
2. Space: *Systems engineering and program governance from ConOps to end-of-life.*
3. Global network: *A global network of aviation and space specialists.*

## 5. Open questions

1. Approve or edit the three one-liners above.
2. Phase 2 globe: should consultants pick their city from a bundled open list (GeoNames, CC BY 4.0, no outside calls), or should the Director enter coordinates when approving?
3. Studio login at `/admin`: I plan to use Sanity's own login (the Director gets a Sanity account). Should `/admin` also sit behind Cloudflare Access like `/admin/ops`?
