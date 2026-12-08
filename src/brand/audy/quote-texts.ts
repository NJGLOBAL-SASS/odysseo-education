/**
 * Devis PDF « S'installer en Chine » et « Société à Hong Kong » (tarifs 2027), et bloc
 * « S'implanter en Asie » de la page /business, en français et en anglais.
 * Repris du cahier « S'installer en Chine, tarifs 2027 », adapté à Audy Consulting : aucun nom de
 * partenaire ni de cabinet, pas de bureau à Douala ni de paiement en espèces. Les prix viennent de
 * ./business.ts. `{0}`, `{1}`… : prix remplis dans la devise affichée.
 */
export type QuoteLocale = "fr" | "en";
export type QuotePack = "china" | "hongkong";

const fr = {
  common: {
    tagline: "Business en Chine",
    quote: (code: string) => `Devis ${code}`,
    issued: (date: string) => `Émis le ${date}`,
    forName: (name: string) => `Pour : ${name}`,
    service: "Service",
    delay: "Délai",
    included: "Inclus",
    perYear: "par an",
    page: (i: number, n: number) => `Page ${i} / ${n}`,
    validity: (date: string) =>
      `Prix fermes dans chaque monnaie, valables jusqu'au ${date}, sous réserve d'une hausse des frais administratifs chinois.`,
    consultation: (price: string, days: number) =>
      `Consultation de 45 minutes, en visio ou sur WhatsApp : ${price}, déduits de nos honoraires si vous signez dans les ${days} jours.`,
    nextTitle: "Prochaine étape",
    next: (code: string, wa: string) =>
      `Écrivez à Audy sur WhatsApp au ${wa} avec votre numéro de devis ${code}. Nous fixons votre consultation sous 48 heures.`,
    payment:
      "Paiement : Orange Money, MTN MoMo ou virement en Afrique ; virement depuis l'Europe et le Canada. Nos coordonnées de paiement vous sont envoyées sur WhatsApp, jamais par un autre canal.",
    fileName: { china: "Audy_Consulting_Devis_Installation_Chine_2027", hongkong: "Audy_Consulting_Devis_Societe_Hong_Kong_2027" },
  },
  china: {
    kicker: "Création d'entreprise · Permis de travail · Permis de résidence",
    title: "S'installer en Chine, simplement",
    intro:
      "Vous voulez créer votre société en Chine, y vivre et y travailler légalement ? Audy Consulting, basée en Chine, monte votre dossier avec un cabinet local et vous accompagne en français, de la première consultation jusqu'à la remise de vos permis. Que vous viviez en Afrique, en Europe ou au Canada.",
    getTitle: "Ce que vous obtenez",
    get: [
      "Votre propre société en Chine, à capitaux 100 % étrangers (WFOE), de commerce ou de services.",
      "Votre permis de travail et votre permis de résidence, pour vivre et travailler en Chine.",
      "Un compte bancaire pour votre société, et le visa familial pour votre conjoint et vos enfants.",
      "Une interlocutrice unique, en français, et un accueil sur place à votre arrivée.",
    ],
    f1Title: "Formule 1 · Guangzhou, prix fixes",
    f1Sub: "La formule la plus simple : tout est chiffré à l'avance.",
    rows: {
      company: ["Création de votre société (WFOE de commerce ou de services) et licences", "2 à 3 jours ouvrés"],
      permits: ["Permis de travail + permis de résidence", "16 à 20 jours ouvrés"],
      bank: ["Ouverture du compte bancaire de la société", "Inclus"],
      family: ["Visa familial : conjoint et enfants à charge", "Inclus"],
      fee: ["Accompagnement Audy Consulting : dossier en français, suivi, accueil en Chine", "Du début à la fin"],
      pack: ["Pack Installation Guangzhou", ""],
      office: ["Adresse de bureau virtuel, 1 an (obligatoire si vous n'avez pas de bureau)", "Par an"],
      total: ["Total avec bureau virtuel", "20 à 40 jours ouvrés"],
    },
    realOffice: (min: string, max: string) =>
      `**Bureau réel plutôt que virtuel ?** Vous pouvez louer un vrai bureau, où vous travaillez : de ${min} à ${max} yuans par mois selon le quartier et la taille, payés directement au propriétaire. Dans ce cas, le bureau virtuel n'est pas nécessaire.`,
    accounting: "**Comptabilité.** Toute société en Chine doit tenir une comptabilité mensuelle. Elle fait l'objet d'un devis séparé.",
    f2Title: "Formule 2 · Shenzhen, Foshan, Yiwu, Haikou (Hainan), sur devis",
    f2Text:
      "Pour ces villes, ou pour Guangzhou avec un bureau réel, le prix dépend de votre activité, de la ville et du type de bureau. Nous établissons un devis personnalisé après la consultation.",
    f2Row: "Création de la société + permis de travail et de résidence + comptabilité + accompagnement Audy Consulting",
    f2Budget: "Budget indicatif",
    range: (a: string, b: string) => `${a} à ${b}`,
    f2Note: "Budget donné à titre indicatif, confirmé par écrit dans votre devis.",
    cities: (list: string) =>
      `**Villes disponibles :** ${list}. Pour une autre ville, écrivez-nous : nous vous dirons honnêtement si nous pouvons vous accompagner.`,
    notIncludedTitle: "Ce qui n'est pas compris dans nos prix",
    notIncluded: [
      "Les frais de visa, payés directement à l'administration de l'immigration.",
      "La traduction et la légalisation de vos documents (diplôme, casier judiciaire…).",
      "La visite médicale en Chine, dans un centre agréé.",
      "Le capital social de votre société, qui reste votre argent.",
      "Le loyer d'un bureau réel, vos billets d'avion et votre séjour.",
      "La comptabilité mensuelle et les renouvellements des années suivantes.",
    ],
    docsTitle: "Documents à préparer",
    docs: [
      {
        title: "Pour créer la société",
        items: [
          "Trois noms de société, par ordre de préférence, et l'adresse du bureau.",
          "L'activité de la société (commerce, conseil, services…).",
          "Le passeport de chaque actionnaire et la répartition des parts.",
          "Le nom du représentant légal et le montant du capital social.",
          "Les documents qui ne sont pas en chinois sont traduits par une société de traduction agréée.",
        ],
      },
      {
        title: "Pour le permis de travail : depuis votre pays",
        items: [
          "Votre diplôme le plus élevé, légalisé par l'ambassade de Chine (sauf diplôme chinois).",
          "Un casier judiciaire vierge, légalisé par l'ambassade de Chine.",
          "Une attestation d'expérience professionnelle.",
          "Une photo d'identité numérique sur fond blanc et la page d'identité de votre passeport.",
        ],
      },
      {
        title: "Pour le permis de travail : une fois en Chine",
        items: [
          "La visite médicale dans un centre agréé.",
          "Un numéro de téléphone chinois et une adresse e-mail.",
          "La déclaration d'hébergement remise par votre hôtel ou au commissariat.",
        ],
      },
    ],
    docsNote: "La liste exacte dépend de votre situation : nous la vérifions avec vous pendant la consultation.",
    stepsTitle: "Comment ça se passe",
    stepsHead: ["Étape", "Ce qui se passe", "Durée"],
    steps: (consultation: string): [string, string, string][] => [
      ["1. Consultation", `45 min en visio ou sur WhatsApp : nous vérifions votre éligibilité et choisissons ensemble la ville, l'activité et le bureau. ${consultation}, déduits si vous signez.`, "Sous 48 h"],
      ["2. Devis et signature", "Devis écrit et détaillé. Vous réglez 50 % de nos honoraires.", "1 à 2 jours"],
      ["3. Préparation des documents", "Traductions, légalisations, choix du nom.", "Selon votre pays"],
      ["4. Création de la société", "Dépôt et licences, puis ouverture du compte bancaire.", "2 à 3 jours ouvrés"],
      ["5. Arrivée en Chine", "Accueil, visite médicale, déclaration d'hébergement.", "Quelques jours"],
      ["6. Permis de travail et de résidence", "Dépôt et suivi du dossier. Solde de nos honoraires à l'obtention de la licence.", "16 à 20 jours ouvrés"],
    ],
    visaNote: (days: number, until: string) =>
      `**Pour venir en Chine pendant la procédure :** si votre passeport l'exige, nous vous accompagnons pour le visa d'entrée (service séparé). Les passeports français, belges, canadiens et de 46 autres pays entrent sans visa pour ${days} jours jusqu'au ${until}.`,
    otherPack:
      "**Vous n'avez pas besoin de vivre en Chine ?** Pour acheter en Chine et facturer vos clients partout dans le monde sans vous déplacer, une société à Hong Kong suffit : demandez notre devis « Société à Hong Kong ».",
    goodTitle: "Bon à savoir",
    good: [
      "Les permis de travail et de résidence sont accordés par les autorités chinoises. Nous vérifions votre éligibilité avant de commencer, mais nous ne pouvons pas garantir leur décision.",
      "Ces prix couvrent une seule constitution de dossier. Un dossier à refaire suite à un document manquant ou erroné peut être facturé.",
    ],
  },
  hongkong: {
    kicker: "Société internationale · Compte multidevises · 100 % à distance",
    title: "Votre société à Hong Kong",
    intro:
      "Pour acheter en Chine et facturer vos clients partout dans le monde, sans vous déplacer. Audy Consulting prépare votre dossier avec un cabinet local et vous accompagne en français jusqu'à l'ouverture de votre compte. Création à distance, en 3 à 5 jours ouvrés.",
    warning: "Attention : une société à Hong Kong ne donne ni visa ni permis de séjour, ni en Chine ni à Hong Kong.",
    packTitle: "Pack Société Hong Kong",
    rows: {
      company: "Création de la société, frais de l'État inclus, statuts, certificats, cachets",
      secretary: "Secrétariat de société et adresse à Hong Kong, 1re année",
      account: "Compte professionnel multidevises (Airwallex, XTransfer ou banque)",
      fee: "Accompagnement Audy Consulting en français",
      pack: "Pack Société Hong Kong",
      yearly: "À partir de la 2e année : maintenance tout compris (comptabilité, audit, impôts, adresse, revue annuelle)",
    },
    packNote: "Jusqu'à 2 dirigeants ou actionnaires inclus. L'ouverture du compte est décidée par l'établissement.",
    stepsTitle: "Comment ça se passe",
    stepsHead: ["Étape", "Ce qui se passe", "Durée"],
    steps: (consultation: string): [string, string, string][] => [
      ["1. Consultation", `45 min en visio ou sur WhatsApp : nous choisissons ensemble la structure et vérifions votre éligibilité au compte. ${consultation}, déduits si vous signez.`, "Sous 48 h"],
      ["2. Devis et signature", "Devis écrit. Vous réglez 100 % à la signature (honoraires et frais du cabinet).", "1 à 2 jours"],
      ["3. Documents", "Passeport et justificatifs des dirigeants et actionnaires : la liste exacte vous est envoyée après la consultation.", "Selon vous"],
      ["4. Création de la société", "Dépôt au registre des sociétés, statuts, certificats et cachets.", "3 à 5 jours ouvrés"],
      ["5. Compte multidevises", "Ouverture du compte professionnel, puis conseils pour facturer et payer vos fournisseurs.", "5 à 10 jours"],
    ],
    compareTitle: "Chine ou Hong Kong : comment choisir ?",
    compareHead: ["", "Société en Chine", "Société à Hong Kong"],
    compare: (china: string, hk: string): [string, string, string][] => [
      ["Vivre et travailler en Chine", "Oui, avec permis de travail et de résidence", "Non"],
      ["Présence nécessaire", "Oui, en Chine", "Non, tout à distance"],
      ["Délai", "20 à 40 jours ouvrés", "3 à 5 jours ouvrés"],
      ["Budget de départ", `${china} (Guangzhou)`, hk],
    ],
    goodTitle: "Bon à savoir",
    good: [
      "La création dépend de l'approbation du registre des sociétés de Hong Kong. L'ouverture du compte est décidée par l'établissement (banque ou plateforme de paiement) : nous ne pouvons pas la garantir.",
      "Pour vivre et travailler en Chine, il faut une société en Chine continentale : demandez notre devis « S'installer en Chine ».",
    ],
  },
  page: {
    eyebrow: "S'implanter en Asie",
    title: "Votre société en Chine ou à Hong Kong",
    from: "à partir de",
    china: {
      name: "Pack Installation Chine",
      subtitle: "Société, permis de travail et de résidence, visa familial",
      intro:
        "Créez votre propre société en Chine, obtenez votre permis de travail et de résidence, et faites venir votre famille. Les démarches sont réalisées par un cabinet local ; Audy pilote votre dossier en français, de bout en bout.",
      guangzhou: (pack: string, total: string, fee: string) =>
        `Guangzhou, prix fixes : ${pack} (société, permis, compte bancaire, visa familial, accompagnement), soit ${total} avec le bureau virtuel d'un an. Dont ${fee} d'honoraires Audy Consulting.`,
      others: (min: string, max: string) => `Shenzhen, Foshan, Yiwu, Haikou (Hainan) : budget de ${min} à ${max}, sur devis.`,
      delay: "Délai : 20 à 40 jours ouvrés.",
      disclaimer:
        "Le permis de travail et le permis de résidence sont accordés par les autorités chinoises. Nous vérifions votre éligibilité avant de commencer, mais nous ne pouvons pas garantir leur décision.",
    },
    hongkong: {
      name: "Pack Société Hong Kong",
      intro:
        "Une société internationale, créée à distance en 3 à 5 jours ouvrés, avec un compte professionnel multidevises, pour acheter en Chine et facturer vos clients partout dans le monde.",
      price: (pack: string, yearly: string) =>
        `${pack} : création, secrétariat et adresse la 1re année, compte multidevises et accompagnement. À partir de la 2e année : ${yearly} par an, tout compris.`,
      warning: "Une société à Hong Kong ne donne ni visa ni permis de séjour. Pour vivre et travailler en Chine, voir le Pack Installation Chine.",
      disclaimer: "L'ouverture du compte est décidée par l'établissement (banque ou plateforme de paiement) : nous ne pouvons pas la garantir.",
    },
    download: "Télécharger mon devis (PDF)",
    otherLang: "English version",
    consultation: (price: string) => `Besoin d'en savoir plus ? Consultation de 45 min : ${price}, déduits si vous signez.`,
    bookConsultation: "Réserver une consultation",
    compareTitle: "Chine ou Hong Kong ?",
    compareHead: ["", "Chine", "Hong Kong"],
    budget: "Budget de départ",
    panel: {
      title: (pack: string) => `Votre devis « ${pack} »`,
      intro: "Indiquez votre nom et votre numéro WhatsApp : votre devis est établi à votre nom, avec un numéro à rappeler à Audy.",
      name: "Nom et prénom",
      namePlaceholder: "Ex. Kelly MBARGA",
      whatsapp: "Numéro WhatsApp",
      consent: "J'accepte qu'Audy Consulting garde ces informations pour me répondre sur WhatsApp.",
      submit: "Télécharger le devis",
      cancel: "Annuler",
      required: "Champ obligatoire.",
      nameError: "Indiquez votre nom et votre prénom.",
      whatsappError: "Numéro WhatsApp invalide : vérifiez l'indicatif du pays.",
      consentError: "Merci de cocher cette case.",
      error: "Le devis n'a pas pu être créé. Réessayez, ou écrivez-nous sur WhatsApp.",
      done: (code: string) => `Devis ${code} téléchargé.`,
      doneHint: "Une question ? Envoyez votre numéro de devis à Audy sur WhatsApp.",
      doneWhatsapp: "Écrire à Audy",
      again: "Télécharger à nouveau",
    },
    waQuote: (code: string, pack: string) => `Bonjour Audy, j'ai téléchargé le devis ${code} (${pack}) et je souhaite réserver une consultation.`,
  },
};

