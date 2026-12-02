/**
 * Affichage des prix (ODY-50 §2.4, D7). Les montants sont toujours en FCFA (tarifs.json) ;
 * une marque avec currency.secondary = "USD" (Audy) ajoute l'équivalent en dollars :
 *   2 900 000 FCFA (≈ 4 800 USD)   — 1 USD = usdRate FCFA, arrondi à usdRound.
 * Odysseo (secondary = null) : rien n'est ajouté, l'affichage ne change pas.
 */
import { brand as activeBrand, type Brand } from "./index";

type Locale = "fr" | "en";

/** 2 900 000 → « 2 900 000 » (fr, espace insécable comme les brochures) ou « 2,900,000 » (en). */
export function formatMontant(n: number, locale: Locale = "fr") {
  if (locale === "en") return Math.round(n).toLocaleString("en-US");
  return Math.round(n).toLocaleString("fr-FR").replace(/[  ]/g, " ");
}

/** Équivalent en dollars arrondi (null si la marque n'affiche pas de dollars). */
export function montantUsd(fcfa: number, b: Brand = activeBrand): number | null {
  const { secondary, usdRate, usdRound } = b.currency;
  if (secondary !== "USD" || !usdRate) return null;
  return Math.round(fcfa / usdRate / usdRound) * usdRound;
}

/** « (≈ 4 800 USD) » précédé d'une espace, ou "" pour une marque sans dollars. */
export function usdSuffix(fcfa: number, locale: Locale = "fr", b: Brand = activeBrand) {
  const usd = montantUsd(fcfa, b);
  return usd == null ? "" : ` (≈ ${formatMontant(usd, locale)} USD)`;
}

/** « 2 900 000 FCFA » ou, chez Audy, « 2 900 000 FCFA (≈ 4 800 USD) ». */
export function formatPrix(fcfa: number, locale: Locale = "fr", b: Brand = activeBrand) {
  return `${formatMontant(fcfa, locale)} FCFA${usdSuffix(fcfa, locale, b)}`;
}
