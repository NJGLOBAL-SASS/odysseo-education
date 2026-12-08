/**
 * Rubrique Business : valeurs du formulaire de demande et statuts du suivi (module pur,
 * utilisé par la page, l'API, le tableau de bord et les tests).
 */
import type { Currency } from "@/brand/audy/business";

/** Offres (clé = valeur de ?offre= et du champ « Offre »). */
export const OFFERS = [
  "consultation",
  "product_search",
  "audit",
  "premium",
  "equipment_study",
  "turnkey",
  "on_site",
  "immersion",
  "visa",
  "groupage",
  "install_china",
  "hong_kong",
  "ecommerce",
  "unsure",
] as const;
export type Offer = (typeof OFFERS)[number];

export const OFFER_LABEL: Record<Offer, string> = {
  consultation: "Consultation",
  product_search: "Recherche de produits",
  audit: "Audit fournisseur",
  premium: "Pack Premium",
  equipment_study: "Étude de projet d'équipement",
  turnkey: "Achat et expédition clé en main",
  on_site: "Accompagnement sur place en Chine",
  immersion: "Immersion Chine 7 jours",
  visa: "Visa d'affaires",
  groupage: "Groupage et expédition",
  install_china: "Pack Installation Chine",
  hong_kong: "Pack Société Hong Kong",
  ecommerce: "Accompagnement e-commerce",
  unsure: "Je ne sais pas encore",
};

export const isOffer = (v: string | null | undefined): v is Offer => !!v && (OFFERS as readonly string[]).includes(v);

/** Les cinq profils de clients (cartes de la page, champ « Profil » du formulaire). */
export const PROFILES = ["trader_africa", "diaspora_invest", "diaspora_sell", "explorer", "ecommerce", "other"] as const;
export type Profile = (typeof PROFILES)[number];
export const PROFILE_LABEL: Record<Profile, string> = {
  trader_africa: "Commerçant ou PME en Afrique",
  diaspora_invest: "Diaspora qui investit au pays",
  diaspora_sell: "Diaspora qui vend en Europe ou au Canada",
  explorer: "Entrepreneur qui veut voir la Chine ou s'y installer",
  ecommerce: "Porteur de projet e-commerce",
  other: "Autre",
};
/** Profils proposés dans le formulaire (spécification §8). */
export const FORM_PROFILES = ["trader_africa", "diaspora_invest", "diaspora_sell", "explorer", "ecommerce", "other"] as const;

export const NEEDS_VISA = ["yes", "no", "unsure"] as const;
export const NEEDS_VISA_LABEL: Record<(typeof NEEDS_VISA)[number], string> = { yes: "Oui", no: "Non", unsure: "Je ne sais pas" };

/** Tranches de budget, bornes dans chaque devise ; la 1re est sous le minimum d'achat clé en main. */
export const BUDGETS = ["below_min", "b1", "b2", "b3", "b4", "unknown"] as const;
export type Budget = (typeof BUDGETS)[number];
const BUDGET_TEXT: Record<Currency, Record<Exclude<Budget, "unknown">, string>> = {
  XAF: {
    below_min: "Moins de 500 000 F",
    b1: "500 000 F à 2 M F",
    b2: "2 à 5 M F",
    b3: "5 à 10 M F",
    b4: "Plus de 10 M F",
  },
  EUR: { below_min: "Moins de 750 €", b1: "750 à 3 000 €", b2: "3 000 à 7 500 €", b3: "7 500 à 15 000 €", b4: "Plus de 15 000 €" },
  CAD: { below_min: "Moins de 1 100 CA$", b1: "1 100 à 4 400 CA$", b2: "4 400 à 11 000 CA$", b3: "11 000 à 22 000 CA$", b4: "Plus de 22 000 CA$" },
};
export function budgetLabel(b: string, cur: Currency) {
  if (b === "unknown") return "Je ne sais pas";
  return BUDGET_TEXT[cur][b as Exclude<Budget, "unknown">] ?? b;
}

export const DESTINATIONS = ["africa", "europe", "canada", "other"] as const;
export const DESTINATION_LABEL: Record<(typeof DESTINATIONS)[number], string> = {
  africa: "Afrique",
  europe: "Europe",
  canada: "Canada",
  other: "Autre",
};

