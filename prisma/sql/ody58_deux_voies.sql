-- 07/12/2026 · ODY-58 · Formulaire en deux voies : table des « réponses courtes » (prospects).
-- Uniquement un AJOUT : une nouvelle table. Aucune donnée existante modifiée. Rejouable sans risque.
CREATE TABLE IF NOT EXISTS prospects (
  id             text PRIMARY KEY,
  full_name      text NOT NULL,
  whatsapp       text NOT NULL,
  country        text,
  target_level   text,
  field          text,
  reason         text NOT NULL,                 -- noPassport | passportInProgress | browsing
  locale         text NOT NULL DEFAULT 'fr',
  source         text,
  status         text NOT NULL DEFAULT 'new',   -- new | contacted | ready | archived
  follow_up_at   timestamptz NOT NULL,
  contacted_at   timestamptz,
  contact_count  integer NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS prospects_follow_idx ON prospects (status, follow_up_at);
CREATE INDEX IF NOT EXISTS prospects_whatsapp_idx ON prospects (whatsapp);
