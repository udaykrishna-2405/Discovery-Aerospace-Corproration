import type { Metadata } from "next";
import Link from "next/link";
import { CardList, Headline, Hero, Section } from "@/components/blocks";
import { Form } from "@/components/Form";
import { getContent } from "@/sanity/content";

export const metadata: Metadata = {
  title: "Suppliers",
  description: "Supply aircraft, helicopter and space components to Discovery Aerospace.",
};

// Never show supplier names or links on this public page.
export default async function Page() {
  const page = await getContent("suppliersPage");
  return (
    <>
      <Hero hero={page.hero} short>
        <div className="mt-10">
          <Link href="#apply" className="btn-ghost-dark">
            Become a supplier
          </Link>
        </div>
      </Hero>

      <Section labelledBy="source">
        <Headline id="source">{page.sourceHeadline}</Headline>
        <CardList cards={page.sourceCards} />
      </Section>

      <Section tone="light" labelledBy="require">
        <Headline id="require">{page.requirementsHeadline}</Headline>
        <CardList cards={page.requirements} />
        <div id="supplier-terms" className="mt-12 flex flex-wrap gap-8">
          {page.termsPdfUrl ? (
            <a href={`${page.termsPdfUrl}?dl=`} className="text-link">
              Supplier terms (PDF)
            </a>
          ) : (
            <p className="text-muted">Supplier terms (PDF): TODO(content)</p>
          )}
          {page.qualityPdfUrl ? (
            <a href={`${page.qualityPdfUrl}?dl=`} className="text-link">
              Quality requirements (PDF)
            </a>
          ) : (
            <p className="text-muted">Quality requirements (PDF): TODO(content)</p>
          )}
        </div>
      </Section>

      <Section labelledBy="how">
        <Headline id="how">{page.stepsHeadline}</Headline>
        <CardList cards={page.steps} numbered />
      </Section>

      <Section id="apply" tone="light" labelledBy="apply-title">
        <Headline id="apply-title">Become a supplier</Headline>
        <Form id="supplier" links={{ agreement: page.termsPdfUrl }} />
      </Section>

      <Section id="offer" labelledBy="offer-title">
        <Headline id="offer-title">Offer a part</Headline>
        <p className="mt-5 max-w-[50ch] text-lg">Tell us about parts you can supply. Your asking price is never shown publicly.</p>
        <Form id="partOffer" />
      </Section>

      <Section id="buy" tone="light" labelledBy="buy-title">
        <Headline id="buy-title">Request a component</Headline>
        <p className="mt-5 max-w-[50ch] text-lg">Looking for a part? Send us your requirement.</p>
        <Form id="rfq" hidden={{ source: "buyer" }} />
      </Section>
    </>
  );
}
