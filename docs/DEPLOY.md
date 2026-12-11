# Deploying discoveryaerospace.aero

These steps are for you to run by hand. Nothing in this repository changes DNS, nameservers or creates cloud resources by itself.

**Never touch the existing mail records for info@discoveryaerospace.aero** (MX, SPF, DKIM, DMARC). Every DNS step below adds new records only.

Run commands from the repository folder. `npx wrangler login` once first.

## 1. Before anything: record the current DNS at 101domain

1. Log in to 101domain → discoveryaerospace.aero → DNS.
2. Write down (or screenshot) **every** record: type, name, value, TTL, priority. Pay special attention to:
   - `MX` records (where info@ mail is delivered)
   - `TXT` on the root with `v=spf1 …` (SPF)
   - `TXT` on `*._domainkey` (DKIM)
   - `TXT` on `_dmarc` (DMARC)
   - any `CNAME` used by the mail provider (autodiscover, etc.)
3. Do the same for discoveryaerospace.co.uk and discoveryaerospace.in.
4. Send a test email to info@discoveryaerospace.aero and confirm it arrives in Yahoo. You will repeat this after the switch.

## 2. Cloudflare account and zones

1. In the Cloudflare dashboard, **Add a domain** → discoveryaerospace.aero → Free plan.
2. Cloudflare scans the existing DNS. Compare its list line by line with your notes from step 1. Add any record it missed, especially the mail records. Mail records must be **DNS only** (grey cloud), never proxied.
3. Cloudflare shows two nameservers. At 101domain, replace the nameservers with these two. (This is the nameserver move. Propagation can take up to 24 h.)
4. When Cloudflare says the zone is active, send another test email to info@ and confirm it arrives. Check that replies from Yahoo still send.
5. SSL/TLS → Overview → **Full (strict)**. SSL/TLS → Edge Certificates → **Always Use HTTPS: On**, **Minimum TLS 1.2**.
6. Repeat 1–4 for discoveryaerospace.co.uk and discoveryaerospace.in (needed for the redirects in step 10).

## 3. Database (D1, EU)

```bash
npx wrangler d1 create discovery-aerospace --jurisdiction eu
```

Copy the printed `database_id` into `wrangler.jsonc` (top-level `d1_databases`), commit, then:

```bash
npx wrangler d1 migrations apply DB --remote
```

Preview database (tests write here, never to the real one):

```bash
npx wrangler d1 create discovery-aerospace-preview --jurisdiction eu
# paste its id into wrangler.jsonc → env.preview.d1_databases
npx wrangler d1 migrations apply DB --remote --env preview
```

## 4. File storage (R2, EU, private)

```bash
npx wrangler r2 bucket create discovery-aerospace-uploads --jurisdiction eu
npx wrangler r2 bucket create discovery-aerospace-uploads-preview --jurisdiction eu
```

Leave **Public access off** (the default). Files are only reached by server code.

## 5. Spam protection (Turnstile)

1. Dashboard → Turnstile → Add widget → name "Discovery website", hostnames `discoveryaerospace.aero`, `www.discoveryaerospace.aero`. Mode: Managed.
2. Put the **site key** in `wrangler.jsonc` → `vars.TURNSTILE_SITE_KEY` (it is public) and commit.
3. Store the secret:

```bash
npx wrangler secret put TURNSTILE_SECRET_KEY
```

The preview environment keeps Cloudflare's published test keys (they always pass).

## 6. Email (Resend), sending from no-reply@discoveryaerospace.aero

1. Create a Resend account → Domains → Add `discoveryaerospace.aero`, region **eu-west-1 (Ireland)**.
2. Resend lists the DNS records to add. They are on **new names only** (a `resend._domainkey` TXT for DKIM, and an MX + SPF TXT on the `send` subdomain). Add them in Cloudflare DNS as **DNS only**.
   - Do **not** edit the root SPF record, the root MX records or `_dmarc`. Resend's SPF lives on `send.discoveryaerospace.aero`, so the existing info@ setup is untouched.
3. Wait for Resend to show the domain as Verified.
4. API Keys → create a key with **Sending access** for this domain only, then:

```bash
npx wrangler secret put RESEND_API_KEY
```

## 7. Other secrets

```bash
# any long random string, e.g. from https://www.random.org/strings/ or `openssl rand -hex 32`
npx wrangler secret put RATE_LIMIT_SALT
npx wrangler secret put RATE_LIMIT_SALT --env preview
npx wrangler secret put TURNSTILE_SECRET_KEY --env preview   # value: 1x0000000000000000000000000000000AA
```

`RESEND_API_KEY` for preview is optional. Without it preview emails are skipped and only logged by form type.

