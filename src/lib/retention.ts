/**
 * Durées de conservation des saisies qui ne deviennent pas un dossier (O4). Annoncées sur la page
 * Confidentialité et dans le formulaire, appliquées chaque jour par /api/cron/rapports.
 * Module pur (utilisable côté navigateur).
 */
/** Brouillons du formulaire : effacés après ce nombre de jours sans activité. */
export const DRAFT_RETENTION_DAYS = 60;
/** Réponses courtes (prospects) : effacées après ce nombre de mois sans contact. */
export const PROSPECT_RETENTION_MONTHS = 12;

export function draftRetentionLimit(now = new Date()) {
  return new Date(now.getTime() - DRAFT_RETENTION_DAYS * 86_400_000);
}

export function prospectRetentionLimit(now = new Date()) {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - PROSPECT_RETENTION_MONTHS);
  return d;
}
