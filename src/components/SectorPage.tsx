import type { Content } from "@/content/defaults";
import type { FormId } from "@/forms/definitions";
import { Headline, Hero, Panels, Section } from "./blocks";
import { Form } from "./Form";

/** Commercial aviation and space systems share one layout: mission, capabilities, enquiry form. */
export function SectorPage({
  page,
  form,
  hidden,
}: {
  page: Content["aviationPage"];
  form: FormId;
  hidden?: Record<string, string>;
}) {
  return (
    <>
      <Hero hero={page.hero} short />
      <Section labelledBy="capabilities">
        <p className="max-w-[62ch] text-lg leading-relaxed sm:text-xl">{page.mission}</p>
        <h2 id="capabilities" className="sr-only">
          Capabilities
        </h2>
        <Panels panels={page.capabilities} />
      </Section>
      <Section id="enquiry" tone="light" labelledBy="enquiry-title">
        <Headline id="enquiry-title">{page.formHeadline}</Headline>
        <p className="mt-5 max-w-[50ch] text-lg">{page.formIntro}</p>
        <Form id={form} hidden={hidden} />
      </Section>
    </>
  );
}
