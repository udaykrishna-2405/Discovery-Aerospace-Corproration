// Bindings and vars from wrangler.jsonc plus secrets (.dev.vars / `wrangler secret put`).
interface CloudflareEnv {
  DB: D1Database;
  UPLOADS: R2Bucket;
  SITE_URL: string;
  NOTIFY_EMAIL: string;
  MAIL_FROM: string;
  TURNSTILE_SITE_KEY: string;
  CF_ANALYTICS_TOKEN: string;
  TURNSTILE_SECRET_KEY: string;
  RESEND_API_KEY?: string;
  RATE_LIMIT_SALT: string;
  RATE_LIMIT_MAX?: string;
}
