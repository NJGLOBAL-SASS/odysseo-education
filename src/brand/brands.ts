/**
 * Marques servies par le même code (ODY-50 §2, ODY-51 §1).
 * La marque active est choisie par NEXT_PUBLIC_BRAND (voir ./index.ts) : un projet Vercel
 * et une base de données par marque. Rien ne relie les deux sites pour le visiteur.
 *
 * Règle : toute valeur visible par le visiteur (nom, couleurs, contacts, URL…) vient d'ici.
 * Un contact vide ("") est simplement masqué dans l'interface.
 *
 * Les valeurs « odysseo » reproduisent EXACTEMENT ce qui était écrit en dur avant ODY-50 :
 * les changer change le site Odysseo.
 */

export type BrandId = "odysseo" | "audy";

/** Couleur hexadécimale « #RRGGBB ». */
export type Hex = `#${string}`;

/**
 * Couleurs de la marque. Elles alimentent Tailwind (tailwind.config.ts : noir, rouge, gris,
 * fond, carte, bord, ok, wa…), les variables CSS --brand-*, les PDF, les e-mails et les images OG.
 * Les noms de classes historiques (« rouge », « noir ») désignent des RÔLES : chez Audy,
 * « rouge » est le bordeaux.
 */
export interface BrandColors {
  /** Couleur principale : boutons, bandeaux, mots mis en avant (Odysseo : rouge). Classe « rouge ». */
  primary: Hex;
  /** Survol / appui des boutons principaux, erreurs. Classe « rouge-fonce ». */
  primaryDark: Hex;
  /** Mise en avant sur fond sombre (surtitres, mots soulignés, coches). Classe « rouge-vif ». */
  primaryOnDark: Hex;
  /** Nuances de la couleur principale (fonds teintés, anneaux, badges). Classes « rouge-50 » à « rouge-900 ». */
  primaryScale: { 50: Hex; 60: Hex; 100: Hex; 150: Hex; 200: Hex; 250: Hex; 900: Hex };
  /** Petites touches (filets). Jamais en grande surface. */
  accent: Hex;
  /** Texte principal et blocs sombres. Classes « noir » et « texte ». */
  ink: Hex;
  /** Texte secondaire. Classe « gris ». */
  muted: Hex;
  /** Fond de page. Classe « fond ». */
  bg: Hex;
  /** Cartes, formulaires. Classe « carte ». */
  surface: Hex;
  /** Bordures. Classe « bord ». */
  border: Hex;
  /** Messages d'erreur : texte et fond. Classes « erreur » et « erreur-fond ». */
  error: Hex;
  errorBg: Hex;
  /** « Validé », « envoyé », « économie ». Classe « ok ». */
  success: Hex;
  /** Boutons WhatsApp : fond, pastille claire, survol. Classes « wa », « wa-pale », « wa-fonce », « wa-sombre ». */
  whatsapp: { DEFAULT: Hex; pale: Hex; fonce: Hex; sombre: Hex };
}

