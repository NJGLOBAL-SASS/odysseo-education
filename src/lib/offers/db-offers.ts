/**
 * ODY-53 · Offres de la base (vue offers_open), CÔTÉ SERVEUR uniquement.
 *
 * Les offres importées par scripts/import-offers.ts sont converties au format du catalogue JSON
 * (type Offer) pour que l'analyse, les rapports et /offres les traitent comme les autres.
 * Le nom réel de l'université ne sort jamais d'ici, sauf vers getInternalOffer() (équipe).
 *
 * Lecture mise en cache 5 minutes. Si la base n'a pas (encore) ces tables ou ne répond pas,
 * le catalogue reste celui du JSON : le site ne casse pas.
 */
import "server-only";

import { prisma } from "@/lib/prisma";
import { formatPrix } from "@/brand/price";
import type { InternalOffer } from "@/lib/matching/internes";
import type { Cycle, Offer, OfferScore } from "@/lib/matching/types";
import { insteadOf } from "@/lib/matching/offer-text";
import { groupByRef } from "./group-by-ref";
import { familleDuProgramme } from "./program-family";

interface Row {
  id: number;
  ref: string | null;
  source_offer_id: string;
  university_name: string;
  internal_note: string | null;
  masked_university: string;
  program_name: string;
  cycle: string;
  teaching_language: string | null;
  duration_years: number | null;
  intake: string;
  tuition_original_rmb_year: number | null;
  tuition_after_rmb_year: number | null;
  tuition_free: boolean | null;
  housing_min_rmb_year: number | null;
  housing_is_estimate: boolean | null;
  total_after_rmb_year: number | null;
  total_after_fcfa_year: number | null;
  age_min: number | null;
  age_max: number | null;
  deadline: string | null;
  days_left: number | null;
  city: string;
  city_fr: string | null;
  province: string | null;
  /** ODY-56 : fiche complète au format du catalogue (offres RK), null pour les autres. */
  catalog_data: Offer | null;
  updated: string | null;
}

export interface DbCatalogue {
  offers: Offer[];
  /** Offres dont la date limite est passée : exemples pour une rentrée future, jamais proposées comme ouvertes. */
  closed: Offer[];
  /** Date de la dernière mise à jour de la base d'offres (AAAA-MM-JJ), null si inconnue. */
  updatedAt: string | null;
  internal: Map<string, InternalOffer & { universityKey: string }>;
}

const CYCLES = new Set<Cycle>(["langue", "preparatoire", "bachelor", "master", "phd", "mbbs"]);
const LANGUES: Record<string, string> = { chinois: "Chinois", anglais: "Anglais", bilingue: "Bilingue (chinois et anglais)" };
const rmb = (n: number) => `${n.toLocaleString("fr-FR").replace(/[  ]/g, " ")} RMB/an`;

/** Référence affichée : celle attribuée par l'équipe, sinon « C-007 » (id de la base). */
export const dbOfferRef = (id: number, ref?: string | null) => ref?.trim() || `C-${String(id).padStart(3, "0")}`;

function duree(y: number | null) {
  if (y == null) return null;
  const s = String(y).replace(".", ",");
  return `${s} ${y > 1 ? "ans" : "an"}`;
}

/** Valeur dans le moteur : scolarité offerte → or ; coût annuel ≤ 10 000 RMB → argent ; sinon bronze. */
function score(r: Row): OfferScore {
  if (r.tuition_free) return "or";
  return (r.total_after_rmb_year ?? Infinity) <= 10_000 ? "argent" : "bronze";
}

