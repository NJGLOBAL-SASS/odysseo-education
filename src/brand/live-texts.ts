/**
 * Textes du suivi des sources et des lives TikTok (ODY-51 §2), affichés seulement pour une marque
 * avec features.liveTracking. Communs aux marques : le nom vient de la configuration.
 */
import { brand } from "@/brand";
import type { DiscoveryOption, Source, WaTagTexts } from "@/lib/live/sources";

interface LiveTexts {
  form: {
    /** Sous-titre de la dernière étape (une seule question, plus le consentement). */
    intro: string;
    question: (brandName: string) => string;
    options: Record<DiscoveryOption, string>;
    required: string;
  };
  banner: { title: (brandName: string) => string; text: string };
  wa: WaTagTexts;
  sources: Record<Source, string>;
  nav: { lives: string; sources: string };
  control: {
    title: string;
    intro: string;
    titlePlaceholder: string;
    start: string;
    end: string;
    confirmEnd: string;
    on: (duration: string) => string;
    received: (count: number) => string;
    graceNote: string;
    error: string;
  };
  lives: {
    title: string;
    intro: string;
    empty: string;
    untitled: string;
    ongoing: string;
    columns: { live: string; date: string; duration: string; received: string; sent: string; oui: string; payments: string; amount: string };
    ranking: string;
    rankingEmpty: string;
  };
  sourcesPage: {
    title: string;
    intro: string;
    week: string;
    month: string;
    columns: { source: string; received: string; sent: string; oui: string; payments: string; conversion: string; amount: string };
    total: string;
    conversionHelp: string;
    empty: string;
  };
  column: { live: (title: string) => string };
  telegram: { started: (title: string) => string; ended: (title: string, received: number, ready: number, duration: string) => string };
}

const FR: LiveTexts = {
  form: {
    intro: "Quelques questions et votre passeport, puis c'est envoyé.",
    question: (b) => `Comment avez-vous connu ${b} ?`,
    options: {
      live: "En live TikTok",
      video: "Une vidéo TikTok",
      bio: "La page TikTok (bio)",
      whatsapp: "WhatsApp",
      facebook: "Facebook",
      friend: "Un proche",
      partner: `Un partenaire ${/^[aeiouy]/i.test(brand.shortName) ? "d'" : "de "}${brand.shortName}`,
      other: "Autre",
    },
    required: "Choisissez une réponse.",
  },
  banner: {
    title: (b) => `Bienvenue depuis le live d'${b.split(" ")[0]} !`,
    text: `Vous êtes au bon endroit : remplissez le formulaire, votre rapport gratuit arrive sous ${brand.replyHours} h sur WhatsApp.`,
  },
  wa: {
    greeting: `Bonjour ${brand.shortName}`,
    names: [brand.name, brand.shortName],
    phrases: { live: "je viens du LIVE", tiktok: "je viens de TIKTOK", facebook: "je viens de FACEBOOK", site: "je viens du SITE" },
  },
  sources: {
    tiktok_live: "Live TikTok",
    tiktok_bio: "Bio TikTok",
    tiktok_video: "Vidéo TikTok",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    partner: "Partenaire",
    direct: "Accès direct",
  },
  nav: { lives: "Mes lives", sources: "Sources" },
  control: {
    title: "Live TikTok",
    intro: "Démarrez le live avant de parler du formulaire : chaque dossier reçu pendant le live, et jusqu'à 3 h après, y sera rattaché.",
    titlePlaceholder: "Titre (facultatif), ex. Live bourses Licence 03/12",
    start: "Démarrer le live",
    end: "Terminer le live",
    confirmEnd: "Terminer le live maintenant ?",
    on: (d) => `En live depuis ${d}`,
    received: (n) => (n === 0 ? "Aucun dossier pour l'instant" : n === 1 ? "1 dossier reçu" : `${n} dossiers reçus`),
    graceNote: "Les dossiers des 3 prochaines heures restent rattachés à ce live.",
    error: "L'action n'a pas abouti. Réessayez.",
  },
  lives: {
    title: "Mes lives",
    intro: "Ce que rapporte chaque live : dossiers reçus pendant le live et jusqu'à 3 h après.",
    empty: "Aucun live pour l'instant. Démarrez le premier depuis la vue d'ensemble.",
    untitled: "Live sans titre",
    ongoing: "En cours",
    columns: {
      live: "Live",
      date: "Date",
      duration: "Durée",
      received: "Dossiers",
      sent: "Rapports envoyés",
      oui: "OUI",
      payments: "1ers versements",
      amount: "Encaissé",
    },
    ranking: "Les lives qui rapportent le plus",
    rankingEmpty: "Le classement apparaîtra après le premier versement.",
  },
  sourcesPage: {
    title: "Sources",
    intro: "D'où viennent les dossiers, et lesquels aboutissent.",
    week: "7 derniers jours",
    month: "30 derniers jours",
    columns: {
      source: "Source",
      received: "Dossiers",
      sent: "Rapports envoyés",
      oui: "OUI",
      payments: "1ers versements",
      conversion: "Conversion",
      amount: "Encaissé",
    },
    total: "Total",
    conversionHelp: "Conversion = 1ers versements ÷ dossiers reçus.",
    empty: "Aucun dossier sur cette période.",
  },
  column: { live: (title) => `Live : ${title}` },
  telegram: {
    started: (title) => `🔴 Live démarré : ${title}`,
    ended: (title, received, ready, duration) =>
      `⏹ Live terminé (${title}, ${duration}) : ${received} dossier${received > 1 ? "s" : ""}, ${ready} rapport${ready > 1 ? "s" : ""} prêt${ready > 1 ? "s" : ""}.`,
  },
};

