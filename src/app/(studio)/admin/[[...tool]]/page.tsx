import { Studio } from "./Studio";
import { projectId } from "@/sanity/env";

export const metadata = { title: "Content editor", robots: "noindex", referrer: "same-origin" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function StudioPage() {
  if (!projectId) {
    return (
      <main className="mx-auto max-w-xl p-12 font-sans">
        <h1 className="text-2xl font-bold">Content editor not connected yet</h1>
        <p className="mt-4">
          Set NEXT_PUBLIC_SANITY_PROJECT_ID (see docs/DEPLOY.md, step &ldquo;Sanity&rdquo;) and rebuild. Until then the website shows its built-in
          default content.
        </p>
      </main>
    );
  }
  return <Studio />;
}
