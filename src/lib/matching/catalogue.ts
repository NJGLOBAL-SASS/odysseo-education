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
import {
  ALT_BLOCKS, INDICATIVE_TARGET, OTHER_INTAKE, clearlyBetter, filterPool, indicativeBlock, intakeNotYetOpen, pickToDrop, referenceIntakes, type AltKind,
} from "./rules";
import { INTAKE_TO_RENTREE } from "../qualification";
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
/** Offres fermées : exemples pour une rentrée future (voir indicativeFor). */
let closedOffers: Offer[] = [];

export async function ensureCatalogue() {
  const db = await loadDbCatalogue();
  const next = db.offers.length ? db.offers : catalogue.offres;
  baseUpdatedAt = db.offers.length ? db.updatedAt : null;
  closedOffers = db.closed;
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

/** Comme getOffer, offres fermées comprises (exemples d'une rentrée future, équipe seulement). */
export function getReferenceOffer(ref: string) {
  return byRef.get(ref) ?? closedOffers.find((o) => o.ref === ref);
}

/** Toutes les offres du catalogue (équipe : choix des offres du rapport, PACK-10). */
export function listOffers() {
  return allOffers;
}

/** Offres soumises au moteur : celles de la base doivent laisser 10 jours pour monter le dossier (ODY-53 §7). */
function matchingPool(today: Date) {
  const day = today.toISOString().slice(0, 10);
  // Repli JSON (base muette) : une offre fermée ne doit pas revenir.
  return allOffers.filter((o) => (o.db ? (o.db.joursRestants ?? 999) >= 10 : !o.date_limite || o.date_limite >= day));
}

const lookup = (pool: Offer[]) => {
  const m = new Map(pool.map((o) => [o.ref, o]));
  return (ref: string) => m.get(ref);
};

/**
 * Une seule offre par université dans un rapport (ODY-53 §7 et §9.4) et, ODY-55 §6, une « sécurité »
 * jamais de premier rang ni hors budget. Les moteurs restent intacts : l'offre fautive sort du lot
 * et le moteur est relancé.
 */
function refinePicks<T extends { ref: string; role: string }>(pool: Offer[], budgetFcfaMax: number | null | undefined, run: (pool: Offer[]) => T[]): T[] {
  const find = lookup(pool);
  let current = pool;
  for (let i = 0; i < 8; i++) {
    const picks = run(current);
    const drop = pickToDrop(picks, find, universityKey, budgetFcfaMax);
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
  /** ODY-56 : au plus 2 offres d'une autre rentrée, nettement meilleures (bloc séparé). */
  alternative?: { kind: AltKind; title: string; text: string; stored: StoredRecommendation[] } | null;
  /** 27/12/2026 : rentrée future sans assez d'offres publiées : exemples d'une rentrée passée, à confirmer. */
  indicative?: { title: string; text: string; stored: StoredRecommendation[] } | null;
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
  const r = recommendOpen(input, locale, today);
  const indicative = indicativeFor(input, r, locale, today);
  return indicative ? { ...r, indicative } : r;
}

const CYCLE_OF_LEVEL: Record<string, string[]> = { language: ["langue"], licence: ["bachelor", "mbbs"], master: ["master"], doctorat: ["phd"] };

/**
 * Rentrée demandée encore lointaine et moins de 3 pistes : on complète avec les meilleures offres de la
 * dernière rentrée comparable, ouvertes ou fermées. Séparées des offres réelles et toujours étiquetées.
 */
function indicativeFor(input: CandidateForMatching, r: MatchingResult, locale: string, today: Date): MatchingResult["indicative"] {
  const target = INTAKE_TO_RENTREE[input.targetIntake ?? ""];
  if (!target || !intakeNotYetOpen(target, today)) return null;
  const level = niveauAccessible(input.targetLevel, input.highestDegree);
  const cycles = CYCLE_OF_LEVEL[level] ?? [];
  const shown = [...r.stored, ...(r.alternative?.stored ?? [])].filter((x) => cycles.includes(byRef.get(x.ref)?.cycle ?? ""));
  const missing = INDICATIVE_TARGET - shown.length;
  if (missing <= 0) return null;
  const usedRefs = new Set(shown.map((x) => x.ref));
  const usedUnis = new Set(shown.map((x) => universityKey(x.ref)));
  // Sans date : la fermeture de l'an dernier ne dit rien de la prochaine rentrée.
  const pool = [...allOffers, ...closedOffers]
    .filter((o) => cycles.includes(o.cycle) && o.publiable && !usedRefs.has(o.ref) && !usedUnis.has(universityKey(o.ref)))
    .map((o) => ({ ...o, date_limite: null, ...(o.db ? { db: { ...o.db, joursRestants: null } } : {}) }));
  for (const ref of referenceIntakes(target, pool.map((o) => o.rentree))) {
    const lot = filterPool(pool.filter((o) => o.rentree === ref), { budgetFcfaMax: input.budgetFcfaMax }, today);
    const stored = runEngines({ ...input, targetLevel: level }, lot, input.budgetFcfaMax, locale, today).stored.slice(0, missing);
    if (stored.length) return { ...indicativeBlock(target, ref), stored };
  }
  return null;
}

/** Offres réellement ouvertes : rentrée demandée, puis autre rentrée nettement meilleure. */
function recommendOpen(input: CandidateForMatching, locale: string, today: Date): MatchingResult {
  // ODY-53 §7 : niveau ramené à ce que permet le diplôme (BTS → Licence, jamais Master).
  const c = { ...input, targetLevel: niveauAccessible(input.targetLevel, input.highestDegree) };
  const main = runEngines(c, filterPool(matchingPool(today), input, today), input.budgetFcfaMax, locale, today);
  // ODY-56 · Bloc 1 : l'autre rentrée, mêmes filtres éliminatoires, gardée si nettement meilleure.
  const other = OTHER_INTAKE[input.targetIntake ?? ""];
  if (!other) return main;
  const alt = runEngines(c, filterPool(matchingPool(today), { ...input, targetIntake: other }, today), input.budgetFcfaMax, locale, today);
  const offersOf = (r: MatchingResult) => r.stored.map((x) => byRef.get(x.ref)).filter((o): o is Offer => Boolean(o));
  const keep = new Set(clearlyBetter(offersOf(main), offersOf(alt)).map((o) => o.ref));
  if (!keep.size) return main;
  const kind: AltKind = other === "september" ? "septembre" : "plus_tot";
  return { ...main, alternative: { kind, ...ALT_BLOCKS[kind], stored: alt.stored.filter((x) => keep.has(x.ref)) } };
}

/** Moteurs PACK-12 (langue / licence) ou PACK-02 (master / doctorat) sur un lot d'offres déjà filtré. */
function runEngines(
  c: CandidateForMatching,
  pool: Offer[],
  budgetFcfaMax: number | null | undefined,
  locale: string,
  today: Date,
): MatchingResult {
  const find = lookup(pool);
  const mars = profilMarsDepuisCandidature(c);
  if (mars) {
    try {
      let r!: MarsResult;
      refinePicks(pool, budgetFcfaMax, (p) => (r = recommanderMars(mars, p, today)).recommandations);
      return {
        cycle: mars.cycle_vise,
        stored: r.recommandations,
        offers: r.recommandations.map((x) =>
          toPublicRecommendation(find(x.ref)!, { ref: x.ref, role: x.role, ville: find(x.ref)!.ville, total: 0, filieres_correspondantes: [] }, locale),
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
    const recos = refinePicks(pool, budgetFcfaMax, (p) => recommander(p, profil));
    return {
      cycle: profil.cycle,
      stored: recos.map(({ ref, role }) => ({ ref, role })),
      offers: recos.map((r) => toPublicRecommendation(find(r.ref)!, r, locale)),
    };
  } catch (err) {
    console.error("[matching] échec :", err);
    return { cycle: profil.cycle, stored: [], offers: [] };
  }
}
