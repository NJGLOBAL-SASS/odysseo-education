import { en, fr } from "@/i18n/branded-messages";
import { brand } from "@/brand";
import { budgetBandLabel } from "@/brand/price";
import { BUDGET_BAND_FCFA } from "@/lib/qualification";
import { liveTexts } from "@/brand/audy/live-texts";
import { DISCOVERY_OPTIONS, type DiscoveryOption } from "@/lib/live/sources";

/**
 * Le formulaire enregistre des valeurs techniques ("self", "guardian", "master"...).
 * Ce module les retraduit avec exactement les libellés vus par le candidat,
 * pour que le dashboard, les exports, Google Sheets et les emails affichent
 * "Un tuteur ou autre" et non "guardian".
 */

type Messages = typeof fr;
type Fields = Messages["intake"]["fields"];

const OPTION_GROUPS = {
  managedBy: (f: Fields) => f.managedBy.options,
  guardianLink: (f: Fields) => f.guardianBlock.linkOptions,
  currentSituation: (f: Fields) => f.situation.options,
  targetLevel: (f: Fields) => f.level.options,
  passportStatus: (f: Fields) => f.passport.options,
  englishLevel: (f: Fields) => f.english.options,
  englishCertificate: (f: Fields) => f.englishCertificate.options,
  hskLevel: (f: Fields) => f.hsk.options,
  bankStatement: (f: Fields) => f.bankStatement.options,
  originalDiplomas: (f: Fields) => f.originalDiplomas.options,
  fundingPlan: (f: Fields) => f.funding.options,
  budgetBand: (f: Fields) => f.budget.options,
  startReadiness: (f: Fields) => f.readiness.options,
  payer: (f: Fields) => f.payer.options,
  targetIntake: (f: Fields) => f.intake.options,
  discoverySource: (f: Fields) => f.discovery.options,
} satisfies Record<string, (f: Fields) => Record<string, string>>;

export type LabelledField = keyof typeof OPTION_GROUPS;

function fieldsFor(locale: string): Fields {
  return ((locale === "en" ? en : fr) as Messages).intake.fields;
}

/** Libellé lisible d'une valeur du formulaire ; renvoie la valeur brute si inconnue. */
export function optionLabel(field: LabelledField, value: string | null | undefined, locale = "fr") {
  if (!value) return "";
  // ODY-51 §2.3 : réponses de la question « Comment avez-vous connu… » des marques qui suivent leurs lives.
  if (field === "discoverySource" && brand.features.liveTracking && (DISCOVERY_OPTIONS as readonly string[]).includes(value)) {
    return liveTexts(locale).form.options[value as DiscoveryOption];
  }
  const options = OPTION_GROUPS[field](fieldsFor(locale)) as Record<string, string>;
  return options[value] ?? value;
}

/** Toutes les options d'un champ, dans l'ordre du formulaire (pour les filtres). */
export function optionEntries(field: LabelledField, locale = "fr") {
  return Object.entries(OPTION_GROUPS[field](fieldsFor(locale)) as Record<string, string>);
}

/**
 * ODY-52 : série du bac lisible, ex. « Bac technique industriel (F1, F2, F3, F4…) · F4 Génie civil »
 * ou, hors Cameroun (« foreign »), la nature du bac telle que saisie.
 */
export function bacSeriesLabel(code: string | null | undefined, detail: string | null | undefined, locale = "fr") {
  const d = (detail ?? "").trim();
  if (!code) return d;
  if (code === "foreign") return d;
  const options = fieldsFor(locale).bacSeries.options as Record<string, string>;
  const label = code === "other" ? "" : (options[code] ?? code);
  return [label, d].filter(Boolean).join(" · ");
}

/**
 * ODY-55 : « Budget » (remplace « Financement ») : la tranche déclarée, avec l'équivalent en euros
 * chez Audy ; pour un ancien dossier sans tranche, l'ancienne réponse « Comment pensez-vous payer ».
 */
export function budgetLabel(c: { budgetBand?: string | null; fundingPlan?: string | null }, locale = "fr") {
  const band = c.budgetBand ? BUDGET_BAND_FCFA[c.budgetBand] : undefined;
  if (c.budgetBand && band) {
    return budgetBandLabel(optionLabel("budgetBand", c.budgetBand, locale), band.min, band.max, locale === "en" ? "en" : "fr");
  }
  return optionLabel("fundingPlan", c.fundingPlan, locale);
}
