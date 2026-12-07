-- 07/12/2026 · ODY-59 · Langue du rapport (français ou anglais), choisie dans le formulaire.
-- Uniquement un AJOUT : une colonne facultative. Aucune donnée existante modifiée. Rejouable sans risque.
-- Les anciens dossiers gardent NULL : le code prend alors la langue du formulaire (colonne locale).
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS "reportLanguage" text;  -- 'fr' | 'en'
