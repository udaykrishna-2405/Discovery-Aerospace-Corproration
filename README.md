# Discovery Aerospace website

The public website for Discovery Aerospace Corporation Limited at https://discoveryaerospace.aero.

- **Next.js** (App Router, TypeScript strict) + **Tailwind CSS**, hosted on **Cloudflare Workers** through `@opennextjs/cloudflare`
- **Sanity** for page text and images, edited by the Director at `/admin`
- **Cloudflare D1** (EU) for form submissions, **R2** (EU, private) for uploaded files
- **Resend** for email, **Turnstile** for spam protection, **Cloudflare Web Analytics** (cookie-free)

Other docs: [deployment](docs/DEPLOY.md) · [editing guide for the Director](docs/EDITING-GUIDE.md) · [security](SECURITY.md) · [phase 1 plan](docs/PHASE1-PLAN.md)

## Local setup

Needs Node.js 22 or newer.

```bash
npm install
cp .dev.vars.example .dev.vars        # local secrets (test values)
cp .env.example .env.local            # optional: Sanity project id
npm run db:migrate:local              # creates the local D1 database
```

Two ways to run it:

```bash
npm run dev        # Next.js dev server on http://localhost:3000 (fast reload; no security headers)
npm run preview    # real Cloudflare build on http://127.0.0.1:8787 (security headers, CSP)
```

With no Sanity project id set, the site shows the built-in text from `src/content/defaults.ts`. Locally no emails are sent (no `RESEND_API_KEY`); the server logs only the form type and reference.

## Environment variables

| Name | Where | What |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` | `.env.local`, Cloudflare build variables | Sanity project (public) |
| `SITE_URL`, `NOTIFY_EMAIL`, `MAIL_FROM` | `wrangler.jsonc` vars | Site address, where notifications go (info@), sender |
| `TURNSTILE_SITE_KEY`, `CF_ANALYTICS_TOKEN` | `wrangler.jsonc` vars | Public keys |
| `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `RATE_LIMIT_SALT` | `.dev.vars` / `wrangler secret put` | Secrets |
| `RATE_LIMIT_MAX` | `.dev.vars`, preview env only | Raises the 5-per-10-minutes limit for tests |

## Scripts

| Command | Does |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest) |
| `npm run e2e` | Browser tests (Playwright + axe) on a local Cloudflare build; `BASE_URL=… npm run e2e` for a preview deploy |
| `npm run lhci` | Lighthouse on every page (needs `npm run cf:build` first) |
| `npm run cf:build` | Cloudflare build into `.open-next/` |
| `npm run db:migrate:local` | Apply `migrations/` to the local D1 |
| `npm run seed` | Write `seed.ndjson` with the built-in text, for `sanity dataset import` |
| `npm run cf-typegen` | Regenerate Workers types after changing `wrangler.jsonc` |

CI (`.github/workflows/ci.yml`) runs audit, types, lint, unit tests, Playwright, axe and Lighthouse on every pull request.

## Where things are

```
src/app/(site)/          public pages
src/app/(studio)/admin/  Sanity Studio (loaded in the browser only, keeps the Worker small)
src/app/api/forms/       one POST endpoint for all six forms
src/forms/               form definitions → UI and Zod validation (shared by browser and server)
src/server/              D1 writes, uploads, email, Turnstile, rate limit, CSRF, backup
src/sanity/              Sanity schemas and content fetching (falls back to defaults)
src/content/defaults.ts  built-in text and form option lists
src/lib/security.ts      CSP and security headers (applied in worker.ts)
worker.ts                Worker entry: HTTPS, CSP nonce, headers, weekly backup cron
migrations/              D1 schema
```

## Adding or changing a form field

Edit the form in `src/forms/definitions.ts`. The form UI and the validation on both sides update from it. If the field is stored in its own column, also update `src/server/store.ts` and add a migration.
