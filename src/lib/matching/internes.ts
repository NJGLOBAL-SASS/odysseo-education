/**
 * Correspondance référence → vraie université et partenaire. CONFIDENTIEL (PACK-02).
 * Lu uniquement par le tableau de bord de l'équipe (composant serveur protégé).
 * Ne jamais importer dans un composant client ni renvoyer par une API publique.
 * ODY-53 : les offres de la base y sont ajoutées par ensureCatalogue() (catalogue.ts).
 */
import "server-only";

import internesJson from "../../../data/offres/offres_2027_internes.json";

export interface InternalOffer {
  ref: string;
  universite: string;
  partenaire: string;
  classement_selon_partenaire: string | null;
  note_interne: string | null;
}

const jsonByRef = new Map<string, InternalOffer>(
  (internesJson as unknown as { offres: InternalOffer[] }).offres.map((o) => [o.ref, o]),
);
let dbByRef = new Map<string, InternalOffer>();

/** ODY-53 : remplace les correspondances des offres de la base (appelé par ensureCatalogue). */
export function setDbInternalOffers(map: Map<string, InternalOffer>) {
  dbByRef = map;
}

export function getInternalOffer(ref: string): InternalOffer | undefined {
  return jsonByRef.get(ref) ?? dbByRef.get(ref);
}

/** Clé « université » (nom réel en minuscules) : une seule offre par université dans un rapport. */
export function universityKey(ref: string): string | null {
  return getInternalOffer(ref)?.universite.trim().toLowerCase() || null;
}
