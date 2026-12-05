/**
 * ODY-55 §6 : règles du moteur appliquées AUTOUR des moteurs PACK-02 et PACK-12 (dont la logique,
 * portée des scripts de référence, ne change pas). Module pur, testé dans rules.test.ts.
 */
import { INTAKE_TO_RENTREE } from "@/lib/qualification";
import type { Offer } from "./types";

/** Taux du catalogue public (1 RMB ≈ 100 FCFA), voir src/lib/offers/public-catalogue.ts. */
const FCFA_PER_RMB = 100;
/** Marge tolérée au-dessus de la tranche de budget déclarée. */
export const BUDGET_TOLERANCE = 0.2;
/** Sans passeport : délai minimum avant la date limite pour monter le dossier. */
export const NO_PASSPORT_MIN_DAYS = 10;

export interface PoolRules {
  targetIntake?: string | null;
  passportStatus?: string | null;
  budgetFcfaMax?: number | null;
}

/** Coût annuel après bourse (scolarité + logement) en FCFA, null si inconnu. */
export function offerCostFcfa(o: Offer): number | null {
  if (o.db) return o.db.coutAnnuelFcfa ?? null;
  return o.cout_annuel_rmb != null ? o.cout_annuel_rmb * FCFA_PER_RMB : null;
}

export function daysLeft(o: Offer, today: Date): number | null {
  if (o.db?.joursRestants != null) return o.db.joursRestants;
  if (!o.date_limite) return null;
  const d = Date.parse(`${o.date_limite}T00:00:00Z`);
  if (Number.isNaN(d)) return null;
  const t = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((d - t) / 86_400_000);
}

/** Université de premier rang : jamais proposée en « sécurité ». */
export function isTopTier(o: Offer) {
  return o.arguments.some((a) => /premier rang|top-tier/i.test(a));
}

/** Rentrée demandée seulement · sans passeport, pas d'offre qui ferme sous 10 jours · budget + 20 % au plus. */
export function filterPool(pool: Offer[], r: PoolRules, today: Date): Offer[] {
  const rentree = r.targetIntake ? INTAKE_TO_RENTREE[r.targetIntake] : undefined;
  const max = r.budgetFcfaMax != null ? r.budgetFcfaMax * (1 + BUDGET_TOLERANCE) : null;
  return pool.filter((o) => {
    if (rentree && o.rentree !== rentree) return false;
    if (r.passportStatus && r.passportStatus !== "valid") {
      const left = daysLeft(o, today);
      if (left != null && left < NO_PASSPORT_MIN_DAYS) return false;
    }
    if (max != null) {
      const cost = offerCostFcfa(o);
      if (cost != null && cost > max) return false;
    }
    return true;
  });
}

/**
 * Offre à retirer du lot avant de relancer le moteur, ou null si le choix est correct :
 * deux offres de la même université, ou une « sécurité » de premier rang ou hors budget.
 */
export function pickToDrop(
  picks: { ref: string; role: string }[],
  byRef: (ref: string) => Offer | undefined,
  universityKey: (ref: string) => string | null | undefined,
  budgetFcfaMax: number | null | undefined,
): string | null {
  const seen = new Set<string>();
  for (const p of picks) {
    const k = universityKey(p.ref);
    if (k && seen.has(k)) return p.ref;
    if (k) seen.add(k);
  }
  const safe = picks.find((p) => p.role === "securite");
  const o = safe ? byRef(safe.ref) : undefined;
  if (safe && o) {
    if (isTopTier(o)) return safe.ref;
    const cost = offerCostFcfa(o);
    if (budgetFcfaMax != null && cost != null && cost > budgetFcfaMax) return safe.ref;
  }
  return null;
}
