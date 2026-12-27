/**
 * Messages d'envoi du rapport (PACK-13 §7, config/messages_whatsapp.json) et résumé du
 * profil « à coller dans Claude » (ODY-15 §5.2). Module pur.
 */
import { brand } from "@/brand";
import whatsapp from "../../../config/messages_whatsapp.json";
import whatsappEn from "../../../config/messages_whatsapp.en.json";
import { claudeLanguageLine, type ReportLang } from "./language";
import { claudeOffersNote, parentNoteLine, withOffersNote } from "./offers-note";
import { fillTemplate, type MessageVars } from "./reminders";

export const SEND_TEMPLATES = [
  "MSG-BACHELOR",
  "MSG-MOYENNE",
  "MSG-SEPTEMBRE",
  "MSG-MBBS",
  "MSG-PARCOURS",
  "MSG-LANGUE",
  "MSG-MASTER-PHD",
  "MSG-MAJ",
  "MSG-INFOS-MANQUANTES",
] as const;
export type SendTemplate = (typeof SEND_TEMPLATES)[number];

/** Choix automatique du modèle (PACK-13 §7). `service` : cursus facturé (langue, bachelor, mbbs, master, phd, parcours_complet). */
export function pickSendTemplate(o: { cas?: string | null; service?: string | null; update?: boolean }): SendTemplate {
  if (o.update) return "MSG-MAJ";
  if (o.cas === "mbbs") return "MSG-MBBS";
  if (o.service === "parcours_complet" || o.cas === "parcours_complet") return "MSG-PARCOURS";
  if (o.cas === "moyenne_faible") return "MSG-MOYENNE";
  if (o.cas === "septembre_non_ouvert") return "MSG-SEPTEMBRE";
  if (o.service === "langue" || o.service === "langue-chinoise" || o.cas === "langue") return "MSG-LANGUE";
  if (o.service === "master" || o.service === "phd" || o.service === "doctorat" || o.cas === "master_phd") return "MSG-MASTER-PHD";
  return "MSG-BACHELOR";
}

export function sendTemplateText(key: SendTemplate, vars: MessageVars, lang: ReportLang = "fr") {
  return withOffersNote(fillTemplate((lang === "en" ? whatsappEn : whatsapp)[key], vars), lang);
}

export interface ProfileForClaude {
  code: string;
  createdAt: Date | string;
  filledBy: string;
  fullName: string;
  whatsapp: string;
  country: string;
  city: string;
  age: number | null;
  level: string;
  intake: string;
  degree: string;
  average: string;
  field: string;
  budget: string;
  scholarship: string;
  comment: string;
  /** ODY-59 : langue du rapport (consigne pour Claude). */
  language?: ReportLang;
}

/** Résumé texte du profil (champs du formulaire, sans données internes), format ODY-15 §5.2. */
export function profileForClaude(p: ProfileForClaude) {
  const d = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Africa/Douala" }).format(new Date(p.createdAt));
  const v = (x: string | number | null | undefined) => (x === null || x === undefined || x === "" ? "—" : String(x));
  return [
    `Demande ${p.code} · reçue le ${d}`,
    `Rempli par : ${p.filledBy}`,
    `Prénom / Nom : ${v(p.fullName)}`,
    `Téléphone WhatsApp : ${v(p.whatsapp)}`,
    `Pays / Ville : ${v(p.country)} / ${v(p.city)}`,
    `Âge : ${v(p.age)}`,
    `Niveau demandé : ${v(p.level)} · Rentrée : ${v(p.intake)}`,
    `Diplôme / Série : ${v(p.degree)} · Moyenne : ${v(p.average)}`,
    `Filière souhaitée : ${v(p.field)}`,
    `Budget : ${v(p.budget)}`,
    `Bourse : ${v(p.scholarship)}`,
    `Commentaire : ${v(p.comment)}`,
    claudeLanguageLine(p.language ?? "fr"),
    ...claudeOffersNote(p.language ?? "fr"),
  ].join("\n");
}

/**
 * Message 2 (06/12/2026) : copie courte au parent ou tuteur, avec le même rapport.
 * Le rapport et le message 1 restent rédigés pour l'étudiant.
 */
export function parentReportMessage(o: { parentName?: string | null; studentFirstName: string; link: string | null; lang?: ReportLang }) {
  const parentFirst = o.parentName?.trim() ? o.parentName.trim().split(/\s+/)[0] : "";
  if (o.lang === "en") {
    return [
      `Hello${parentFirst ? ` ${parentFirst}` : ""} 👋`,
      `Here is the profile analysis report for ${o.studentFirstName}, prepared at your request.`,
      o.link ? `📄 ${o.link}` : null,
      "",
      "The fee and the payment schedule are detailed in the report. We remain available for any question about the procedure and the financing.",
      parentNoteLine("en"),
      `The ${brand.name} team`,
    ]
      .filter((l) => l !== null)
      .join("\n");
  }
  const salut = parentFirst ? `Bonjour ${parentFirst}` : "Bonjour";
  return [
    `${salut} 👋`,
    `Voici le rapport d'analyse du profil de ${o.studentFirstName}, réalisé à votre demande.`,
    o.link ? `📄 ${o.link}` : null,
    "",
    "Le tarif et l'échéancier sont détaillés dans le rapport. Nous restons à votre disposition pour toute question sur la procédure et le financement.",
    parentNoteLine("fr"),
    `L'équipe ${brand.name}`,
  ]
    .filter((l) => l !== null)
    .join("\n");
}
