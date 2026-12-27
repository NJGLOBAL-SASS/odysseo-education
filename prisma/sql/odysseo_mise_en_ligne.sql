-- MISE EN LIGNE D'ODYSSEO : tout en un seul fichier (lots 0, 1, 2 et 3).
-- Base d'ODYSSEO uniquement, jamais celle d'Audy. À lancer UNE fois, APRÈS une sauvegarde et AVANT de publier le code.
-- Uniquement des ajouts : aucun dossier modifié ni supprimé. Tout passe ou rien ne passe. Rejouable sans risque.
-- Guide : MISE_EN_LIGNE_ODYSSEO.md. Assemblé depuis les quatre scripts d'origine du dossier prisma/sql.
BEGIN;
SET LOCAL lock_timeout = '10s';

-- Garde-fou : s'arrête sans rien changer si ce n'est pas une base du site, ou si c'est celle d'Audy.
DO $$ BEGIN
  IF to_regclass('candidates') IS NULL OR to_regclass('partners') IS NULL THEN
    RAISE EXCEPTION 'Ce n''est pas la base du site : rien n''a été modifié.';
  END IF;
  IF EXISTS (SELECT 1 FROM candidates WHERE code LIKE 'AUD%') THEN
    RAISE EXCEPTION 'C''est la base d''Audy : rien n''a été modifié.';
  END IF;
END $$;

-- ===== odysseo_lot0_mise_a_niveau.sql =====
-- Lot 0 · Mise à niveau de la base ODYSSEO avant la reprise des améliorations d'Audy.
-- À exécuter AVANT de mettre en ligne le code fusionné (le formulaire et le tableau de bord
-- lisent ces colonnes). Sans effet sur l'ancien code : uniquement des AJOUTS, aucune donnée
-- existante modifiée ni supprimée. Tout passe ou rien ne passe (transaction). Rejouable sans risque.
--
-- Reprend ody53_offers_open, ody55 à ody59 et biz01, sans les valeurs propres à Audy : ni adresses
-- d'alerte, ni numérotation (Odysseo garde ses références aléatoires, donc pas de séquence
-- candidate_code_seq). Contrôles à la fin.

-- 1. Candidatures : nouvelles réponses du formulaire (toutes facultatives).
ALTER TABLE candidates
  ADD COLUMN IF NOT EXISTS "bacSeries"         text,
  ADD COLUMN IF NOT EXISTS "bacSeriesDetail"   text,
  ADD COLUMN IF NOT EXISTS "passportNumber"    text,
  ADD COLUMN IF NOT EXISTS "passportExpiry"    date,
  ADD COLUMN IF NOT EXISTS "passportScanUrl"   text,
  ADD COLUMN IF NOT EXISTS "transcriptsUrl"    text,
  ADD COLUMN IF NOT EXISTS "currentDegree"     text,
  ADD COLUMN IF NOT EXISTS "budgetBand"        text,
  ADD COLUMN IF NOT EXISTS "budgetFcfaMax"     integer,
  ADD COLUMN IF NOT EXISTS "startReadiness"    text,
  ADD COLUMN IF NOT EXISTS "payer"             text,
  ADD COLUMN IF NOT EXISTS "priceAcknowledged" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "seriousnessScore"  integer,
  ADD COLUMN IF NOT EXISTS "seriousnessBand"   text,
  ADD COLUMN IF NOT EXISTS "seriousnessDetail" jsonb,
  ADD COLUMN IF NOT EXISTS "filledBy"          text,
  ADD COLUMN IF NOT EXISTS "reportRecipients"  text,
  ADD COLUMN IF NOT EXISTS "reportLanguage"    text,
  ADD COLUMN IF NOT EXISTS "source"            text,
  ADD COLUMN IF NOT EXISTS "liveSessionId"     text;
CREATE INDEX IF NOT EXISTS candidates_band_idx ON candidates ("seriousnessBand", "createdAt");
CREATE INDEX IF NOT EXISTS "candidates_liveSessionId_idx" ON candidates ("liveSessionId");

