// Built-in content. The site shows this until the Director edits the matching document in
// Sanity (/admin); `npm run seed` copies it into Sanity as the starting point.
// Company facts here come only from the build brief. Anything still to be supplied is TODO(content).

export type Hero = {
  headline: string;
  subline?: string;
  imageUrl?: string; // Sanity CDN URL, or a built-in photo base path like /images/name (see public/images)
  imageAlt?: string;
  videoUrl?: string; // muted, looping, from Sanity
};
export type Panel = { title: string; summary: string; detail: string[] };
export type Card = { title: string; text?: string };
export type Teaser = { headline: string; line: string; linkLabel: string; imageUrl?: string; imageAlt?: string };

export const MISSION = {
  company:
    "Discovery Aerospace Corporation is a UK-based aerospace enterprise operating across the commercial aviation and space sectors, delivering technical, systems engineering, and lifecycle asset management solutions globally.",
  aviation:
    "In commercial aviation, we provide aircraft technical and operational asset management alongside end-to-end supply chain operations across the entire aircraft lifecycle—from initial Entry Into Service (EIS) and mid-lease transitions through to End-of-Life (EOL) disposition, heavy maintenance oversight, teardown inspections, and technical records management. Supported by an international network of aviation professionals and airworthiness specialists, we protect aircraft residual value and ensure flight-readiness compliance for lessors, operators, and MROs.",
  space:
    "In the space sector, we support satellite and orbital programs across every stage of the mission lifecycle—from early Concept of Operations (ConOps), systems engineering requirements and architecture through qualification, orbital operations, and end-of-life disposal. Aligned with international space engineering and Life Cycle Assessment (LCA) frameworks, we deliver technical program governance from initial concept through to mission completion.",
};

