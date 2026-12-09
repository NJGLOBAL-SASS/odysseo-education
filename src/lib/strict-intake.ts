/**
 * ODY-58 · Formulaire en deux voies (marques avec brand.features.strictIntake, Audy).
 *
 * Dossier complet (analyse + rapport) seulement si : passeport valide (numéro, date, photo),
 * projet prêt (cette semaine / ce mois-ci) et relevés de la dernière année envoyés.
 * Sinon : « réponse courte » (prospect, message préparé, aucun rapport). Module pur, testé.
 */
import { INTAKE_TO_RENTREE, isValidPassportNumber, parseIsoDate } from "@/lib/qualification";
import { isIntakeFileUrl } from "@/lib/intake-files";

/** Réponses « prêt » à « Où en êtes-vous ? » (START_READINESS sans « browsing »). */
export const READY_STATES = ["week", "month"] as const;

export const PROSPECT_REASONS = ["bacPending", "noPassport", "passportInProgress", "browsing"] as const;

/** Réponse « en terminale » au diplôme du premier écran (jamais enregistrée comme diplôme). */
export const BAC_PENDING = "__terminale";
export type ProspectReason = (typeof PROSPECT_REASONS)[number];

/** Raison d'orienter vers la réponse courte ; null = dossier complet possible. Le Bac prime, puis le passeport. */
export function shortTrackReason(passportStatus: string, readiness: string, highestDegree = ""): ProspectReason | null {
  if (highestDegree === BAC_PENDING) return "bacPending";
  if (passportStatus === "none") return "noPassport";
  if (passportStatus === "inProgress") return "passportInProgress";
  if (!(READY_STATES as readonly string[]).includes(readiness)) return "browsing";
  return null;
}

/** Les deux réponses du premier écran sont données (on peut décider de la voie). */
export function gateAnswered(passportStatus: string, readiness: string) {
  return ["valid", "inProgress", "none"].includes(passportStatus) && ["week", "month", "browsing"].includes(readiness);
}

/** Délai de relance d'un prospect (jours) selon la raison. */
export const FOLLOW_UP_DAYS: Record<ProspectReason, number> = { bacPending: 30, noPassport: 45, passportInProgress: 30, browsing: 30 };

export function followUpDate(reason: ProspectReason, from = new Date()) {
  // En terminale : relance après les résultats du Bac et du GCE (le 20 juillet qui suit).
  if (reason === "bacPending") {
    const july = new Date(Date.UTC(from.getUTCFullYear(), 6, 20));
    return july.getTime() > from.getTime() ? july : new Date(Date.UTC(from.getUTCFullYear() + 1, 6, 20));
  }
  return new Date(from.getTime() + FOLLOW_UP_DAYS[reason] * 86_400_000);
}

/**
 * Date limite de validité exigée : 6 mois après le début de la rentrée visée
 * (« 2027-03 » → 1er septembre 2027). Rentrée inconnue : null.
 */
export function minPassportExpiry(targetIntake: string): Date | null {
  const rentree = INTAKE_TO_RENTREE[targetIntake];
  if (!rentree) return null;
  const [y, m] = rentree.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + 6, 1));
}

/** Passeport encore valide 6 mois après la rentrée (rentrée inconnue : simplement pas expiré). */
export function passportValidForIntake(expiry: string, targetIntake: string, today = new Date()) {
  const d = parseIsoDate(expiry);
  if (!d) return false;
  const min = minPassportExpiry(targetIntake) ?? new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + 1));
  return d.getTime() >= min.getTime();
}

type StrictInput = {
  passportStatus: string;
  passportNumber?: string | null;
  passportExpiry?: string | null;
  passportScanUrl?: string | null;
  transcriptsUrl?: string | null;
  startReadiness?: string | null;
  targetIntake: string;
};

/** Contrôle serveur du dossier complet : champ → code d'erreur. Vide = conforme. */
export function strictIntakeIssues(d: StrictInput): Record<string, string> {
  const issues: Record<string, string> = {};
  if (d.passportStatus !== "valid") issues.passportStatus = "passportRequired";
  if (!isValidPassportNumber(d.passportNumber ?? "")) issues.passportNumber = "passportNumber";
  if (!passportValidForIntake(d.passportExpiry ?? "", d.targetIntake)) issues.passportExpiry = "passportTooShort";
  if (!isIntakeFileUrl(d.passportScanUrl, "passport")) issues.passportScanUrl = "passportScanRequired";
  if (!isIntakeFileUrl(d.transcriptsUrl, "transcripts")) issues.transcriptsUrl = "transcriptsRequired";
  if (!(READY_STATES as readonly string[]).includes(d.startReadiness ?? "")) issues.startReadiness = "notReady";
  return issues;
}
