-- Phase 1 schema (D1, EU jurisdiction). Phase 2 tables (availability, deals, audit_log)
-- are created now so later phases only add columns, never reshape forms' data.
-- Conventions: ids are random UUIDs (TEXT); timestamps are ISO-8601 UTC TEXT;
-- money is INTEGER minor units (pence/cents); JSON columns hold arrays/objects as TEXT.
-- Most columns are nullable here; required fields are enforced by the shared Zod schemas.

CREATE TABLE consultants (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  city          TEXT NOT NULL,
  country       TEXT NOT NULL,           -- ISO 3166-1 alpha-2
  lat_rounded   REAL,                    -- city level, rounded to 0.1 deg
  lng_rounded   REAL,
  sector        TEXT NOT NULL CHECK (sector IN ('aviation','space','both')),
  disciplines   TEXT NOT NULL DEFAULT '[]',   -- JSON array of Sanity option values
  years         INTEGER CHECK (years BETWEEN 0 AND 70),
  linkedin      TEXT,
  cv_key        TEXT NOT NULL,           -- R2 object key (random UUID)
  status        TEXT NOT NULL DEFAULT 'applied'
                CHECK (status IN ('applied','approved','rejected','left')),
  consent_at    TEXT NOT NULL,
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX consultants_status ON consultants (status);

CREATE TABLE availability (
  consultant_id TEXT NOT NULL REFERENCES consultants (id) ON DELETE CASCADE,
  month         TEXT NOT NULL CHECK (month GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]'),
  available     INTEGER NOT NULL CHECK (available IN (0,1)),
  responded_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (consultant_id, month)
);

CREATE TABLE suppliers (
  id                    TEXT PRIMARY KEY,
  legal_name            TEXT,            -- NULL only for stubs created by "Offer a part"
  address               TEXT,
  country               TEXT,
  website               TEXT,            -- NULL = "no website"
  contact_name          TEXT,
  job_title             TEXT,
  email                 TEXT NOT NULL,
  phone                 TEXT,
  whatsapp              TEXT,
  preferred_contact     TEXT CHECK (preferred_contact IN ('email','phone','whatsapp')),
  reg_no                TEXT,
  duns                  TEXT,
  parent_duns           TEXT,
  founded               INTEGER,
  employees             TEXT,            -- band label from Sanity
  revenue_band          TEXT,
  small_business        INTEGER CHECK (small_business IN (0,1)),
  existing_contact      TEXT,
  certifications        TEXT NOT NULL DEFAULT '[]', -- JSON [{type, approval_no, authority, expiry}]
  supplies              TEXT NOT NULL DEFAULT '[]', -- JSON array
  types                 TEXT NOT NULL DEFAULT '[]', -- JSON array of aircraft/helicopter types
  codes                 TEXT,            -- UK SIC / NAICS
  statement             TEXT CHECK (length(statement) <= 1000),
  doc_keys              TEXT NOT NULL DEFAULT '[]', -- JSON array of R2 keys
  status                TEXT NOT NULL DEFAULT 'applied'
                        CHECK (status IN ('applied','approved','on_hold','rejected')),
  agreement_accepted_at TEXT,
  sanctions_ack         INTEGER CHECK (sanctions_ack IN (0,1)),
  export_ack            INTEGER CHECK (export_ack IN (0,1)),
  consent_at            TEXT,
  created_at            TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at            TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX suppliers_email ON suppliers (lower(email));
CREATE INDEX suppliers_status ON suppliers (status);

CREATE TABLE part_offers (
  id                   TEXT PRIMARY KEY,
  supplier_id          TEXT NOT NULL REFERENCES suppliers (id) ON DELETE CASCADE,
  part_number          TEXT NOT NULL,
  description          TEXT NOT NULL,
  platform             TEXT NOT NULL CHECK (platform IN ('aircraft','helicopter','space')),
  aircraft_type        TEXT,
  condition            TEXT NOT NULL CHECK (condition IN ('NE','FN','OH','SV','AR')),
  quantity             INTEGER NOT NULL CHECK (quantity > 0),
  cert_type            TEXT,
  location_country     TEXT NOT NULL,
  doc_keys             TEXT NOT NULL DEFAULT '[]', -- trace docs + non-incident statement
  photo_keys           TEXT NOT NULL DEFAULT '[]',
  price_private        INTEGER,          -- minor units, never shown publicly
  price_currency       TEXT,
  status               TEXT NOT NULL DEFAULT 'submitted'
                       CHECK (status IN ('submitted','needs_docs','approved','rejected','listed','sold')),
  consent_at           TEXT NOT NULL,
  created_at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at           TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX part_offers_status ON part_offers (status);
CREATE INDEX part_offers_supplier ON part_offers (supplier_id);

-- Component RFQs only: 'aviation' (Commercial Aviation page) or 'buyer' (Suppliers page).
CREATE TABLE rfqs (
  id          TEXT PRIMARY KEY,
  type        TEXT NOT NULL CHECK (type IN ('aviation','buyer','parts')),
  payload     TEXT NOT NULL,             -- JSON: part no, description, qty, condition, cert, target date
  company     TEXT NOT NULL,
  contact     TEXT NOT NULL,
  email       TEXT NOT NULL,
  consent_at  TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Space enquiries and general contact messages (not RFQs, so kept apart from deals).
CREATE TABLE enquiries (
  id          TEXT PRIMARY KEY,
  type        TEXT NOT NULL CHECK (type IN ('space','contact')),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  payload     TEXT NOT NULL,             -- JSON: organisation, stage, service, message
  consent_at  TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE deals (
  id               TEXT PRIMARY KEY,
  rfq_id           TEXT REFERENCES rfqs (id) ON DELETE SET NULL,
  supplier_id      TEXT REFERENCES suppliers (id) ON DELETE SET NULL,
  part             TEXT NOT NULL,
  quoted_price     INTEGER,              -- minor units
  currency         TEXT NOT NULL DEFAULT 'GBP',
  commission_type  TEXT NOT NULL CHECK (commission_type IN ('percent','fixed')),
  commission_value INTEGER NOT NULL,     -- percent: basis points (250 = 2.5%); fixed: minor units
  status           TEXT NOT NULL DEFAULT 'quoted'
                   CHECK (status IN ('quoted','won','invoiced','paid','lost')),
  notes            TEXT,
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX deals_status ON deals (status);

CREATE TABLE audit_log (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_email TEXT NOT NULL,
  action      TEXT NOT NULL,
  entity      TEXT NOT NULL,
  entity_id   TEXT NOT NULL,
  at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

-- Fixed-window limiter (5 per 10 min). key = SHA-256(IP + secret salt) + form, never the raw IP.
-- Workers' built-in rate-limit binding only supports 10 s / 60 s windows, hence this table.
CREATE TABLE rate_limits (
  key          TEXT NOT NULL,
  window_start INTEGER NOT NULL,         -- unix seconds, floored to 600
  count        INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (key, window_start)
);
