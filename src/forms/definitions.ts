// The six public forms, defined once. The same definitions drive the form UI (FormRenderer)
// and the Zod validation on the client and the server (schemas.ts).
import type { FormOptions } from "@/content/defaults";

export type Option = string | { value: string; label: string };

type Base = {
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  /** Only shown, and only validated, when this checkbox field is ticked. */
  showIf?: string;
  half?: boolean;
};

export type Field =
  | (Base & { kind: "text" | "textarea" | "email" | "tel" | "url" | "date"; max?: number; autoComplete?: string })
  | (Base & { kind: "number"; min: number; max: number })
  | (Base & { kind: "select" | "multiselect"; options: Option[] | keyof FormOptions | "countries" })
  | (Base & { kind: "checkbox"; link?: { href: string; text: string } })
  | (Base & { kind: "file"; accept: "doc" | "image"; multiple?: boolean })
  | (Base & { kind: "hidden"; options: string[] });

export type Step = { title: string; fields: Field[] };
export type FormId = "rfq" | "space" | "consultant" | "supplier" | "partOffer" | "contact";
export type FormDef = { id: FormId; tag: string; title: string; table: string; steps: Step[] };

const CONSENT: Field = {
  kind: "checkbox",
  name: "consent",
  label: "I agree that Discovery Aerospace may store and use these details to respond to me, as described in the privacy policy.",
  required: true,
  link: { href: "/privacy", text: "Read the privacy policy" },
};

const CERT_TYPES = ["EASA Form 1", "FAA 8130-3", "UK CAA Form 1", "Dual release", "Other"];
const AUTHORITIES = ["EASA", "UK CAA", "FAA", "DGCA"];

/** Each certification: a toggle, then approval number, authority and expiry. */
const cert = (key: string, label: string): Field[] => [
  { kind: "checkbox", name: `cert_${key}`, label },
  { kind: "text", name: `cert_${key}_no`, label: `${label} approval number`, required: true, showIf: `cert_${key}`, max: 80, half: true },
  { kind: "select", name: `cert_${key}_authority`, label: "Issuing authority", required: true, showIf: `cert_${key}`, options: AUTHORITIES, half: true },
  { kind: "date", name: `cert_${key}_expiry`, label: "Expiry date", required: true, showIf: `cert_${key}`, half: true },
];
export const CERTS = [
  ["iso9001", "ISO 9001"],
  ["as9100", "AS9100"],
  ["as9120", "AS9120 / ASA-100"],
  ["part145", "Part-145"],
] as const;