export function rowToOffer(r: Row): Offer {
  // ODY-56 : offre migrée du catalogue (RK) : fiche d'origine, sans rien perdre (filières, allocation, critères).
  if (r.catalog_data) {
    const c = r.catalog_data;
    return {
      ...c,
      // La date de la base fait foi (celle qui ferme l'offre dans offers_open).
      date_limite: r.deadline ?? c.date_limite,
      statut: "active",
      publiable: true,
      db: {
        id: r.id,
        sourceOfferId: r.source_offer_id,
        coutAnnuelFcfa: r.total_after_fcfa_year,
        scolariteGratuite: Boolean(r.tuition_free ?? c.scolarite_offerte_garantie),
        langueEnseignement: r.teaching_language,
        nomMasque: c.nom_public,
        joursRestants: r.days_left,
      },
    };
  }
  const cycle = r.cycle as Cycle;
  const ref = dbOfferRef(r.id, r.ref);
  // Nom de ville comme dans le catalogue JSON (« Beijing », pas « Pékin ») : un seul choix dans le filtre.
  const ville = r.city || r.city_fr || "";
  const familles = familleDuProgramme(r.program_name, r.cycle);
  const langue = r.teaching_language ?? "";
  // Scolarité d'origine à côté du montant après bourse.
  const apres = r.tuition_free ? 0 : r.tuition_after_rmb_year;
  const origine = insteadOf(r.tuition_original_rmb_year, apres);
  const bourse = r.tuition_free
    ? `Frais de scolarité offerts${origine}`
    : r.tuition_after_rmb_year != null
      ? `Scolarité après bourse : ${rmb(r.tuition_after_rmb_year)}${origine}`
      : null;
  const logement =
    r.housing_min_rmb_year == null
      ? null
      : r.housing_min_rmb_year === 0
        ? "Logement offert"
        : `Logement dès ${rmb(r.housing_min_rmb_year)}${r.housing_is_estimate ? " (estimation)" : ""}`;
  const cout = r.total_after_fcfa_year != null ? `Coût annuel estimé : ${formatPrix(r.total_after_fcfa_year)}` : null;
  // Diplôme enseigné en chinois : HSK exigé (règle ODY-53 §7). Langue et préparatoire : non.
  const hskMin = langue === "chinois" && !["langue", "preparatoire"].includes(cycle) ? 1 : undefined;

  return {
    ref,
    cycle,
    ville,
    province: r.province ?? "",
    nom_public: r.masked_university,
    lieu_affiche: r.province ? `${ville} (${r.province})` : ville,
    rentree: r.intake,
    date_limite: r.deadline,
    langue: LANGUES[langue] ?? langue,
    duree: duree(r.duration_years),
    bourse_texte: bourse,
    allocation_texte: null,
    logement_texte: logement,
    conditions_texte: r.age_min != null && r.age_max != null ? `Âge : ${r.age_min} à ${r.age_max} ans` : null,
    arguments: [r.program_name, bourse, cout].filter((x): x is string => Boolean(x)),
    allocation_min_rmb_mois: 0,
    allocation_max_rmb_mois: 0,
    logement_resume: logement,
    scolarite_offerte_garantie: Boolean(r.tuition_free),
    score: score(r),
    potentiel_or: false,
    familles,
    filieres: [{ nom: r.program_name, famille: familles[0] ?? "", langue: langue === "chinois" ? "chinois" : "anglais" }],
    criteres: {
      ...(r.age_min != null ? { age_min: r.age_min } : {}),
      ...(r.age_max != null ? { age_max: r.age_max } : {}),
      ...(hskMin ? { hsk_min: hskMin } : {}),
    },
    statut: "active",
    publiable: true,
    // Coût inconnu : très élevé, pour ne jamais passer pour « gratuit » dans le moteur.
    cout_annuel_rmb: r.total_after_rmb_year ?? 999_999,
    scolarite_origine_rmb_an: r.tuition_original_rmb_year,
    scolarite_apres_rmb_an: apres,
    frais_langue_rmb: null,
    frais_candidature_rmb: null,
    db: {
      id: r.id,
      sourceOfferId: r.source_offer_id,
      coutAnnuelFcfa: r.total_after_fcfa_year,
      scolariteGratuite: Boolean(r.tuition_free),
      langueEnseignement: r.teaching_language,
      nomMasque: r.masked_university,
      joursRestants: r.days_left,
    },
  };
}

