-- ODY-55 · Formulaire qualifiant, score de sérieux, brouillons, lien privé du rapport.
-- Uniquement des AJOUTS : colonnes facultatives (NULL autorisé) et une nouvelle table.
-- Aucune suppression, aucune donnée existante modifiée. Rejouable sans risque (IF NOT EXISTS).

-- 1. Nouvelles réponses du formulaire, sur la table des candidatures
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "currentDegree"        text;        -- diplôme en cours (ex. DUT)
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "budgetBand"           text;        -- tranche de budget annuel
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "budgetFcfaMax"       integer;     -- plafond de la tranche (FCFA)
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "startReadiness"       text;        -- week | month | browsing
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "payer"                 text;        -- self | family | unknown
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "priceAcknowledged"    boolean NOT NULL DEFAULT false;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "transcriptsUrl"       text;        -- photo des relevés (stockage privé)
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "passportScanUrl"     text;        -- photo du passeport (stockage privé)

-- 2. Score de sérieux (visible équipe uniquement)
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "seriousnessScore"     integer;     -- 0 à 100
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "seriousnessBand"      text;        -- A | B | C
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "seriousnessDetail"    jsonb;       -- points par critère
CREATE INDEX IF NOT EXISTS candidates_band_idx ON candidates ("seriousnessBand", "createdAt");

-- 3. Brouillons du formulaire (abandons)
CREATE TABLE IF NOT EXISTS intake_drafts (
  id            text PRIMARY KEY,
  whatsapp      text NOT NULL,
  full_name     text,
  step          integer NOT NULL DEFAULT 1,
  data          jsonb NOT NULL DEFAULT '{}',
  locale        text NOT NULL DEFAULT 'fr',
  source        text,
  candidate_id  text,                         -- rempli quand le dossier est envoyé
  followed_up_at timestamptz,                 -- relance WhatsApp faite par l'équipe
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS intake_drafts_open_idx ON intake_drafts (candidate_id, updated_at);

-- 4. Colonne finalement inutilisée : le lien privé /rapport/{jeton} du circuit ODY-15 existait déjà.
--    Laissée en place, vide (aucune suppression).
ALTER TABLE admission_reports ADD COLUMN IF NOT EXISTS "publicTokenHash" text;
CREATE UNIQUE INDEX IF NOT EXISTS admission_reports_token_idx ON admission_reports ("publicTokenHash");
