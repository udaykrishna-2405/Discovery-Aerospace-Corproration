import { defineConfig, devices } from "@playwright/test";

// Runs against BASE_URL (a Cloudflare preview deploy) or, by default, a local `wrangler dev` build.
const baseURL = process.env.BASE_URL ?? "http://127.0.0.1:8787";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false, // forms share one rate-limit window
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL, trace: "off" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.BASE_URL
    ? undefined
    : { command: "npx wrangler dev --port 8787 --ip 127.0.0.1", url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
