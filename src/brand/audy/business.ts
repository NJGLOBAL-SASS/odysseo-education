/**
 * Rubrique Business d'Audy : TOUS les prix, taux, seuils, délais et listes au même endroit.
 * Grille reprise à l'identique du cahier « Offres, tarifs et parcours client v5 » (08/12/2026) ;
 * seul le visa d'affaires suit la règle du fondateur (08/12/2026) : prix selon le profil.
 * Pour changer un prix, on le modifie ici, sans toucher au code des pages.
 *
 * Valeur `null` = [À FOURNIR / À CONFIRMER] : la ligne ou le bloc qui en dépend n'est PAS affiché.
 */

/** Devises affichées : FCFA (Afrique), euro (Europe et reste du monde), dollar canadien. */
export type Currency = "XAF" | "EUR" | "CAD";
/** Un prix fixé séparément dans chaque devise (pas de conversion automatique). */
export type Tri = Record<Currency, number>;

export const BUSINESS = {
  rates: {
    /** 1 $ US = ? dans chaque devise. [À FOURNIR] : tant que null, pas de « env. » sous les prix en dollars. */
    usd: null as Tri | null,
    /** 1 ¥ = ? dans chaque devise (prix en yuans des exemples terrain). [À FOURNIR]. */
    cny: null as Tri | null,
    /** Arrondi des équivalents « env. ». */
    round: { XAF: 5000, EUR: 5, CAD: 5 } as Tri,
  },

  /** Pays de la zone CFA (prix en FCFA). Les autres pays d'Afrique aussi, par défaut (à décider). */
  cfaCountries: [
    "Cameroun", "Gabon", "Tchad", "Congo", "Centrafrique", "Guinée équatoriale", "Côte d'Ivoire",
    "Sénégal", "Mali", "Burkina Faso", "Bénin", "Togo", "Niger", "Guinée-Bissau",
  ],

  consultation: { price: { XAF: 35_000, EUR: 95, CAD: 139 } as Tri, minutes: 45, deductionDays: 15 },
  productSearch: {
    price: { XAF: 50_000, EUR: 120, CAD: 175 } as Tri,
    products: 5,
    deductionDays: 30,
    /** [DÉLAI À CONFIRMER] en jours ouvrés. */
    deliveryDays: null as number | null,
  },
  audit: {
    price: { XAF: 120_000, EUR: 220, CAD: 320 } as Tri,
    reportDays: 3,
    /** [150 KM, À CONFIRMER] : déplacement inclus autour de Guangzhou ou de Zhenjiang. */
    includedKm: null as number | null,
  },
  premium: {
    price: { XAF: 150_000, EUR: 290, CAD: 425 } as Tri,
    suppliersMin: 5,
    suppliersMax: 10,
    /** [+ 50 000 F / + 95 € / + 139 CA$, À CONFIRMER] secteur supplémentaire. */
    extraSector: null as Tri | null,
  },
  equipmentStudy: {
    price: { XAF: 250_000, EUR: 390, CAD: 570 } as Tri,
    deductionDays: 60,
    /** [DÉLAI À CONFIRMER] texte libre, ex. « 10 jours ouvrés ». */
    delivery: null as string | null,
  },

  /** Achat et expédition clé en main : commission PAR TRANCHES (chaque taux sur la part de sa tranche). */
  turnkey: {
    /** Bornes hautes des tranches 1 à 3 ; au-delà, dernier taux. */
    bands: [
      { percent: 10, upTo: { XAF: 2_000_000, EUR: 3_000, CAD: 4_400 } as Tri },
      { percent: 8, upTo: { XAF: 5_000_000, EUR: 7_500, CAD: 11_000 } as Tri },
      { percent: 6, upTo: { XAF: 10_000_000, EUR: 15_000, CAD: 22_000 } as Tri },
    ],
    abovePercent: 5,
    minFee: { XAF: 50_000, EUR: 80, CAD: 115 } as Tri,
    minPurchase: { XAF: 500_000, EUR: 750, CAD: 1_100 } as Tri,
  },

  /** Accompagnement sur place, prix PAR JOUR en dollars US (pour tous). */
  onSite: {
    minDays: 2,
    maxDays: 14,
    depositPercent: 50,
    tiers: [
      { from: 2, to: 4, allIn: 240, expenses: 150 },
      { from: 5, to: 9, allIn: 200, expenses: 125 },
      { from: 10, to: 14, allIn: 185, expenses: 115 },
    ],
  },

  immersion: {
    price: { XAF: 1_650_000, EUR: 2_500, CAD: 3_650 } as Tri,
    days: 7,
    nights: 6,
    /** [PRIX À CONFIRMER] personne supplémentaire. */
    extraPerson: null as Tri | null,
    /** [DATES À CONFIRMER] départs groupés, ex. ["2027-04-12"]. */
    groupDates: null as string[] | null,
  },

  /**
   * Visa d'affaires (règle du fondateur, 08/12/2026) :
   * - passeport exempté (liste ci-dessous) : pas de procédure, on propose l'accompagnement ;
   * - client résidant en Afrique : fourchette affichée, prix exact selon le profil ;
   * - diaspora hors d'Afrique dont le passeport exige un visa : étude du dossier, puis rapport avec le tarif.
   */
  visa: {
    /** Fourchette Afrique en FCFA (fondateur, 08/12/2026) ; prix exact selon le profil, par devis. */
    africaRange: { min: 550_000, max: 750_000 } as { min: number; max: number } | null,
    /** Lettre d'invitation seule (Afrique). */
    invitationLetter: { XAF: 150_000, EUR: 150, CAD: 220 } as Tri,
    /** [LISTE À CONFIRMER] pays où les rendez-vous sont pris. null = non affiché. */
    appointmentCountries: null as string[] | null,
    /** [POLITIQUE À CONFIRMER] en cas de refus. null = non affiché. */
    refusalPolicy: null as string | null,
    /**
     * Entrée sans visa jusqu'à 30 jours, y compris pour affaires (passeports ordinaires de 49 pays),
     * prolongée jusqu'au 31/12/2028. Noms français de la liste des pays du formulaire.
     * Les exemptions bilatérales ne sont pas dans cette liste [À VÉRIFIER].
     */
    visaFreeUntil: "2028-12-31",
    visaFreeMaxDays: 30,
    visaFreeCountries: [
      // Union européenne (25)
      "Allemagne", "Autriche", "Belgique", "Bulgarie", "Chypre", "Croatie", "Danemark", "Espagne", "Estonie",
      "Finlande", "France", "Grèce", "Hongrie", "Irlande", "Italie", "Lettonie", "Luxembourg", "Malte", "Pays-Bas",
      "Pologne", "Portugal", "Roumanie", "Slovaquie", "Slovénie", "Suède",
      // Reste de l'Europe (10)
      "Andorre", "Islande", "Liechtenstein", "Macédoine du Nord", "Monaco", "Monténégro", "Norvège", "Royaume-Uni",
      "Russie", "Suisse",
      // Amériques (6)
      "Argentine", "Brésil", "Canada", "Chili", "Pérou", "Uruguay",
      // Asie-Pacifique (4)
      "Australie", "Corée du Sud", "Japon", "Nouvelle-Zélande",
      // Golfe (4)
      "Arabie saoudite", "Bahreïn", "Koweït", "Oman",
    ],
  },

  /** Groupage Afrique, tarif indicatif au m³ (CBM), transport + dédouanement + livraison compris. */
  groupage: {
    destinations: [
      { key: "douala", label: "Douala (Cameroun)", perCbm: 350_000 },
      { key: "libreville", label: "Libreville (Gabon)", perCbm: 300_000 },
      { key: "abidjan", label: "Abidjan (Côte d'Ivoire)", perCbm: 320_000 },
    ],
    /** [DÉLAIS À CONFIRMER] texte libre. */
    delays: null as string | null,
  },

  /**
   * Grille « S'installer en Chine, tarifs 2027 » (fondateur, 08/12/2026) : prix FERMES dans chaque
   * devise (pas de « environ »). FCFA du cahier ; euros du cahier, ajustés au plus près pour que les
   * lignes fassent le total ; CA$ = euros × 1,46 arrondis à 5 (taux choisi par le fondateur).
   * Valables jusqu'au `validUntil`, sous réserve d'une hausse des frais administratifs chinois.
   */
  quotesValidUntil: "2027-03-31",
  /** Pack Installation Chine (formule 1 Guangzhou, prix fixes ; formule 2 autres villes, sur devis). */
  installChina: {
    /** Lignes du devis Guangzhou. `null` = inclus. */
    lines: {
      company: { XAF: 577_000, EUR: 880, CAD: 1_285 } as Tri,
      permits: { XAF: 481_000, EUR: 735, CAD: 1_075 } as Tri,
      fee: { XAF: 455_000, EUR: 690, CAD: 1_005 } as Tri,
      pack: { XAF: 1_513_000, EUR: 2_305, CAD: 3_365 } as Tri,
      virtualOffice: { XAF: 770_000, EUR: 1_175, CAD: 1_715 } as Tri,
    },
    /** Honoraires Audy (accompagnement). */
    fee: { XAF: 455_000, EUR: 690, CAD: 1_005 } as Tri,
    /** Total Guangzhou avec bureau virtuel (« à partir de »). */
    from: { XAF: 2_283_000, EUR: 3_480, CAD: 5_080 } as Tri,
    /** Formule 2 (autres villes, ou bureau réel) : budget indicatif, devis après consultation. */
    otherCities: { min: { XAF: 1_942_000, EUR: 2_960, CAD: 4_320 } as Tri, max: { XAF: 3_254_000, EUR: 4_960, CAD: 7_240 } as Tri },
    /** Loyer d'un bureau réel, en yuans par mois, payé au propriétaire. */
    realOfficeRmb: { min: 1_500, max: 10_000 },
    cities: ["Guangzhou", "Shenzhen", "Foshan", "Yiwu", "Haikou (Hainan)"],
    delay: "20 à 40 jours ouvrés",
  },
  /** Pack Société Hong Kong (création à distance, jusqu'à 2 dirigeants ou actionnaires). */
  hongKong: {
    lines: {
      company: { XAF: 586_000, EUR: 890, CAD: 1_300 } as Tri,
      account: { XAF: 140_000, EUR: 215, CAD: 315 } as Tri,
      fee: { XAF: 197_000, EUR: 300, CAD: 440 } as Tri,
    },
    fee: { XAF: 197_000, EUR: 300, CAD: 440 } as Tri,
    from: { XAF: 923_000, EUR: 1_405, CAD: 2_055 } as Tri,
    /** Maintenance tout compris à partir de la 2e année, par an. */
    yearly: { XAF: 568_000, EUR: 865, CAD: 1_265 } as Tri,
  },
  /** Suivi annuel (Chine ou Hong Kong). [PROPOSITION À VALIDER] : null = masqué. */
  annualFollowUp: null as Tri | null,

  /** [À FOURNIR] délai de réponse sur WhatsApp, ex. « 24 h ». null = sans délai. */
  replyDelay: null as string | null,
  /** [À DÉCIDER] moyens de paiement Europe et Canada. null = « communiqués sur WhatsApp ». */
  europeCanadaPayment: null as string | null,
  /** [À CONFIRMER] solde de l'accompagnement et de l'Immersion. null = non affiché. */
  onSiteBalance: null as string | null,

  /** Témoignages RÉELS, avec accord écrit du client. Section masquée tant que la liste est vide. */
  testimonials: [] as { name: string; country: string; text: string }[],
  /** Photos ou vidéos des exemples terrain (public/), floutées. null = carte sans image. */
  proofMedia: { jeans: null as string | null, bags: null as string | null, foshan: null as string | null },
} as const;
