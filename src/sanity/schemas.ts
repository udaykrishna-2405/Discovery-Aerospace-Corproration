import { defineArrayMember, defineField, defineType } from "sanity";

// Public website content only. Personal data never goes into Sanity.

const hero = defineType({
  name: "hero",
  title: "Top banner",
  type: "object",
  fields: [
    defineField({ name: "headline", title: "Headline (2–6 words)", type: "string", validation: (r) => r.required().max(60) }),
    defineField({ name: "subline", title: "Sub-line (under 15 words, optional)", type: "string", validation: (r) => r.max(110) }),
    defineField({ name: "image", title: "Background photo (keep the subject near the centre)", type: "image" }),
    defineField({ name: "imageAlt", title: "Photo description (for screen readers)", type: "string" }),
    defineField({ name: "video", title: "Background video (optional, plays muted)", type: "file", options: { accept: "video/mp4,video/webm" } }),
  ],
});

const panel = defineType({
  name: "panel",
  title: "Capability",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "summary", title: "One sentence", type: "string", validation: (r) => r.required().max(160) }),
    defineField({ name: "detail", title: "Details (shown when opened)", type: "array", of: [defineArrayMember({ type: "string" })] }),
  ],
});

const card = defineType({
  name: "card",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "text", type: "string" }),
  ],
});

const teaser = defineType({
  name: "teaser",
  type: "object",
  fields: [
    defineField({ name: "headline", type: "string", validation: (r) => r.required() }),
    defineField({ name: "line", title: "One line", type: "string" }),
    defineField({ name: "linkLabel", title: "Link text", type: "string" }),
    defineField({ name: "image", title: "Photo (optional)", type: "image" }),
    defineField({ name: "imageAlt", title: "Photo description (for screen readers)", type: "string" }),
  ],
});

const strings = (name: string, title: string) =>
  defineField({ name, title, type: "array", of: [defineArrayMember({ type: "string" })] });

const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "planeEnabled", title: "Show the flying plane animation", type: "boolean", initialValue: true }),
    defineField({ name: "contactEmail", type: "string" }),
    strings("registeredOffice", "Registered office (one line each)"),
    defineField({ name: "cookieNotice", type: "text", rows: 2 }),
    defineField({ name: "description", title: "Search engine description", type: "text", rows: 3 }),
  ],
});

const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  fields: [
    defineField({ name: "hero", type: "hero" }),
    defineField({ name: "missions", title: "Sector panels (aviation, space)", type: "array", of: [defineArrayMember({ type: "teaser" })], validation: (r) => r.length(2) }),
    defineField({
      name: "about",
      title: "About us",
      type: "object",
      fields: [
        defineField({ name: "headline", type: "string" }),
        defineField({ name: "text", type: "text", rows: 4 }),
        strings("facts", "Key facts (one line each)"),
      ],
    }),
    defineField({ name: "closingHeadline", title: "Closing section headline", type: "string" }),
  ],
});

const sectorPage = defineType({
  name: "sectorPage",
  title: "Sector page",
  type: "document",
  fields: [
    defineField({ name: "hero", type: "hero" }),
    defineField({ name: "mission", title: "Mission paragraph", type: "text", rows: 6 }),
    defineField({ name: "capabilities", type: "array", of: [defineArrayMember({ type: "panel" })] }),
    defineField({ name: "formHeadline", type: "string" }),
    defineField({ name: "formIntro", type: "string" }),
  ],
});

const consultPage = defineType({
  name: "consultPage",
  title: "Consult with us page",
  type: "document",
  fields: [
    defineField({ name: "hero", type: "hero" }),
    defineField({ name: "intro", type: "text", rows: 3 }),
    defineField({ name: "globePlaceholder", title: "Text shown where the map will go", type: "string" }),
    defineField({ name: "formHeadline", type: "string" }),
  ],
});

const suppliersPage = defineType({
  name: "suppliersPage",
  title: "Suppliers page",
  type: "document",
  fields: [
    defineField({ name: "hero", type: "hero" }),
    defineField({ name: "sourceHeadline", type: "string" }),
    defineField({ name: "sourceCards", title: "What we source", type: "array", of: [defineArrayMember({ type: "card" })] }),
    defineField({ name: "requirementsHeadline", type: "string" }),
    defineField({ name: "requirements", title: "What we require", type: "array", of: [defineArrayMember({ type: "card" })] }),
    defineField({ name: "stepsHeadline", type: "string" }),
    defineField({ name: "steps", title: "How it works", type: "array", of: [defineArrayMember({ type: "card" })] }),
    defineField({ name: "termsPdf", title: "Supplier terms (PDF)", type: "file", options: { accept: "application/pdf" } }),
    defineField({ name: "qualityPdf", title: "Quality requirements (PDF)", type: "file", options: { accept: "application/pdf" } }),
  ],
});

const contactPage = defineType({
  name: "contactPage",
  title: "Contact page",
  type: "document",
  fields: [defineField({ name: "hero", type: "hero" }), defineField({ name: "intro", type: "text", rows: 2 })],
});

const privacyPage = defineType({
  name: "privacyPage",
  title: "Privacy policy",
  type: "document",
  fields: [
    defineField({ name: "updated", title: "Last updated", type: "string" }),
    defineField({
      name: "sections",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "privacySection",
          fields: [defineField({ name: "heading", type: "string" }), strings("paragraphs", "Paragraphs")],
        }),
      ],
    }),
  ],
});

const formOptions = defineType({
  name: "formOptions",
  title: "Form choices",
  type: "document",
  fields: [
    strings("disciplines", "Consultant disciplines & approvals"),
    strings("supplies", "Supplier: what you supply"),
    strings("spaceServices", "Space enquiry: services of interest"),
    strings("employeeBands", "Supplier: employee bands"),
    strings("revenueBands", "Supplier: annual revenue bands"),
  ],
});

export const schemaTypes = [hero, panel, card, teaser, siteSettings, homePage, sectorPage, consultPage, suppliersPage, contactPage, privacyPage, formOptions];

/** One fixed document per page. The document id is the content key used by the website. */
export const singletons = [
  { id: "homePage", type: "homePage", title: "Home page" },
  { id: "aviationPage", type: "sectorPage", title: "Aviation page" },
  { id: "spacePage", type: "sectorPage", title: "Space systems page" },
  { id: "consultPage", type: "consultPage", title: "Consult with us page" },
  { id: "suppliersPage", type: "suppliersPage", title: "Suppliers page" },
  { id: "contactPage", type: "contactPage", title: "Contact page" },
  { id: "privacyPage", type: "privacyPage", title: "Privacy policy" },
  { id: "formOptions", type: "formOptions", title: "Form choices" },
  { id: "siteSettings", type: "siteSettings", title: "Site settings (plane on/off)" },
] as const;
