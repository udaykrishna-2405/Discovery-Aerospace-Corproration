import "server-only";
import { createClient } from "next-sanity";
import { defaults, type Content, type ContentKey } from "@/content/defaults";
import { apiVersion, dataset, projectId } from "./env";

// Published content only, from Sanity's CDN. No token: the dataset is public content only.
const client = projectId ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published" }) : null;

// Resolves file/image references to URLs for the fields that have them.
const QUERY = `*[_id == $id][0]{
  ...,
  hero{..., "imageUrl": image.asset->url, "videoUrl": video.asset->url},
  missions[]{..., "imageUrl": image.asset->url},
  suppliersTeaser{..., "imageUrl": image.asset->url},
  "termsPdfUrl": termsPdf.asset->url,
  "qualityPdfUrl": qualityPdf.asset->url
}`;

/** Sanity document merged over the built-in defaults; empty fields fall back to the defaults. */
export async function getContent<K extends ContentKey>(key: K): Promise<Content[K]> {
  const base = defaults[key];
  if (!client) return base;
  try {
    const doc = await client.fetch<Record<string, unknown> | null>(QUERY, { id: key });
    return doc ? merge(base, doc) : base;
  } catch {
    // Sanity unreachable: keep the site up with the defaults.
    console.error("sanity fetch failed", key);
    return base;
  }
}

export function merge<T>(base: T, doc: Record<string, unknown>): T {
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(doc)) {
    if (k.startsWith("_") || v === null || v === undefined || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    const b = out[k];
    if (isPlainObject(v) && isPlainObject(b)) out[k] = merge(b, v);
    // Lists of objects merge item by item, so an item with no photo keeps the built-in one.
    else if (Array.isArray(v) && Array.isArray(b)) out[k] = v.map((x, i) => (isPlainObject(x) && isPlainObject(b[i]) ? merge(b[i], x) : x));
    else out[k] = v;
  }
  return out as T;
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
