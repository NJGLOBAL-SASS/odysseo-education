import { brand } from "@/brand";

/** Manifeste de l'espace étudiant « Mon dossier » (PWA), aux couleurs de la marque. */
export const dynamic = "force-static";

export function GET() {
  const i = brand.icons;
  const manifest = {
    id: "/espace",
    name: `${brand.shortName} — Mon dossier`,
    short_name: "Mon dossier",
    description: `Votre espace personnel ${brand.name} : suivi du dossier, documents et messagerie avec l'équipe.`,
    lang: "fr",
    dir: "ltr",
    start_url: "/fr/espace?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: brand.colors.ink,
    theme_color: brand.colors.ink,
    categories: ["education", "productivity"],
    icons: [
      { src: i.portal96, sizes: "96x96", type: "image/png", purpose: "any" },
      { src: i.portal192, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: i.portal512, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: i.portalMaskable512, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Messages", short_name: "Messages", url: "/fr/espace/messages?source=pwa", icons: [{ src: i.portal96, sizes: "96x96" }] },
      { name: "Documents", short_name: "Documents", url: "/fr/espace/documents?source=pwa", icons: [{ src: i.portal96, sizes: "96x96" }] },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), { headers: { "Content-Type": "application/manifest+json" } });
}