export const CHINA_CITIES = ["guangzhou", "shenzhen", "foshan", "yiwu", "haikou", "unsure"] as const;
export const CHINA_CITY_LABEL: Record<(typeof CHINA_CITIES)[number], string> = {
  guangzhou: "Guangzhou",
  shenzhen: "Shenzhen",
  foshan: "Foshan",
  yiwu: "Yiwu",
  haikou: "Haikou (Hainan)",
  unsure: "Je ne sais pas",
};

export const ECOM_LEVELS = ["beginner", "launched", "growing"] as const;
export const ECOM_LEVEL_LABEL: Record<(typeof ECOM_LEVELS)[number], string> = {
  beginner: "Débutant",
  launched: "Déjà lancé",
  growing: "En croissance",
};

/** Champs conditionnels du formulaire (spécification §8). */
export const showDestination = (o: string) => ["turnkey", "groupage", "equipment_study"].includes(o);
export const showVisaQuestion = (o: string) => ["on_site", "immersion", "visa", "unsure"].includes(o);
export const showNationality = (o: string, needsVisa: string) => o === "visa" || (showVisaQuestion(o) && (needsVisa === "yes" || needsVisa === "unsure"));
export const showTravel = (o: string) => ["on_site", "immersion", "visa"].includes(o);
export const showCity = (o: string) => o === "install_china";
export const showEcomLevel = (o: string) => o === "ecommerce";
/** Message « minimum d'achat » : budget sous le minimum et offre d'achat (ou pas encore choisie). */
export const showMinPurchase = (o: string, budget: string) => budget === "below_min" && ["turnkey", "unsure", ""].includes(o);

/** Période de voyage : « 2027-03 » (mois) ou « undecided ». */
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
  return v === TRAVEL_UNDECIDED || /^20\d\d-(0[1-9]|1[0-2])$/.test(v);
}

export function travelLabel(v: string | null | undefined) {
  if (!v) return "—";
  if (v === TRAVEL_UNDECIDED) return "Pas encore décidé";
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  return m ? `${MONTHS_FR[Number(m[2]) - 1]} ${m[1]}` : v;
}

/** Statuts de suivi (tableau de bord). */
export const BIZ_STATUSES = [
  "new",
  "contacted",
  "consultation_paid",
  "quote_sent",
  "deposit_received",
  "sourcing",
  "trip_booked",
  "visa_in_progress",
  "in_production",
  "shipped",
  "delivered",
  "lost",
] as const;
export type BizStatus = (typeof BIZ_STATUSES)[number];
export const BIZ_STATUS_LABEL: Record<BizStatus, string> = {
  new: "Nouvelle",
  contacted: "Contactée",
  consultation_paid: "Consultation payée",
  quote_sent: "Devis envoyé",
  deposit_received: "Acompte reçu",
  sourcing: "Sourcing en cours",
  trip_booked: "Voyage réservé",
  visa_in_progress: "Visa en cours",
  in_production: "En production",
  shipped: "Expédiée",
  delivered: "Livrée",
  lost: "Perdue",
};
/** Statuts qui ferment une demande (vue « En cours » du tableau de bord). */
export const BIZ_CLOSED: BizStatus[] = ["delivered", "lost"];

/** Provenance (?src=bio, ?src=live, ?src=whatsapp, ?src=facebook…, ou le cookie des liens suivis). */
export function parseBizSource(v: string | null | undefined): string | null {
  const s = (v ?? "").trim().toLowerCase().replace(/-/g, "_");
  if (s === "bio" || s === "tiktok_bio") return "bio";
  if (s === "live" || s === "tiktok_live") return "live";
  if (s === "video" || s === "tiktok_video" || s === "tiktok") return "tiktok";
  if (s === "whatsapp" || s === "wa") return "whatsapp";
  if (s === "facebook" || s === "fb") return "facebook";
  return null;
}

/** Numéro de demande : BIZ-001, BIZ-002… (séquence distincte des dossiers étudiants AUD-xxx). */
export const formatBizCode = (n: number) => `BIZ-${String(n).padStart(3, "0")}`;

/** Message WhatsApp pré-rempli après l'envoi du formulaire. */
export function bizConfirmMessage(code: string, offer: Offer) {
  return `Bonjour Audy, je viens du site. Ma demande : ${code}, offre ${OFFER_LABEL[offer]}.`;
}

/** Message WhatsApp du bloc Visa d'affaires. */
export function visaWhatsappMessage(country: string) {
  return `Bonjour Audy, je souhaite un visa d'affaires pour la Chine. Mon pays : ${country.trim()}.`;
}
