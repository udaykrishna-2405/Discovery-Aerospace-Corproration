// Request guards for the public form endpoint: CSRF origin check, Turnstile, rate limit.

/** CSRF: the browser's Origin must be this site. Sec-Fetch-Site, when sent, must be same-origin. */
export function sameOrigin(request: Request, siteUrl: string): boolean {
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return false;
  if (!origin) return false;
  if (origin === new URL(siteUrl).origin) return true;
  // Preview and local hosts: the Origin must match the Host the browser sent the request to.
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function verifyTurnstile(token: string, secret: string, ip: string | null): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  const body = new FormData();
  body.set("secret", secret);
  body.set("response", token);
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export const RATE_LIMIT = { max: 5, windowSeconds: 600 };

/** Fixed window per hashed IP. Returns false when the limit is exceeded. */
export async function underRateLimit(db: D1Database, ip: string, salt: string, now = Date.now(), max = RATE_LIMIT.max): Promise<boolean> {
  const key = await sha256Hex(`${salt}:${ip}`);
  const windowStart = Math.floor(now / 1000 / RATE_LIMIT.windowSeconds) * RATE_LIMIT.windowSeconds;
  const row = await db
    .prepare(
      `INSERT INTO rate_limits (key, window_start, count) VALUES (?1, ?2, 1)
       ON CONFLICT (key, window_start) DO UPDATE SET count = count + 1
       RETURNING count`,
    )
    .bind(key, windowStart)
    .first<{ count: number }>();
  // Old windows are useless; clear them as we go.
  await db.prepare("DELETE FROM rate_limits WHERE window_start < ?1").bind(windowStart - RATE_LIMIT.windowSeconds).run();
  return (row?.count ?? 0) <= max;
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
