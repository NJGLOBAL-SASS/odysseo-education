/**
 * Note « ces offres sont celles du jour » (demande du fondateur, 27/12/2026). Le rapport est une photo
 * des offres à sa date : elles sont revérifiées quand le dossier est complet, juste avant de postuler,
 * et l'étudiant choisit si l'une a changé. Un seul texte pour la page du rapport, le message WhatsApp et la
 * consigne donnée à Claude pour le PDF. Option de marque features.offersNote. Module pur.
 */
import { brand } from "@/brand";
import type { ReportLang } from "./language";

export function offersNote(date: string, lang: ReportLang) {
  return lang === "en"
    ? {
        title: `Please note: these offers are those of ${date}`,
        text: "Scholarships, fees, places and deadlines are set by the universities and may change. We check everything again as soon as your application is complete, just before applying.",
        promise: "If an offer has changed, for better or worse, we let you know and you choose before anything is sent.",
        hurry: "The sooner your application is complete, the better your chances of keeping these conditions.",
      }
    : {
        title: `À savoir : ces offres sont celles du ${date}`,
        text: "Les bourses, les frais, les places et les dates limites sont fixés par les universités et peuvent changer. Nous revérifions tout dès que votre dossier est complet, juste avant de postuler.",
        promise: "Si une offre a changé, en mieux ou en moins bien, nous vous prévenons et vous choisissez avant tout envoi.",
        hurry: "Plus vite votre dossier est complet, plus vous avez de chances de garder ces conditions.",
      };
}

const LINE = {
  fr: "⚠️ Ces offres sont celles d'aujourd'hui : nous les revérifions avec vous dès que votre dossier est complet.",
  en: "⚠️ These offers are those of today: we check them again with you as soon as your application is complete.",
};
const PARENT_LINE = {
  fr: "⚠️ Ces offres sont celles d'aujourd'hui : nous les revérifions dès que le dossier est complet et nous vous prévenons si l'une change.",
  en: "⚠️ These offers are those of today: we check them again as soon as the application is complete and let you know if one changes.",
};

export const parentNoteLine = (lang: ReportLang) => (brand.features.offersNote ? PARENT_LINE[lang] : null);

/** Ajoute la phrase au message d'envoi, juste avant la ligne qui demande de répondre « OUI ». */
export function withOffersNote(message: string, lang: ReportLang) {
  if (!brand.features.offersNote) return message;
  const lines = message.split("\n");
  const at = lines.findIndex((l) => /« (OUI|YES) »/.test(l));
  if (at < 0) return message;
  lines.splice(at, 0, LINE[lang]);
  return lines.join("\n");
}

/** Consigne ajoutée au profil copié pour Claude : l'encadré doit figurer mot pour mot dans le PDF. */
export function claudeOffersNote(lang: ReportLang): string[] {
  if (!brand.features.offersNote) return [];
  const n = offersNote(lang === "en" ? "[report date]" : "[date du rapport]", lang);
  return [
    "",
    "Encadré OBLIGATOIRE dans le PDF, bien visible (fond coloré, titre en gras), juste après le tableau des offres. Il remplace la petite mention grise de disponibilité. Texte à reprendre mot pour mot, avec la date du rapport :",
    `⚠️ ${n.title}`,
    n.text,
    `**${n.promise}**`,
    `👉 ${n.hurry}`,
  ];
}
