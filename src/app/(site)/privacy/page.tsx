import type { Metadata } from "next";
import { getContent } from "@/sanity/content";

export const metadata: Metadata = { title: "Privacy policy", description: "How Discovery Aerospace Corporation uses personal data." };

export default async function Page() {
  const page = await getContent("privacyPage");
  return (
    <article className="gutter pt-40 pb-24">
      <h1 className="text-[clamp(2rem,5vw,3.5rem)]">Privacy policy</h1>
      <p className="mt-4 text-muted">Last updated: {page.updated}</p>
      <div className="mt-14 max-w-[68ch] space-y-12">
        {page.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-lg">{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p} className="mt-4">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
