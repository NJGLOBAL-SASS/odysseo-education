/**
 * Qualification du profil (PACK-01) : codes stockés et conversions, partagés par
 * le formulaire (client), l'API /api/candidatures (serveur) et le moteur du PACK-02.
 *
 * Correspondance avec les noms du PACK-01 / PACK-02 :
 *   formulaire / pack          → colonne Prisma (Candidate)
 *   filiereDiplome             → degreeField
 *   moyenneValeur, moyenneBareme → averageValue, averageScale
 *   moyenne_pct                → averagePct
 *   diplomesOriginaux          → originalDiplomas (true = Oui, false = Pas encore)
 *   anglaisCertificat, anglaisScore → englishCertificate, englishScore
 *   anglaisNiveau              → englishLevel (colonne existante)
 *   hsk                        → hskLevel (0 à 6)
 *   releveBancaire, releve_bancaire_usd_max → bankStatement, bankStatementUsdMax
 *   domaines[]                 → studyFields[]
 *   age                        → age (colonne existante, calculée à l'envoi)
 */

/** Domaines d'études souhaités (2 maximum). Codes utilisés par le PACK-02. */
export const DOMAIN_CODES = [
  "medecine",
  "ingenierie",
  "informatique",
  "commerce",
  "relations-droit",
  "langue-chinoise",
  "sciences",
  "agriculture-environnement",
  "architecture-design",
  "education-sport",
  "ne-sait-pas",
  "autre",
] as const;
export type DomainCode = (typeof DOMAIN_CODES)[number];
export const MAX_DOMAINS = 2;

export const AVERAGE_SCALES = ["20", "100", "4", "5", "unknown"] as const;
export type AverageScale = (typeof AVERAGE_SCALES)[number];
const SCALE_MAX: Record<Exclude<AverageScale, "unknown">, number> = { "20": 20, "100": 100, "4": 4, "5": 5 };
const SCALE_TO_PCT: Record<Exclude<AverageScale, "unknown">, number> = { "20": 5, "100": 1, "4": 25, "5": 20 };

export const ENGLISH_CERTIFICATES = ["ielts", "toefl", "duolingo", "studiedInEnglish", "none"] as const;
export type EnglishCertificate = (typeof ENGLISH_CERTIFICATES)[number];
export const SCORED_CERTIFICATES = ["ielts", "toefl", "duolingo"] as const;
type ScoredCertificate = (typeof SCORED_CERTIFICATES)[number];

/** Bornes des scores : IELTS 0-9 au pas de 0,5 ; TOEFL 0-120 ; Duolingo 10-160. */
export const ENGLISH_SCORE_RULES: Record<ScoredCertificate, { min: number; max: number; step: number }> = {
  ielts: { min: 0, max: 9, step: 0.5 },
  toefl: { min: 0, max: 120, step: 1 },
  duolingo: { min: 10, max: 160, step: 1 },
};

/** HSK : « HSK 1-2 » est stocké 2. */
export const HSK_LEVELS = ["0", "2", "3", "4", "5", "6"] as const;

export const BANK_STATEMENT_BANDS = ["lt2500", "2500-5000", "5000-10000", "gt10000", "unknown"] as const;
export type BankStatementBand = (typeof BANK_STATEMENT_BANDS)[number];
const BANK_USD_MAX: Record<BankStatementBand, number | null> = {
  lt2500: 0,
  "2500-5000": 2500,
  "5000-10000": 5000,
  gt10000: 10000,
  unknown: null,
};

/** « 13,5 » ou « 13.5 » → 13.5 ; vide ou invalide → null. */
export function parseDecimal(value: string | number | null | undefined): number | null {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const v = String(value ?? "").trim().replace(/\s/g, "").replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(v)) return null;
  return Number(v);
}

export function averageScaleMax(scale: string) {
  return scale in SCALE_MAX ? SCALE_MAX[scale as keyof typeof SCALE_MAX] : null;
}

/** Moyenne valide pour son barème (0 ≤ valeur ≤ max). */
export function isValidAverage(value: number | null, scale: string) {
  const max = averageScaleMax(scale);
  return value !== null && max !== null && value >= 0 && value <= max;
}

/** moyenne_pct : /20 → ×5 ; /4 → ×25 ; /5 → ×20 ; % → tel quel ; « Je ne sais pas » → null. Arrondi à 0,1. */
export function averageToPct(value: number | null, scale: string): number | null {
  if (!isValidAverage(value, scale)) return null;
  const factor = SCALE_TO_PCT[scale as keyof typeof SCALE_TO_PCT];
  return Math.round(value! * factor * 10) / 10;
}

