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
import { loadDbCatalogue } from "../offers/db-offers";
import type { Offer, OfferCatalogue, PublicRecommendation, StoredRecommendation } from "./types";

const catalogue = catalogueJson as unknown as OfferCatalogue;

/** Version du catalogue enregistrée avec le dossier (meta.version). */
export const MOTEUR_VERSION = catalogue.meta.version;
export const CATALOGUE_VERSION = catalogue.meta.version;

/**
 * ODY-53 : catalogue = offres du JSON + offres ouvertes de la base (vue offers_open).
 * Les fonctions restent synchrones : chaque point d'entrée serveur (page, route API) appelle
 * d'abord `await ensureCatalogue()`. Sans cet appel, seul le JSON est vu (jamais d'erreur).
 */
let allOffers: Offer[] = catalogue.offres;
let byRef = new Map<string, Offer>(allOffers.map((o) => [o.ref, o]));

export async function ensureCatalogue() {
  const db = await loadDbCatalogue();
  if (allOffers.length === catalogue.offres.length + db.offers.length && db.offers.every((o) => byRef.get(o.ref) === o)) return;
  allOffers = [...catalogue.offres, ...db.offers];
  byRef = new Map(allOffers.map((o) => [o.ref, o]));
  setDbInternalOffers(db.internal);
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
 * Une seule offre par université dans un rapport (ODY-53 §7 et §9.4). Les moteurs restent
 * intacts : si deux offres choisies sont de la même université, la seconde sort du lot et le
 * moteur est relancé.
 */
function onePerUniversity<T extends { ref: string }>(pool: Offer[], run: (pool: Offer[]) => T[]): T[] {
  let current = pool;
  for (let i = 0; i < 8; i++) {
    const picks = run(current);
    const seen = new Set<string>();
    const dup = picks.find((p) => {
      const k = universityKey(p.ref);
      if (!k) return false;
      if (seen.has(k)) return true;
      seen.add(k);
      return false;
    });
    if (!dup) return picks;
    current = current.filter((o) => o.ref !== dup.ref);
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
  const mars = profilMarsDepuisCandidature(c);
  if (mars) {
    try {
      let r!: MarsResult;
      onePerUniversity(matchingPool(), (pool) => (r = recommanderMars(mars, pool, today)).recommandations);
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
    const recos = onePerUniversity(matchingPool(), (pool) => recommander(pool, profil));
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
