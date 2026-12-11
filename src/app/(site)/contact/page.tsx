import type { Metadata } from "next";
import { Headline, Hero, Section } from "@/components/blocks";
import { Form } from "@/components/Form";
import { getContent } from "@/sanity/content";

export const metadata: Metadata = { title: "Contact", description: "Contact Discovery Aerospace Corporation." };

export default async function Page() {
  const [page, settings] = await Promise.all([getContent("contactPage"), getContent("siteSettings")]);
  return (
    <>
      <Hero hero={page.hero} short />
      <Section labelledBy="contact-title">
        <div className="grid gap-16 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="contact-title" className="sr-only">
              Contact details
            </h2>
            <p className="label">Email</p>
            <a href={`mailto:${settings.contactEmail}`} className="mt-2 inline-block text-lg text-white underline decoration-crimson-bright underline-offset-4">
              {settings.contactEmail}
            </a>
            <p className="label mt-10">Registered office</p>
            <address className="mt-2 not-italic">
              {settings.registeredOffice.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
          </div>
          <div>
            <Headline>Send a message</Headline>
            <p className="mt-5 max-w-[50ch] text-lg">{page.intro}</p>
            <Form id="contact" />
          </div>
        </div>
      </Section>
    </>
  );
}