export const defaults = {
  siteSettings: {
    contactEmail: "info@discoveryaerospace.aero",
    registeredOffice: ["71-75 Shelton Street", "Covent Garden", "London", "WC2H 9JQ", "United Kingdom"],
    planeEnabled: true,
    cookieNotice:
      "This site uses only essential cookies needed for it to work and to protect forms from spam. No tracking cookies.",
    description: MISSION.company,
  },

  homePage: {
    hero: { headline: "Exploring new frontiers", imageUrl: "/images/earth-sunrise", imageAlt: "Sunrise over the curve of the Earth, seen from orbit" } as Hero,
    missions: [
      { headline: "Commercial aviation", line: "Asset management and supply chain across the entire aircraft lifecycle.", linkLabel: "Explore aviation", imageUrl: "/images/discovery-hangar", imageAlt: "An airliner in Discovery livery in a maintenance hangar, with engineers beside an open engine" },
      { headline: "Space systems", line: "Systems engineering and program governance from ConOps to end-of-life.", linkLabel: "Explore space systems", imageUrl: "/images/discovery-satellite", imageAlt: "A satellite in Discovery colours in orbit above the Earth" },
      { headline: "Global specialist network", line: "A global network of aviation and space specialists.", linkLabel: "Join the panel", imageUrl: "/images/night-coast", imageAlt: "Coastal cities lit up at night, seen from orbit" },
    ] as Teaser[],
    suppliersTeaser: {
      headline: "Supply with Discovery",
      line: "Certified parts and materials for aviation and space programs.",
      linkLabel: "Become a supplier",
      imageUrl: "/images/hangar-side",
      imageAlt: "An airliner parked in a large maintenance hangar",
    } as Teaser,
    contactBand: { headline: "Start a project", line: "info@discoveryaerospace.aero", linkLabel: "Contact us" } as Teaser,
  },

  aviationPage: {
    hero: { headline: "Commercial aviation", imageUrl: "/images/discovery-hangar", imageAlt: "An airliner in Discovery livery in a maintenance hangar, with engineers beside an open engine" } as Hero,
    mission: MISSION.aviation,
    capabilities: [
      {
        title: "Aircraft Technical & Operational Asset Management",
        summary: "Technical oversight of aircraft assets from Entry Into Service to End-of-Life.",
        detail: [
          "Technical records management and digitalisation",
          "Entry Into Service (EIS)",
          "Mid-lease transitions",
          "End-of-Life (EOL) disposition and teardown oversight",
        ],
      },
      {
        title: "Pre-Purchase Inspections, Borescope & Physical Aircraft Audits",
        summary: "Independent inspections and physical audits before you buy, lease or return an aircraft.",
        detail: ["Pre-Purchase Inspections (PPI)", "Borescope inspections", "Physical aircraft audits"],
      },
      {
        title: "Airworthiness & Technical Records Audits",
        summary: "Records and airworthiness audits against UK CAA, EASA and FAA requirements.",
        detail: ["UK CAA", "EASA", "FAA"],
      },
      {
        title: "Aircraft Repossession & Transition Support",
        summary: "Technical support when an aircraft is repossessed or moves between operators.",
        detail: ["Aircraft repossession support", "Transition support"],
      },
      {
        title: "End-to-End Component & Material Supply Chain Operations",
        summary: "Sourcing of components and materials through our qualified supplier network.",
        detail: ["Send us a component request with the form below."],
      },
    ] as Panel[],
    formHeadline: "Request a component",
    formIntro: "Tell us the part you need. We reply from info@discoveryaerospace.aero.",
  },

  spacePage: {
    hero: { headline: "Space systems", imageUrl: "/images/discovery-satellite", imageAlt: "A satellite in Discovery colours in orbit above the Earth" } as Hero,
    mission: MISSION.space,
    capabilities: [
      {
        title: "Systems Engineering & ConOps",
        summary: "Mission definition from the first Concept of Operations onwards.",
        detail: ["Mission profiles", "Requirements", "Interface Control Documents (ICD)", "TRL roadmaps"],
      },
      {
        title: "Technical Program Management & Consortium Governance",
        summary: "Program management and governance for single and multi-partner programs.",
        detail: ["Technical program management", "Consortium governance"],
      },
      {
        title: "Product & Mission Assurance",
        summary: "Assurance that the product and mission are ready at each stage.",
        detail: ["AIT readiness", "Independent Verification & Validation (IV&V)", "Quality and safety documentation"],
      },
      {
        title: "Aerospace Supply Chain Qualification & Supplier Audits",
        summary: "Supplier qualification and audits against aerospace quality standards.",
        detail: ["AS9100", "ISO 9001"],
      },
      {
        title: "Lifecycle Sustainability & Regulatory Alignment",
        summary: "Life Cycle Assessment and readiness for civil space regulation.",
        detail: ["Life Cycle Assessment (LCA)", "Civil space regulatory readiness"],
      },
    ] as Panel[],
    formHeadline: "Talk to us about your mission",
    formIntro: "Tell us where your programme is today.",
  },

  consultPage: {
    hero: { headline: "Join our global aviation & space specialist panel", imageUrl: "/images/city-lights", imageAlt: "City lights across a continent at night, seen from orbit" } as Hero,
    intro: "Register your experience and approvals. We contact panel members when a project matches.",
    globePlaceholder: "A live map of available specialists is coming soon.",
    formHeadline: "Register as a specialist",
  },

  suppliersPage: {
    hero: { headline: "Supply with Discovery", subline: "Join the network that sources parts for aviation and space programs.", imageUrl: "/images/hangar-side", imageAlt: "An airliner parked in a large maintenance hangar" } as Hero,
    sourceHeadline: "What we source",
    sourceCards: [
      { title: "Aircraft components & rotables" },
      { title: "Engines & LLPs" },
      { title: "Avionics" },
      { title: "Helicopter parts" },
      { title: "Space-qualified components" },
      { title: "Tooling & GSE" },
      { title: "Teardown material" },
    ] as Card[],
    requirementsHeadline: "What we require",
    requirements: [
      { title: "ISO 9001" },
      { title: "AS9100" },
      { title: "AS9120 / ASA-100" },
      { title: "Part-145" },
      { title: "Release certificates" },
      { title: "Full traceability" },
    ] as Card[],
    stepsHeadline: "How it works",
    steps: [
      { title: "Apply", text: "Send your company details and approvals." },
      { title: "Review and audit", text: "We check your certificates and may audit." },
      { title: "Receive RFQs", text: "Approved suppliers receive matching requests." },
    ] as Card[],
    termsPdfUrl: undefined as string | undefined, // TODO(content): upload in Sanity
    qualityPdfUrl: undefined as string | undefined, // TODO(content): upload in Sanity
  },

  contactPage: {
    hero: { headline: "Contact", imageUrl: "/images/pad-sunset", imageAlt: "A launch pad silhouetted at sunset" } as Hero,
    intro: "Write to us or use the form. We reply from info@discoveryaerospace.aero.",
  },

  privacyPage: {
    updated: "TODO(content)",
    sections: [
      { heading: "TODO(content): placeholder", paragraphs: ["This is a placeholder structure. Discovery Aerospace Corporation Limited will provide the final UK GDPR wording before launch."] },
      { heading: "Who we are", paragraphs: ["Discovery Aerospace Corporation Limited, registered in England and Wales (Company No. 17607099), 71-75 Shelton Street, Covent Garden, London, WC2H 9JQ, United Kingdom. Contact: info@discoveryaerospace.aero.", "TODO(content): data controller details and ICO registration number."] },
      { heading: "What we collect", paragraphs: ["TODO(content): the details you send through our forms (contact details, company details, CVs, certificates, part information)."] },
      { heading: "Why we use it and our lawful basis", paragraphs: ["TODO(content): purposes and lawful basis for each form."] },
      { heading: "Where it is stored", paragraphs: ["TODO(content): form data and files are stored with Cloudflare in the EU; emails are sent with Resend."] },
      { heading: "How long we keep it", paragraphs: ["TODO(content): retention periods (proposed: rejected applications deleted after 12 months; CVs deleted when a consultant leaves or asks)."] },
      { heading: "Your rights", paragraphs: ["TODO(content): access, correction, deletion, objection, portability, and how to complain to the ICO."] },
      { heading: "Cookies", paragraphs: ["We use only essential cookies. Spam protection (Cloudflare Turnstile) may set a strictly necessary cookie. We use cookie-free analytics."] },
    ],
  },

  formOptions: {
    disciplines: ["Part-66 Licensed Engineer", "FAA A&P", "Records Auditor", "Systems Engineer", "Other"], // TODO(content): full list
    supplies: [
      "Aircraft components & rotables",
      "Engines & LLPs",
      "Avionics",
      "Helicopter parts",
      "Space-qualified components",
      "Tooling & GSE",
      "Teardown material",
    ],
    spaceServices: [
      "Systems Engineering & ConOps",
      "Technical Program Management & Consortium Governance",
      "Product & Mission Assurance",
      "Aerospace Supply Chain Qualification & Supplier Audits",
      "Lifecycle Sustainability & Regulatory Alignment",
      "Other",
    ],
    employeeBands: ["1–9", "10–49", "50–249", "250–999", "1,000+"],
    revenueBands: ["Under £1m", "£1m–£10m", "£10m–£50m", "£50m–£250m", "Over £250m", "Prefer not to say"],
  },
};

export type Content = typeof defaults;
export type ContentKey = keyof Content;
export type FormOptions = Content["formOptions"];
