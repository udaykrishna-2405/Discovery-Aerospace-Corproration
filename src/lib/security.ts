// Security headers for every HTML/API response. Applied in worker.ts (production and preview).

const TURNSTILE = "https://challenges.cloudflare.com";
const SANITY_CDN = "https://cdn.sanity.io";
const CF_ANALYTICS_SCRIPT = "https://static.cloudflareinsights.com";
const CF_ANALYTICS_BEACON = "https://cloudflareinsights.com";

/** The embedded Sanity Studio lives at /admin (but not /admin/ops, which is our own code). */
export function isStudioPath(pathname: string): boolean {
  return (pathname === "/admin" || pathname.startsWith("/admin/")) && !pathname.startsWith("/admin/ops");
}

export function buildCsp(nonce: string, pathname: string): string {
  const studio = isStudioPath(pathname);
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", TURNSTILE, CF_ANALYTICS_SCRIPT],
    // The Studio's UI library (styled-components) injects <style> tags without a nonce,
    // so only the Studio, which sits behind Cloudflare Access, allows inline styles.
    "style-src": studio ? ["'self'", "'unsafe-inline'"] : ["'self'", `'nonce-${nonce}'`],
    "img-src": studio ? ["'self'", "data:", "blob:", "https:"] : ["'self'", "data:", "blob:", SANITY_CDN],
    "media-src": ["'self'", SANITY_CDN],
    "font-src": ["'self'"],
    "connect-src": studio
      ? ["'self'", "https://*.sanity.io", "wss://*.sanity.io"]
      : ["'self'", CF_ANALYTICS_BEACON],
    "frame-src": [TURNSTILE],
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "upgrade-insecure-requests": [],
  };
  return Object.entries(directives)
    .map(([k, v]) => [k, ...v].join(" "))
    .join("; ");
}

export function securityHeaders(csp: string): Record<string, string> {
  return {
    "Content-Security-Policy": csp,
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    "Cross-Origin-Opener-Policy": "same-origin",
    "X-Frame-Options": "DENY",
  };
}

export function newNonce(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}
