import type { Metadata } from "next";
import { Headline, Hero, Section } from "@/components/blocks";
import { Form } from "@/components/Form";
import { getContent } from "@/sanity/content";

export const metadata: Metadata = {
  title: "Consult With Us",
  description: "Join Discovery Aerospace's global panel of aviation and space specialists.",
};

export default async function Page() {
  const page = await getContent("consultPage");
  return (
    <>
      <Hero hero={page.hero} short />
      <Section labelledBy="panel-map">
        <h2 id="panel-map" className="sr-only">
          Specialist map
        </h2>
        <p className="max-w-[55ch] text-lg sm:text-xl">{page.intro}</p>
        {/* Phase 2: globe of available specialists, one green pin per city. */}
        <div className="mt-14 flex aspect-[2/1] max-w-5xl items-center justify-center border border-white/10 bg-night p-8 text-center text-muted">
          {page.globePlaceholder}
        </div>
      </Section>
      <Section id="register" tone="light" labelledBy="register-title">
        <Headline id="register-title">{page.formHeadline}</Headline>
        <Form id="consultant" />
      </Section>
    </>
  );
}
