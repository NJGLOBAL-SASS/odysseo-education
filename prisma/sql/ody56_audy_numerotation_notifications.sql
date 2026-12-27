-- ODY-56 · Blocs 2, 4 et 5 · Base AUDY uniquement (Odysseo garde ses références actuelles).
-- Uniquement des AJOUTS : un compteur, deux nouvelles tables. Aucune suppression, aucune
-- donnée existante modifiée (les 5 dossiers gardent leur code). Rejouable sans risque.

-- 1. Bloc 2 · Compteur des références AUD-098, AUD-099, AUD-100…
--    Une séquence Postgres : sûre même si deux étudiants envoient au même instant
--    (jamais « max + 1 »). Le prochain numéro distribué est 98.
CREATE SEQUENCE IF NOT EXISTS candidate_code_seq START WITH 98 MINVALUE 1;

-- 2. Paramètres réglables depuis la page Paramètres (une ligne par réglage).
--    Bloc 2 : point de départ des références. Bloc 4 : destinataires des alertes.
CREATE TABLE IF NOT EXISTS app_settings (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
INSERT INTO app_settings (key, value) VALUES
  ('candidate_code_start', '98'),
  ('alert_emails', '["audreyngangsop10@gmail.com", "jkuate1@gmail.com"]'),
  ('alert_push_user_ids', '[]')   -- rempli dans Paramètres (comptes d'Audrey et du fondateur)
ON CONFLICT (key) DO NOTHING;

-- 3. Bloc 5 · Dossiers ouverts par chaque membre (compteur de non-lus, comme WhatsApp).
--    « Non lu » = aucune ligne pour ce membre et ce dossier.
CREATE TABLE IF NOT EXISTS candidate_reads (
  user_id       text NOT NULL REFERENCES users(id),
  candidate_id  text NOT NULL REFERENCES candidates(id),
  read_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, candidate_id)
);

-- 4. Point de départ : les 5 dossiers déjà reçus sont marqués « lus » pour chaque membre,
--    pour que le compteur démarre à 0 (ajout dans la nouvelle table seulement).
INSERT INTO candidate_reads (user_id, candidate_id)
SELECT u.id, c.id FROM users u CROSS JOIN candidates c
ON CONFLICT DO NOTHING;
