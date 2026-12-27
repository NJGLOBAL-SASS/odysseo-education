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
-- Contrôle : deux lignes attendues.
SELECT column_name FROM information_schema.columns WHERE table_name = 'prospects' AND column_name IN ('partner_id', 'referral_code');
