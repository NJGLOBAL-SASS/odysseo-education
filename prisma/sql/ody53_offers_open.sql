-- ODY-53 · Compléments que Prisma ne sait pas décrire (à exécuter après prisma db push).
-- Rejouable sans risque. Aucune suppression.
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'offers_cycle_check') THEN
    ALTER TABLE offers ADD CONSTRAINT offers_cycle_check
      CHECK (cycle IN ('langue','preparatoire','bachelor','master','phd','mbbs','court'));
  END IF;
END $$;

CREATE OR REPLACE VIEW offers_open AS
SELECT o.*, u.masked_name AS masked_university, u.city, u.city_fr, u.province,
       (o.deadline - current_date) AS days_left
FROM offers o JOIN universities u ON u.id = o.university_id
WHERE o.is_active AND u.eligible_afrique
  AND (o.deadline IS NULL OR o.deadline >= current_date);
