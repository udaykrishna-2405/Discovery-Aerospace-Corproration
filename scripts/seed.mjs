// Copies the built-in content (src/content/defaults.ts) into Sanity as the starting point
// for the Director. Run once after creating the Sanity project:
//   npm run seed            → writes seed.ndjson
//   npx sanity dataset import seed.ndjson production --missing
// `--missing` never overwrites documents the Director has already edited.
import { writeFileSync } from "node:fs";
import { defaults } from "../src/content/defaults.ts";

const TYPES = { aviationPage: "sectorPage", spacePage: "sectorPage" };
// Array item types, by field name (see src/sanity/schemas.ts).
const ITEM_TYPE = { missions: "teaser", capabilities: "panel", sourceCards: "card", requirements: "card", steps: "card", sections: "privacySection" };

let n = 0;
const withKeys = (value, field) => {
  if (Array.isArray(value)) {
    return value.map((v) => (typeof v === "object" && v !== null ? { _key: `k${++n}`, _type: ITEM_TYPE[field], ...withKeys(v) } : v));
  }
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([k, v]) => v !== undefined && !k.endsWith("Url"))
        .map(([k, v]) => [k, withKeys(v, k)]),
    );
  }
  return value;
};

const docs = Object.entries(defaults).map(([id, content]) => ({ _id: id, _type: TYPES[id] ?? id, ...withKeys(content) }));
writeFileSync("seed.ndjson", docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote seed.ndjson with ${docs.length} documents.`);
