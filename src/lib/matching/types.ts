/**
 * Types du catalogue d'offres (data/offres/offres_2027.json) et du profil de
 * correspondance (PACK-02). Les noms suivent le JSON et matching_reference.py.
 */

/**
 * Cycles du catalogue (PACK-12 : langue, bachelor et mbbs, rentrée de mars 2027 ;
 * ODY-53 : preparatoire = année préparatoire / Foundation, offres de la base).
 */
export type Cycle = "master" | "phd" | "langue" | "bachelor" | "mbbs" | "preparatoire";
/** Cycles du moteur PACK-02 (Master / PhD). */
export type ResearchCycle = "master" | "phd";
export type OfferScore = "or" | "argent" | "bronze";
export type Role = "ambitieuse" | "cible" | "securite" | "alternative";

export interface OfferCriteria {
  age_min?: number;
  age_max?: number;
  moyenne_min_pct?: number;
  nationalites_exclues?: string[];
  diplomes_originaux?: boolean;
  eligibilite_omm_requise?: boolean;
  hsk_min?: number;
  anglais_ou_hsk_min?: number;
  releve_bancaire_usd?: number;
  ielts_min?: number;
  toefl_min?: number;
  duolingo_min?: number;
  certificat_anglais_obligatoire?: boolean;
  /** PACK-12 : test CSCA exigé (information, pas une exclusion). */
  csca_requis?: boolean;
  /** PACK-12 : offre réservée aux candidats asiatiques (toujours exclue). */
  reserve_asie?: boolean;
}

export interface OfferMajor {
  nom: string;
  famille: string;
  langue?: string;
}

export interface Offer {
  ref: string;
  cycle: Cycle;
  ville: string;
  province: string;
  nom_public: string;
  lieu_affiche: string;
  rentree: string;
  date_limite: string | null;
  langue: string;
  duree: string | null;
  bourse_texte: string | null;
  allocation_texte: string | null;
  logement_texte: string | null;
  conditions_texte: string | null;
  arguments: string[];
  allocation_min_rmb_mois: number;
  allocation_max_rmb_mois: number;
  logement_resume: string | null;
  scolarite_offerte_garantie: boolean;
  /** Interne : jamais renvoyé au client. */
  score: OfferScore;
  potentiel_or: boolean;
  familles: string[];
  filieres: OfferMajor[];
  /** Interne : jamais renvoyé au client. */
  criteres: OfferCriteria;
  /** Interne : jamais renvoyé au client. */
  statut: string;
  publiable: boolean;
  /** PACK-12 (langue, bachelor, mbbs) : coût annuel scolarité + logement (RMB), 0 si offert. */
  cout_annuel_rmb?: number;
  frais_langue_rmb?: number | null;
  frais_candidature_rmb?: number | null;
  /** MAJ-OFFRES 27/12/2026 : scolarité annuelle avant et après bourse (RMB), quand les deux sont connues. */
  scolarite_origine_rmb_an?: number | null;
  scolarite_apres_rmb_an?: number | null;
  /**
   * Jour d'ouverture des candidatures à l'université. Renseigné : `date_limite` est notre date d'arrêt
   * (dossiers déposés dès l'ouverture), pas celle de l'université.
   */
  ouverture_candidatures?: string;
  /**
   * ODY-53 : offre lue dans la base (vue offers_open) et non dans le JSON. Les champs ci-dessous
   * n'existent que pour ces offres.
   */
  db?: DbOfferExtra;
}

/** ODY-53 : données d'une offre de la base (cartes publiques, moteur, dashboard). */
export interface DbOfferExtra {
  id: number;
  /** Interne : identifiant de l'offre chez la source. Jamais affiché au public. */
  sourceOfferId: string;
  /** Coût annuel après bourse (scolarité + logement retenu), en FCFA. */
  coutAnnuelFcfa: number | null;
  scolariteGratuite: boolean;
  /** « chinois » | « anglais » | « bilingue ». */
  langueEnseignement: string | null;
  nomMasque: string;
  /** Jours avant la date limite (null : pas de date). */
  joursRestants: number | null;
}

export interface OfferCatalogue {
  meta: { version: string; mise_a_jour?: string; source?: string; devise?: string; note?: string };
  familles: { slug: string; libelle_fr: string }[];
  offres: Offer[];
}

export type EnglishProfile =
  | { type: "ielts" | "toefl" | "duolingo"; score: number }
  | { type: "etudes_en_anglais" }
  | { type: "aucun" };

export interface MatchingProfile {
  cycle: ResearchCycle;
  domaines: string[];
  filiere_libre?: string | null;
  age?: number | null;
  moyenne_pct?: number | null;
  anglais?: EnglishProfile;
  hsk?: number | null;
  releve_bancaire_usd_max?: number | null;
  diplomes_originaux?: boolean | null;
  nationalite?: string | null;
  financement?: "bourse_uniquement" | "partiel" | "total" | null;
  eligible_omm?: boolean;
}

export interface Recommendation {
  ref: string;
  role: Role;
  ville: string;
  total: number;
  filieres_correspondantes: string[];
}

/** Champs d'une offre recommandée renvoyés au navigateur (aucun score, critère ni statut). */
export interface PublicRecommendation {
  ref: string;
  role: Role;
  cycle: Cycle;
  lieu_affiche: string;
  arguments: string[];
  langue: string;
  duree: string | null;
  date_limite: string | null;
  ouverture_candidatures?: string;
  filieres_correspondantes: string[];
}

/** Ce qui est enregistré avec le dossier. */
export interface StoredRecommendation {
  ref: string;
  role: Role;
}