## 8. Sanity (content editor)

1. Create a free project at https://www.sanity.io/manage. Dataset: `production`, visibility **Public** (it only holds public website text).
2. API → CORS origins → add `https://discoveryaerospace.aero` (allow credentials) and `http://localhost:3000` (allow credentials).
3. Members → invite the Director with the **Editor** role.
4. Put the project id in `.env.local` locally and in the Cloudflare build variables (step 9) as `NEXT_PUBLIC_SANITY_PROJECT_ID`.
5. Copy the built-in text into Sanity once:

```bash
npm run seed
npx sanity dataset import seed.ndjson production --missing
```

6. Upload the supplier terms and quality requirements PDFs in /admin → Suppliers page.

## 9. Deploy with Cloudflare's GitHub integration (Workers Builds)

Dashboard → Workers & Pages → Create → Import a repository → this repo.

| Setting | Value |
|---|---|
| Production branch | `main` |
| Build command | `npx opennextjs-cloudflare build` |
| Deploy command (main) | `npx opennextjs-cloudflare deploy` |
| Non-production branch deploy command | `npx opennextjs-cloudflare deploy --env preview` |
| Build variables | `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET=production` |

Then Worker → Settings → Domains & Routes → **Add custom domain** `discoveryaerospace.aero`. Cloudflare adds the matching DNS records for you; check that it did not change any mail record.

Pull requests deploy to the separate preview Worker (`discovery-aerospace-preview`) with its own database and bucket. Run the end-to-end tests against it:

```bash
BASE_URL=https://discovery-aerospace-preview.<your-subdomain>.workers.dev npx playwright test
```

Update `env.preview.vars.SITE_URL` in `wrangler.jsonc` to that address, and `NOTIFY_EMAIL` to an inbox you use for testing.

## 10. Redirect .co.uk and .in to .aero (301, keeps the path)

For each of discoveryaerospace.co.uk and discoveryaerospace.in, in its Cloudflare zone:

1. DNS → add `A` record `@` → `192.0.2.1`, **Proxied** (orange cloud), and `A` record `www` → `192.0.2.1`, Proxied. (192.0.2.1 is a placeholder address; Cloudflare answers before it is used.) Keep any existing mail records for these domains as they are.
2. Rules → Redirect Rules → Create rule:
   - When: Hostname is in `discoveryaerospace.co.uk`, `www.discoveryaerospace.co.uk`
   - Then: Dynamic redirect, expression `concat("https://discoveryaerospace.aero", http.request.uri.path)`, status **301**, **Preserve query string** on.
3. Test: `https://discoveryaerospace.co.uk/suppliers?x=1` must land on `https://discoveryaerospace.aero/suppliers?x=1`.

Do the same for `www.discoveryaerospace.aero` in the .aero zone (proxied placeholder `A` record for `www`, redirect rule on hostname `www.discoveryaerospace.aero`), so www lands on the bare domain.

## 11. Private admin protection (Cloudflare Access)

Zero Trust → Access → Applications → Add → Self-hosted:

- Application domain: `discoveryaerospace.aero`, path `admin` (this covers `/admin` (content editor) and `/admin/ops/*`).
- Policy: Allow → Emails → the Director's email and yours. Login method: one-time PIN by email.
- Session duration: 24 hours.

Note the application **AUD tag** and your team domain (`<team>.cloudflareaccess.com`). Phase 2's server-side JWT check needs both.

## 12. Analytics (cookie-free)

Dashboard → Web Analytics → Add a site → discoveryaerospace.aero → choose **manual (JS snippet)** setup, not automatic injection (automatic injection would be blocked by the site's security policy). Copy the token into `wrangler.jsonc` → `vars.CF_ANALYTICS_TOKEN`.

## 13. HSTS preload (optional, last)

The site sends `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`. Once everything works over HTTPS, including every subdomain, you can submit the domain at https://hstspreload.org. This is hard to undo, so do it last.

## Backups and restore

- **D1 Time Travel**: point-in-time restore for the last 7 days (Free) or 30 days (Paid):

```bash
npx wrangler d1 time-travel info discovery-aerospace
npx wrangler d1 time-travel restore discovery-aerospace --timestamp 2026-12-20T10:00:00Z
```

- **Weekly copy**: every Monday 03:00 UTC the Worker writes all tables to the private bucket under `backups/YYYY-MM-DD.json`. To get one: dashboard → R2 → discovery-aerospace-uploads → `backups/`.
- Manual export at any time:

```bash
npx wrangler d1 export discovery-aerospace --remote --output backup.sql
```

Keep exported files on a protected device; they contain personal data.
