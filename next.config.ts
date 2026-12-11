import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Pages render per request so each response gets a fresh CSP nonce (see worker.ts).
// Partial prerendering / cacheComponents are left off: they are incompatible with nonces.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;

// Gives `next dev` the local D1/R2 bindings from wrangler.jsonc. Dev only, so a plain `next build` (Vercel) never starts Wrangler.
if (process.env.NODE_ENV === "development") initOpenNextCloudflareForDev();
