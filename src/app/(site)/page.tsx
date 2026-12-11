import Link from "next/link";
import { ContactBand, Hero, Section, TeaserBlock } from "@/components/blocks";
import { getContent } from "@/sanity/content";

const MISSION_LINKS = ["/commercial-aviation", "/space-systems", "/consult-with-us"];

export default async function Home() {
  const home = await getContent("homePage");
  return (
    <>
      <Hero hero={home.hero} logo>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/commercial-aviation" className="btn-ghost-dark">
            Commercial Aviation
          </Link>
          <Link href="/space-systems" className="btn-ghost-dark">
            Space Systems
          </Link>
        </div>
      </Hero>

      {home.missions.map((m, i) => (
        <Section key={m.headline} rocket={i === 1} tone={i % 2 ? "light" : "white"} className="flex min-h-[70svh] flex-col justify-center" labelledBy={`mission-${i}`}>
          <TeaserBlock teaser={m} href={MISSION_LINKS[i] ?? "/"} id={`mission-${i}`} />
        </Section>
      ))}

      <Section tone="light" className="flex min-h-[70svh] flex-col justify-center" labelledBy="suppliers-teaser">
        <TeaserBlock teaser={home.suppliersTeaser} href="/suppliers" id="suppliers-teaser" />
      </Section>

      <ContactBand {...home.contactBand} />
    </>
  );
}