-- 2. Lives TikTok.
CREATE TABLE IF NOT EXISTS live_sessions (
  id              text NOT NULL,
  title           varchar(80),
  "startedAt"     timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "endedAt"       timestamp(3),
  "startedByName" text,
  "endedByName"   text,
  "createdAt"     timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT live_sessions_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS "live_sessions_startedAt_idx" ON live_sessions ("startedAt");
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'candidates_liveSessionId_fkey') THEN
    ALTER TABLE candidates ADD CONSTRAINT "candidates_liveSessionId_fkey"
      FOREIGN KEY ("liveSessionId") REFERENCES live_sessions(id) ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

-- 3. Vidéos des kits de publication.
CREATE TABLE IF NOT EXISTS kit_videos (
  id            text NOT NULL,
  "kitId"       text NOT NULL,
  "blobUrl"     text NOT NULL,
  "fileName"    text NOT NULL,
  "fileSize"    integer NOT NULL,
  "contentType" text NOT NULL,
  position      integer NOT NULL DEFAULT 0,
  "createdAt"   timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT kit_videos_pkey PRIMARY KEY (id),
  CONSTRAINT "kit_videos_kitId_fkey" FOREIGN KEY ("kitId") REFERENCES kits(id) ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "kit_videos_kitId_idx" ON kit_videos ("kitId");

-- 4. Base d'offres (vide : le moteur garde le catalogue JSON tant qu'aucune offre n'est importée).
CREATE TABLE IF NOT EXISTS universities (
  id               serial NOT NULL,
  university_name  text NOT NULL,
  masked_name      text NOT NULL,
  city             text NOT NULL,
  city_fr          text,
  province         text,
  offers_count     integer DEFAULT 0,
  eligible_afrique boolean DEFAULT true,
  internal_note    text,
  CONSTRAINT universities_pkey PRIMARY KEY (id)
);
CREATE UNIQUE INDEX IF NOT EXISTS universities_university_name_key ON universities (university_name);

CREATE TABLE IF NOT EXISTS offers (
  id                        serial NOT NULL,
  source                    text NOT NULL,
  source_offer_id           text NOT NULL,
  source_product_id         text,
  ref                       text,
  university_id             integer,
  program_name              text NOT NULL,
  cycle                     text NOT NULL,
  teaching_language         text,
  duration_years            numeric(3,1),
  intake                    text NOT NULL,
  scholarship_type          text,
  tuition_original_rmb_year integer,
  tuition_after_rmb_year    integer,
  tuition_free              boolean,
  housing_options           text,
  housing_min_rmb_year      integer,
  housing_min_room          text,
  housing_is_estimate       boolean DEFAULT false,
  total_after_rmb_year      integer,
  total_after_fcfa_year     integer,
  age_min                   integer,
  age_max                   integer,
  deadline                  date,
  is_active                 boolean DEFAULT true,
  inactive_reason           text,
  internal_note             text,
  imported_at               timestamptz(6) DEFAULT CURRENT_TIMESTAMP,
  updated_at                timestamptz(6) DEFAULT CURRENT_TIMESTAMP,
  catalog_data              jsonb,
  CONSTRAINT offers_pkey PRIMARY KEY (id),
  CONSTRAINT offers_university_id_fkey FOREIGN KEY (university_id) REFERENCES universities(id) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT offers_cycle_check CHECK (cycle IN ('langue','preparatoire','bachelor','master','phd','mbbs','court'))
);
ALTER TABLE offers ADD COLUMN IF NOT EXISTS catalog_data jsonb;
CREATE UNIQUE INDEX IF NOT EXISTS offers_source_source_offer_id_key ON offers (source, source_offer_id);
CREATE INDEX IF NOT EXISTS offers_match_idx ON offers (cycle, is_active, deadline);

CREATE OR REPLACE VIEW offers_open AS
 SELECT o.id, o.source, o.source_offer_id, o.source_product_id, o.ref, o.university_id,
        o.program_name, o.cycle, o.teaching_language, o.duration_years, o.intake,
        o.scholarship_type, o.tuition_original_rmb_year, o.tuition_after_rmb_year, o.tuition_free,
        o.housing_options, o.housing_min_rmb_year, o.housing_min_room, o.housing_is_estimate,
        o.total_after_rmb_year, o.total_after_fcfa_year, o.age_min, o.age_max, o.deadline,
        o.is_active, o.inactive_reason, o.internal_note, o.imported_at, o.updated_at,
        u.masked_name AS masked_university, u.city, u.city_fr, u.province,
        o.deadline - CURRENT_DATE AS days_left,
        o.catalog_data
   FROM offers o
   JOIN universities u ON u.id = o.university_id
  WHERE o.is_active AND u.eligible_afrique AND (o.deadline IS NULL OR o.deadline >= CURRENT_DATE);

-- 5. Brouillons du formulaire (Abandons) et réponses courtes (Prospects).
CREATE TABLE IF NOT EXISTS intake_drafts (
  id             text NOT NULL,
  whatsapp       text NOT NULL,
  full_name      text,
  step           integer NOT NULL DEFAULT 1,
  data           jsonb NOT NULL DEFAULT '{}',
  locale         text NOT NULL DEFAULT 'fr',
  source         text,
  candidate_id   text,
  followed_up_at timestamptz,
  created_at     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT intake_drafts_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS intake_drafts_open_idx ON intake_drafts (candidate_id, updated_at);

CREATE TABLE IF NOT EXISTS prospects (
  id            text NOT NULL,
  full_name     text NOT NULL,
  whatsapp      text NOT NULL,
  country       text,
  target_level  text,
  field         text,
  reason        text NOT NULL,
  locale        text NOT NULL DEFAULT 'fr',
  source        text,
  status        text NOT NULL DEFAULT 'new',
  follow_up_at  timestamptz NOT NULL,
  contacted_at  timestamptz,
  contact_count integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT prospects_pkey PRIMARY KEY (id)
);
CREATE INDEX IF NOT EXISTS prospects_follow_idx ON prospects (status, follow_up_at);
CREATE INDEX IF NOT EXISTS prospects_whatsapp_idx ON prospects (whatsapp);

-- 6. Réglages et dossiers non lus. Aucun réglage inséré : le code a ses valeurs par défaut.
--    ON DELETE CASCADE : supprimer un dossier ou un membre retire ses marques de lecture.
CREATE TABLE IF NOT EXISTS app_settings (
  key        text NOT NULL,
  value      jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT app_settings_pkey PRIMARY KEY (key)
);
DO $$ BEGIN
  IF to_regclass('candidate_reads') IS NULL THEN
    CREATE TABLE candidate_reads (
      user_id      text NOT NULL,
      candidate_id text NOT NULL,
      read_at      timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT candidate_reads_pkey PRIMARY KEY (user_id, candidate_id),
      CONSTRAINT candidate_reads_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT candidate_reads_candidate_id_fkey FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE ON UPDATE CASCADE
    );
    -- Première exécution seulement : les dossiers déjà reçus partent « lus » (compteur à 0).
    INSERT INTO candidate_reads (user_id, candidate_id) SELECT u.id, c.id FROM users u CROSS JOIN candidates c;
  END IF;
END $$;

-- 7. Demandes Business : rubrique éteinte chez Odysseo, table vide pour garder un seul schéma.
CREATE SEQUENCE IF NOT EXISTS business_request_seq START WITH 1 MINVALUE 1;
CREATE TABLE IF NOT EXISTS business_requests (
  id            text NOT NULL,
  code          text NOT NULL,
  full_name     text NOT NULL,
  whatsapp      text NOT NULL,
  email         text,
  country       text NOT NULL,
  currency      text NOT NULL,
  profile       text NOT NULL,
  offer         text NOT NULL,
  products      text NOT NULL,
  budget_range  text NOT NULL,
  destination   text,
  needs_visa    text,
  nationality   text,
  visa_case     text,
  travel_period text,
  china_city    text,
  ecom_level    text,
  status        text NOT NULL DEFAULT 'new',
  notes         text,
  source        text,
  locale        text NOT NULL DEFAULT 'fr',
  created_at    timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT business_requests_pkey PRIMARY KEY (id)
);
CREATE UNIQUE INDEX IF NOT EXISTS business_requests_code_key ON business_requests (code);
CREATE INDEX IF NOT EXISTS business_requests_status_idx ON business_requests (status, created_at);

-- ===== lot1_abandons_compteurs.sql =====
-- Lot 1 (O5) · Suivi des relances d'abandons et compteurs du formulaire.
-- À exécuter AVANT de mettre en ligne le code du lot 1, sur la base de chaque marque concernée
-- (Odysseo, puis Audy si sa branche reprend ce code). Uniquement des ajouts, rejouable sans risque.
-- Prérequis Odysseo : odysseo_lot0_mise_a_niveau.sql.

ALTER TABLE intake_drafts
  ADD COLUMN IF NOT EXISTS followed_up_by  text,
  ADD COLUMN IF NOT EXISTS follow_up_count integer NOT NULL DEFAULT 0;

-- Un nombre par jour et par étape : aucune donnée personnelle.
CREATE TABLE IF NOT EXISTS form_counters (
  day   date NOT NULL,
  event text NOT NULL,
  count integer NOT NULL DEFAULT 0,
  CONSTRAINT form_counters_pkey PRIMARY KEY (day, event)
);

-- ===== lot2_references_courtes.sql =====
-- Lot 2 · Références de dossier courtes qui se suivent (ODY-1001, ODY-1002…). Base d'Odysseo.
-- Uniquement un AJOUT : un compteur. Aucun dossier modifié, les anciens codes restent valables. Rejouable
-- (un compteur déjà en place garde sa valeur). Le prochain numéro se change dans Paramètres.
-- Audy : ne rien faire, son compteur existe déjà (ody56_audy_numerotation_notifications.sql).
CREATE SEQUENCE IF NOT EXISTS candidate_code_seq START WITH 1001 MINVALUE 1;

-- ===== lot3_prospects_partenaires.sql =====
-- Lot 3 (O2) · Partenaire d'une réponse courte, repris quand la personne envoie son dossier complet.
-- Uniquement des AJOUTS : deux colonnes vides, un lien, un index. Rejouable. Les deux marques
-- (même code) : à exécuter AVANT de mettre cette version en ligne.
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS partner_id text;
ALTER TABLE prospects ADD COLUMN IF NOT EXISTS referral_code text;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'prospects_partner_id_fkey') THEN
    ALTER TABLE prospects ADD CONSTRAINT prospects_partner_id_fkey
      FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS prospects_partner_idx ON prospects (partner_id);

COMMIT;

-- Contrôle final : la colonne « resultat » doit afficher OK.
SELECT CASE WHEN c = 20 AND t = 11 AND d = 2 AND p = 2 AND s THEN 'OK' ELSE 'À VÉRIFIER : ne publiez pas' END AS resultat,
       c AS colonnes_dossiers_20, t AS tables_11, d AS colonnes_brouillons_2, p AS colonnes_prospects_2, s AS compteur_references
FROM (SELECT
  (SELECT count(*) FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'candidates' AND column_name IN
    ('bacSeries','bacSeriesDetail','passportNumber','passportExpiry','passportScanUrl','transcriptsUrl','currentDegree','budgetBand',
     'budgetFcfaMax','startReadiness','payer','priceAcknowledged','seriousnessScore','seriousnessBand','seriousnessDetail','filledBy',
     'reportRecipients','reportLanguage','source','liveSessionId')) AS c,
  (SELECT count(*) FROM information_schema.tables WHERE table_schema = current_schema() AND table_name IN
    ('live_sessions','kit_videos','universities','offers','offers_open','intake_drafts','prospects','app_settings','candidate_reads','business_requests','form_counters')) AS t,
  (SELECT count(*) FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'intake_drafts' AND column_name IN ('followed_up_by','follow_up_count')) AS d,
  (SELECT count(*) FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'prospects' AND column_name IN ('partner_id','referral_code')) AS p,
  to_regclass('candidate_code_seq') IS NOT NULL AS s) x;
