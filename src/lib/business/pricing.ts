/**
 * Rubrique Business : devises, calculs et règles du visa (module pur, testé).
 * Les montants viennent de src/brand/audy/business.ts.
 */
import { BUSINESS, type Currency, type Tri } from "@/brand/audy/business";
import { countryByValue } from "@/lib/countries";

type Config = typeof BUSINESS;

/** Codes ISO des pays d'Afrique (devise FCFA par défaut, règle du visa « Afrique »). */
const AFRICA = new Set(
  "DZ AO BJ BW BF BI CV CM CF TD KM CG CD CI DJ EG GQ ER SZ ET GA GM GH GN GW KE LS LR LY MG MW ML MR MU YT MA MZ NA NE NG RE RW SH ST SN SC SL SO ZA SS SD TZ TG TN UG EH ZM ZW".split(" "),
);

/** Pays (nom FR de la liste du formulaire) en Afrique ? */
export function isAfrica(country: string) {
  const c = countryByValue(country);
  return !!c && AFRICA.has(c.code);
}

/** Devise affichée selon le pays de résidence : Afrique → FCFA, Canada → CA$, reste du monde → €. */
export function currencyFor(country: string | null | undefined): Currency {
  if (!country) return "XAF";
  if (isAfrica(country)) return "XAF";
  return countryByValue(country)?.code === "CA" ? "CAD" : "EUR";
}

const nf = (n: number, digits = 0) =>
  n.toLocaleString("fr-FR", { maximumFractionDigits: digits, minimumFractionDigits: 0 }).replace(/[  ]/g, " ");

/** « 150 000 F » · « 290 € » · « 425 CA$ » */
export function money(n: number, cur: Currency) {
  const v = nf(Math.round(n));
  return cur === "XAF" ? `${v} F` : cur === "EUR" ? `${v} €` : `${v} CA$`;
}
/** « 240 $ » (dollars US) */
export const usd = (n: number) => `${nf(Math.round(n))} $`;
/** « 9,3 % » */
export const percent = (n: number) => `${nf(n, 1)} %`;

/** Prix d'une offre dans la devise choisie. */
export const priceIn = (p: Tri, cur: Currency) => p[cur];

/** Équivalent « env. 145 000 F » d'un montant en $ (null tant que le taux n'est pas fourni). */
export function usdApprox(amountUsd: number, cur: Currency, cfg: Config = BUSINESS) {
  const rate = cfg.rates.usd?.[cur];
  if (!rate) return null;
  const step = cfg.rates.round[cur];
  return `env. ${money(Math.round((amountUsd * rate) / step) * step, cur)}`;
}

/** Accompagnement sur place : prix par jour et total en $ (null hors 2 à 14 jours : sur devis). */
export type OnSiteFormula = "allIn" | "expenses";
export function onSiteQuote(days: number, formula: OnSiteFormula, cfg: Config = BUSINESS) {
  const { minDays, maxDays, tiers, depositPercent } = cfg.onSite;
  if (!Number.isInteger(days) || days < minDays || days > maxDays) return null;
  const tier = tiers.find((t) => days >= t.from && days <= t.to);
  if (!tier) return null;
  const perDay = tier[formula];
  const total = perDay * days;
  return { perDay, total, deposit: Math.round((total * depositPercent) / 100) };
}

/**
 * Achat clé en main : commission par tranches (chaque taux sur la part du montant dans sa tranche),
 * avec un minimum. `belowMinimum` : achat sous le montant minimum accepté.
 */
export function turnkeyCommission(amount: number, cur: Currency, cfg: Config = BUSINESS) {
  const { bands, abovePercent, minFee, minPurchase } = cfg.turnkey;
  let fee = 0;
  let floor = 0;
  for (const b of bands) {
    const top = b.upTo[cur];
    if (amount > floor) fee += ((Math.min(amount, top) - floor) * b.percent) / 100;
    floor = top;
  }
  if (amount > floor) fee += ((amount - floor) * abovePercent) / 100;
  fee = Math.max(Math.round(fee), minFee[cur]);
  return {
    fee,
    realRate: amount > 0 ? Math.round((fee / amount) * 1000) / 10 : 0,
    belowMinimum: amount < minPurchase[cur],
  };
}

/** Groupage Afrique : estimation = volume (m³) × tarif de la destination (FCFA). null si sur devis. */
export function groupageEstimate(cbm: number, destination: string, cfg: Config = BUSINESS) {
  const d = cfg.groupage.destinations.find((x) => x.key === destination);
  if (!d || !(cbm > 0)) return null;
  return Math.round(cbm * d.perCbm);
}

/** Passeport exempté de visa pour un court séjour d'affaires (règle encore en vigueur à `today`). */
export function isVisaFree(nationality: string, today = new Date(), cfg: Config = BUSINESS) {
  const n = nationality.trim().toLowerCase();
  if (!n) return false;
  if (today > new Date(`${cfg.visa.visaFreeUntil}T23:59:59Z`)) return false;
  return cfg.visa.visaFreeCountries.some((c) => c.toLowerCase() === n);
}

/**
 * Les trois cas du visa d'affaires (règle du fondateur, 08/12/2026) :
 * - exempt   : passeport dispensé → pas de procédure, on propose l'accompagnement sur place ;
 * - africa   : client résidant en Afrique → fourchette, prix exact selon le profil ;
 * - diaspora : résidant hors d'Afrique, passeport soumis au visa → étude puis rapport avec le tarif.
 * null tant que la nationalité n'est pas connue.
 */
export type VisaCase = "exempt" | "africa" | "diaspora";
export function visaCase(residence: string, nationality: string, today = new Date(), cfg: Config = BUSINESS): VisaCase | null {
  if (!nationality.trim()) return null;
  if (isVisaFree(nationality, today, cfg)) return "exempt";
  if (!residence.trim()) return null;
  return isAfrica(residence) ? "africa" : "diaspora";
}

/** Fourchette du visa pour l'Afrique : « de 550 000 à 750 000 F », ou null (prix selon le profil). */
export function visaAfricaRange(cfg: Config = BUSINESS) {
  const r = cfg.visa.africaRange;
  return r ? `de ${nf(r.min)} à ${money(r.max, "XAF")}` : null;
}
