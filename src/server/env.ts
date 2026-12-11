import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function cfEnv(): Promise<CloudflareEnv> {
  return (await getCloudflareContext({ async: true })).env;
}
