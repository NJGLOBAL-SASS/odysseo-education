-- 06/12/2026 · Destinataires du rapport d'analyse.
-- Uniquement des AJOUTS : deux colonnes facultatives. Aucune donnée existante modifiée.
-- Les anciens dossiers gardent NULL : le code en déduit les destinataires (src/lib/report/recipients.ts).
-- Rejouable sans risque.
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "filledBy" text;          -- 'student' | 'parent'
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "reportRecipients" text;  -- 'student' | 'parent' | 'both'
