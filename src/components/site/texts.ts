import type { ProgramSlug } from "@/lib/programs";

/**
 * Textes des pages publiques d'Odysseo ajoutées au lot 4 (comparatif des bourses, exemples réels,
 * calendrier, À propos, Contact, en-tête du formulaire).
 * Sources : grilles tarifaires 2027 (src/lib/programs.ts, clé « programs » des messages) et lettres
 * d'admission publiées (content/preuves.json). Ne jamais ajouter un chiffre sans source.
 */
type Mark = "yes" | "maybe" | "check";
type Row = { key: "tuition" | "housing" | "insurance" | "allowance"; mark: Mark; text: string };
export type ScholarshipLevel = { slug: ProgramSlug; name: string; target: string; duration: string; language?: true; rows: Row[]; note: string };
export type RealCase = { kind: string; detail: string; rmb: number; before: string; covers: string[]; extra?: string };

const rows = (texts: [Mark, string][]): Row[] =>
  (["tuition", "housing", "insurance", "allowance"] as const).map((key, i) => ({ key, mark: texts[i]![0], text: texts[i]![1] }));

const fr = {
  scholarships: {
    eyebrow: "Les bourses",
    title: "Ce que couvre une bourse, niveau par niveau",
    text: "Chaque université fixe ses propres bourses. Nous vous disons lesquelles correspondent à votre profil.",
    tabs: "Niveau d'études",
    target: "Bourse visée",
    duration: "Durée",
    full: "Avec une bourse totale",
    language: "Programme de langue",
    rows: { tuition: "Scolarité", housing: "Logement", insurance: "Assurance santé", allowance: "Allocation mensuelle" },
    partial: "Bourse partielle : une partie des frais de scolarité est réduite ou offerte, parfois le logement.",
    source: "D'après nos grilles tarifaires 2027. Durées indicatives. L'université décide de l'admission et de la bourse.",
    more: "Voir le cursus et les tarifs",
    levels: [
      {
        slug: "langue-chinoise", name: "Langue chinoise", target: "Frais réduits ou gratuité", duration: "Un semestre ou une année", language: true,
        rows: rows([["maybe", "Réduite, parfois gratuite"], ["maybe", "À tarif réduit"], ["check", "À vérifier pour chaque offre"], ["maybe", "Selon l'université"]]),
        note: "Selon l'université : scolarité gratuite, allocation mensuelle ou prime selon vos résultats.",
      },
      {
        slug: "bachelor", name: "Bachelor", target: "Surtout partielle", duration: "Généralement 4 ans",
        rows: rows([["yes", "Couverte"], ["maybe", "Selon la bourse"], ["maybe", "Selon la bourse"], ["maybe", "Selon la bourse"]]),
        note: "La bourse totale demande un bac autour de 16 ou 17/20.",
      },
      {
        slug: "master", name: "Master", target: "Totale ou partielle", duration: "2 ou 3 ans selon l'université",
        rows: rows([["yes", "Couverte"], ["maybe", "Selon la bourse"], ["maybe", "Selon la bourse"], ["maybe", "Prévue par certaines bourses totales"]]),
        note: "Plus accessible qu'en Bachelor pour un bon dossier : le projet de recherche pèse beaucoup.",
      },
      {
        slug: "doctorat", name: "Doctorat", target: "Totale ou partielle", duration: "3 à 5 ans selon l'université",
        rows: rows([["yes", "Couverte"], ["maybe", "Selon la bourse"], ["maybe", "Selon la bourse"], ["maybe", "Prévue par certaines bourses totales"]]),
        note: "Un entretien avec le futur directeur de recherche est fréquent.",
      },
    ] as ScholarshipLevel[],
  },
  cases: {
    eyebrow: "Exemples réels",
    title: { master: "Trois vraies bourses de Master", doctorat: "Trois vraies bourses de Doctorat" },
    intro: "Tirées de lettres d'admission reçues par nos étudiants, noms masqués. Montants par an, 1 RMB ≈ 100 FCFA.",
    without: "Sans bourse",
    with: "Avec la bourse",
    perYear: "FCFA / an",
    zero: "à payer sur ces frais",
    covered: "Couvert par la bourse",
    note: "Exemples indicatifs : chaque université a ses règles, et la bourse peut être revue chaque année selon les résultats.",
    master: [
      { kind: "Bourse complète du gouvernement chinois (CSC)", detail: "Génie logiciel, en anglais · rentrée 2023", rmb: 33000, before: "Scolarité : 33 000 RMB", covers: ["Scolarité", "Logement", "Assurance santé", "Allocation mensuelle"] },
      { kind: "Bourse totale de l'université", detail: "Informatique, en anglais · rentrée 2026", rmb: 23000, before: "Scolarité 20 000 RMB + logement 3 000 RMB", covers: ["Scolarité", "Logement"], extra: "En plus : 6 000 RMB par an versés à l'étudiant." },
      { kind: "Scolarité offerte à 100 %", detail: "MBA, en anglais · rentrée 2024", rmb: 49000, before: "Scolarité : 49 000 RMB", covers: ["Scolarité"], extra: "Logement et vie quotidienne à la charge de l'étudiant." },
    ] as RealCase[],
    doctorat: [
      { kind: "Bourse complète du gouvernement chinois (CSC)", detail: "Génie logiciel, en anglais · rentrée 2026", rmb: 42000, before: "Scolarité : 42 000 RMB", covers: ["Scolarité", "Logement", "Assurance santé", "Allocation mensuelle"] },
      { kind: "Bourse totale avec allocation", detail: "Architecture navale, en anglais · rentrée 2025", rmb: 28000, before: "Scolarité 25 000 RMB + logement 3 000 RMB", covers: ["Scolarité", "Logement"], extra: "En plus : une allocation de 12 000 RMB par an, dont 3 000 servent au logement." },
      { kind: "Scolarité et logement offerts", detail: "Mécanique · rentrée 2024 (pré-admission)", rmb: 28000, before: "Scolarité : 28 000 RMB", covers: ["Scolarité", "Logement"], extra: "Pas d'allocation : la vie quotidienne reste à la charge de l'étudiant." },
    ] as RealCase[],
  },
  calendar: {
    months: ["Oct", "Nov", "Déc", "Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept"],
    label: { march: "Candidatures d'octobre à février, rentrée en mars", september: "Candidatures dès janvier, la suite selon l'université, rentrée en septembre" },
    legend: { window: "Candidatures", maybe: "Selon l'université", intake: "Rentrée" },
  },
  apply: {
    eyebrow: "Analyse gratuite",
    title: "Étudier en Chine : évaluons votre profil",
    text: "Quelques questions sur vous, votre parcours et votre projet. Un conseiller lit votre dossier et vous répond sur WhatsApp.",
    pills: (hours: number) => ["Gratuit, sans engagement", `Réponse sous ${hours} h`, "Vos pièces restent privées"],
  },
  about: {
    title: "À propos d'Odysseo Education",
    eyebrow: "À propos",
    text: "Nous accompagnons les étudiants qui veulent étudier en Chine avec une bourse, du choix de l'université jusqu'à l'arrivée sur le campus.",
    factsTitle: "Nos chiffres",
    pointsTitle: "Nos engagements",
    points: [
      { title: "L'analyse d'abord, gratuitement", text: "Nous étudions votre profil avant tout paiement et nous vous disons franchement ce qui est réaliste." },
      { title: "Un accompagnement complet", text: "Choix des universités, traductions, lettres, candidatures, visa, accueil à l'aéroport et équipement de votre chambre." },
      { title: "Un paiement par étapes", text: "Le prix de chaque cursus est affiché. Plus de la moitié se règle seulement après l'admission, et chaque paiement donne un reçu." },
      { title: "Pas de promesse impossible", text: "Aucune agence ne peut garantir une admission ou une bourse. Les conditions de remboursement sont écrites sur chaque cursus." },
    ],
    basedTitle: "Basés en Chine",
    based: "Odysseo Education est basé à Zhenjiang, en Chine. Les échanges se font en français, sur WhatsApp.",
    contact: "Voir nos contacts",
  },
  contact: {
    title: "Contactez-nous",
    eyebrow: "Contact",
    text: (hours: number) => `Le plus rapide est WhatsApp : nous répondons sous ${hours} h.`,
    whatsapp: "Écrire sur WhatsApp",
    waMessage: "Bonjour Odysseo, j'ai une question sur les études en Chine.",
    email: "E-mail",
    tiktok: "TikTok",
    facebook: "Facebook",
    channel: "Chaîne WhatsApp",
    channelText: "Suivre nos nouvelles offres",
    facebookText: "Voir notre page",
    place: "Adresse",
    placeText: "Zhenjiang, Chine. Nos rendez-vous se font sur WhatsApp.",
    applyTitle: "Vous voulez savoir si votre profil peut passer ?",
    applyText: "Répondez à quelques questions : nous vous envoyons les universités possibles et la bourse visée.",
  },
  cta: "Analyse gratuite de mon profil",
  nav: { about: "À propos", contact: "Contact" },
};

