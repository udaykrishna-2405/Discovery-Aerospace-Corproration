import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // next/image writes an inline style attribute, which our nonce-based CSP blocks.
      // Logos are SVG and Sanity images are resized by Sanity's CDN, so plain <img> is used.
      "@next/next/no-img-element": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { varsIgnorePattern: "^_", ignoreRestSiblings: true }],
    },
  },
  globalIgnores([".next/**", ".open-next/**", ".wrangler/**", "out/**", "build/**", "next-env.d.ts", "cloudflare-worker.d.ts", "preview/**"]),
]);
