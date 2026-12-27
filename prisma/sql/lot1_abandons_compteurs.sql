-- Lot 1 (O5) · Suivi des relances d'abandons et compteurs du formulaire.
-- À exécuter AVANT de mettre en ligne le code du lot 1, sur la base de chaque marque concernée
-- (Odysseo, puis Audy si sa branche reprend ce code). Uniquement des ajouts, rejouable sans risque.
-- Prérequis Odysseo : odysseo_lot0_mise_a_niveau.sql.
BEGIN;
SET LOCAL lock_timeout = '10s';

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

COMMIT;

-- Contrôle : doit renvoyer 2 colonnes et 1 table.
SELECT (SELECT count(*) FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = 'intake_drafts'
          AND column_name IN ('followed_up_by','follow_up_count')) AS colonnes,
       (SELECT count(*) FROM information_schema.tables WHERE table_schema = current_schema() AND table_name = 'form_counters') AS tables;