export const FORMS: Record<FormId, FormDef> = {
  rfq: {
    id: "rfq",
    tag: "[RFQ]",
    title: "Client component RFQ",
    table: "rfqs",
    steps: [
      {
        title: "Request",
        fields: [
          { kind: "hidden", name: "source", label: "Source", options: ["aviation", "buyer"] },
          { kind: "text", name: "part_number", label: "Part number", required: true, max: 80, half: true },
          { kind: "number", name: "quantity", label: "Quantity", required: true, min: 1, max: 100000, half: true },
          { kind: "textarea", name: "description", label: "Description", required: true, max: 1000 },
          { kind: "select", name: "condition", label: "Condition", required: true, options: [
            { value: "FN", label: "FN – Factory new" },
            { value: "NE", label: "NE – New" },
            { value: "OH", label: "OH – Overhauled" },
            { value: "SV", label: "SV – Serviceable" },
          ], half: true },
          { kind: "select", name: "cert_required", label: "Release certificate required", required: true, options: ["EASA Form 1", "FAA 8130-3", "UK CAA Form 1", "Dual", "Other"], half: true },
          { kind: "date", name: "target_date", label: "Target date", required: true, half: true },
        ],
      },
      {
        title: "Your details",
        fields: [
          { kind: "text", name: "company", label: "Company", required: true, max: 160, autoComplete: "organization" },
          { kind: "text", name: "contact_name", label: "Contact name", required: true, max: 120, autoComplete: "name", half: true },
          { kind: "email", name: "email", label: "Corporate email", required: true, autoComplete: "email", half: true },
          CONSENT,
        ],
      },
    ],
  },

  space: {
    id: "space",
    tag: "[Space]",
    title: "Space enquiry",
    table: "enquiries",
    steps: [
      {
        title: "Enquiry",
        fields: [
          { kind: "text", name: "name", label: "Name", required: true, max: 120, autoComplete: "name", half: true },
          { kind: "text", name: "organisation", label: "Organisation", required: true, max: 160, autoComplete: "organization", half: true },
          { kind: "email", name: "email", label: "Email", required: true, autoComplete: "email" },
          { kind: "select", name: "stage", label: "Programme stage", required: true, options: ["ConOps", "Design", "Qualification", "Operations", "End-of-life"], half: true },
          { kind: "select", name: "service", label: "Service of interest", required: true, options: "spaceServices", half: true },
          { kind: "textarea", name: "message", label: "Message", required: true, max: 3000 },
          CONSENT,
        ],
      },
    ],
  },

  consultant: {
    id: "consultant",
    tag: "[Consultant]",
    title: "Consultant registration",
    table: "consultants",
    steps: [
      {
        title: "About you",
        fields: [
          { kind: "text", name: "name", label: "Full name", required: true, max: 120, autoComplete: "name" },
          { kind: "email", name: "email", label: "Email", required: true, autoComplete: "email", hint: "We use it to confirm your registration and ask about your availability." },
          { kind: "text", name: "city", label: "Base city", required: true, max: 80, autoComplete: "address-level2", half: true },
          { kind: "select", name: "country", label: "Country", required: true, options: "countries", half: true },
          { kind: "url", name: "linkedin", label: "LinkedIn profile URL", hint: "Optional" },
        ],
      },
      {
        title: "Experience",
        fields: [
          { kind: "select", name: "sector", label: "Primary sector", required: true, options: [
            { value: "aviation", label: "Commercial Aviation" },
            { value: "space", label: "Space Systems" },
            { value: "both", label: "Both" },
          ], half: true },
          { kind: "number", name: "years", label: "Years of experience", required: true, min: 0, max: 70, half: true },
          { kind: "multiselect", name: "disciplines", label: "Disciplines & approvals", required: true, options: "disciplines" },
          { kind: "file", name: "cv", label: "CV (PDF, DOC or DOCX, max 5 MB)", required: true, accept: "doc" },
          CONSENT,
        ],
      },
    ],
  },

  supplier: {
    id: "supplier",
    tag: "[Supplier]",
    title: "Become a supplier",
    table: "suppliers",
    steps: [
      {
        title: "Company & contact",
        fields: [
          { kind: "text", name: "legal_name", label: "Company legal name", required: true, max: 200, autoComplete: "organization" },
          { kind: "textarea", name: "address", label: "Company address", required: true, max: 400 },
          { kind: "select", name: "country", label: "Country", required: true, options: "countries", half: true },
          { kind: "url", name: "website", label: "Website", hint: "Leave empty if you have no website", half: true },
          { kind: "text", name: "contact_name", label: "Contact name", required: true, max: 120, autoComplete: "name", half: true },
          { kind: "text", name: "job_title", label: "Job title", required: true, max: 120, autoComplete: "organization-title", half: true },
          { kind: "email", name: "email", label: "Email", required: true, autoComplete: "email" },
          { kind: "tel", name: "phone", label: "Phone", required: true, autoComplete: "tel", half: true },
          { kind: "tel", name: "whatsapp", label: "WhatsApp", hint: "Optional", half: true },
        ],
      },
      {
        title: "Background",
        fields: [
          { kind: "text", name: "reg_no", label: "Company registration number", required: true, max: 60, half: true },
          { kind: "text", name: "duns", label: "DUNS number", hint: "Optional", max: 20, half: true },
          { kind: "text", name: "parent_duns", label: "Parent company DUNS", hint: "Optional", max: 20, half: true },
          { kind: "number", name: "founded", label: "Year founded", required: true, min: 1800, max: 2100, half: true },
          { kind: "select", name: "employees", label: "Employees", required: true, options: "employeeBands", half: true },
          { kind: "select", name: "revenue_band", label: "Annual revenue", required: true, options: "revenueBands", half: true },
          { kind: "select", name: "small_business", label: "Small business?", required: true, options: [{ value: "1", label: "Yes" }, { value: "0", label: "No" }], half: true },
          { kind: "text", name: "existing_contact", label: "Existing contact at Discovery", hint: "Optional", max: 120, half: true },
        ],
      },
      {
        title: "Capabilities",
        fields: [
          ...CERTS.flatMap(([k, l]) => cert(k, l)),
          { kind: "multiselect", name: "supplies", label: "What you supply", required: true, options: "supplies" },
          { kind: "textarea", name: "types", label: "Aircraft / helicopter types", hint: "Comma separated, e.g. A320, B737, AW139", max: 1000 },
          { kind: "text", name: "codes", label: "UK SIC or NAICS codes", hint: "Optional", max: 200 },
          { kind: "textarea", name: "statement", label: "Capability statement", required: true, max: 1000 },
          { kind: "file", name: "docs", label: "Certificates and brochures (PDF, DOC or DOCX, max 5 MB each)", accept: "doc", multiple: true },
        ],
      },
      {
        title: "Commercial terms",
        fields: [
          { kind: "checkbox", name: "agreement", label: "I accept the supplier agreement, including commission and non-circumvention terms.", required: true, link: { href: "#supplier-terms", text: "Download the supplier terms" } },
          { kind: "select", name: "preferred_contact", label: "Preferred contact method", required: true, options: [
            { value: "email", label: "Email" },
            { value: "phone", label: "Phone" },
            { value: "whatsapp", label: "WhatsApp" },
          ] },
        ],
      },
      {
        // TODO(content): the company should confirm the exact wording of these declarations.
        title: "Confirmations",
        fields: [
          { kind: "checkbox", name: "sanctions_ack", label: "The company, its owners and directors are not on UK, EU or US sanctions lists.", required: true },
          { kind: "checkbox", name: "export_ack", label: "We comply with UK, EU and US (ITAR/EAR) export-control rules for the items we supply.", required: true },
          CONSENT,
          { kind: "checkbox", name: "nonbinding_ack", label: "I understand this application is for evaluation only and does not create a contract.", required: true },
        ],
      },
    ],
  },

  partOffer: {
    id: "partOffer",
    tag: "[Part offer]",
    title: "Offer a part",
    table: "part_offers",
    steps: [
      {
        title: "Part",
        fields: [
          { kind: "email", name: "supplier_email", label: "Your supplier email", required: true, autoComplete: "email", hint: "The email you applied with. New suppliers are registered as applied." },
          { kind: "text", name: "part_number", label: "Part number", required: true, max: 80, half: true },
          { kind: "number", name: "quantity", label: "Quantity", required: true, min: 1, max: 100000, half: true },
          { kind: "textarea", name: "description", label: "Description", required: true, max: 1000 },
          { kind: "select", name: "platform", label: "Platform", required: true, options: [
            { value: "aircraft", label: "Aircraft" },
            { value: "helicopter", label: "Helicopter" },
            { value: "space", label: "Space" },
          ], half: true },
          { kind: "text", name: "aircraft_type", label: "Aircraft type", hint: "Optional", max: 80, half: true },
          { kind: "select", name: "condition", label: "Condition", required: true, options: [
            { value: "NE", label: "NE – New" },
            { value: "FN", label: "FN – Factory new" },
            { value: "OH", label: "OH – Overhauled" },
            { value: "SV", label: "SV – Serviceable" },
            { value: "AR", label: "AR – As removed" },
          ], half: true },
          { kind: "select", name: "cert_type", label: "Release certificate", required: true, options: [...CERT_TYPES, "None"], half: true },
          { kind: "select", name: "location_country", label: "Part location", required: true, options: "countries", half: true },
          { kind: "number", name: "asking_price", label: "Asking price (optional, never shown publicly)", min: 0, max: 100000000, half: true },
          { kind: "select", name: "price_currency", label: "Currency", options: ["USD", "GBP", "EUR"], half: true },
        ],
      },
      {
        title: "Documents",
        fields: [
          { kind: "file", name: "trace_docs", label: "Trace documents (PDF, DOC or DOCX)", accept: "doc", multiple: true },
          { kind: "file", name: "nis", label: "Non-incident statement (PDF, DOC or DOCX)", accept: "doc" },
          { kind: "file", name: "photos", label: "Photos (JPEG or PNG, max 5 MB each)", accept: "image", multiple: true },
          CONSENT,
        ],
      },
    ],
  },

  contact: {
    id: "contact",
    tag: "[Contact]",
    title: "General contact",
    table: "enquiries",
    steps: [
      {
        title: "Message",
        fields: [
          { kind: "text", name: "name", label: "Name", required: true, max: 120, autoComplete: "name", half: true },
          { kind: "email", name: "email", label: "Email", required: true, autoComplete: "email", half: true },
          { kind: "textarea", name: "message", label: "Message", required: true, max: 3000 },
          CONSENT,
        ],
      },
    ],
  },
};

export const allFields = (def: FormDef) => def.steps.flatMap((s) => s.fields);

export function optionValues(opts: Option[]): string[] {
  return opts.map((o) => (typeof o === "string" ? o : o.value));
}

/** Hidden field that people never see or fill; bots usually do. */
export const HONEYPOT = "company_url";