export interface Brand {
  id: BrandId;
  /** Nom complet : « Odysseo Education ». */
  name: string;
  /** Nom juridique affiché dans les pages légales et les reçus. */
  legalName: string;
  /** Nom court : « Odysseo ». */
  shortName: string;
  /** Nom court en capitales (bandeaux PDF). */
  upperName: string;
  tagline: string;
  /** Domaine définitif (sans protocole). */
  domain: string;
  /** Adresse publique par défaut quand NEXT_PUBLIC_SITE_URL est absent. */
  siteUrl: string;
  /** Espace étudiant : hôte par défaut quand PORTAL_HOSTNAME est absent. */
  portalHostname: string;
  /** Espace équipe : hôte par défaut quand TEAM_HOSTNAME est absent. */
  teamHostname: string;
  colors: BrandColors;
  /** Polices. headingSrc : fichier de la police des titres (public/), chargé seulement si elle diffère du texte. */
  fonts: { heading: string; body: string; headingSrc?: string };
  logo: {
    /** Logo complet sur fond clair / sombre. */
    full: string;
    fullWhite: string;
    /** Monogramme (favicon, icônes). */
    icon: string;
    iconWhite: string;
    /** Monogramme blanc non rogné (page du formulaire). */
    markWhite: string;
    /** Motif en filigrane des pages imprimables. */
    watermark: string;
    favicon: string;
  };
  /**
   * Photos de la marque (public/). Les photos sous licence libre sont créditées dans
   * content/photos-site.json (+ content/brands/<id>/photos-site.json) et sur /credits-photos.
   */
  images: {
    /** Grande bannière de l'accueil (null = uniquement les photos créditées de heroSlides). */
    heroBanner: { src: string; position: string } | null;
    /** Identifiants des photos créditées ajoutées au diaporama de l'accueil. */
    heroSlides: string[];
    /** Fond des en-têtes de pages (cursus, brochures). */
    pageBanner: string;
    /** Dossier des brochures PDF des cursus (npm run brochures). */
    brochuresDir: string;
    /** Dossier des lettres d'admission floutées, au filigrane de la marque (mêmes noms de fichiers). */
    proofsDir: string;
    servicesCover: string;
    services: { orientation: string; bourses: string; dossier: string; candidatures: string };
  };
  /** Formes de l'interface : arrondi des cartes et ombre (Tailwind « rounded-brand », « shadow-card »). */
  ui: { radius: string; cardShadow: string };
  /** Icônes d'application (PWA équipe et espace étudiant), chemins dans public/ (voir iconSet). */
  icons: ReturnType<typeof iconSet>;
  contacts: {
    /** Numéro WhatsApp international sans « + » (repli si NEXT_PUBLIC_WHATSAPP_NUMBER est vide). */
    whatsapp: string;
    /** Affichage lisible du numéro. */
    whatsappDisplay: string;
    email: string;
    /** Adresse d'expédition des e-mails automatiques (repli si BREVO_SENDER_EMAIL est vide). */
    senderEmail: string;
    tiktok: string;
    /** Pseudo TikTok affiché (« @audy50044 »), vide = non affiché. */
    tiktokHandle: string;
    facebook: string;
    whatsappChannel: string;
    whatsappGroup: string;
    city: string;
  };
  /** Devise secondaire affichée entre parenthèses après les prix FCFA (null = aucune). rate = FCFA pour 1 unité. */
  currency: { primary: "XAF"; secondary: null | "EUR"; rate: number; round: number };
  features: {
    /** Programme partenaires (pages, contrat, espace, kits, /r/CODE). ODY-51 : false pour Audy. */
    partners: boolean;
    /** Suivi des lives TikTok (ODY-51 §2). */
    liveTracking: boolean;
    /**
     * E-mails automatiques (Brevo). false (Audy, D12) : aucun e-mail envoyé ; repli sur WhatsApp
     * (liens d'activation à copier, messages sans mention d'e-mail).
     */
    emails: boolean;
    /**
     * ODY-58 : formulaire en deux voies. Passeport valide (numéro, date, photo), relevés et projet
     * prêt exigés pour le dossier complet ; sinon « réponse courte » (prospect, sans rapport).
     */
    strictIntake: boolean;
    /** Rubrique Business : page /business complète, demandes BIZ-xxx, onglet « Demandes Business ». */
    business: boolean;
  };
  /** Rapport PDF : nuances propres au gabarit (en plus de colors.primary / colors.ink). */
  pdf: {
    /** Gabarit : « odysseo » (bandeau noir, titres rouges numérotés) ou « audy » (bandeau bordeaux, encadré RÉSULTAT, frise). */
    style: "odysseo" | "audy";
    watermarkText: string;
    footer: string;
    colors: { tint: Hex; muted: Hex; bgSoft: Hex; border: Hex };
  };
  /**
   * Identité juridique (reçus de paiement). Chemins relatifs à la racine du dépôt.
   * Audy : [À CONFIRMER] (étape B) ; un champ vide n'est pas imprimé.
   */
  legal: {
    status: string;
    address: string;
    office: string;
    founder: string;
    stamp: string;
    signature: string;
    /**
     * Documents demandés pour ouvrir le dossier (rapport PDF). Audy (D10) : les 4 documents du
     * rapport de référence ; non renseigné = liste du rapport lui-même (Odysseo).
     */
    openingDocuments?: { label: string; hint: string }[];
    /** Mentions légales : texte de l'éditeur (remplace la fiche nom / forme / siège quand il est renseigné). */
    publisher?: { fr: string; en: string };
  };
  seo: { title: string; description: string };
  /** Préfixe des codes dossier (« ODY-7K2QX9 ») : visible par l'étudiant, propre à chaque marque. */
  filePrefix: string;
  /** Préfixe des alertes Telegram (même bot possible pour les deux marques, ODY-50 §6). */
  telegramPrefix: string;
  /** Page d'accueil : 'etudes' (Odysseo) ou 'portail' Chine (Audy, étape C). */
  homeVariant: "etudes" | "portail";
  /**
   * Préfixe des identifiants techniques invisibles (cookies, stockage local, caches).
   * Odysseo garde « odysseo » : aucune session ni brouillon perdu.
   */
  storagePrefix: string;
}

