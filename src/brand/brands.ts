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
  /**
   * Délai de réponse annoncé aux étudiants, en heures (jeton {replyHours} dans les textes).
   * Un seul délai partout sur le site : n'annoncer que ce que l'équipe tient.
   */
  replyHours: number;
  /** Devise secondaire affichée entre parenthèses après les prix FCFA (null = aucune). rate = FCFA pour 1 unité. */
  currency: { primary: "XAF"; secondary: null | "EUR"; rate: number; round: number };
  features: {
    /** Programme partenaires (pages, contrat, espace, kits, /r/CODE). ODY-51 : false pour Audy. */
    partners: boolean;
    /** Suivi des sources (ODY-51 §2) : liens courts, page « Sources », question « Comment avez-vous connu… ». */
    liveTracking: boolean;
    /** Lives TikTok : bouton démarrer / terminer, « Mes lives », dossiers rattachés, lien /live. */
    lives: boolean;
    /** Barème du score A / B / C : "strict" quand passeport et relevé sont déjà obligatoires (O1). */
    scoring: "base" | "strict";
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
    /** Dossiers non lus propres à chaque membre (lu = fiche ouverte), filtre et « Marquer comme non lu ». */
    unreadPerMember: boolean;
    /**
     * Alerte « Nouveau dossier » avec destinataires choisis dans Paramètres. "only" : eux seuls ;
     * "fallback" : tant que personne n'est choisi, l'alerte part aux destinataires habituels de l'équipe.
     */
    alertSettings: false | "only" | "fallback";
    /** Références de dossier courtes qui se suivent (séquence candidate_code_seq) ; sinon code aléatoire. */
    sequentialCodes: boolean;
    /** Étapes du formulaire nommées et numérotées ; sinon barre de progression. */
    namedSteps: boolean;
    /** Rapport : note « ces offres sont celles du jour, revérifiées quand le dossier est complet ». */
    offersNote: boolean;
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
  /** Premier numéro proposé quand les références se suivent (la séquence SQL fait foi). */
  codeStart: number;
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