type Texts = typeof fr;

const en: Texts = {
  common: {
    tagline: "Business in China",
    quote: (code) => `Quote ${code}`,
    issued: (date) => `Issued on ${date}`,
    forName: (name) => `For: ${name}`,
    service: "Service",
    delay: "Timeline",
    included: "Included",
    perYear: "per year",
    page: (i, n) => `Page ${i} / ${n}`,
    validity: (date) => `Firm prices in each currency, valid until ${date}, subject to any increase in Chinese administrative fees.`,
    consultation: (price, days) =>
      `45-minute consultation, by video or WhatsApp: ${price}, deducted from our fees if you sign within ${days} days.`,
    nextTitle: "Next step",
    next: (code, wa) => `Message Audy on WhatsApp at ${wa} with your quote number ${code}. We will schedule your consultation within 48 hours.`,
    payment:
      "Payment: Orange Money, MTN MoMo or bank transfer in Africa; bank transfer from Europe and Canada. Our payment details are sent to you on WhatsApp, never through any other channel.",
    fileName: { china: "Audy_Consulting_Quote_Setting_Up_in_China_2027", hongkong: "Audy_Consulting_Quote_Hong_Kong_Company_2027" },
  },
  china: {
    kicker: "Company formation · Work permit · Residence permit",
    title: "Setting up in China, made simple",
    intro:
      "Want to set up your own company in China and live and work there legally? Audy Consulting, based in China, prepares your file with a local firm and guides you in French or English, from the first consultation until your permits are issued. Whether you live in Africa, Europe or Canada.",
    getTitle: "What you get",
    get: [
      "Your own company in China, 100% foreign-owned (WFOE), for trading or services.",
      "Your work permit and residence permit, to live and work in China.",
      "A bank account for your company, and family visas for your spouse and children.",
      "A single point of contact, and someone to welcome you when you arrive.",
    ],
    f1Title: "Option 1 · Guangzhou, fixed prices",
    f1Sub: "The simplest option: everything is priced in advance.",
    rows: {
      company: ["Setting up your company (trading or services WFOE) and licences", "2 to 3 working days"],
      permits: ["Work permit + residence permit", "16 to 20 working days"],
      bank: ["Opening the company bank account", "Included"],
      family: ["Family visa: spouse and dependent children", "Included"],
      fee: ["Audy Consulting support: file handling, follow-up, welcome in China", "From start to finish"],
      pack: ["Guangzhou Setup Pack", ""],
      office: ["Virtual office address, 1 year (required if you have no office)", "Per year"],
      total: ["Total with virtual office", "20 to 40 working days"],
    },
    realOffice: (min, max) =>
      `**A real office instead of a virtual one?** You can rent an actual office to work from: ${min} to ${max} yuan per month depending on the area and size, paid directly to the landlord. In that case, the virtual office is not needed.`,
    accounting: "**Accounting.** Every company in China must keep monthly accounts. This is quoted separately.",
    f2Title: "Option 2 · Shenzhen, Foshan, Yiwu, Haikou (Hainan), on quote",
    f2Text:
      "For these cities, or for Guangzhou with a real office, the price depends on your business, the city and the type of office. We prepare a personalised quote after the consultation.",
    f2Row: "Company formation + work and residence permits + accounting + Audy Consulting support",
    f2Budget: "Indicative budget",
    range: (a, b) => `${a} to ${b}`,
    f2Note: "Indicative budget, confirmed in writing in your quote.",
    cities: (list) => `**Available cities:** ${list}. For another city, write to us: we will tell you honestly whether we can help.`,
    notIncludedTitle: "Not included in our prices",
    notIncluded: [
      "Visa fees, paid directly to the immigration authorities.",
      "Translation and legalisation of your documents (degree, criminal record…).",
      "The medical check in China, at an approved centre.",
      "Your company's share capital, which remains your money.",
      "Rent for a real office, your flights and your stay.",
      "Monthly accounting and renewals in the following years.",
    ],
    docsTitle: "Documents to prepare",
    docs: [
      {
        title: "To set up the company",
        items: [
          "Three company names, in order of preference, and the office address.",
          "The company's business (trading, consulting, services…).",
          "Each shareholder's passport and the split of shares.",
          "The legal representative's name and the amount of share capital.",
          "Documents not in Chinese are translated by an approved translation company.",
        ],
      },
      {
        title: "For the work permit: from your country",
        items: [
          "Your highest degree, legalised by the Chinese embassy (except Chinese degrees).",
          "A clean criminal record, legalised by the Chinese embassy.",
          "A certificate of work experience.",
          "A digital ID photo on a white background and your passport's identity page.",
        ],
      },
      {
        title: "For the work permit: once in China",
        items: [
          "The medical check at an approved centre.",
          "A Chinese phone number and an email address.",
          "The accommodation registration from your hotel or the police station.",
        ],
      },
    ],
    docsNote: "The exact list depends on your situation: we check it with you during the consultation.",
    stepsTitle: "How it works",
    stepsHead: ["Step", "What happens", "Duration"],
    steps: (consultation) => [
      ["1. Consultation", `45 min by video or WhatsApp: we check your eligibility and choose the city, business and office together. ${consultation}, deducted if you sign.`, "Within 48 h"],
      ["2. Quote and signature", "A detailed written quote. You pay 50% of our fees.", "1 to 2 days"],
      ["3. Preparing documents", "Translations, legalisations, choice of name.", "Depends on your country"],
      ["4. Setting up the company", "Filing and licences, then opening the bank account.", "2 to 3 working days"],
      ["5. Arrival in China", "Welcome, medical check, accommodation registration.", "A few days"],
      ["6. Work and residence permits", "Filing and follow-up. The balance of our fees is due when the licence is issued.", "16 to 20 working days"],
    ],
    visaNote: (days, until) =>
      `**Coming to China during the process:** if your passport requires it, we help you with the entry visa (separate service). French, Belgian, Canadian and 46 other passports can enter visa-free for ${days} days until ${until}.`,
    otherPack:
      "**No need to live in China?** To buy in China and invoice clients worldwide without travelling, a Hong Kong company is enough: ask for our “Hong Kong company” quote.",
    goodTitle: "Good to know",
    good: [
      "Work and residence permits are granted by the Chinese authorities. We check your eligibility before starting, but we cannot guarantee their decision.",
      "These prices cover a single application. A file that has to be redone because of a missing or incorrect document may be charged.",
    ],
  },
  hongkong: {
    kicker: "International company · Multi-currency account · 100% remote",
    title: "Your company in Hong Kong",
    intro:
      "Buy in China and invoice clients anywhere in the world, without travelling. Audy Consulting prepares your file with a local firm and guides you until your account is open. Set up remotely, in 3 to 5 working days.",
    warning: "Please note: a Hong Kong company does not give you a visa or a residence permit, in China or in Hong Kong.",
    packTitle: "Hong Kong Company Pack",
    rows: {
      company: "Company formation, government fees included, articles, certificates, company seals",
      secretary: "Company secretary and Hong Kong address, 1st year",
      account: "Multi-currency business account (Airwallex, XTransfer or bank)",
      fee: "Audy Consulting support",
      pack: "Hong Kong Company Pack",
      yearly: "From year 2: all-inclusive maintenance (accounting, audit, tax, address, annual return)",
    },
    packNote: "Up to 2 directors or shareholders included. The account is opened at the institution's discretion.",
    stepsTitle: "How it works",
    stepsHead: ["Step", "What happens", "Duration"],
    steps: (consultation) => [
      ["1. Consultation", `45 min by video or WhatsApp: we choose the structure together and check your eligibility for the account. ${consultation}, deducted if you sign.`, "Within 48 h"],
      ["2. Quote and signature", "A written quote. You pay 100% on signature (our fees and the firm's fees).", "1 to 2 days"],
      ["3. Documents", "Passports and supporting documents of directors and shareholders: the exact list is sent after the consultation.", "Up to you"],
      ["4. Setting up the company", "Filing with the Companies Registry, articles, certificates and seals.", "3 to 5 working days"],
      ["5. Multi-currency account", "Opening the business account, then advice on invoicing and paying your suppliers.", "5 to 10 days"],
    ],
    compareTitle: "China or Hong Kong: how to choose?",
    compareHead: ["", "Company in China", "Company in Hong Kong"],
    compare: (china, hk) => [
      ["Live and work in China", "Yes, with work and residence permits", "No"],
      ["Presence required", "Yes, in China", "No, fully remote"],
      ["Timeline", "20 to 40 working days", "3 to 5 working days"],
      ["Starting budget", `${china} (Guangzhou)`, hk],
    ],
    goodTitle: "Good to know",
    good: [
      "Formation depends on approval by the Hong Kong Companies Registry. The account is opened at the institution's discretion (bank or payment platform): we cannot guarantee it.",
      "To live and work in China, you need a company in mainland China: ask for our “Setting up in China” quote.",
    ],
  },
  page: {
    eyebrow: "Setting up in Asia",
    title: "Your company in China or Hong Kong",
    from: "from",
    china: {
      name: "China Setup Pack",
      subtitle: "Company, work and residence permits, family visa",
      intro:
        "Set up your own company in China, get your work and residence permits, and bring your family. The procedures are handled by a local firm; Audy manages your file from start to finish.",
      guangzhou: (pack, total, fee) =>
        `Guangzhou, fixed prices: ${pack} (company, permits, bank account, family visa, support), or ${total} with a one-year virtual office. Including ${fee} of Audy Consulting fees.`,
      others: (min, max) => `Shenzhen, Foshan, Yiwu, Haikou (Hainan): budget of ${min} to ${max}, on quote.`,
      delay: "Timeline: 20 to 40 working days.",
      disclaimer:
        "Work and residence permits are granted by the Chinese authorities. We check your eligibility before starting, but we cannot guarantee their decision.",
    },
    hongkong: {
      name: "Hong Kong Company Pack",
      intro:
        "An international company, set up remotely in 3 to 5 working days, with a multi-currency business account, to buy in China and invoice clients anywhere in the world.",
      price: (pack, yearly) =>
        `${pack}: formation, company secretary and address for the 1st year, multi-currency account and support. From year 2: ${yearly} per year, all inclusive.`,
      warning: "A Hong Kong company does not give you a visa or residence permit. To live and work in China, see the China Setup Pack.",
      disclaimer: "The account is opened at the institution's discretion (bank or payment platform): we cannot guarantee it.",
    },
    download: "Download my quote (PDF)",
    otherLang: "Version française",
    consultation: (price) => `Want to know more? 45-min consultation: ${price}, deducted if you sign.`,
    bookConsultation: "Book a consultation",
    compareTitle: "China or Hong Kong?",
    compareHead: ["", "China", "Hong Kong"],
    budget: "Starting budget",
    panel: {
      title: (pack) => `Your “${pack}” quote`,
      intro: "Enter your name and WhatsApp number: your quote is made out in your name, with a number to give Audy.",
      name: "Full name",
      namePlaceholder: "E.g. Kelly MBARGA",
      whatsapp: "WhatsApp number",
      consent: "I agree that Audy Consulting keeps this information to reply to me on WhatsApp.",
      submit: "Download the quote",
      cancel: "Cancel",
      required: "Required field.",
      nameError: "Please enter your first and last name.",
      whatsappError: "Invalid WhatsApp number: check the country code.",
      consentError: "Please tick this box.",
      error: "The quote could not be created. Please try again, or message us on WhatsApp.",
      done: (code) => `Quote ${code} downloaded.`,
      doneHint: "Any question? Send your quote number to Audy on WhatsApp.",
      doneWhatsapp: "Message Audy",
      again: "Download again",
    },
    waQuote: (code, pack) => `Hello Audy, I downloaded quote ${code} (${pack}) and would like to book a consultation.`,
  },
};

export const QUOTE_TEXTS: Record<QuoteLocale, Texts> = { fr, en };
export const quoteLocale = (l: string | null | undefined): QuoteLocale => (l === "en" ? "en" : "fr");
