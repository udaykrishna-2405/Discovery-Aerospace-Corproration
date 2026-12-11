"use client";
import dynamic from "next/dynamic";

// Loaded in the browser only, so the large Studio code stays out of the Worker bundle
// (keeps the Worker within Cloudflare's size limit).
export const Studio = dynamic(
  async () => {
    const [{ NextStudio }, { default: config }] = await Promise.all([import("next-sanity/studio/client-component"), import("../../../../../sanity.config")]);
    return function StudioApp() {
      return <NextStudio config={config} />;
    };
  },
  { ssr: false, loading: () => <p className="p-12 font-sans">Loading the editor…</p> },
);
