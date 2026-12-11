import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Discovery Aerospace Corporation",
    short_name: "Discovery",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#7a0e1e",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
