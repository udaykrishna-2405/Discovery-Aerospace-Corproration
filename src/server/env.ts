import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function cfEnv(): Promise<CloudflareEnv> {
  // shortcut: on the temporary Vercel preview there are no D1/R2 bindings, only environment variables,
  // so pages render and forms answer 503. Delete this branch once the site is live on Cloudflare.
  if (process.env.VERCEL) return process.env as unknown as CloudflareEnv;
  return (await getCloudflareContext({ async: true })).env;
}