const EN: LiveTexts = {
  form: {
    intro: "A few questions and your passport, then you are done.",
    question: (b) => `How did you hear about ${b}?`,
    options: {
      live: "A TikTok live",
      video: "A TikTok video",
      bio: "The TikTok page (bio)",
      whatsapp: "WhatsApp",
      facebook: "Facebook",
      friend: "Someone I know",
      partner: `A partner of ${brand.shortName}`,
      other: "Other",
    },
    required: "Choose an answer.",
  },
  banner: {
    title: (b) => `Welcome from ${b.split(" ")[0]}'s live!`,
    text: `You are in the right place: fill in the form and your free report arrives within ${brand.replyHours} hours on WhatsApp.`,
  },
  wa: {
    greeting: `Hello ${brand.shortName}`,
    names: [brand.name, brand.shortName],
    phrases: { live: "I come from the LIVE", tiktok: "I come from TIKTOK", facebook: "I come from FACEBOOK", site: "I come from the WEBSITE" },
  },
  sources: {
    tiktok_live: "TikTok live",
    tiktok_bio: "TikTok bio",
    tiktok_video: "TikTok video",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    partner: "Partner",
    direct: "Direct",
  },
  nav: { lives: "My lives", sources: "Sources" },
  control: {
    title: "TikTok live",
    intro: "Start the live before talking about the form: every application received during the live, and up to 3 hours after, is linked to it.",
    titlePlaceholder: "Title (optional), e.g. Bachelor scholarships live 03/12",
    start: "Start the live",
    end: "End the live",
    confirmEnd: "End the live now?",
    on: (d) => `Live for ${d}`,
    received: (n) => (n === 0 ? "No application yet" : n === 1 ? "1 application received" : `${n} applications received`),
    graceNote: "Applications in the next 3 hours stay linked to this live.",
    error: "That did not work. Try again.",
  },
  lives: {
    title: "My lives",
    intro: "What each live brings in: applications received during the live and up to 3 hours after.",
    empty: "No live yet. Start the first one from the overview.",
    untitled: "Untitled live",
    ongoing: "Live now",
    columns: {
      live: "Live",
      date: "Date",
      duration: "Duration",
      received: "Applications",
      sent: "Reports sent",
      oui: "YES",
      payments: "First payments",
      amount: "Collected",
    },
    ranking: "Lives that bring in the most",
    rankingEmpty: "The ranking appears after the first payment.",
  },
  sourcesPage: {
    title: "Sources",
    intro: "Where applications come from, and which ones convert.",
    week: "Last 7 days",
    month: "Last 30 days",
    columns: {
      source: "Source",
      received: "Applications",
      sent: "Reports sent",
      oui: "YES",
      payments: "First payments",
      conversion: "Conversion",
      amount: "Collected",
    },
    total: "Total",
    conversionHelp: "Conversion = first payments ÷ applications received.",
    empty: "No application in this period.",
  },
  column: { live: (title) => `Live: ${title}` },
  telegram: FR.telegram,
};

export const liveTexts = (locale: string) => (locale === "en" ? EN : FR);
