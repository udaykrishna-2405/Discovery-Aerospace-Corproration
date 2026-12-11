import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: every page is rendered per request (CSP nonces) and
// Sanity content is served from Sanity's own CDN.
export default defineCloudflareConfig({});
