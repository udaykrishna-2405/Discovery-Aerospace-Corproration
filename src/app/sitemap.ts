import type { MetadataRoute } from "next";

const PAGES = ["", "/commercial-aviation", "/space-systems", "/consult-with-us", "/suppliers", "/contact", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({ url: `https://discoveryaerospace.aero${p}` }));
}
