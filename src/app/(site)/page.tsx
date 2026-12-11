import Link from "next/link";
import { ContactBand, Headline, Hero, Section } from "@/components/blocks";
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
        <Section key={m.headline} tone={i % 2 ? "light" : "white"} className="flex min-h-[70svh] flex-col justify-center" labelledBy={`mission-${i}`}>
          <Headline id={`mission-${i}`}>{m.headline}</Headline>
          <p className="mt-5 max-w-[34ch] text-xl">{m.line}</p>
          <Link href={MISSION_LINKS[i] ?? "/"} className="text-link mt-8 inline-block">
            {m.linkLabel}
          </Link>
        </Section>
      ))}

      <Section tone="light" className="flex min-h-[70svh] flex-col justify-center" labelledBy="suppliers-teaser">
        <Headline id="suppliers-teaser">{home.suppliersTeaser.headline}</Headline>
        <p className="mt-5 max-w-[34ch] text-xl">{home.suppliersTeaser.line}</p>
        <Link href="/suppliers" className="text-link mt-8 inline-block">
          {home.suppliersTeaser.linkLabel}
        </Link>
      </Section>

      <ContactBand {...home.contactBand} />
    </>
  );
}
