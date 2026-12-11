import Link from "next/link";
import { About, Closer, Hero, TeaserBlock } from "@/components/blocks";
import { getContent } from "@/sanity/content";

const MISSION_LINKS = ["/commercial-aviation", "/space-systems"];

export default async function Home() {
  const home = await getContent("homePage");
  return (
    <>
      <Hero hero={home.hero}>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link href="/commercial-aviation" className="btn-ghost-dark">
            Aviation
          </Link>
          <Link href="/space-systems" className="btn-ghost-dark">
            Space Systems
          </Link>
        </div>
      </Hero>

      {home.missions.map((m, i) => (
        <TeaserBlock key={m.headline} teaser={m} href={MISSION_LINKS[i] ?? "/"} id={`mission-${i}`} vehicle={i ? "rocket" : "red"} />
      ))}
      <About about={home.about} />
      <Closer headline={home.closingHeadline} />
    </>
  );
}
