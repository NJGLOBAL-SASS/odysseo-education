import "server-only";

import { MAIN_CONTACT_LABEL, filledByLabel, mainContact } from "@/lib/report/recipients";
import { claudeLanguageLine, reportLanguageOf } from "@/lib/report/language";
import type { Candidate } from "@prisma/client";

import { bacSeriesLabel, budgetLabel, optionLabel } from "@/lib/intake-labels";
import { liveTexts } from "@/brand/live-texts";
import { getOffer, getReferenceOffer, type MatchingResult } from "@/lib/matching/catalogue";
import { deadlineText, tuitionText } from "@/lib/matching/offer-text";
import { sourceOfCandidate } from "@/lib/live/sources";
import { APP_TIME_ZONE } from "@/lib/utils";

const ROLES: Record<string, string> = { ambitieuse: "ambitieuse", cible: "cible", securite: "sécurité", alternative: "alternative" };

/**
 * ODY-55 §5 : « Copier le profil complet » de la fiche candidature, au format exact demandé.
 * Champ vide = « — » (jamais omis). Le numéro de passeport n'est JAMAIS copié.
 */
export function profileText(c: Candidate, now = new Date(), extra: Pick<MatchingResult, "alternative" | "indicative"> = {}): string {
  const v = (x: unknown) => (x === null || x === undefined || String(x).trim() === "" ? "—" : String(x).trim());
  const day = (d: Date | null | undefined, tz = APP_TIME_ZONE) =>
    d ? new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: tz }).format(d) : "—";
  const yesNo = (b: boolean) => (b ? "oui" : "non");

  const known = sourceOfCandidate(c);
  const source =
    known !== "direct" || c.source === "direct"
      ? liveTexts("fr").sources[known]
      : optionLabel("discoverySource", c.discoverySource) || c.source;
  const age = c.age ?? (c.dateOfBirth ? Math.floor((now.getTime() - c.dateOfBirth.getTime()) / 31_557_600_000) : null);
  const average = c.averageScale === "20" && c.averageValue != null ? String(c.averageValue).replace(".", ",") : null;
  const english =
    c.englishCertificate && c.englishCertificate !== "none"
      ? `${optionLabel("englishCertificate", c.englishCertificate)}${c.englishScore != null ? ` ${c.englishScore}` : ""}`
      : "aucun";
  const recos = Array.isArray(c.recommendations) ? (c.recommendations as { ref?: string; role?: string }[]) : [];
  const line = (r: { ref?: string; role?: string }, example = false) => {
      const o = example ? getReferenceOffer(r.ref!) : getOffer(r.ref!);
      const masked = o?.db?.nomMasque ?? (o ? "Université ***" : null);
      return [r.ref, v(masked), v(o?.ville), ROLES[r.role ?? ""] ?? v(r.role), o && tuitionText(o), o && !example && deadlineText(o)].filter(Boolean).join(" – ");
    };
  const offers = recos.filter((r) => r?.ref).map((r) => line(r));
  // Blocs séparés dans le rapport : jamais mélangés aux offres ouvertes de la rentrée demandée.
  const block = (b: { title: string; text: string; stored: { ref: string; role: string }[] } | null | undefined, example: boolean) =>
    b ? [`${b.title} : ${b.stored.map((r) => line(r, example)).join(" ; ")}. ${b.text}`] : [];

  return [
    `Demande ${c.code} · reçue le ${day(c.createdAt)} · source ${v(source)}`,
    `Score : ${c.seriousnessScore != null ? `${c.seriousnessScore}/100 (${c.seriousnessBand ?? "—"})` : "—"}`,
    claudeLanguageLine(reportLanguageOf(c)),
    `Rempli par : ${filledByLabel(c)} · Qui gère et finance : ${v(optionLabel("managedBy", c.managedBy))} · Rapport et relances envoyés à : ${MAIN_CONTACT_LABEL[mainContact(c)]}`,
    `Nom : ${v(c.fullName)} · Âge : ${v(age)} (né le ${day(c.dateOfBirth, "UTC")}) · Pays / Ville : ${v([c.country, c.city].filter(Boolean).join(" / "))}`,
    `WhatsApp : ${v(c.whatsapp)} · E-mail : ${v(c.email)}`,
    `Parent / tuteur : ${c.guardianName ? `${c.guardianName} (${v(optionLabel("guardianLink", c.guardianLink))}) · WhatsApp : ${v(c.guardianWhatsapp)}` : "—"}`,
    `Situation actuelle : ${v(optionLabel("currentSituation", c.currentSituation))}`,
    `Diplôme obtenu : ${v(c.highestDegree)} · Série : ${v(bacSeriesLabel(c.bacSeries, c.bacSeriesDetail))} · Année : ${v(c.degreeYear)} · Filière : ${v(c.degreeField)}`,
    `Diplôme en cours : ${c.currentDegree === "none" ? "aucun" : v(c.currentDegree)}`,
    `Moyenne : ${v(average)}/20 · Relevés déposés : ${yesNo(Boolean(c.transcriptsUrl))} · Diplômes originaux : ${
      c.originalDiplomas == null ? "—" : v(optionLabel("originalDiplomas", c.originalDiplomas ? "yes" : "notYet"))
    }`,
    `Niveau demandé : ${v(optionLabel("targetLevel", c.targetLevel))} · Domaine : ${v(c.fieldOfStudy)} · Rentrée : ${v(optionLabel("targetIntake", c.targetIntake))}`,
    `Passeport : ${v(optionLabel("passportStatus", c.passportStatus))} · expire le ${day(c.passportExpiry, "UTC")}`,
    `Anglais : certificat ${english} · parle ${v(optionLabel("englishLevel", c.englishLevel))} · HSK : ${
      c.hskLevel != null ? v(optionLabel("hskLevel", String(c.hskLevel))) : "—"
    }`,
    `Budget : ${v(budgetLabel(c))} · Relevé bancaire possible : ${v(optionLabel("bankStatement", c.bankStatement))}`,
    `Démarrage : ${v(optionLabel("startReadiness", c.startReadiness))} · Paiement par : ${v(optionLabel("payer", c.payer))}`,
    `Offres proposées par le moteur : ${offers.length ? offers.join(" ; ") : "—"}`,
    ...block(extra.alternative, false),
    ...block(extra.indicative, true),
    `Commentaire : ${v(c.internalNotes)}`,
  ].join("\n");
}
