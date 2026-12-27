-- Lot 2 · Références de dossier courtes qui se suivent (ODY-1001, ODY-1002…). Base d'Odysseo.
-- Uniquement un AJOUT : un compteur. Aucun dossier modifié, les anciens codes restent valables. Rejouable
-- (un compteur déjà en place garde sa valeur). Le prochain numéro se change dans Paramètres.
-- Audy : ne rien faire, son compteur existe déjà (ody56_audy_numerotation_notifications.sql).
CREATE SEQUENCE IF NOT EXISTS candidate_code_seq START WITH 1001 MINVALUE 1;
-- Contrôle : une ligne attendue.
SELECT last_value AS prochain_numero, is_called FROM candidate_code_seq;
