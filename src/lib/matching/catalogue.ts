/**
 * Catalogue d'offres et calcul des recommandations, CÔTÉ SERVEUR uniquement (PACK-02).
 * Le JSON contient les scores et les critères internes : il ne doit jamais être
 * importé par un composant client. Seul toPublicRecommendation() sort du serveur.
 */
import "server-only";

import catalogueJson from "../../../data/offres/offres_2027.json";
import { niveauAccessible, profilDepuisCandidature, profilMarsDepuisCandidature, type CandidateForMatching } from "./profil";
import { toPublicRecommendation } from "./public-offer";
import { recommander } from "./recommander";
import { recommanderMars, type MarsResult } from "./recommanderMars";
import { setDbInternalOffers, universityKey } from "./internes";
import { filterPool, pickToDrop } from "./rules";
import { loadDbCatalogue } from "../offers/db-offers";
import type { Offer, OfferCatalogue, PublicRecommendation, StoredRecommendation } from "./types";

const catalogue = catalogueJson as unknown as OfferCatalogue;

/** Version du fichier d'offres (repli uniquement, si la base ne répond pas). */
export const CATALOGUE_VERSION = catalogue.meta.version;

/**
 * ODY-56 · Bloc 0 : le moteur lit la BASE d'offres (vue offers_open : offres de mars + offres RK
 * de septembre migrées). Le fichier JSON ne sert plus que de repli si la base ne répond pas, et
 * pour retrouver une offre citée par un ancien rapport (getOffer).
 * Les fonctions restent synchrones : chaque point d'entrée serveur appelle d'abord `await ensureCatalogue()`.
 */
let allOffers: Offer[] = catalogue.offres;
let byRef = new Map<string, Offer>(allOffers.map((o) => [o.ref, o]));
let baseUpdatedAt: string | null = null;

export async function ensureCatalogue() {
  const db = await loadDbCatalogue();
  const next = db.offers.length ? db.offers : catalogue.offres;
  baseUpdatedAt = db.offers.length ? db.updatedAt : null;
  if (allOffers.length === next.length && next.every((o, i) => allOffers[i] === o)) return;
  allOffers = next;
  byRef = new Map([...catalogue.offres, ...next].map((o) => [o.ref, o]));
  setDbInternalOffers(db.internal);
}

/** Libellé enregistré avec le dossier : « Base d'offres · mise à jour le 06/12/2026 ». */
export function catalogueLabel() {
  if (!baseUpdatedAt) return `Catalogue ${CATALOGUE_VERSION}`;
  const [y, m, d] = baseUpdatedAt.split("-");
  return `Base d'offres · mise à jour le ${d}/${m}/${y}`;
}

export function getOffer(ref: string) {
  return byRef.get(ref);
}

/** Toutes les offres du catalogue (équipe : choix des offres du rapport, PACK-10). */
export function listOffers() {
  return allOffers;
}

/** Offres soumises au moteur : celles de la base doivent laisser 10 jours pour monter le dossier (ODY-53 §7). */
function matchingPool() {
  return allOffers.filter((o) => !o.db || (o.db.joursRestants ?? 999) >= 10);
}

/**
 * Une seule offre par université dans un rapport (ODY-53 §7 et §9.4) et, ODY-55 §6, une « sécurité »
 * jamais de premier rang ni hors budget. Les moteurs restent intacts : l'offre fautive sort du lot
 * et le moteur est relancé.
 */
function refinePicks<T extends { ref: string; role: string }>(pool: Offer[], budgetFcfaMax: number | null | undefined, run: (pool: Offer[]) => T[]): T[] {
  let current = pool;
  for (let i = 0; i < 8; i++) {
    const picks = run(current);
    const drop = pickToDrop(picks, (ref) => byRef.get(ref), universityKey, budgetFcfaMax);
    if (!drop) return picks;
    current = current.filter((o) => o.ref !== drop);
  }
  return run(current);
}

export interface MatchingResult {
  /** Moteur utilisé : PACK-02 (master / phd), PACK-12 (langue / licence) ; null si aucun. */
  cycle: "master" | "phd" | "langue" | "licence" | null;
  stored: StoredRecommendation[];
  offers: PublicRecommendation[];
  /** PACK-12 : Bachelor proposé en plus à un profil Langue qui a le bac. */
  proposerBachelor?: string | null;
  /** PACK-12 : Licence impossible, offres de langue proposées à la place. */
  repliLangue?: boolean;
}

/** Version du moteur enregistrée avec le brouillon de rapport. */
export function moteurVersionFor(cycle: MatchingResult["cycle"]) {
  return cycle === "langue" || cycle === "licence" ? "mars-2027.1" : "pack02-1";
}

/**
 * Recommandations d'un dossier. Ne lève jamais (en cas d'erreur : aucune offre).
 * `today` : date du jour (paramètre pour les tests et le recalcul d'un rapport).
 */
export function recommendForCandidate(input: CandidateForMatching, locale = "fr", today: Date = new Date()): MatchingResult {
  // ODY-53 §7 : niveau ramené à ce que permet le diplôme (BTS → Licence, jamais Master).
  const c = { ...input, targetLevel: niveauAccessible(input.targetLevel, input.highestDegree) };
  // ODY-55 §6 : rentrée demandée, passeport, budget (avant les moteurs, qui ne changent pas).
  const pool = filterPool(matchingPool(), input, today);
  const mars = profilMarsDepuisCandidature(c);
  if (mars) {
    try {
      let r!: MarsResult;
      refinePicks(pool, input.budgetFcfaMax, (p) => (r = recommanderMars(mars, p, today)).recommandations);
      return {
        cycle: mars.cycle_vise,
        stored: r.recommandations,
        offers: r.recommandations.map((x) =>
          toPublicRecommendation(byRef.get(x.ref)!, { ref: x.ref, role: x.role, ville: byRef.get(x.ref)!.ville, total: 0, filieres_correspondantes: [] }, locale),
        ),
        proposerBachelor: r.proposer_bachelor,
        repliLangue: r.repli_langue,
      };
    } catch (err) {
      console.error("[matching] échec (mars) :", err);
      return { cycle: mars.cycle_vise, stored: [], offers: [] };
    }
  }
  const profil = profilDepuisCandidature(c);
  if (!profil) return { cycle: null, stored: [], offers: [] };
  try {
    const recos = refinePicks(pool, input.budgetFcfaMax, (p) => recommander(p, profil));
    return {
      cycle: profil.cycle,
      stored: recos.map(({ ref, role }) => ({ ref, role })),
      offers: recos.map((r) => toPublicRecommendation(byRef.get(r.ref)!, r, locale)),
    };
  } catch (err) {
    console.error("[matching] échec :", err);
    return { cycle: profil.cycle, stored: [], offers: [] };
  }
}
