import { describe, expect, it } from "vitest";
import { defaults } from "@/content/defaults";
import { FORMS, type FormId } from "@/forms/definitions";
import { buildSchema, formDataToObject } from "@/forms/schemas";
import { store } from "@/server/store";
import { backupToR2 } from "@/server/backup";
import { fakeD1 } from "./fake-d1";
import { toFormData, VALID } from "./fixtures";

const opts = defaults.formOptions;
const parse = (id: FormId, values: Record<string, string | string[]>) =>
  buildSchema(FORMS[id], opts).safeParse(formDataToObject(toFormData(values), FORMS[id]));

describe("form validation", () => {
  for (const id of Object.keys(FORMS) as FormId[]) {
    it(`${id}: accepts valid answers`, () => {
      const r = parse(id, VALID[id]);
      expect(r.error?.issues ?? []).toEqual([]);
    });
    it(`${id}: requires consent`, () => {
      const { consent: _, ...rest } = VALID[id];
      expect(parse(id, rest).success).toBe(false);
    });
  }

  it("rejects values outside the option lists", () => {
    expect(parse("rfq", { ...VALID.rfq, condition: "XX" }).success).toBe(false);
    expect(parse("consultant", { ...VALID.consultant, disciplines: ["Hacker"] }).success).toBe(false);
    expect(parse("consultant", { ...VALID.consultant, country: "ZZ" }).success).toBe(false);
  });

  it("rejects bad emails, URLs and over-long text", () => {
    expect(parse("contact", { ...VALID.contact, email: "nope" }).success).toBe(false);
    expect(parse("consultant", { ...VALID.consultant, linkedin: "javascript:alert(1)" }).success).toBe(false);
    expect(parse("supplier", { ...VALID.supplier, statement: "x".repeat(1001) }).success).toBe(false);
  });

  it("drops unknown fields", () => {
    const r = parse("contact", { ...VALID.contact, admin: "1" });
    expect(r.success && "admin" in r.data).toBe(false);
  });

  it("validates certification details only when the certification is ticked", () => {
    const { cert_as9120_no: _, ...missingNo } = VALID.supplier;
    expect(parse("supplier", missingNo).success).toBe(false);
    const { cert_as9120: _t, ...unticked } = missingNo;
    const r = parse("supplier", unticked);
    expect(r.success).toBe(true);
    expect(r.data && "cert_as9120_authority" in r.data).toBe(false);
  });

  it("validates one step at a time", () => {
    const first = buildSchema(FORMS.supplier, opts, 0);
    expect(first.safeParse(formDataToObject(toFormData(VALID.supplier), FORMS.supplier)).success).toBe(true);
    expect(first.safeParse({}).success).toBe(false);
  });
});

describe("storing submissions in D1", () => {
  it("stores every form", async () => {
    const { d1, sql } = fakeD1();
    const files = { cv: ["consultant/a.pdf"], docs: ["supplier/b.pdf"], photos: ["partOffer/c.jpg"] };
    for (const id of Object.keys(FORMS) as FormId[]) {
      const data = parse(id, VALID[id]).data as Record<string, unknown>;
      await store(d1, id, crypto.randomUUID(), data, files);
    }
    const count = (t: string) => (sql.prepare(`SELECT count(*) AS n FROM ${t}`).get() as { n: number }).n;
    expect(count("rfqs")).toBe(1);
    expect(count("enquiries")).toBe(2);
    expect(count("consultants")).toBe(1);
    expect(count("part_offers")).toBe(1);
    // The part offer matched the supplier that applied with the same email: no stub.
    expect(count("suppliers")).toBe(1);
    const supplier = sql.prepare("SELECT certifications, types FROM suppliers").get() as { certifications: string; types: string };
    expect(JSON.parse(supplier.certifications)).toEqual([{ type: "AS9120 / ASA-100", approval_no: "AS9120-123", authority: "UK CAA", expiry: "2028-06-30" }]);
    expect(JSON.parse(supplier.types)).toEqual(["A320", "B737"]);
    const offer = sql.prepare("SELECT price_private, price_currency FROM part_offers").get();
    expect(offer).toEqual({ price_private: 1250000, price_currency: "USD" });
  });

  it("creates an 'applied' supplier stub for an unknown part-offer email", async () => {
    const { d1, sql } = fakeD1();
    const data = parse("partOffer", { ...VALID.partOffer, supplier_email: "new@example.com" }).data as Record<string, unknown>;
    await store(d1, "partOffer", crypto.randomUUID(), data, {});
    expect(sql.prepare("SELECT email, status, legal_name FROM suppliers").get()).toEqual({ email: "new@example.com", status: "applied", legal_name: null });
  });
});

describe("weekly backup", () => {
  it("writes every table to R2 under backups/", async () => {
    const { d1 } = fakeD1();
    await store(d1, "contact", "id-1", parse("contact", VALID.contact).data as Record<string, unknown>, {});
    const puts: Record<string, string> = {};
    const bucket = { put: async (k: string, v: string) => void (puts[k] = v) } as unknown as R2Bucket;
    const key = await backupToR2(d1, bucket, new Date("2026-12-14T03:00:00Z"));
    expect(key).toBe("backups/2026-12-14.json");
    expect(JSON.parse(puts[key]).tables.enquiries).toHaveLength(1);
  });
});
