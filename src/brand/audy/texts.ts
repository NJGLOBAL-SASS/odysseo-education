/**
 * Textes propres au site Audy Consulting (portail Chine, ODY-50 étape C) : en-tête, accueil
 * « portail », page Études, page Business, pied de page. Séparés de src/i18n/messages pour ne
 * rien changer au site Odysseo.
 * Titre du héros validé par le fondateur le 04/12/2026.
 */
export const AUDY_TEXTS = {
  fr: {
    nav: { etudes: "Études", cursus: "Cursus", offres: "Offres", business: "Business", contact: "Nous écrire", menu: "Menu", close: "Fermer" },
    hero: {
      eyebrow: "Audy Consulting · Chine",
      title: "Votre projet en Chine, guidé de A à Z",
      subtitle:
        "Plus de 7 ans d'expérience en Chine : nous vous ouvrons les portes des universités chinoises, et bientôt celles du business.",
      photoCredit: "Université de Xiamen",
    },
    doors: {
      etudes: { label: "Études en Chine", text: "Admission, bourses, visa et accueil à l'arrivée.", cta: "Découvrir" },
      business: { label: "Business en Chine", text: "Sourcing, visites d'usines, accompagnement sur place.", cta: "Bientôt", soon: "Bientôt" },
    },
    apply: {
      eyebrow: "Analyse gratuite",
      title: "Étudier en Chine : évaluons votre profil",
      text: "Quelques questions sur vous, votre parcours et votre projet. Audy étudie votre dossier et vous répond sur WhatsApp.",
      pills: ["Environ 4 minutes", "Gratuit, sans engagement", "Réponse sous 24 h"],
    },
    stats: { title: "Des résultats, pas des promesses" },
    admissions: {
      eyebrow: "Preuves",
      title: "Des lettres d'admission réelles",
      text: "Documents reçus par nos étudiants, floutés avec leur accord. Touchez une lettre pour l'agrandir.",
      count: "lettres d'admission",
      tabs: "Lettres d'admission par rentrée",
      year: (y: number) => `Rentrée ${y}`,
      older: (y: number) => `${y} et avant`,
      more: (n: number) => `Voir ${n === 1 ? "l'autre lettre" : `les ${n} autres lettres`}`,
      less: "Réduire",
    },
    how: {
      title: "Comment ça marche",
      steps: [
        { title: "Vous nous écrivez", text: "Sur WhatsApp ou par le formulaire, en 3 minutes. Réponse sous 24 h." },
        { title: "Nous analysons votre profil", text: "Rapport gratuit : universités, bourses et budget adaptés à votre profil." },
        { title: "Nous vous accompagnons jusqu'en Chine", text: "Dossier, candidatures, visa, puis accueil à l'aéroport et installation." },
      ],
    },
    trust: "L'admission et la bourse sont décidées par l'université. Nous mettons tout en œuvre pour que votre dossier soit le meilleur possible.",
    faq: { title: "Questions fréquentes", more: "Toutes les questions" },
    cta: { title: "Parlons de votre projet", text: "Une question ? Écrivez-nous sur WhatsApp, nous répondons sous 24 h.", whatsapp: "Écrire sur WhatsApp", apply: "Analyse gratuite de mon profil" },
    etudes: {
      eyebrow: "Études en Chine",
      title: "Étudier en Chine avec une bourse",
      subtitle: "Langue, Licence, Master ou Doctorat : nous choisissons avec vous l'université et la bourse, puis nous gérons tout le dossier jusqu'à votre arrivée.",
      apply: "Analyse gratuite de mon profil",
      offers: "Voir les offres",
      points: ["Analyse gratuite, sans engagement", "Réponse sur WhatsApp sous 24 h", "Paiement par étapes"],
    },
    business: {
      eyebrow: "Business en Chine",
      title: "Bientôt disponible",
      text: "Nous préparons un accompagnement pour vos projets d'affaires en Chine. Écrivez-nous dès maintenant pour en parler.",
      services: [
        { title: "Sourcing de fournisseurs", text: "Recherche et vérification de fabricants fiables, échantillons, négociation." },
        { title: "Visites d'usines et de salons", text: "Organisation de vos visites, dont la Foire de Canton, avec interprète." },
        { title: "Accompagnement sur place", text: "Accueil, transport, interprétariat et suivi de vos commandes." },
      ],
      whatsapp: "En parler sur WhatsApp",
    },
    footer: {
      about: "Accompagnement en Chine : études et business. Basés en Chine, nous suivons chaque dossier de A à Z.",
      explore: "Explorer",
      contact: "Contact",
      legal: "Informations légales",
      rights: "Tous droits réservés",
    },
    waTag: "Bonjour Audy, je viens du SITE",
  },
  en: {
    nav: { etudes: "Studies", cursus: "Programs", offres: "Offers", business: "Business", contact: "Contact us", menu: "Menu", close: "Close" },
    hero: {
      eyebrow: "Audy Consulting · China",
      title: "Your project in China, guided from A to Z",
      subtitle: "Over 7 years of experience in China: we open the doors of Chinese universities for you, and soon those of business.",
      photoCredit: "Xiamen University",
    },
    doors: {
      etudes: { label: "Study in China", text: "Admission, scholarships, visa and arrival support.", cta: "Discover" },
      business: { label: "Business in China", text: "Sourcing, factory visits, on-site support.", cta: "Coming soon", soon: "Coming soon" },
    },
    apply: {
      eyebrow: "Free assessment",
      title: "Study in China: let's assess your profile",
      text: "A few questions about you, your background and your plans. Audy reviews your file and replies on WhatsApp.",
      pills: ["About 4 minutes", "Free, no commitment", "Reply within 24 hours"],
    },
    stats: { title: "Results, not promises" },
    admissions: {
      eyebrow: "Proof",
      title: "Real admission letters",
      text: "Documents received by our students, blurred with their consent. Tap a letter to enlarge it.",
      count: "admission letters",
      tabs: "Admission letters by intake",
      year: (y: number) => `${y} intake`,
      older: (y: number) => `${y} and earlier`,
      more: (n: number) => `See ${n === 1 ? "the other letter" : `the other ${n} letters`}`,
      less: "Show less",
    },
    how: {
      title: "How it works",
      steps: [
        { title: "You write to us", text: "On WhatsApp or through the form, in 3 minutes. Reply within 24 hours." },
        { title: "We review your profile", text: "Free report: universities, scholarships and budget suited to your profile." },
        { title: "We support you all the way to China", text: "Application file, submissions, visa, then airport pick-up and settling in." },
      ],
    },
    trust: "Admission and scholarships are decided by the university. We do everything we can to make your application as strong as possible.",
    faq: { title: "Frequently asked questions", more: "All questions" },
    cta: { title: "Let's talk about your project", text: "A question? Write to us on WhatsApp, we reply within 24 hours.", whatsapp: "Write on WhatsApp", apply: "Free profile assessment" },
    etudes: {
      eyebrow: "Study in China",
      title: "Study in China with a scholarship",
      subtitle: "Language, Bachelor's, Master's or PhD: we choose the university and scholarship with you, then handle the whole application until you arrive.",
      apply: "Free profile assessment",
      offers: "See the offers",
      points: ["Free, no commitment", "Reply on WhatsApp within 24 hours", "Payment in stages"],
    },
    business: {
      eyebrow: "Business in China",
      title: "Coming soon",
      text: "We are preparing support for your business projects in China. Write to us now to discuss it.",
      services: [
        { title: "Supplier sourcing", text: "Finding and checking reliable manufacturers, samples, negotiation." },
        { title: "Factory and trade fair visits", text: "Organising your visits, including the Canton Fair, with an interpreter." },
        { title: "On-site support", text: "Pick-up, transport, interpreting and order follow-up." },
      ],
      whatsapp: "Discuss on WhatsApp",
    },
    footer: {
      about: "Support in China: studies and business. Based in China, we follow every file from A to Z.",
      explore: "Explore",
      contact: "Contact",
      legal: "Legal information",
      rights: "All rights reserved",
    },
    waTag: "Hello Audy, I come from the WEBSITE",
  },
} as const;

export type AudyLocale = keyof typeof AUDY_TEXTS;
export const audyTexts = (locale: string) => AUDY_TEXTS[locale === "en" ? "en" : "fr"];
