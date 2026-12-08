/**
 * Rubrique Business : calculs de prix (module pur, testé). Les montants viennent de
 * src/brand/audy/business.ts.
 */
import { BUSINESS } from "@/brand/audy/business";

type Config = typeof BUSINESS;

export type OnSiteFormula = "allIn" | "expenses";

/** Accompagnement sur place : prix par jour et total en $ (null hors 2 à 14 jours : sur devis). */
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
 * Achat clé en main : commission sur un montant d'achats en FCFA.
 * Au-delà du dernier palier : null (négociable).
 */
export function turnkeyCommission(amountFcfa: number, cfg: Config = BUSINESS) {
  // « Moins de 2 M » : 2 M pile passe au palier suivant (« 2 à 5 M »), qui inclut sa borne haute.
  const [first, ...rest] = cfg.turnkey.tiers;
  const found = amountFcfa < first.upToFcfa ? first : rest.find((t) => amountFcfa <= t.upToFcfa);
  if (!found) return null;
  const fee = Math.max(Math.round((amountFcfa * found.percent) / 100), cfg.turnkey.minFeeFcfa);
  return { percent: found.percent, fee };
}

const nf = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/[  ]/g, " ");

/** « 50 000 FCFA » */
export const fcfa = (n: number) => `${nf(n)} FCFA`;
/** « 76 € » */
export const eur = (n: number) => `${nf(n)} €`;
/** « 240 $ » */
export const usd = (n: number) => `${nf(n)} $`;

/** Équivalents d'un prix en FCFA : « environ 76 € », et « 83 $ » quand le taux $ est confirmé. */
export function fcfaEquivalents(amount: number, cfg: Config = BUSINESS) {
  const parts = [eur(amount / cfg.rates.eurFcfa)];
  if (cfg.rates.usdFcfa) parts.push(usd(amount / cfg.rates.usdFcfa));
  return `environ ${parts.join(" · ")}`;
}

/** Équivalent en FCFA d'un prix en $ (null tant que le taux $ n'est pas confirmé). */
export function usdToFcfa(amount: number, cfg: Config = BUSINESS) {
  return cfg.rates.usdFcfa ? fcfa(amount * cfg.rates.usdFcfa) : null;
}

/** Nationalité peut-être exemptée de visa pour un court séjour (liste tenue par l'équipe). */
export function maybeVisaFree(nationality: string, cfg: Config = BUSINESS) {
  const n = nationality.trim().toLowerCase();
  return !!n && cfg.visa.visaFreeCountries.some((c) => c.toLowerCase() === n);
}
