// D1 writes for each form. Parameterised queries only.
import { CERTS, type FormId } from "@/forms/definitions";

type Data = Record<string, unknown>;
export type Uploads = Record<string, string[]>; // field name → R2 keys

const now = () => new Date().toISOString();
const json = (v: unknown) => JSON.stringify(v ?? []);
const str = (v: unknown) => (v === undefined ? null : (v as string | number));

export async function store(db: D1Database, form: FormId, id: string, d: Data, files: Uploads): Promise<void> {
  const consentAt = now();
  switch (form) {
    case "rfq": {
      const { source, company, contact_name, email, consent: _c, ...payload } = d;
      await db
        .prepare("INSERT INTO rfqs (id, type, payload, company, contact, email, consent_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)")
        .bind(id, source, JSON.stringify(payload), company, contact_name, email, consentAt)
        .run();
      return;
    }
    case "space":
    case "contact": {
      const { name, email, consent: _c, ...payload } = d;
      await db
        .prepare("INSERT INTO enquiries (id, type, name, email, payload, consent_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)")
        .bind(id, form, name, email, JSON.stringify(payload), consentAt)
        .run();
      return;
    }
    case "consultant":
      await db
        .prepare(
          `INSERT INTO consultants (id, name, email, city, country, sector, disciplines, years, linkedin, cv_key, consent_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)`,
        )
        .bind(id, d.name, d.email, d.city, d.country, d.sector, json(d.disciplines), d.years, str(d.linkedin), files.cv[0], consentAt)
        .run();
      return;
    case "supplier": {
      const certifications = CERTS.filter(([k]) => d[`cert_${k}`] === true).map(([k, label]) => ({
        type: label,
        approval_no: d[`cert_${k}_no`],
        authority: d[`cert_${k}_authority`],
        expiry: d[`cert_${k}_expiry`],
      }));
      const types = typeof d.types === "string" ? d.types.split(",").map((t) => t.trim()).filter(Boolean) : [];
      await db
        .prepare(
          `INSERT INTO suppliers (id, legal_name, address, country, website, contact_name, job_title, email, phone, whatsapp,
             preferred_contact, reg_no, duns, parent_duns, founded, employees, revenue_band, small_business, existing_contact,
             certifications, supplies, types, codes, statement, doc_keys, agreement_accepted_at, sanctions_ack, export_ack, consent_at)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26, 1, 1, ?27)`,
        )
        .bind(
          id, d.legal_name, d.address, d.country, str(d.website), d.contact_name, d.job_title, d.email, d.phone, str(d.whatsapp),
          d.preferred_contact, d.reg_no, str(d.duns), str(d.parent_duns), d.founded, d.employees, d.revenue_band, Number(d.small_business),
          str(d.existing_contact), JSON.stringify(certifications), json(d.supplies), JSON.stringify(types), str(d.codes), d.statement,
          json(files.docs), consentAt, consentAt,
        )
        .run();
      return;
    }
    case "partOffer": {
      // Match the email to an existing supplier, or register a stub supplier as "applied".
      // Unauthenticated: anyone can type a known email, so offers are reviewed before trust.
      const existing = await db
        .prepare("SELECT id FROM suppliers WHERE lower(email) = lower(?1) ORDER BY created_at DESC LIMIT 1")
        .bind(d.supplier_email)
        .first<{ id: string }>();
      const supplierId = existing?.id ?? crypto.randomUUID();
      const statements: D1PreparedStatement[] = [];
      if (!existing) {
        statements.push(db.prepare("INSERT INTO suppliers (id, email, status) VALUES (?1, ?2, 'applied')").bind(supplierId, d.supplier_email));
      }
      statements.push(
        db
          .prepare(
            `INSERT INTO part_offers (id, supplier_id, part_number, description, platform, aircraft_type, condition, quantity, cert_type,
               location_country, doc_keys, photo_keys, price_private, price_currency, consent_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15)`,
          )
          .bind(
            id, supplierId, d.part_number, d.description, d.platform, str(d.aircraft_type), d.condition, d.quantity, d.cert_type,
            d.location_country, json([...(files.trace_docs ?? []), ...(files.nis ?? [])]), json(files.photos),
            d.asking_price === undefined ? null : Math.round(Number(d.asking_price) * 100),
            d.asking_price === undefined ? null : (d.price_currency ?? "USD"),
            consentAt,
          ),
      );
      await db.batch(statements);
      return;
    }
  }
}

/** The address that gets the confirmation email. */
export function submitterEmail(form: FormId, d: Data): string {
  return String(form === "partOffer" ? d.supplier_email : d.email);
}
