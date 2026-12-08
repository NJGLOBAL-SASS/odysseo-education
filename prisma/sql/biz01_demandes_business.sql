-- 08/12/2026 · Rubrique Business (Audy) : demandes du formulaire /business, numérotées BIZ-001…
-- Uniquement des AJOUTS : une séquence et une table. Aucune donnée existante modifiée. Rejouable sans risque.
CREATE SEQUENCE IF NOT EXISTS business_request_seq START WITH 1 MINVALUE 1;

CREATE TABLE IF NOT EXISTS business_requests (
  id             text PRIMARY KEY,
  code           text NOT NULL UNIQUE,          -- BIZ-001
  full_name      text NOT NULL,
  whatsapp       text NOT NULL,
  country        text NOT NULL,                 -- pays de résidence
  nationality    text NOT NULL,
  formula        text NOT NULL,                 -- consultation | premium | product_search | on_site | turnkey | visa | unsure
  needs_visa     text NOT NULL,                 -- yes | no | unsure
  products       text NOT NULL,
  resale_market  text NOT NULL,                 -- africa | europe | both
  budget_range   text NOT NULL,                 -- lt2 | 2to5 | 5to10 | gt10 | unknown
  travel_period  text NOT NULL,                 -- 2027-03 | remote | undecided
  status         text NOT NULL DEFAULT 'new',
  notes          text,
  source         text,                          -- bio | live | whatsapp | video
  locale         text NOT NULL DEFAULT 'fr',
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS business_requests_status_idx ON business_requests (status, created_at);
