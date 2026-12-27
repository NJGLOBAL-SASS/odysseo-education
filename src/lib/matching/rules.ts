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

/* ─── ODY-56 · Bloc 1 : option « autre rentrée » ─────────────────────────────────────────── */

/** Rentrée proposée en option : mars → septembre 2027 ; septembre → mars 2027 (« prêt plus tôt »). */
export const OTHER_INTAKE: Record<string, string> = { march: "september", september: "march" };

/** Seuil « nettement meilleure » : coût annuel inférieur d'au moins 30 % à la meilleure offre principale. */
export const ALT_COST_RATIO = 0.7;
export const ALT_MAX = 2;

export const ALT_BLOCKS = {
  septembre: {
    title: "Option septembre 2027",
    text: "Partir en mars, c'est démarrer plus tôt. Attendre septembre peut vous donner une bourse plus complète. Vous pouvez aussi utiliser ces mois pour un semestre de chinois en Chine dès mars, puis entrer en septembre.",
  },
  plus_tot: { title: "Si vous êtes prêt plus tôt", text: "Ces offres de mars 2027 sont encore ouvertes." },
} as const;
export type AltKind = keyof typeof ALT_BLOCKS;

export const isTuitionFree = (o: Offer) => (o.db ? o.db.scolariteGratuite : o.scolarite_offerte_garantie) === true;

/**
 * Offres d'une autre rentrée retenues seulement si elles sont NETTEMENT meilleures que la meilleure
 * offre principale : scolarité offerte alors qu'aucune offre principale ne l'est, OU coût annuel
 * inférieur d'au moins 30 %. Au plus 2, dans l'ordre du moteur.
 */
export function clearlyBetter(main: Offer[], alts: Offer[], max = ALT_MAX): Offer[] {
  const anyMainFree = main.some(isTuitionFree);
  const costs = main.map(offerCostFcfa).filter((c): c is number => c != null);
  const bestCost = costs.length ? Math.min(...costs) : null;
  return alts
    .filter((a) => {
      if (isTuitionFree(a) && !anyMainFree) return true;
      const c = offerCostFcfa(a);
      return c != null && bestCost != null && c <= bestCost * ALT_COST_RATIO;
    })
    .slice(0, max);
}

/* ─── 27/12/2026 · Rentrée future pas encore ouverte : exemples à titre indicatif ─────────── */

/** Les universités publient leurs offres 5 à 6 mois avant la rentrée : au-delà, peu d'offres = pas encore ouvert. */
export const NOT_OPEN_MIN_DAYS = 150;
/** On complète jusqu'à 3 pistes (offres de la rentrée + autre rentrée + exemples). */
export const INDICATIVE_TARGET = 3;

export const intakeNotYetOpen = (rentree: string, today: Date) =>
  (Date.parse(`${rentree}-01T00:00:00Z`) - today.getTime()) / 86_400_000 > NOT_OPEN_MIN_DAYS;

/** Rentrées servant d'exemple pour `target` : même saison d'abord (mars 2028 → mars 2027), puis la plus récente. */
export function referenceIntakes(target: string, available: string[]): string[] {
  const season = target.slice(5);
  return [...new Set(available)]
    .filter((r) => r < target)
    .sort((a, b) => Number(b.slice(5) === season) - Number(a.slice(5) === season) || (a < b ? 1 : -1));
}

const MONTHS: Record<string, string> = { "03": "mars", "09": "septembre" };
export const rentreeFr = (r: string) => `${MONTHS[r.slice(5)] ?? r.slice(5)} ${r.slice(0, 4)}`;

export function indicativeBlock(target: string, reference: string) {
  return {
    title: `Exemples pour ${rentreeFr(target)} (offres pas encore toutes publiées)`,
    text: `Offres de la rentrée ${rentreeFr(reference)}, montrées à titre indicatif. Bourses, frais et dates de ${rentreeFr(target)} à confirmer dès leur publication. Ne pas les présenter comme ouvertes pour ${rentreeFr(target)}.`,
  };
}
