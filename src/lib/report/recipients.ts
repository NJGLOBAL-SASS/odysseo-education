/**
 * Destinataires du rapport d'analyse (règle Audy du 06/12/2026). Module pur.
 *
 * - Le rapport (PDF + message 1) est toujours rédigé pour l'étudiant, à son prénom.
 * - Le parent ou tuteur reçoit en plus un message court (message 2) quand il est destinataire.
 * - Mineur : toujours les deux. Sans parent ou tuteur renseigné : l'étudiant seul.
 * - Les relances de paiement vont à la personne qui finance ; celles de documents à l'étudiant.
 *
 * Règle du fondateur du 08/12/2026 (remplace la précédente pour le rapport et ses relances) :
 * le rapport et TOUTES ses relances partent au même numéro, celui de la personne qui a rempli
 * le formulaire (`mainContact`) : le parent s'il l'a rempli, sinon l'étudiant.
 */
export const REPORT_RECIPIENTS = ["student", "parent", "both"] as const;
export type ReportRecipients = (typeof REPORT_RECIPIENTS)[number];

/** Valeur enregistrée à la création du dossier. */
export function reportRecipientsFor(o: { minor: boolean; hasGuardian: boolean; chosen?: string | null }): ReportRecipients {
  if (!o.hasGuardian) return "student";
  if (o.minor) return "both";
  return (REPORT_RECIPIENTS as readonly string[]).includes(o.chosen ?? "") ? (o.chosen as ReportRecipients) : "both";
}

type CandidateLike = {
  managedBy: string;
  filledBy?: string | null;
  reportRecipients?: string | null;
  guardianWhatsapp?: string | null;
  age?: number | null;
};

/** Destinataires effectifs, y compris pour les dossiers antérieurs (sans `reportRecipients`). */
export function effectiveRecipients(c: CandidateLike): ReportRecipients {
  if (!c.guardianWhatsapp) return "student";
  if (c.age != null && c.age < 18) return "both";
  if ((REPORT_RECIPIENTS as readonly string[]).includes(c.reportRecipients ?? "")) return c.reportRecipients as ReportRecipients;
  // Anciens dossiers : financé par un parent ou tuteur → les deux ; sinon l'étudiant.
  return c.managedBy === "self" ? "student" : "both";
}

/** Numéro qui reçoit le rapport et ses relances : le parent s'il a rempli le formulaire, sinon l'étudiant. */
export function mainContact(c: { filledBy?: string | null; guardianWhatsapp?: string | null }): "student" | "parent" {
  return c.filledBy === "parent" && Boolean(c.guardianWhatsapp?.trim()) ? "parent" : "student";
}

export const MAIN_CONTACT_LABEL = {
  student: "l'étudiant",
  parent: "le parent ou tuteur (il a rempli le formulaire)",
} as const;

/** Même libellé dans la langue du tableau de bord. */
export const mainContactLabel = (c: Parameters<typeof mainContact>[0], locale = "fr"): string =>
  locale === "en"
    ? { student: "the student", parent: "the parent or guardian (they filled in the form)" }[mainContact(c)]
    : MAIN_CONTACT_LABEL[mainContact(c)];

export const sendsToStudent = (r: ReportRecipients) => r !== "parent";
export const sendsToParent = (r: ReportRecipients) => r !== "student";

/** « Rempli par » affiché : réponse du formulaire, sinon déduction des anciens dossiers (signalée). */
export function filledByLabel(c: Pick<CandidateLike, "filledBy" | "managedBy">, locale = "fr"): string {
  if (locale === "en") {
    if (c.filledBy === "student" || c.filledBy === "parent") return c.filledBy;
    return c.managedBy === "self" ? "student (inferred)" : "parent (inferred)";
  }
  if (c.filledBy === "student") return "étudiant";
  if (c.filledBy === "parent") return "parent";
  return c.managedBy === "self" ? "étudiant (déduit)" : "parent (déduit)";
}

export const RECIPIENTS_LABEL: Record<ReportRecipients, string> = {
  student: "l'étudiant",
  parent: "le parent ou tuteur",
  both: "l'étudiant et le parent ou tuteur",
};
