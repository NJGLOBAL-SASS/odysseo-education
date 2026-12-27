/**
 * ODY-59 : langue du rapport (PDF, message d'envoi, relances, consigne pour Claude).
 * Choix du formulaire ; à défaut (anciens dossiers), langue dans laquelle le formulaire a été rempli.
 */
export type ReportLang = "fr" | "en";
export const REPORT_LANGS: ReportLang[] = ["fr", "en"];

export function reportLanguageOf(c: { reportLanguage?: string | null; locale?: string | null }): ReportLang {
  if (c.reportLanguage === "en" || c.reportLanguage === "fr") return c.reportLanguage;
  return c.locale === "en" ? "en" : "fr";
}

export const REPORT_LANG_LABEL: Record<ReportLang, string> = { fr: "français", en: "anglais" };

/** Langue du rapport affichée à l'équipe, « (déduit) » quand le formulaire ne la demandait pas encore. */
export function reportLanguageLabel(c: { reportLanguage?: string | null; locale?: string | null }, locale = "fr"): string {
  const lang = reportLanguageOf(c);
  if (locale === "en") return (lang === "en" ? "English" : "French") + (c.reportLanguage ? "" : " (inferred)");
  return REPORT_LANG_LABEL[lang] + (c.reportLanguage ? "" : " (déduit)");
}

/** Consigne ajoutée au profil copié pour Claude. */
export function claudeLanguageLine(lang: ReportLang) {
  return lang === "en"
    ? "Langue du rapport : ANGLAIS (EN). Rédiger tout le rapport et le message en anglais."
    : "Langue du rapport : français (FR).";
}

/** Date courte dans la langue du rapport (heure de Douala). */
export function reportDate(d: Date, lang: ReportLang) {
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Africa/Douala" }).format(d);
}
