/** Configuration de la marque Audy (types et règles : ./brands.ts). */
import { iconSet, type Brand } from "./brands";

// Brouillon : rempli à l'étape B (ODY-50 §1 et §9, ODY-51). Les valeurs [À CONFIRMER]
// restent vides et les blocs correspondants sont masqués.
export const AUDY: Brand = {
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
  icons: /* @__PURE__ */ iconSet("/brand/audy/icons"),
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
  replyHours: 24,
  // Euro (décision du fondateur, remplace ODY-50 D7) : parité fixe 1 € = 655,957 FCFA, arrondi à la dizaine.
  currency: { primary: "XAF", secondary: "EUR", rate: 655.957, round: 10 },
  // D12 : pas d'e-mails tant qu'Audy n'a pas d'adresse (repli WhatsApp).
  features: { partners: false, liveTracking: true, lives: true, scoring: "base", emails: false, strictIntake: true, unreadPerMember: true, alertSettings: "only", sequentialCodes: true, namedSteps: true, offersNote: false, business: true },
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
  codeStart: 98,
  telegramPrefix: "[Audy] ",
  homeVariant: "portail",
  storagePrefix: "audy",
};
