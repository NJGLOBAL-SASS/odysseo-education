-- 08/12/2026 · Rubrique Business (Audy) : demandes du formulaire /business, numérotées BIZ-001…
-- Uniquement des AJOUTS : une séquence et une table. Aucune donnée existante modifiée. Rejouable sans risque.
CREATE SEQUENCE IF NOT EXISTS business_request_seq START WITH 1 MINVALUE 1;

CREATE TABLE IF NOT EXISTS business_requests (
  id             text PRIMARY KEY,
  code           text NOT NULL UNIQUE,          -- BIZ-001
  full_name      text NOT NULL,
  whatsapp       text NOT NULL,
  email          text,
  country        text NOT NULL,                 -- pays de résidence
  currency       text NOT NULL,                 -- XAF | EUR | CAD
  profile        text NOT NULL,
  offer          text NOT NULL,
  products       text NOT NULL,
  budget_range   text NOT NULL,                 -- below_min | b1 | b2 | b3 | b4 | unknown
  destination    text,
  needs_visa     text,                          -- yes | no | unsure
  nationality    text,
  visa_case      text,                          -- exempt | africa | diaspora
  travel_period  text,                          -- 2027-03 | undecided
  china_city     text,
  ecom_level     text,
  status         text NOT NULL DEFAULT 'new',
  notes          text,
  source         text,
  locale         text NOT NULL DEFAULT 'fr',
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS business_requests_status_idx ON business_requests (status, created_at);
