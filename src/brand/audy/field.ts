/**
 * « Sur le terrain » : photos et vidéos RÉELLES de l'équipe Audy dans les salons et marchés en Chine.
 * Un événement = un dossier déposé par le fondateur (business/<période> <ville> <événement>), converti
 * dans public/brand/audy/business/. Le plus récent en premier. Pour ajouter un salon : une entrée ici.
 *
 * Règles : légendes neutres (« exposants rencontrés »), jamais de partenariat sous-entendu avec une
 * marque visible ; nom exact d'un salon seulement s'il est confirmé.
 */
export type FieldLocale = "fr" | "en";
type L = Record<FieldLocale, string>;

export type FieldPhoto = { src: string; width: number; height: number; alt: L; position?: string };
export type FieldVideo = { src: string; poster: string; title: L; seconds: number };
export type FieldEvent = {
  key: string;
  /** AAAA-MM, pour le tri. */
  month: string;
  date: L;
  city: string;
  title: L;
  text: L;
  photos: FieldPhoto[];
  videos: FieldVideo[];
};

const DIR = "/brand/audy/business";

export const FIELD_EVENTS: FieldEvent[] = [
  {
    key: "2026-12-shanghai",
    month: "2026-12",
    date: { fr: "2 décembre 2026", en: "2 December 2026" },
    city: "Shanghai",
    title: { fr: "Salon professionnel à Shanghai", en: "Trade fair in Shanghai" },
    text: {
      fr: "Rencontres avec des exposants sur leurs stands : produits, conditions de commande, échantillons.",
      en: "Meeting exhibitors at their stands: products, order terms, samples.",
    },
    photos: [
      {
        src: `${DIR}/shanghai-stand.jpg`,
        width: 1600,
        height: 1200,
        alt: { fr: "L'équipe Audy sur le stand d'un exposant, salon de Shanghai, décembre 2026", en: "The Audy team at an exhibitor's stand, Shanghai fair, December 2026" },
        position: "object-[60%_center]",
      },
    ],
    videos: [],
  },
  {
    key: "2026-08-guangzhou",
    month: "2026-08",
    date: { fr: "Août 2026", en: "August 2026" },
    city: "Guangzhou",
    title: { fr: "Salon des pièces automobiles de Guangzhou", en: "Guangzhou auto parts fair" },
    text: {
      fr: "Entre les stands des fabricants : pièces vérifiées une à une, prix et quantités minimales demandés sur place, contacts d'usines.",
      en: "Among manufacturers' stands: parts checked one by one, prices and minimum quantities asked on the spot, factory contacts.",
    },
    photos: [
      { src: `${DIR}/guangzhou-stand-2.jpg`, width: 1200, height: 1600, alt: { fr: "Rencontre avec un exposant de pièces et lubrifiants", en: "Meeting an exhibitor of parts and lubricants" } },
      { src: `${DIR}/guangzhou-allee.jpg`, width: 1200, height: 1600, alt: { fr: "Avec un fabricant de pièces de suspension", en: "With a suspension parts manufacturer" } },
      { src: `${DIR}/guangzhou-stand-1.jpg`, width: 1200, height: 1600, alt: { fr: "Sur le stand d'un exposant, salon de Guangzhou", en: "At an exhibitor's stand, Guangzhou fair" } },
      { src: `${DIR}/guangzhou-exposant.jpg`, width: 1200, height: 1600, alt: { fr: "Échange sur le stand d'un exposant", en: "Talking with an exhibitor at their stand" }, position: "object-[60%_center]" },
    ],
    videos: [
      { src: `${DIR}/guangzhou-inspection.mp4`, poster: `${DIR}/guangzhou-inspection-poster.jpg`, title: { fr: "Contrôle des pièces sur les stands", en: "Checking parts on the stands" }, seconds: 53 },
      { src: `${DIR}/guangzhou-salon.mp4`, poster: `${DIR}/guangzhou-salon-poster.jpg`, title: { fr: "Une journée au salon", en: "A day at the fair" }, seconds: 58 },
    ],
  },
];

export const FIELD_TEXTS = {
  fr: {
    eyebrow: "Sur le terrain",
    title: "Nous sommes dans les salons, devant les fabricants",
    intro: "Photos et vidéos prises par notre équipe en Chine. Nous voyons les produits avant vous, nous posons les questions sur place.",
    videos: "En vidéo",
    brandsNote: "Les marques visibles sont celles d'exposants rencontrés sur les salons ; elles ne sont pas nos partenaires.",
    homeEyebrow: "Business en Chine",
    homeTitle: "Audy sur le terrain, dans les salons chinois",
    homeText: "Salons professionnels, marchés de gros, usines : nous allons voir les fournisseurs pour vous, avant toute commande.",
    homeCta: "Voir la rubrique Business",
    watch: "Voir la vidéo",
    duration: (s: number) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}`,
  },
  en: {
    eyebrow: "On the ground",
    title: "We are at the fairs, in front of the manufacturers",
    intro: "Photos and videos taken by our team in China. We see the products before you do and ask the questions on the spot.",
    videos: "On video",
    brandsNote: "Brands shown belong to exhibitors met at the fairs; they are not our partners.",
    homeEyebrow: "Business in China",
    homeTitle: "Audy on the ground, at Chinese trade fairs",
    homeText: "Trade fairs, wholesale markets, factories: we go and see suppliers for you, before any order.",
    homeCta: "See the Business section",
    watch: "Watch the video",
    duration: (s: number) => `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}`,
  },
} as const;

export function fieldEvents(): FieldEvent[] {
  return [...FIELD_EVENTS].sort((a, b) => b.month.localeCompare(a.month));
}
