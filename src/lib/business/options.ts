/**
 * Rubrique Business : valeurs du formulaire de demande et statuts du suivi (module pur,
 * utilisé par la page, l'API, le tableau de bord et les tests).
 */
export const FORMULAS = ["consultation", "premium", "product_search", "on_site", "turnkey", "visa", "unsure"] as const;
export type Formula = (typeof FORMULAS)[number];

export const FORMULA_LABEL: Record<Formula, string> = {
  consultation: "Consultation Business",
  premium: "Pack Premium",
  product_search: "Recherche de produits",
  on_site: "Accompagnement sur place en Chine",
  turnkey: "Achat et expédition clé en main",
  visa: "Procédure de visa d'affaires",
  unsure: "Je ne sais pas encore",
};

/** Pays de résidence proposés (spécification §4.3). */
export const RESIDENCES = ["Cameroun", "Gabon", "Côte d'Ivoire", "Sénégal", "Tchad", "Mali", "Guinée", "France", "Belgique", "Autre"] as const;

export const NEEDS_VISA = ["yes", "no", "unsure"] as const;
export const NEEDS_VISA_LABEL: Record<(typeof NEEDS_VISA)[number], string> = { yes: "Oui", no: "Non", unsure: "Je ne sais pas" };

export const RESALE_MARKETS = ["africa", "europe", "both"] as const;
export const RESALE_LABEL: Record<(typeof RESALE_MARKETS)[number], string> = {
  africa: "Afrique",
  europe: "France ou Europe",
  both: "Les deux",
};

export const BUDGETS = ["lt2", "2to5", "5to10", "gt10", "unknown"] as const;
export const BUDGET_LABEL: Record<(typeof BUDGETS)[number], string> = {
  lt2: "Moins de 2 M FCFA",
  "2to5": "2 à 5 M FCFA",
  "5to10": "5 à 10 M FCFA",
  gt10: "Plus de 10 M FCFA",
  unknown: "Je ne sais pas",
};

/** Période de voyage : « 2027-03 » (mois), « remote » (achat à distance) ou « undecided ». */
export const TRAVEL_REMOTE = "remote";
export const TRAVEL_UNDECIDED = "undecided";
const MONTHS_FR = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** Les 12 prochains mois, le mois en cours compris : [{ value: "2026-12", label: "décembre 2026" }, …]. */
export function travelMonths(from = new Date(), count = 12) {
  const out: { value: string; label: string }[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1));
    const m = d.getUTCMonth();
    out.push({ value: `${d.getUTCFullYear()}-${String(m + 1).padStart(2, "0")}`, label: `${MONTHS_FR[m]} ${d.getUTCFullYear()}` });
  }
  return out;
}

export function isTravelPeriod(v: string) {
  return v === TRAVEL_REMOTE || v === TRAVEL_UNDECIDED || /^20\d\d-(0[1-9]|1[0-2])$/.test(v);
}

export function travelLabel(v: string | null | undefined) {
  if (!v) return "—";
  if (v === TRAVEL_REMOTE) return "Achat à distance, sans voyage";
  if (v === TRAVEL_UNDECIDED) return "Pas encore décidé";
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  return m ? `${MONTHS_FR[Number(m[2]) - 1]} ${m[1]}` : v;
}

/** Statuts de suivi (tableau de bord). */
export const BIZ_STATUSES = [
  "new",
  "contacted",
  "consultation_paid",
  "premium",
  "visa_in_progress",
  "trip_booked",
  "purchase_in_progress",
  "done",
  "lost",
] as const;
export type BizStatus = (typeof BIZ_STATUSES)[number];
export const BIZ_STATUS_LABEL: Record<BizStatus, string> = {
  new: "Nouvelle",
  contacted: "Contactée",
  consultation_paid: "Consultation payée",
  premium: "Premium",
  visa_in_progress: "Visa en cours",
  trip_booked: "Voyage réservé",
  purchase_in_progress: "Achat en cours",
  done: "Terminée",
  lost: "Perdue",
};

/** Provenance (?src=bio, ?src=live, ?src=whatsapp, ou le cookie des liens suivis). */
export const BIZ_SOURCES = ["bio", "live", "whatsapp", "video"] as const;
export type BizSource = (typeof BIZ_SOURCES)[number];
export function parseBizSource(v: string | null | undefined): BizSource | null {
  const s = (v ?? "").trim().toLowerCase().replace(/-/g, "_");
  if (s === "bio" || s === "tiktok_bio") return "bio";
  if (s === "live" || s === "tiktok_live") return "live";
  if (s === "video" || s === "tiktok_video") return "video";
  if (s === "whatsapp" || s === "wa") return "whatsapp";
  return null;
}

/** Numéro de demande : BIZ-001, BIZ-002… (séquence distincte des dossiers étudiants AUD-xxx). */
export const formatBizCode = (n: number) => `BIZ-${String(n).padStart(3, "0")}`;

/** Message WhatsApp pré-rempli après l'envoi du formulaire. */
export function bizConfirmMessage(code: string, formula: Formula) {
  return `Bonjour Audy, je viens du site. Ma demande : ${code}, formule ${FORMULA_LABEL[formula]}.`;
}

/** Message WhatsApp du bloc Visa d'affaires. */
export function visaWhatsappMessage(country: string) {
  return `Bonjour Audy, je souhaite un visa d'affaires pour la Chine. Mon pays : ${country.trim()}.`;
}