/** Texte lisible pour l'équipe et les exports (« 13,5/20 », « 3,2/4 (GPA) »). */
export function averageDisplay(value: number | null, scale: string, locale = "fr") {
  if (scale === "unknown") return locale === "en" ? "Doesn't know" : "Ne sait pas";
  if (value === null) return "";
  const v = new Intl.NumberFormat(locale === "en" ? "en-GB" : "fr-FR", { maximumFractionDigits: 2 }).format(value);
  return scale === "100" ? `${v} %` : scale === "4" ? `${v}/4 (GPA)` : `${v}/${scale}`;
}

export function isScoredCertificate(cert: string): cert is ScoredCertificate {
  return (SCORED_CERTIFICATES as readonly string[]).includes(cert);
}

/** Score dans les bornes et au bon pas (ex. IELTS 6,5 accepté, 10 ou 6,3 refusés). */
export function isValidEnglishScore(cert: string, score: number | null) {
  if (!isScoredCertificate(cert) || score === null) return false;
  const { min, max, step } = ENGLISH_SCORE_RULES[cert];
  if (score < min || score > max) return false;
  const steps = (score - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

export function hskToInt(value: string): number | null {
  return (HSK_LEVELS as readonly string[]).includes(value) ? Number(value) : null;
}

export function bankStatementUsdMax(band: string): number | null {
  return band in BANK_USD_MAX ? BANK_USD_MAX[band as BankStatementBand] : null;
}

/**
 * Filière du diplôme obligatoire pour une Licence ou un Master (index 3 et 4 de la
 * liste des diplômes : rang degreeRank) ; jamais pour Bac / Probatoire.
 */
export const DEGREE_FIELD_REQUIRED_INDEXES = [3, 4];
/** Filière proposée (facultative) aussi pour BTS, Doctorat et Autre. */
export const DEGREE_FIELD_SHOWN_INDEXES = [2, 3, 4, 5, 6];

/**
 * Série du bac (ODY-52) : demandée à tout candidat qui a au moins le bac (index ≥ 1 de la liste
 * des diplômes, identique en FR et en EN), pour l'orienter dès l'analyse. Pour le Cameroun :
 * menu détaillé (codes ci-dessous, libellés dans intake.fields.bacSeries) ; pour les autres
 * pays : code « foreign » et la nature + spécialité du bac en texte libre (bacSeriesDetail).
 */
export const BAC_SERIES_FROM_DEGREE_INDEX = 1;
export const BAC_SERIES_MENU_COUNTRY = "Cameroun";
export const BAC_SERIES_GROUPS = {
  general: ["bac-a", "bac-c", "bac-d", "bac-e", "bac-ti"],
  technical: ["bac-tech-industrial", "bac-tech-commercial"],
  gce: ["gce-science", "gce-arts", "gce-commercial", "gce-technical"],
  other: ["other"],
} as const;
export const BAC_SERIES = [
  "bac-a", "bac-c", "bac-d", "bac-e", "bac-ti",
  "bac-tech-industrial", "bac-tech-commercial",
  "gce-science", "gce-arts", "gce-commercial", "gce-technical",
  "other", "foreign",
] as const;
export type BacSeries = (typeof BAC_SERIES)[number];
/** Précision obligatoire (série exacte) : bac technique, « Autre » et bac d'un autre pays ; facultative (matières) pour le GCE. */
export const BAC_DETAIL_REQUIRED: readonly string[] = ["bac-tech-industrial", "bac-tech-commercial", "other", "foreign"];
export const BAC_DETAIL_SHOWN: readonly string[] = [...BAC_DETAIL_REQUIRED, "gce-science", "gce-arts", "gce-commercial", "gce-technical"];

/** Série du bac demandée dès le bac (rang ≥ 1, voir degreeRank), sauf au BT qui n'est pas un bac. */
export function asksBacSeries(highestDegree: string | null | undefined) {
  return degreeRank(highestDegree) >= BAC_SERIES_FROM_DEGREE_INDEX && !isBT(highestDegree);
}
/** Diplôme au moins égal au bac (BT exclu : pas de série de bac à demander). */
export function hasBacOrAbove(highestDegree: string | null | undefined) {
  return asksBacSeries(highestDegree);
}
export function usesBacSeriesMenu(country: string) {
  return country === BAC_SERIES_MENU_COUNTRY;
}

/** Passeport (ODY-52) : numéro demandé quand le passeport est « Valide ». Lettres et chiffres, 5 à 15. */
export function normalizePassportNumber(v: string) {
  return String(v ?? "").toUpperCase().replace(/[\s-]/g, "");
}
export function isValidPassportNumber(v: string) {
  return /^[A-Z0-9]{5,15}$/.test(normalizePassportNumber(v));
}
/** « AAAA-MM-JJ » → date UTC ; invalide → null. */
export function parseIsoDate(v: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v ?? "")) return null;
  const d = new Date(`${v}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}
/** Expiration dans le futur (jour même refusé : le passeport doit encore servir). */
export function isFuturePassportExpiry(v: string, today = new Date()) {
  const d = parseIsoDate(v);
  return d !== null && d.getTime() > Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
}
/** Expire dans moins d'un an : la Chine demande en général 6 mois de validité après l'arrivée. */
export function passportExpiresSoon(v: string, today = new Date()) {
  const d = parseIsoDate(v);
  return d !== null && d.getTime() < Date.UTC(today.getFullYear() + 1, today.getMonth(), today.getDate());
}

/* ------------------------------------------------------------------------------------------
 * ODY-55 · Formulaire qualifiant
 * ---------------------------------------------------------------------------------------- */

/**
 * Rang d'un diplôme, quel que soit le libellé (nouvelle liste fermée ou ancienne liste, FR ou EN) :
 * 0 Probatoire (ancien) · 1 Bac, BT · 2 BTS, DUT, HND · 3 Licence · 4 Master · 5 Doctorat ·
 * 6 Autre (ancien) · -1 inconnu. Diplôme d'ingénieur : rang du Master (4), mais Master ou Doctorat visés. Les règles (filière, série du bac, niveau accessible) lisent ce rang,
 * jamais la position dans la liste : les anciens dossiers restent lisibles.
 */
export function degreeRank(label: string | null | undefined): number {
  const d = (label ?? "").trim().toLowerCase();
  if (!d) return -1;
  if (/^(probatoire|gce o)/.test(d)) return 0;
  if (/^(doctorat|phd)/.test(d)) return 5;
  if (/^master/.test(d) || isEngineer(d)) return 4;
  if (/^(licence|bachelor)/.test(d)) return 3;
  if (/^(bts|dut|hnd)/.test(d)) return 2;
  if (/^(bac|bt\b|gce a)/.test(d)) return 1;
  if (/^(autre|other)/.test(d)) return 6;
  return -1;
}

/** Diplôme d'ingénieur (ajouté le 2026-12-10, liste réduite aux diplômes qui ouvrent le supérieur en Chine). */
export function isEngineer(label: string | null | undefined) {
  return /^(dipl[oô]me d'ing[ée]nieur|ing[ée]nieur|engineering degree)/i.test((label ?? "").trim());
}

/** BT (brevet de technicien) : rang du bac, mais sans série de bac à demander. */
export function isBT(label: string | null | undefined) {
  return /^bt\b/i.test((label ?? "").trim());
}

/** Niveaux proposés selon le diplôme obtenu (ODY-55 §3). */
export const LEVELS_BY_DEGREE_RANK: Record<number, readonly string[]> = {
  1: ["language", "licence"],
  2: ["language", "licence"],
  3: ["master"],
  4: ["doctorat"],
  5: ["doctorat"],
};
export const ALL_LEVELS = ["language", "licence", "master", "doctorat"] as const;
export function allowedLevels(highestDegree: string | null | undefined): readonly string[] {
  if (isEngineer(highestDegree)) return ["master", "doctorat"];
  return LEVELS_BY_DEGREE_RANK[degreeRank(highestDegree)] ?? ALL_LEVELS;
}

/** Rentrées proposées (« Plus tard » retiré). Les anciennes valeurs restent lisibles. */
export const INTAKES = ["march", "september", "march2028"] as const;
/** Rentrée du formulaire → rentrée du catalogue (« 2027-03 »). */
export const INTAKE_TO_RENTREE: Record<string, string> = { march: "2027-03", september: "2027-09", march2028: "2028-03" };

/** Tranches de budget annuel (FCFA, coût après bourse : scolarité + logement). */
export const BUDGET_BANDS = ["lt1500", "1500-3000", "3000-5000", "gt5000"] as const;
export const BUDGET_BAND_FCFA: Record<string, { min: number; max: number | null }> = {
  lt1500: { min: 0, max: 1_500_000 },
  "1500-3000": { min: 1_500_000, max: 3_000_000 },
  "3000-5000": { min: 3_000_000, max: 5_000_000 },
  gt5000: { min: 5_000_000, max: null },
};
export function budgetFcfaMax(band: string | null | undefined): number | null {
  return band ? (BUDGET_BAND_FCFA[band]?.max ?? null) : null;
}
/** Le moteur (PACK-02) attend encore le mode de financement : déduit de la tranche de budget. */
export function fundingPlanFromBudget(band: string): string {
  return band === "lt1500" ? "scholarshipOnly" : band === "1500-3000" ? "familyPart" : "fullFunding";
}

/** Questions d'engagement (ODY-55 §2). */
export const START_READINESS = ["week", "month", "browsing"] as const;
export const PAYERS = ["self", "family", "unknown"] as const;
