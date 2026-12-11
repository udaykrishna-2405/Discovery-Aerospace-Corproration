// Valid answers for every form, shared by unit and end-to-end tests.
import type { FormId } from "@/forms/definitions";

export const VALID: Record<FormId, Record<string, string | string[]>> = {
  rfq: {
    source: "aviation",
    part_number: "2314567-01",
    quantity: "2",
    description: "Main landing gear actuator",
    condition: "OH",
    cert_required: "EASA Form 1",
    target_date: "2027-01-31",
    company: "Test Airline Ltd",
    contact_name: "Test Person",
    email: "test@example.com",
    consent: "on",
  },
  space: {
    name: "Test Person",
    organisation: "Test Space Ltd",
    email: "test@example.com",
    stage: "Design",
    service: "Product & Mission Assurance",
    message: "We need IV&V support.",
    consent: "on",
  },
  consultant: {
    name: "Test Person",
    email: "test@example.com",
    city: "Toulouse",
    country: "FR",
    sector: "both",
    years: "12",
    disciplines: ["Part-66 Licensed Engineer", "Records Auditor"],
    consent: "on",
  },
  supplier: {
    legal_name: "Test Parts Ltd",
    address: "1 Test Street, London",
    country: "GB",
    contact_name: "Test Person",
    job_title: "Sales Director",
    email: "sales@example.com",
    phone: "+44 20 7946 0000",
    reg_no: "01234567",
    founded: "2001",
    employees: "10–49",
    revenue_band: "£1m–£10m",
    small_business: "1",
    cert_as9120: "on",
    cert_as9120_no: "AS9120-123",
    cert_as9120_authority: "UK CAA",
    cert_as9120_expiry: "2028-06-30",
    supplies: ["Avionics", "Engines & LLPs"],
    types: "A320, B737",
    statement: "Distributor of certified avionics.",
    agreement: "on",
    preferred_contact: "email",
    sanctions_ack: "on",
    export_ack: "on",
    consent: "on",
    nonbinding_ack: "on",
  },
  partOffer: {
    supplier_email: "sales@example.com",
    part_number: "PN-778",
    quantity: "1",
    description: "Fuel pump",
    platform: "aircraft",
    aircraft_type: "A320",
    condition: "SV",
    cert_type: "EASA Form 1",
    location_country: "DE",
    asking_price: "12500",
    price_currency: "USD",
    consent: "on",
  },
  contact: { name: "Test Person", email: "test@example.com", message: "Hello", consent: "on" },
};

export function toFormData(values: Record<string, string | string[]>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) for (const x of Array.isArray(v) ? v : [v]) fd.append(k, x);
  return fd;
}

/** Smallest valid files of each kind, for upload tests. */
export const PDF = new TextEncoder().encode("%PDF-1.4\n%test\n");
export const JPEG_WITH_EXIF = new Uint8Array([
  0xff, 0xd8, // SOI
  0xff, 0xe0, 0x00, 0x04, 0x4a, 0x46, // APP0 (kept)
  0xff, 0xe1, 0x00, 0x08, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // APP1 "Exif" (dropped)
  0xff, 0xfe, 0x00, 0x04, 0x68, 0x69, // COM "hi" (dropped)
  0xff, 0xda, 0x00, 0x02, 0x01, 0x02, 0xff, 0xd9, // SOS + data + EOI
]);
