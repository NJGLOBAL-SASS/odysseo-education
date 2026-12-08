/**
 * Rubrique Business d'Audy : TOUS les tarifs, taux et réglages au même endroit.
 * Offres et tarifs présentés à la cliente Kelly le 07/12/2026 (visa d'affaires ajouté le 08/12/2026).
 * Ils font foi. Pour changer un prix, on le modifie ici, sans toucher au code des pages.
 *
 * Valeur `null` = [À CONFIRMER] : le bloc ou la mention qui en dépend n'est PAS affiché sur le site.
 */
export const BUSINESS = {
  rates: {
    /** 1 € = 655,957 FCFA (parité fixe). */
    eurFcfa: 655.957,
    /** 1 $ = ? FCFA. [À CONFIRMER] : tant que null, aucun équivalent en $ ni en FCFA des prix en $. */
    usdFcfa: null as number | null,
  },

  consultation: {
    fcfa: 50_000,
    minutes: 45,
    /** Déduite du Pack Premium s'il est pris dans ce délai (jours). */
    premiumDeductionDays: 15,
  },

  premium: {
    fcfa: 100_000,
    suppliersMin: 5,
    suppliersMax: 10,
    /** Suivi : 1 mois, 3 jours par semaine. */
    followUpDaysPerWeek: 3,
  },

  productSearch: { fcfa: 30_000, maxProducts: 5 },

  /** Accompagnement sur place, prix PAR JOUR en dollars. */
  onSite: {
    minDays: 2,
    /** Au-delà : sur devis. */
    maxDays: 14,
    depositPercent: 50,
    tiers: [
      { from: 1, to: 4, allIn: 240, expenses: 150 },
      { from: 5, to: 9, allIn: 200, expenses: 120 },
      { from: 10, to: 14, allIn: 180, expenses: 100 },
    ],
  },

  /** Achat et expédition clé en main : commission sur le montant des achats. */
  turnkey: {
    tiers: [
      { upToFcfa: 2_000_000, percent: 10 },
      { upToFcfa: 5_000_000, percent: 9 },
      { upToFcfa: 10_000_000, percent: 8 },
    ],
    /** Au-delà du dernier palier : commission négociable. */
    minFeeFcfa: 50_000,
  },

  /** Procédure de visa d'affaires. Le prix en euros est FIXÉ (jamais recalculé avec le taux). */
  visa: {
    fcfa: 750_000,
    eur: 1_200,
    /**
     * Nationalités (noms français de la liste des pays du formulaire, ex. « Singapour ») peut-être
     * exemptées de visa pour un court séjour. [À REMPLIR ET À VÉRIFIER PAR L'ÉQUIPE] : vide au départ.
     */
    visaFreeCountries: [] as string[],
    /** [À CONFIRMER] Paiement du visa (totalité ou acompte). null = non affiché. */
    paymentTerms: null as string | null,
    /** [À CONFIRMER] Conduite en cas de refus de l'ambassade. null = non affiché. */
    refusalPolicy: null as string | null,
  },

  /** [À CONFIRMER] Délai de réponse affiché après une demande (« 24 h »). null = sans délai. */
  replyDelay: null as string | null,

  /** [À CONFIRMER] Moyens de paiement France / Europe (« virement ou Western Union »). null = « communiqués sur WhatsApp ». */
  europePayment: null as string | null,

  /** [À CONFIRMER] Un Pack Premium couvre-t-il deux secteurs ? null = rien d'affiché. */
  premiumSectorsNote: null as string | null,

  /** [À CONFIRMER] Expédition jusqu'en France. null = rien d'affiché. */
  franceShippingNote: null as string | null,

  /**
   * Témoignages RÉELS, avec accord écrit du client. Section masquée tant que la liste est vide.
   * Jamais de faux avis.
   */
  testimonials: [] as { name: string; country: string; text: string }[],

  /**
   * Photos ou vidéos des exemples terrain (public/), visages et noms de fournisseurs floutés.
   * null = [PHOTO/VIDÉO À FOURNIR] : la carte s'affiche sans image.
   */
  proofMedia: {
    jeans: null as string | null,
    bags: null as string | null,
    foshan: null as string | null,
  },
} as const;