const en: typeof fr = {
  scholarships: {
    eyebrow: "Scholarships",
    title: "What a scholarship covers, level by level",
    text: "Each university sets its own scholarships. We tell you which ones match your profile.",
    tabs: "Study level",
    target: "Target scholarship",
    duration: "Duration",
    full: "With a full scholarship",
    language: "Language program",
    rows: { tuition: "Tuition", housing: "Accommodation", insurance: "Health insurance", allowance: "Monthly stipend" },
    partial: "Partial scholarship: part of the tuition is reduced or waived, sometimes accommodation too.",
    source: "Based on our 2027 fee schedules. Durations are indicative. The university decides on admission and scholarships.",
    more: "See the program and fees",
    levels: [
      {
        slug: "langue-chinoise", name: "Chinese language", target: "Reduced fees or free tuition", duration: "One semester or one year", language: true,
        rows: rows([["maybe", "Reduced, sometimes free"], ["maybe", "At a reduced rate"], ["check", "To be checked for each offer"], ["maybe", "Depends on the university"]]),
        note: "Depending on the university: free tuition, a monthly stipend or a bonus based on your results.",
      },
      {
        slug: "bachelor", name: "Bachelor's", target: "Mostly partial", duration: "Usually 4 years",
        rows: rows([["yes", "Covered"], ["maybe", "Depends on the scholarship"], ["maybe", "Depends on the scholarship"], ["maybe", "Depends on the scholarship"]]),
        note: "A full scholarship requires a high-school average around 16 or 17/20.",
      },
      {
        slug: "master", name: "Master's", target: "Full or partial", duration: "2 or 3 years depending on the university",
        rows: rows([["yes", "Covered"], ["maybe", "Depends on the scholarship"], ["maybe", "Depends on the scholarship"], ["maybe", "Included in some full scholarships"]]),
        note: "Easier to obtain than for a Bachelor's with a strong file: the research project carries a lot of weight.",
      },
      {
        slug: "doctorat", name: "Doctorate", target: "Full or partial", duration: "3 to 5 years depending on the university",
        rows: rows([["yes", "Covered"], ["maybe", "Depends on the scholarship"], ["maybe", "Depends on the scholarship"], ["maybe", "Included in some full scholarships"]]),
        note: "An interview with the future research supervisor is common.",
      },
    ],
  },
  cases: {
    eyebrow: "Real examples",
    title: { master: "Three real Master's scholarships", doctorat: "Three real PhD scholarships" },
    intro: "Taken from admission letters received by our students, names hidden. Amounts per year, 1 RMB ≈ 100 FCFA.",
    without: "Without scholarship",
    with: "With the scholarship",
    perYear: "FCFA / year",
    zero: "to pay on these fees",
    covered: "Covered by the scholarship",
    note: "Indicative examples: each university has its own rules, and the scholarship can be reviewed every year based on results.",
    master: [
      { kind: "Full Chinese Government Scholarship (CSC)", detail: "Software engineering, in English · 2023 intake", rmb: 33000, before: "Tuition: 33,000 RMB", covers: ["Tuition", "Accommodation", "Health insurance", "Monthly stipend"] },
      { kind: "Full university scholarship", detail: "Computer science, in English · 2026 intake", rmb: 23000, before: "Tuition 20,000 RMB + accommodation 3,000 RMB", covers: ["Tuition", "Accommodation"], extra: "Plus: 6,000 RMB per year paid to the student." },
      { kind: "100% tuition waiver", detail: "MBA, in English · 2024 intake", rmb: 49000, before: "Tuition: 49,000 RMB", covers: ["Tuition"], extra: "Accommodation and living costs are paid by the student." },
    ],
    doctorat: [
      { kind: "Full Chinese Government Scholarship (CSC)", detail: "Software engineering, in English · 2026 intake", rmb: 42000, before: "Tuition: 42,000 RMB", covers: ["Tuition", "Accommodation", "Health insurance", "Monthly stipend"] },
      { kind: "Full scholarship with stipend", detail: "Naval architecture, in English · 2025 intake", rmb: 28000, before: "Tuition 25,000 RMB + accommodation 3,000 RMB", covers: ["Tuition", "Accommodation"], extra: "Plus: a stipend of 12,000 RMB per year, 3,000 of which covers accommodation." },
      { kind: "Tuition and accommodation waived", detail: "Mechanical engineering · 2024 intake (pre-admission)", rmb: 28000, before: "Tuition: 28,000 RMB", covers: ["Tuition", "Accommodation"], extra: "No stipend: living costs are paid by the student." },
    ],
  },
  calendar: {
    months: ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"],
    label: { march: "Applications from October to February, March intake", september: "Applications from January, then depending on the university, September intake" },
    legend: { window: "Applications", maybe: "Depends on the university", intake: "Intake" },
  },
  apply: {
    eyebrow: "Free assessment",
    title: "Study in China: let's assess your profile",
    text: "A few questions about you, your background and your plans. An advisor reads your file and replies on WhatsApp.",
    pills: (hours) => ["Free, no commitment", `Reply within ${hours} hours`, "Your documents stay private"],
  },
  about: {
    title: "About Odysseo Education",
    eyebrow: "About",
    text: "We support students who want to study in China with a scholarship, from choosing the university to arriving on campus.",
    factsTitle: "Our figures",
    pointsTitle: "Our commitments",
    points: [
      { title: "Assessment first, free of charge", text: "We review your profile before any payment and tell you frankly what is realistic." },
      { title: "Complete support", text: "Choice of universities, translations, letters, applications, visa, airport pick-up and equipment for your room." },
      { title: "Payment in steps", text: "The price of each program is displayed. More than half is paid only after admission, and every payment comes with a receipt." },
      { title: "No impossible promises", text: "No agency can guarantee an admission or a scholarship. Refund conditions are written on each program page." },
    ],
    basedTitle: "Based in China",
    based: "Odysseo Education is based in Zhenjiang, China. We talk with you on WhatsApp.",
    contact: "See our contact details",
  },
  contact: {
    title: "Contact us",
    eyebrow: "Contact",
    text: (hours) => `WhatsApp is the fastest way: we reply within ${hours} hours.`,
    whatsapp: "Write on WhatsApp",
    waMessage: "Hello Odysseo, I have a question about studying in China.",
    email: "Email",
    tiktok: "TikTok",
    facebook: "Facebook",
    channel: "WhatsApp channel",
    channelText: "Follow our new offers",
    facebookText: "See our page",
    place: "Address",
    placeText: "Zhenjiang, China. Our appointments take place on WhatsApp.",
    applyTitle: "Want to know if your profile could qualify?",
    applyText: "Answer a few questions: we send you the possible universities and the scholarship to aim for.",
  },
  cta: "Free assessment of my profile",
  nav: { about: "About", contact: "Contact" },
};

export type SiteTexts = typeof fr;
export const siteTexts = (locale: string): SiteTexts => (locale === "en" ? en : fr);
