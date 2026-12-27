/**
 * Photos de l'équipe Audy (ODY-52). Ce ne sont pas des photos sous licence libre : elles
 * appartiennent à Audrey et sont publiées avec son accord (mention sur /credits-photos).
 * - portrait, business, avatar : illustrations réalisées à partir de ses propres photos ;
 * - campus : photo réelle, jamais recadrée sur le visage. campusWide : la même photo, intacte, posée à
 *   droite d'un fond flou tiré d'elle-même (format 16:9 pour la bannière Études).
 * Ne jamais les présenter comme des photos d'événements réels.
 */
export const AUDREY_PHOTOS = {
  portrait: { src: "/brand/audy/equipe/audrey-portrait.jpg", width: 1000, height: 1250 },
  campus: { src: "/brand/audy/equipe/audrey-campus.jpg", width: 974, height: 1300 },
  campusWide: { src: "/brand/audy/equipe/audrey-campus-large.jpg", width: 2400, height: 1350 },
  business: { src: "/brand/audy/equipe/audrey-business.jpg", width: 1600, height: 900 },
  avatar: { src: "/brand/audy/equipe/audrey-avatar.jpg", width: 640, height: 640 },
} as const;