/** Jeu d'icônes d'application : mêmes noms de fichiers pour chaque marque, dossier différent. */
export function iconSet(dir: string) {
  return {
    app96: `${dir}/icon-96.png`,
    app192: `${dir}/icon-192.png`,
    app512: `${dir}/icon-512.png`,
    maskable512: `${dir}/maskable-512.png`,
    appleTouch: `${dir}/apple-touch-icon.png`,
    portal96: `${dir}/portal-96.png`,
    portal192: `${dir}/portal-192.png`,
    portal512: `${dir}/portal-512.png`,
    portalMaskable512: `${dir}/portal-maskable-512.png`,
    portalAppleTouch: `${dir}/portal-apple-touch.png`,
  };
}

export const BRANDS: Record<BrandId, Brand> = {
  odysseo: {
    id: "odysseo",
    name: "Odysseo Education",
    legalName: "Odysseo Education",
    shortName: "Odysseo",
    upperName: "ODYSSEO",
    tagline: "Bénéficiez des meilleurs programmes d'étude en Chine",
    domain: "odysseo-education.com",
    siteUrl: "https://odysseo-education.vercel.app",
    portalHostname: "odysseo-application.vercel.app",
    teamHostname: "team.odysseo-education.com",
    colors: {
      primary: "#FF0000",
      primaryDark: "#D60000",
      primaryOnDark: "#FF0000",
      primaryScale: { 50: "#FFF6F6", 60: "#FFF5F5", 100: "#FFEDED", 150: "#FFE4E4", 200: "#FFD9D9", 250: "#FFD6D6", 900: "#B00000" },
      accent: "#FF0000",
      ink: "#0B0B0D",
      muted: "#5B5B66",
      bg: "#F4F4F6",
      surface: "#FFFFFF",
      border: "#D9D9DE",
      error: "#D60000",
      errorBg: "#FFF1F1",
      success: "#0F7B3F",
      whatsapp: { DEFAULT: "#1FAF55", pale: "#E1F6EA", fonce: "#1A9A4A", sombre: "#1A9A4B" },
    },
    fonts: { heading: "Inter", body: "Inter" },
    logo: {
      full: "/images/logo/logo-full-black-tight.png",
      fullWhite: "/images/logo/logo-full-white-tight.png",
      icon: "/images/logo/logo-mark-black-tight.png",
      iconWhite: "/images/logo/logo-mark-white-tight.png",
      markWhite: "/images/logo/logo-mark-white.png",
      watermark: "/images/logo/logo-mark-black-pattern.png",
      favicon: "/images/logo/favicon-64.png",
    },
    icons: iconSet("/icons"),
    ui: { radius: "12px", cardShadow: "0 1px 2px rgba(11,11,13,.04), 0 0 0 1px rgba(11,11,13,.05)" },
    images: {
      heroBanner: { src: "/images/hero/hero-banner-home.jpg", position: "object-[70%_center] sm:object-right" },
      heroSlides: ["hero-pekin", "hero-sun-yat-sen"],
      pageBanner: "/images/hero/hero-banner-home.jpg",
      proofsDir: "/images/preuves",
      brochuresDir: "/brochures",
      servicesCover: "/images/services/service-00-cover-nos-services.jpg",
      services: {
        orientation: "/images/services/service-01-orientation-evaluation.jpg",
        bourses: "/images/services/service-02-recherche-bourses.jpg",
        dossier: "/images/services/service-05-dossier-optimisation.jpg",
        candidatures: "/images/services/service-04-gestion-candidatures.jpg",
      },
    },
    contacts: {
      whatsapp: "8613179468571",
      whatsappDisplay: "+86 131 7946 8571",
      email: "contact.odysseo@gmail.com",
      senderEmail: "no-reply@odysseo-education.com",
      tiktok: "https://www.tiktok.com/@odysseo.cn",
      tiktokHandle: "@odysseo.cn",
      facebook: "https://www.facebook.com/share/1EUkka21iQ/",
      whatsappChannel: "https://whatsapp.com/channel/0029Vb9Aike1CYoOiBhjgL0M",
      whatsappGroup: "https://chat.whatsapp.com/KiK1e7WXWhG98uE9hpCKaO",
      city: "Zhenjiang",
    },
    currency: { primary: "XAF", secondary: null, rate: 655.957, round: 10 },
    features: { partners: true, liveTracking: false, emails: true, strictIntake: false, business: false },
    pdf: {
      style: "odysseo",
      watermarkText: "Odysseo Education",
      footer: "Odysseo Education",
      colors: { tint: "#FDE7E7", muted: "#6B6B75", bgSoft: "#F1F1F3", border: "#DADADF" },
    },
    legal: {
      status: "Marque en cours d'immatriculation, représentée par son fondateur, Dr Jiresse Nguetsa Kuate Loïc",
      address: "Siège : Zhenjiang – Dantu – 212002",
      office: "Bureau de paiement (Cameroun) : Douala – Mboppi, après Ecobank et CBC Bank, immeuble Jadever, bureau RT Services (escalier en fer)",
      founder: "Dr Jiresse Nguetsa Kuate Loïc, fondateur",
      stamp: "content/contrats/cachet_odysseo.png",
      signature: "content/contrats/signature_fondateur.png",
    },
    seo: {
      title: "Odysseo Education",
      description: "Étudier en Chine : bourses, admission, visa. Analyse de profil gratuite.",
    },
    filePrefix: "ODY",
    telegramPrefix: "",
    homeVariant: "etudes",
    storagePrefix: "odysseo",
  },

  // Brouillon : rempli à l'étape B (ODY-50 §1 et §9, ODY-51). Les valeurs [À CONFIRMER]
  // restent vides et les blocs correspondants sont masqués.
  audy: {
    id: "audy",
    name: "Audy Consulting",
    legalName: "Audy Consulting",
    shortName: "Audy",
    upperName: "AUDY",
    tagline: "",
    domain: "audy-consulting.vercel.app",
    siteUrl: "https://audy-consulting.vercel.app",
    // Hôtes de l'espace étudiant et de l'équipe : à fixer à l'étape E (domaines Vercel / Hostinger).
    portalHostname: "audy-application.vercel.app",
    teamHostname: "audy-team.vercel.app",
    colors: {
      primary: "#7E2E3B",
      primaryDark: "#5E1F2B",
      // Le bordeaux manque de contraste sur l'anthracite : l'or prend le relais sur fond sombre.
      primaryOnDark: "#C4A265",
      primaryScale: { 50: "#FAF3F4", 60: "#FAF3F4", 100: "#F4E8EA", 150: "#EFDDE0", 200: "#E9D3D7", 250: "#E9D3D7", 900: "#5E1F2B" },
      accent: "#C4A265",
      ink: "#2B2325",
      muted: "#8F8587",
      bg: "#F8F6F3",
      surface: "#FFFFFF",
      border: "#E4DCDD",
      error: "#B3261E",
      errorBg: "#FBEDEC",
      success: "#2E7D4F",
      // Charte Audy (ODY-50 §9.1) : pas de vert WhatsApp, boutons en bordeaux.
      whatsapp: { DEFAULT: "#7E2E3B", pale: "#F4E8EA", fonce: "#5E1F2B", sombre: "#5E1F2B" },
    },
    // Playfair Display : licence SIL OFL (public/brand/audy/fonts/OFL.txt).
    fonts: { heading: "Playfair Display", body: "Inter", headingSrc: "/brand/audy/fonts/PlayfairDisplay-Bold.ttf" },
    logo: {
      full: "/brand/audy/logo-full.png",
      fullWhite: "/brand/audy/logo-full-white.png",
      icon: "/brand/audy/logo-mark.png",
      iconWhite: "/brand/audy/logo-mark-white.png",
      markWhite: "/brand/audy/logo-mark-white.png",
      watermark: "/brand/audy/watermark-pattern.png",
      favicon: "/brand/audy/favicon-64.png",
    },
    icons: iconSet("/brand/audy/icons"),
    // Style éditorial : angles plus nets, filet fin au lieu d'une ombre.
    ui: { radius: "6px", cardShadow: "0 0 0 1px rgba(43,35,37,.10)" },
    // Photos sous licence libre (Wikimedia Commons), créditées dans content/brands/audy/photos-site.json.
    images: {
      heroBanner: null,
      heroSlides: ["audy-etudes-cover"],
      pageBanner: "/brand/audy/photos/etudes-diplomes.jpg",
      // Mêmes lettres qu'Odysseo (accords signés), refaites au filigrane « AUDY CONSULTING » (_ameliorations/preuves).
      proofsDir: "/brand/audy/preuves",
      brochuresDir: "/brand/audy/brochures",
      servicesCover: "/brand/audy/photos/etudes-diplomes.jpg",
      services: {
        orientation: "/brand/audy/photos/service-orientation.jpg",
        bourses: "/brand/audy/photos/service-bourses.jpg",
        dossier: "/brand/audy/photos/service-dossier.jpg",
        candidatures: "/brand/audy/photos/service-candidatures.jpg",
      },
    },
    contacts: {
      whatsapp: "8613005158051",
      whatsappDisplay: "+86 130 0515 8051",
      email: "",
      senderEmail: "",
      tiktok: "https://www.tiktok.com/@audy50044",
      tiktokHandle: "@audy50044",
      facebook: "",
      whatsappChannel: "",
      whatsappGroup: "",
      city: "Zhenjiang",
    },
    // Euro (décision du fondateur, remplace ODY-50 D7) : parité fixe 1 € = 655,957 FCFA, arrondi à la dizaine.
    currency: { primary: "XAF", secondary: "EUR", rate: 655.957, round: 10 },
    // D12 : pas d'e-mails tant qu'Audy n'a pas d'adresse (repli WhatsApp).
    features: { partners: false, liveTracking: true, emails: false, strictIntake: true, business: true },
    pdf: {
      style: "audy",
      watermarkText: "Audy Consulting",
      footer: "Audy Consulting",
      colors: { tint: "#F4E8EA", muted: "#8F8587", bgSoft: "#F8F6F3", border: "#E4DCDD" },
    },
    // Mentions validées par le fondateur (04/12/2026) : activité en ligne, sans siège social.
    legal: {
      status: "Activité de conseil exercée en ligne, en cours d'immatriculation, sans siège social",
      address: "Basée à Zhenjiang, Chine",
      office: "",
      founder: "Audrey-Merveille NGUEPDJOP NGANGSOP",
      stamp: "",
      signature: "",
      openingDocuments: [
        { label: "Passeport (PDF)", hint: "À demander dès maintenant : c'est le document le plus long à obtenir." },
        { label: "Photo d'identité", hint: "Récente, sur fond blanc." },
        { label: "Extrait de casier judiciaire", hint: "Daté de moins de 6 mois." },
        { label: "Diplôme du Bac et relevés de notes", hint: "En PDF lisible." },
      ],
      publisher: {
        fr: "Audy Consulting est une activité de conseil exercée en ligne par Audrey-Merveille NGUEPDJOP NGANGSOP, créatrice de contenu (TikTok @audy50044), spécialisée dans l'accompagnement aux études et bourses en Chine et le sourcing en Chine. Activité en cours d'immatriculation, sans siège social. Basée à Zhenjiang, Chine.",
        en: "Audy Consulting is an online consulting activity run by Audrey-Merveille NGUEPDJOP NGANGSOP, content creator (TikTok @audy50044), specialising in support for studies and scholarships in China and sourcing in China. Registration in progress, no registered office. Based in Zhenjiang, China.",
      },
    },
    seo: { title: "Audy Consulting", description: "" },
    filePrefix: "AUD",
    telegramPrefix: "[Audy] ",
    homeVariant: "portail",
    storagePrefix: "audy",
  },
};
