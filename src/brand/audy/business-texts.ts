/**
 * Rubrique Business d'Audy : textes de la page /business (français d'abord).
 * Repris du cahier « Offres, tarifs et parcours client v5 » (08/12/2026), adaptés à Audy Consulting.
 * Règles : aucun nom ni contact de fournisseur (un MARCHÉ peut être nommé), jamais de promesse de
 * visa, aucune preuve ni témoignage inventé. Les prix viennent de ./business.ts.
 */
export const BUSINESS_TEXTS = {
  seo: {
    title: "Acheter en Chine avec Audy Consulting – sourcing et voyage d'achat",
    description:
      "Recherche de produits, fournisseurs vérifiés, voyage d'achat accompagné, achat clé en main, groupage, visa d'affaires et société en Chine ou à Hong Kong. Pour l'Afrique francophone et la diaspora.",
  },
  hero: {
    eyebrow: "Business en Chine",
    title: "Acheter en Chine, sans tourner en rond.",
    subtitle:
      "Que vous soyez à Douala, Paris ou Montréal, nous trouvons, vérifions et achetons pour vous en Chine, puis nous expédions jusqu'à votre porte.",
    proof: "Audy a 3 ans d'expérience en Chine et répond en live chaque jour sur TikTok.",
    cta: "Demander mon devis",
    whatsapp: "Écrire sur WhatsApp",
    waText: "Bonjour Audy, je viens du site (Business).",
  },
  currency: {
    label: "Prix en",
    options: { XAF: "FCFA", EUR: "€", CAD: "CA$" },
    note: "Transport international et droits de douane non compris, sauf mention contraire.",
  },
  profiles: {
    eyebrow: "Pour qui",
    title: "Vous vous reconnaissez ?",
    cta: "Voir les offres",
    items: [
      { key: "trader_africa", title: "Commerçant ou PME en Afrique", text: "Acheter moins cher, à la source, sans vous faire arnaquer.", target: "sourcing" },
      { key: "diaspora_invest", title: "Diaspora qui investit au pays", text: "Équiper une unité de production, un commerce, un chantier au Cameroun, en Côte d'Ivoire…", target: "conseils" },
      { key: "diaspora_sell", title: "Diaspora qui vend en Europe ou au Canada", text: "Lancer ou approvisionner une boutique, un e-commerce, une marque ; facturer à l'international.", target: "conseils" },
      { key: "explorer", title: "Voir la Chine ou s'y installer", text: "Visiter marchés, usines et Foire de Canton ; créer votre société en Chine et y vivre.", target: "voyage" },
      { key: "ecommerce", title: "Projet e-commerce", text: "Lancer une boutique en ligne rentable avec un bon produit.", target: "ecommerce" },
    ] as const,
  },
  groups: {
    sourcing: { eyebrow: "Sourcing", title: "Trouver, vérifier et acheter" },
    conseils: { eyebrow: "Conseils", title: "Préparer votre projet" },
    voyage: { eyebrow: "Venir en Chine", title: "Sur place, avec Audy" },
    logistique: { eyebrow: "Logistique", title: "Groupage et expédition" },
    asie: { eyebrow: "S'implanter en Asie", title: "Votre société en Chine ou à Hong Kong" },
    ecommerce: { eyebrow: "E-commerce", title: "Lancer votre boutique en ligne" },
  },
  offers: {
    choose: "Je choisis cette offre",
    best: "Le plus complet",
    onQuote: "Sur devis",
    from: "à partir de",
    perYear: "/ an",
    consultation: {
      name: "Consultation",
      points: (minutes: number) => [
        `Appel de ${minutes} minutes, en visio ou sur WhatsApp, avec Audy, basée en Chine.`,
        "Nous étudions votre projet : quels produits, quelles villes, quels marchés ou usines, quelle période, et un ordre de grandeur des coûts.",
        "Vous recevez ensuite un résumé écrit des recommandations.",
      ],
      note: (days: number) =>
        `Montant déduit du Pack Premium ou des honoraires d'un Pack Installation Chine ou Société Hong Kong si vous signez dans les ${days} jours.`,
    },
    productSearch: {
      name: "Recherche de produits",
      points: (n: number, days: number | null) =>
        [
          `Jusqu'à ${n} produits d'un même secteur, avec 2 à 3 offres d'usines comparées pour chacun : prix usine, quantité minimum, photos, délai de production.`,
          days ? `Remise sous ${days} jours ouvrés.` : null,
          "Idéal avant un voyage, ou pour acheter à distance.",
        ].filter(Boolean) as string[],
      note: (days: number) => `Les contacts des fournisseurs ne sont pas inclus. Montant déduit de la commission si vous achetez avec nous dans les ${days} jours.`,
    },
    audit: {
      name: "Audit fournisseur",
      points: (reportDays: number, km: number | null) =>
        [
          "Une journée sur place dans l'usine : licence, capacité de production, ligne de fabrication, échantillons.",
          `Rapport avec photos et vidéos sous ${reportDays} jours ouvrés.`,
          km ? `Déplacement inclus jusqu'à ${km} km de Guangzhou ou de Zhenjiang ; au-delà, billets de train ou d'avion en plus.` : null,
        ].filter(Boolean) as string[],
    },
    premium: {
      name: "Pack Premium",
      points: (min: number, max: number, extra: string | null) => [
        `Consultation de 45 minutes + livret PDF de votre secteur + ${min} à ${max} fournisseurs sélectionnés avec leurs contacts.`,
        "Chaque fournisseur porte un statut : testé, visité ou recommandé.",
        "Un mois de suivi sur WhatsApp : nous répondons à vos questions le lundi, le mercredi et le vendredi.",
        extra ? `Couvre un secteur. Secteur supplémentaire : ${extra}.` : "Couvre un secteur.",
      ],
    },
    compare: "La Recherche de produits vous donne des prix et des photos. Le Pack Premium vous donne les fournisseurs, leurs contacts et un mois de suivi.",
    equipmentStudy: {
      name: "Étude de projet d'équipement",
      badge: "Pour la diaspora",
      points: (delivery: string | null) => [
        "Pour équiper une unité de production, un atelier, un chantier ou un laboratoire, au pays ou ailleurs.",
        "Nous analysons votre besoin (capacité, énergie disponible, surface, budget) et vous remettons 3 devis de fabricants comparés.",
        "Budget complet estimé : machines, transport, dédouanement estimé, installation.",
        delivery ? `Restitution d'une heure en visio. Remise sous ${delivery}.` : "Restitution d'une heure en visio.",
      ],
      note: (days: number) => `Montant déduit de la commission si vous commandez avec nous dans les ${days} jours.`,
    },
    turnkey: {
      name: "Achat et expédition clé en main",
      intro: "Vous ne voyagez pas : nous achetons pour vous. Commission par tranches : chaque taux s'applique seulement à la part du montant qui tombe dans sa tranche.",
      colBand: "Tranche",
      colRate: "Taux",
      upTo: (v: string) => `jusqu'à ${v}`,
      between: (a: string, b: string) => `de ${a} à ${b}`,
      above: (v: string) => `au-delà de ${v}`,
      minimums: (fee: string, purchase: string) => `Commission minimum : ${fee}. Montant d'achat minimum : ${purchase}.`,
      included:
        "Inclus : négociation, commande, factures des fournisseurs transmises, contrôle qualité avant expédition (photos et vidéo, comptage, vérification par rapport à la commande), regroupement des colis et remise au groupage ou à votre transitaire.",
      norms: "Pour l'Europe et le Canada : nous vérifions avec l'usine les normes de votre pays (marquage CE en Europe, exigences canadiennes) et les documents nécessaires avant de commander.",
      excluded: "Non inclus : le transport et la douane, sauf avec notre groupage Afrique qui les inclut.",
      calculator: {
        title: "Calculez votre commission",
        label: "Montant de vos achats",
        fee: "Commission",
        rate: (r: string) => `soit un taux réel de ${r}`,
        belowMin: (min: string) =>
          `Notre minimum pour l'achat clé en main est de ${min}. Pour un premier petit achat, la Recherche de produits ou la Consultation sont plus adaptées.`,
      },
    },
    onSite: {
      name: "Accompagnement sur place en Chine",
      text: "Audy vous accompagne sur les marchés et dans les usines. Deux formules ; le tarif par jour dépend de la durée totale.",
      colDuration: "Durée",
      colAllIn: "Tout compris",
      colExpenses: "Frais à votre charge",
      perDay: "/ jour",
      days: (from: number, to: number) => `${from} à ${to} jours`,
      allIn: "le logement, les repas et les déplacements sur place d'Audy sont à notre charge.",
      expenses: "vous payez le logement, les repas et les déplacements sur place d'Audy.",
      conditions: (min: number, deposit: number, max: number) =>
        `Minimum ${min} jours ; billets de train ou d'avion entre deux villes en plus ; acompte de ${deposit} % à la réservation ; au-delà de ${max} jours, sur devis.`,
    },
    simulator: {
      title: "Simulez votre accompagnement",
      days: "Nombre de jours",
      formula: "Formule",
      allIn: "Tout compris",
      expenses: "Frais à votre charge",
      total: "Total",
      perDay: (n: string) => `soit ${n} par jour`,
      plusExpenses: "+ logement, repas et déplacements sur place d'Audy",
      deposit: (n: string) => `Acompte à la réservation : ${n}`,
    },
    immersion: {
      name: "Immersion Chine 7 jours",
      points: [
        "7 jours d'accompagnement tout compris : marchés, usines et, selon la période, Foire de Canton.",
        "Hôtel 4 étoiles, 6 nuits en chambre individuelle ; transferts aéroport et déplacements sur place.",
        "Consultation de préparation avant le départ et liste de produits cibles.",
        "Lettre d'invitation incluse si votre passeport demande un visa.",
      ],
      excluded: "Non inclus : vol international, train ou avion entre deux villes, vos repas, frais de visa de l'ambassade.",
      extraPerson: (v: string) => `Personne supplémentaire : ${v}.`,
      groupDates: (v: string) => `Départs groupés : ${v}.`,
    },
    groupage: {
      name: "Groupage Afrique et expédition",
      intro: "Tarifs indicatifs au m³ (CBM), transport, dédouanement et livraison compris.",
      colDestination: "Destination",
      colRate: "Tarif indicatif",
      perCbm: "/ m³",
      others: "Autres pays d'Afrique",
      europe: "Europe (France, Belgique…) et Canada",
      europeRate: "Sur devis, maritime groupé ou aérien",
      note: (delays: string | null) =>
        `Tarifs indicatifs, devis final selon la nature et le volume de la marchandise.${delays ? ` Délai moyen : ${delays}.` : ""}`,
      calculator: { title: "Estimez votre groupage", volume: "Volume (m³)", destination: "Destination", estimate: "Estimation" },
    },
    installChina: {
      name: "Pack Installation Chine",
      subtitle: "Société, permis de travail et de résidence",
      intro:
        "Pour créer votre propre société en Chine (société à capitaux 100 % étrangers, de commerce ou de services), obtenir votre permis de travail et de résidence, puis inviter vos partenaires sous votre propre société. Les démarches sont réalisées par un cabinet local ; Audy pilote votre dossier en français, de bout en bout.",
      price: (from: string, fee: string) =>
        `Budget total à partir de ${from} pour Guangzhou avec bureau virtuel, dont ${fee} d'honoraires Audy Consulting. Devis exact après étude de votre dossier.`,
      cities: (list: string) => `Villes disponibles : ${list}.`,
      included:
        "Ce qui est compris : étude de faisabilité, choix de la ville, de la structure et du type de bureau, préparation des documents, interface en français avec le cabinet et les administrations, suivi jusqu'à la remise des permis, aide à l'ouverture du compte bancaire, accueil en Chine.",
      excluded:
        "Non compris : frais de visa payés à l'immigration, traductions et légalisations de vos documents, visite médicale en Chine, capital social de la société, billets et séjour.",
      documents:
        "Documents demandés (liste indicative) : diplôme et casier judiciaire légalisés par l'ambassade de Chine, attestation d'expérience professionnelle, passeport, photo d'identité numérique ; en Chine : visite médicale et déclaration d'hébergement. La liste exacte vous est envoyée après étude.",
      delay: (d: string) => `Délai indicatif : ${d}.`,
      disclaimer:
        "Le permis de travail et le permis de résidence sont accordés par les autorités chinoises. Nous vérifions votre éligibilité avant de commencer, mais nous ne pouvons pas garantir leur décision.",
      path: "Parcours : consultation de 45 minutes (vérification de l'éligibilité, déduite des honoraires si vous signez), puis devis en deux lignes (frais du cabinet au réel + honoraires Audy Consulting), puis signature.",
      followUp: (v: string) => `Suivi annuel (option) : rappels et renouvellements du bureau et des permis, relais avec le comptable : ${v} par an.`,
    },
    hongKong: {
      name: "Pack Société Hong Kong",
      intro:
        "Une société internationale, créée à distance en quelques jours, avec un compte bancaire multidevises, pour acheter en Chine et facturer vos clients partout dans le monde.",
      price: (from: string) => `Votre société à Hong Kong à partir de ${from}, honoraires compris. Devis exact après étude.`,
      included:
        "Ce qui est compris : choix de la structure, préparation des documents, interface en français avec le cabinet, accompagnement pour l'ouverture du compte bancaire, conseils pour facturer et payer vos fournisseurs.",
      account:
        "Votre société reçoit un compte professionnel multidevises, ouvert chez Airwallex ou XTransfer, ou dans une banque selon votre éligibilité, vérifiée au moment de la création.",
      delays: "Société créée en 3 à 5 jours ouvrés après réception des documents ; compte bancaire en 5 à 10 jours.",
      disclaimer:
        "La création dépend de l'approbation du registre des sociétés de Hong Kong. L'ouverture du compte est décidée par l'établissement (banque ou plateforme de paiement) : nous ne pouvons pas la garantir.",
      warning: "Une société à Hong Kong ne donne pas de visa ni de permis de séjour en Chine ou à Hong Kong. Pour vivre et travailler en Chine, voir le Pack Installation Chine.",
      yearly: (a: string, b: string) =>
        `À partir de la 2e année, maintenance annuelle tout compris (revue annuelle, renouvellement de l'adresse, comptabilité, audit et déclaration fiscale) : à partir de ${a} par an, ou ${b} avec notre suivi.`,
    },
    compareAsia: {
      title: "Chine ou Hong Kong ?",
      rows: [
        ["Pour qui", "Vivre et travailler en Chine", "Commercer à l'international depuis chez soi"],
        ["Permis de travail et de résidence", "Oui", "Non"],
        ["Présence en Chine", "Nécessaire (visite médicale, permis)", "Non, tout à distance"],
        ["Délai", "20 à 40 jours ouvrés", "3 à 5 jours ouvrés (+ banque 5 à 10 jours)"],
      ] as const,
      budget: "Budget total de départ",
    },
    ecommerce: {
      name: "Accompagnement e-commerce",
      points: [
        "Un accompagnement individuel, en séances live avec un expert, pour lancer ou faire grandir votre boutique en ligne.",
        "Au programme selon votre niveau : choix d'un produit gagnant, sourcing en Chine, création de la boutique Shopify, publicités Facebook, Instagram et TikTok, lancement et optimisation.",
        "Débutant, déjà lancé ou en croissance : le programme et le nombre de séances sont adaptés à votre situation.",
      ],
      price: "Sur devis, après une consultation de diagnostic (45 min).",
      cta: "Réserver mon diagnostic e-commerce",
    },
  },
  visa: {
    eyebrow: "Visa d'affaires",
    title: "Faut-il un visa pour venir en Chine ?",
    intro: "Indiquez votre pays de résidence et votre nationalité (passeport) : nous vous disons tout de suite ce qui s'applique à vous.",
    residence: "Pays de résidence",
    nationality: "Nationalité (passeport)",
    placeholder: "Choisir",
    exempt: {
      title: "Bonne nouvelle : pas besoin de visa",
      text: (days: number, until: string) =>
        `Avec votre passeport, vous pouvez entrer en Chine sans visa pour un séjour d'affaires de ${days} jours maximum (règle valable jusqu'au ${until}). Nous vérifions avec vous avant votre départ.`,
      offer: "Pas de procédure de visa à payer : venez directement, et laissez Audy vous accompagner sur les marchés et dans les usines.",
      cta: "Voir l'accompagnement sur place",
    },
    africa: {
      title: "Visa d'affaires : nous montons votre dossier",
      range: (r: string) => `${r.charAt(0).toUpperCase()}${r.slice(1)}, selon votre profil.`,
      noRange: "Le prix dépend de votre profil.",
      text: "Envoyez-nous votre demande : nous étudions votre profil et vous envoyons un devis sur WhatsApp.",
      invitation: (v: string) => `Lettre d'invitation seule : ${v}.`,
    },
    diaspora: {
      title: "Visa d'affaires : devis après étude",
      text: "Votre passeport demande un visa et vous vivez hors d'Afrique : la procédure dépend de votre pays de résidence. Nous étudions votre dossier, puis nous vous envoyons un rapport avec le tarif exact.",
    },
    includedTitle: "Ce qui est compris",
    included: [
      "Notre accompagnement pendant toute la procédure",
      "La lettre d'invitation",
      "Le montage complet du dossier",
      "La prise de rendez-vous au centre de visa",
    ],
    excludedTitle: "Ce qui n'est pas compris",
    excluded: ["Les frais de visa, payés directement au centre de visa", "Le billet d'avion et le séjour"],
    documents: "Documents : la liste dépend de votre pays, nous vous l'envoyons sur WhatsApp.",
    appointments: (list: string) => `Pays où nous prenons les rendez-vous : ${list}.`,
    payment: "Paiement : 50 % à l'ouverture du dossier, 50 % avant le dépôt.",
    disclaimer:
      "La décision d'accorder le visa appartient à l'ambassade. Nous montons un dossier complet, mais nous ne pouvons pas garantir le visa.",
    ctaForm: "Demander mon devis visa",
    ctaWhatsapp: "Écrire sur WhatsApp",
  },
  proofs: {
    eyebrow: "Exemples terrain",
    title: "Ce que nous voyons sur place",
    note: "Prix constatés lors de nos derniers achats, à titre indicatif.",
    items: [
      { key: "jeans", title: "Jeans au marché de Yulong", lines: ["5 pièces minimum", "80 à 140 ¥ la pièce"] },
      { key: "bags", title: "Sacs", lines: ["Minimum à la douzaine", "80 à 130 ¥ la pièce"] },
      { key: "foshan", title: "Meubles et matériaux à Foshan", lines: ["Usine visitée avec des clients", "Vidéo de la visite disponible sur demande"] },
    ] as const,
    tiktokTitle: "En live chaque jour sur TikTok",
    tiktokText: "Audy répond en direct tous les jours : la meilleure preuve qu'elle est vraiment en Chine.",
    tiktokCta: "Voir les lives",
    testimonialsTitle: "Ils ont acheté avec Audy",
  },
  practical: {
    eyebrow: "Quand venir en Chine",
    title: "Foire de Canton, printemps 2027",
    phases: [
      ["Phase 1", "15 – 19 avril", "Électronique, électroménager, machines, véhicules et pièces, éclairage, outillage"],
      ["Phase 2", "23 – 27 avril", "Articles de maison, cuisine, décoration, cadeaux, meubles, matériaux de construction"],
      ["Phase 3", "1er – 5 mai", "Textile, vêtements, chaussures, sacs, jouets, bureau, santé et beauté"],
    ] as const,
    fairNote: "Dates prévisionnelles, à confirmer sur le site officiel de la Foire. Session d'automne : mi-octobre à début novembre.",
    tips: [
      "Évitez de mi-janvier à début mars : les usines ferment autour du Nouvel An chinois (6 février 2027).",
      "Durée conseillée : 5 à 7 jours pour un secteur dans une région ; 10 à 12 jours pour deux projets dans deux régions.",
      "Certains produits (ustensiles de cuisine, jouets, cosmétiques, électrique) doivent respecter les normes européennes ou canadiennes. Nous en tenons compte dès le choix des usines.",
    ],
  },
  payment: {
    title: "Paiement",
    rule: "Le paiement se fait avant le début de chaque prestation, ou par acompte quand c'est indiqué. Nos coordonnées de paiement vous sont envoyées sur WhatsApp.",
    rows: (balance: string | null): [string, string][] => [
      ["Consultation, Recherche de produits, Audit, Pack Premium, Étude de projet", "100 % à la commande"],
      ["Accompagnement sur place, Immersion Chine", balance ? `50 % à la réservation, solde ${balance}` : "50 % à la réservation"],
      ["Visa d'affaires", "50 % à l'ouverture du dossier, 50 % avant le dépôt"],
      ["Pack Installation Chine (honoraires)", "50 % à la signature, 50 % à l'obtention de la licence de la société"],
      ["Pack Société Hong Kong", "100 % à la signature (honoraires et frais du cabinet)"],
    ],
    africa: "Afrique : Orange Money, MTN MoMo ou virement.",
    europe: (v: string | null) => (v ? `Europe et Canada : ${v}.` : "Europe et Canada : modalités communiquées sur WhatsApp."),
  },
  faq: {
    eyebrow: "Questions fréquentes",
    title: "Vos questions",
    items: (o: { replyDelay: string | null; visaFreeDays: number }) => [
      {
        q: "Quels produits pouvez-vous accompagner ?",
        a: "Biens de consommation (mode, sacs, chaussures, maison), meubles et matériaux, machines et lignes de production, équipements BTP, agricoles et de laboratoire. Nous refusons les produits interdits et les contrefaçons.",
      },
      {
        q: "Comment démarrer un projet ?",
        a: `Remplissez le formulaire ou écrivez-nous sur WhatsApp. Nous vous répondons${o.replyDelay ? ` sous ${o.replyDelay}` : ""} et vous proposons l'offre adaptée ou un devis.`,
      },
      {
        q: "Les délais sont-ils garantis ?",
        a: "Les délais de production et de transport dépendent des usines et des compagnies maritimes. Nous vous donnons un planning écrit et vous prévenons dès qu'un retard apparaît.",
      },
      { q: "Pouvez-vous me donner les contacts des fournisseurs ?", a: "Oui, avec le Pack Premium : 5 à 10 fournisseurs sélectionnés, communiqués après paiement." },
      { q: "Je ne peux pas voyager. Pouvez-vous acheter pour moi ?", a: "Oui : Recherche de produits, puis Achat clé en main, puis groupage jusqu'à votre ville." },
      {
        q: "Ai-je besoin d'un visa ?",
        a: `Pas si votre passeport fait partie des 49 pays exemptés (France, Belgique, Suisse, Canada…) pour un séjour de ${o.visaFreeDays} jours maximum : vous venez directement et nous vous accompagnons sur place. Sinon, nous montons votre dossier de visa.`,
      },
      { q: "Livrez-vous en Europe et au Canada ?", a: "Oui, sur devis, en maritime groupé ou en aérien. Nous vérifions aussi les normes de votre pays avant la commande." },
      {
        q: "Puis-je créer une société en Chine et y vivre ?",
        a: "Oui, avec le Pack Installation Chine. Avec un cabinet local, nous créons votre société à Guangzhou, Shenzhen, Foshan, Yiwu ou Haikou et demandons votre permis de travail et de résidence. Nous vérifions d'abord votre éligibilité lors d'une consultation.",
      },
      {
        q: "Chine ou Hong Kong : quelle société choisir ?",
        a: "Pour vivre et travailler en Chine, il faut une société en Chine continentale avec un permis de travail. Pour acheter en Chine et facturer à l'international sans vous déplacer, une société à Hong Kong est plus rapide et moins chère. Nous vous conseillons lors de la consultation.",
      },
      {
        q: "Proposez-vous un accompagnement e-commerce ?",
        a: "Oui, en suivi individuel et en direct : produit, sourcing, boutique Shopify, publicités. Le programme et le prix dépendent de votre niveau, après un diagnostic.",
      },
      {
        q: "Que se passe-t-il si la marchandise est défectueuse ?",
        a: "Nous la contrôlons avant l'expédition. Si un défaut apparaît ensuite, nous menons la réclamation auprès du fournisseur pour vous.",
      },
      {
        q: "Qui est Audy ?",
        a: "Audrey, fondatrice d'Audy Consulting, a 3 ans d'expérience en Chine. Elle accompagne des entrepreneurs sur les marchés et dans les usines, et répond en live chaque jour sur TikTok.",
      },
    ],
  },
  form: {
    eyebrow: "Votre demande",
    title: "Demander mon devis",
    intro: "Un seul écran. Audy vous répond sur WhatsApp.",
    fullName: "Nom et prénom",
    fullNamePlaceholder: "Ex. Kelly MBARGA",
    whatsapp: "Numéro WhatsApp",
    country: "Pays de résidence",
    countryHint: "Les prix s'affichent dans la devise de votre pays.",
    countryPlaceholder: "Choisir votre pays",
    profile: "Votre profil",
    offer: "Offre",
    offerPlaceholder: "Choisir une offre",
    products: "Produits ou projet",
    productsPlaceholder: "Ex. vêtements enfants avec mon logo",
    budget: "Budget d'achat",
    destination: "Destination de la marchandise",
    needsVisa: "Besoin d'un visa ?",
    nationality: "Nationalité (passeport)",
    nationalityPlaceholder: "Choisir votre pays",
    travel: "Dates de voyage",
    travelPlaceholder: "Choisir un mois",
    travelUndecided: "Pas encore décidé",
    city: "Ville souhaitée en Chine",
    ecomLevel: "Votre niveau en e-commerce",
    email: "E-mail (facultatif)",
    consent: "J'accepte qu'Audy Consulting garde ces informations pour me répondre sur WhatsApp.",
    privacy: "Politique de confidentialité",
    submit: "Envoyer ma demande",
    required: "Champ obligatoire.",
    fullNameError: "Indiquez votre nom et votre prénom.",
    whatsappError: "Numéro WhatsApp invalide : vérifiez l'indicatif du pays.",
    emailError: "Adresse e-mail invalide.",
    productsError: "Décrivez en quelques mots ce que vous cherchez.",
    consentError: "Merci de cocher cette case.",
    generic: "L'envoi n'a pas marché. Réessayez, ou écrivez-nous sur WhatsApp.",
    doneTitle: (code: string) => `Demande ${code} bien reçue`,
    doneText: (delay: string | null) => (delay ? `Audy vous répond sur WhatsApp sous ${delay}.` : "Audy vous répond sur WhatsApp."),
    doneWhatsapp: "Envoyer ma demande sur WhatsApp",
    doneHint: "Gagnez du temps : envoyez-lui directement votre numéro de demande.",
  },
  crossLink: { text: "Vous avez aussi un enfant qui veut étudier en Chine ?", cta: "Découvrir le parcours Études" },
};
