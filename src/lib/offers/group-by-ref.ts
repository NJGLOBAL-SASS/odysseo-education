/**
 * MAJ-OFFRES 27/12/2026 : la base peut avoir une ligne par filière pour une même référence
 * (MA-28 : 18 lignes). Le moteur et les rapports retrouvent une offre par sa référence : ces lignes
 * deviennent UNE offre, avec les seules filières encore ouvertes. Module pur.
 */
import type { Offer } from "@/lib/matching/types";

export function groupByRef(rows: { offer: Offer; program: string }[]): Offer[] {
  const groups = new Map<string, { offer: Offer; programs: Set<string> }>();
  for (const { offer, program } of rows) {
    const g = groups.get(offer.ref);
    if (g) g.programs.add(program);
    else groups.set(offer.ref, { offer, programs: new Set([program]) });
  }
  return [...groups.values()].map(({ offer, programs }) => {
    // Fiche complète portée par une seule ligne (offres RK) : aucune filière ne porte le nom de la ligne.
    const filieres = offer.filieres.filter((f) => programs.has(f.nom));
    if (!filieres.length || filieres.length === offer.filieres.length) return offer;
    return { ...offer, filieres, familles: [...new Set(filieres.map((f) => f.famille))] };
  });
}
