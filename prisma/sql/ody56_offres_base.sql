-- ODY-56 · Bloc 0 · Le moteur lit la base d'offres (marques audy ET odysseo).
-- Uniquement des AJOUTS : une colonne facultative, la vue recréée avec cette colonne en plus.
-- Aucune suppression, aucune donnée existante modifiée. Rejouable sans risque.

-- 1. Fiche complète des offres RK (filières, allocation, critères, score) : le format du
--    catalogue est conservé tel quel pour que le moteur PACK-02 les traite comme avant.
--    NULL pour les offres SCG (inchangées).
ALTER TABLE offers ADD COLUMN IF NOT EXISTS catalog_data jsonb;

-- 2. La vue des offres ouvertes expose cette colonne (ajoutée EN FIN de vue : aucune colonne
--    existante n'est retirée ni renommée, CREATE OR REPLACE l'accepte).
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

-- 3. Les 40 offres RK de septembre 2027 sont AJOUTÉES ensuite par un script (pas de SQL ici) :
--    source 'RK', intake '2027-09', ref d'origine (P-01, MA-11…) pour que les rapports existants
--    retrouvent leurs offres. Université créée si absente (nom réel côté équipe, nom masqué public).
--    Arrivent DÉSACTIVÉES (is_active = false) avec le motif visible dans la page Offres :
--      - « Bourse CSC/SGSC : à activer manuellement »  → P-12, MA-11, MA-15, MA-18, MA-19, MA-23, MA-26
--      - « À ne pas utiliser (note interne) »          → MA-12
--      - « À vérifier » / « Non éligible Afrique »      → les offres que le catalogue marquait ainsi
