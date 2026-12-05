/**
 * Affichage des prix (ODY-50 §2.4, D7). Les montants sont toujours en FCFA (tarifs.json) ;
 * une marque avec currency.secondary (Audy : « EUR », décision du fondateur du 02/12/2026,
 * l'euro étant stable et le FCFA arrimé à l'euro) ajoute l'équivalent :
 *   2 900 000 FCFA (≈ 4 420 €)   — 1 € = 655,957 FCFA (parité fixe), arrondi à `round`.
 * Odysseo (secondary = null) : rien n'est ajouté, l'affichage ne change pas.
 */
import { brand as activeBrand, type Brand } from "./index";

type Locale = "fr" | "en";

/** 2 900 000 → « 2 900 000 » (fr, espace insécable comme les brochures) ou « 2,900,000 » (en). */
export function formatMontant(n: number, locale: Locale = "fr") {
  if (locale === "en") return Math.round(n).toLocaleString("en-US");
  return Math.round(n).toLocaleString("fr-FR").replace(/[  ]/g, " ");
}

/** Équivalent arrondi dans la devise secondaire (null si la marque n'en affiche pas). */
export function montantEquivalent(fcfa: number, b: Brand = activeBrand): number | null {
  const { secondary, rate, round } = b.currency;
  if (!secondary || !rate) return null;
  return Math.round(fcfa / rate / round) * round;
}

/** « 4 420 € » (fr) / « €4,420 » (en). */
function formatEuro(n: number, locale: Locale) {
  return locale === "en" ? `€${formatMontant(n, "en")}` : `${formatMontant(n, "fr")}\u00A0€`;
}

/** « (≈ 4 420 €) » précédé d'une espace, ou "" pour une marque sans devise secondaire. */
export function equivSuffix(fcfa: number, locale: Locale = "fr", b: Brand = activeBrand) {
  const v = montantEquivalent(fcfa, b);
  return v == null ? "" : ` (≈ ${formatEuro(v, locale)})`;
}

/**
 * Ajoute l'équivalent après chaque montant « 2 900 000 FCFA » d'un texte (rapport PDF).
 * Le gras **…** éventuel est conservé. Sans devise secondaire : texte inchangé.
 */
export function addEquivToText(text: string, b: Brand = activeBrand) {
  if (!b.currency.secondary) return text;
  return text.replace(/(\d{1,3}(?:[   ]\d{3})+|\d+)[  ]FCFA(\*\*)?(?! \(≈)/g, (m, n: string) => {
    const fcfa = Number(n.replace(/\D/g, ""));
    return fcfa ? `${m}${equivSuffix(fcfa, "fr", b)}` : m;
  });
}

/** « 2 900 000 FCFA » ou, chez Audy, « 2 900 000 FCFA (≈ 4 420 €) ». */
export function formatPrix(fcfa: number, locale: Locale = "fr", b: Brand = activeBrand) {
  return `${formatMontant(fcfa, locale)} FCFA${equivSuffix(fcfa, locale, b)}`;
}

/**
 * ODY-55 : libellé d'une tranche de budget, avec chez Audy l'équivalent en euros :
 * « 1,5 à 3 millions FCFA (≈ 2 290 à 4 570 €) ». Odysseo : libellé inchangé.
 */
export function budgetBandLabel(label: string, min: number, max: number | null, locale: Locale = "fr", b: Brand = activeBrand) {
  const lo = montantEquivalent(min, b);
  const hi = max == null ? null : montantEquivalent(max, b);
  if (lo == null) return label;
  if (max == null) return `${label} (≈ ${formatEuro(lo, locale)}+)`;
  if (!min) return `${label} (≈ ${formatEuro(hi!, locale)})`;
  const to = locale === "en" ? "to" : "à";
  return `${label} (≈ ${formatMontant(lo, locale)} ${to} ${formatEuro(hi!, locale)})`;
}