async function fetchCatalogue(): Promise<DbCatalogue> {
  const rows = await readRows("offers_open o JOIN universities u ON u.id = o.university_id");
  // Mêmes colonnes que la vue, pour les offres fermées par la date seulement (pas celles retirées par l'équipe).
  const past = await readRows(
    `(SELECT x.*, y.masked_name AS masked_university, y.city, y.city_fr, y.province, x.deadline - current_date AS days_left
        FROM offers x JOIN universities y ON y.id = x.university_id
       WHERE x.is_active AND y.eligible_afrique AND x.deadline < current_date) o JOIN universities u ON u.id = o.university_id`,
  ).catch((err) => (console.error("[offres] offres fermées illisibles :", err instanceof Error ? err.message : err), [] as Row[]));
  const internal: DbCatalogue["internal"] = new Map();
  const closed = toOffers(past, internal);
  // Les offres ouvertes ensuite : elles gardent la main sur une référence présente des deux côtés.
  const offers = toOffers(rows, internal);
  const open = new Set(offers.map((o) => o.ref));
  return { offers, closed: closed.filter((o) => !open.has(o.ref)), internal, updatedAt: rows[0]?.updated ?? null };
}

const readRows = (from: string) =>
  prisma.$queryRawUnsafe<Row[]>(`
    SELECT o.id, o.ref, o.source_offer_id, u.university_name, o.internal_note, o.masked_university,
           o.program_name, o.cycle, o.teaching_language, o.duration_years::float8 AS duration_years, o.intake,
           o.tuition_original_rmb_year, o.tuition_after_rmb_year, o.tuition_free, o.housing_min_rmb_year, o.housing_is_estimate,
           o.total_after_rmb_year, o.total_after_fcfa_year, o.age_min, o.age_max,
           to_char(o.deadline, 'YYYY-MM-DD') AS deadline, o.days_left::int AS days_left,
           o.city, o.city_fr, o.province, o.catalog_data,
           to_char(max(o.updated_at) OVER (), 'YYYY-MM-DD') AS updated
    FROM ${from}
    -- ODY-56 : une note ou un motif « à ne pas utiliser » écarte l'offre, même active.
    WHERE coalesce(o.internal_note, '') !~* 'ne pas utiliser' AND coalesce(o.inactive_reason, '') !~* 'ne pas utiliser'
    ORDER BY o.deadline NULLS LAST, o.id`);

function toOffers(rows: Row[], internal: DbCatalogue["internal"]): Offer[] {
  const read: { offer: Offer; program: string }[] = [];
  for (const r of rows) {
    if (!CYCLES.has(r.cycle as Cycle)) continue; // « court » (camps) : jamais proposé
    const o = rowToOffer(r);
    read.push({ offer: o, program: r.program_name });
    internal.set(o.ref, {
      ref: o.ref,
      universite: r.university_name,
      partenaire: "",
      classement_selon_partenaire: null,
      note_interne: r.internal_note,
      universityKey: r.university_name.trim().toLowerCase(),
    });
  }
  return groupByRef(read);
}

const TTL_MS = 5 * 60_000;
const EMPTY: DbCatalogue = { offers: [], closed: [], internal: new Map(), updatedAt: null };
let cache: { at: number; ttl: number; value: Promise<DbCatalogue> } | null = null;

/** Offres ouvertes de la base (cache 5 min ; en cas d'erreur : aucune, nouvel essai après 30 s). */
export function loadDbCatalogue(): Promise<DbCatalogue> {
  const now = Date.now();
  if (cache && now - cache.at < cache.ttl) return cache.value;
  const entry = { at: now, ttl: TTL_MS, value: Promise.resolve(EMPTY) };
  entry.value = fetchCatalogue().catch((err) => {
    console.error("[offres] lecture de la base impossible, catalogue JSON seul :", err instanceof Error ? err.message : err);
    entry.ttl = 30_000;
    return EMPTY;
  });
  cache = entry;
  return entry.value;
}

/** À appeler après une modification par l'équipe (activer, désactiver, note). */
export function invalidateDbCatalogue() {
  cache = null;
}
