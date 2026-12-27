/**
 * MAJ-OFFRES 27/12/2026 : phrases du rapport pour une offre (profil copié pour Claude). Module pur.
 * Règle : la scolarité d'origine est toujours à côté du montant après bourse, quand elle est connue.
 */
import type { Offer } from "./types";

const rmb = (n: number) => `${String(n).replace(/\B(?=(\d{3})+$)/g, " ")} RMB/an`;
const day = (iso: string) => iso.slice(0, 10).split("-").reverse().join("/");

/** « (au lieu de 11 250 RMB/an) », vide si la scolarité d'origine est inconnue ou n'a pas baissé. */
export function insteadOf(origin: number | null | undefined, after: number | null | undefined) {
  return origin != null && after != null && origin > after ? ` (au lieu de ${rmb(origin)})` : "";
}

export function tuitionText(o: Offer): string | null {
  const after = o.scolarite_apres_rmb_an;
  if (after == null) return null;
  return `${after === 0 ? "scolarité offerte" : `scolarité ${rmb(after)} après bourse`}${insteadOf(o.scolarite_origine_rmb_an, after)}`;
}

export function deadlineText(o: Offer): string | null {
  if (!o.date_limite) return null;
  return o.ouverture_candidatures
    ? `Dossiers acceptés jusqu'au ${day(o.date_limite)}. Candidatures déposées dès l'ouverture, le ${day(o.ouverture_candidatures)}`
    : `date limite ${day(o.date_limite)}`;
}
