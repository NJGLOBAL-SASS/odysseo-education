import { brand } from "@/brand";

/** Manifeste de l'application équipe (PWA du tableau de bord), aux couleurs de la marque. */
export const dynamic = "force-static";

export function GET() {
  const i = brand.icons;
  const manifest = {
    id: "/dashboard",
    name: `${brand.name} — Espace équipe`,
    short_name: brand.shortName,
    description: `Tableau de bord de l'équipe ${brand.name} : candidatures, ${brand.features.partners ? "partenaires, " : ""}newsletter et notifications.`,
    lang: "fr",
    dir: "ltr",
    start_url: "/fr/dashboard?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    orientation: "any",
    background_color: brand.colors.ink,
    theme_color: brand.colors.ink,
    categories: ["business", "education", "productivity"],
    icons: [
      { src: i.app96, sizes: "96x96", type: "image/png", purpose: "any" },
      { src: i.app192, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: i.app512, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: i.maskable512, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Candidatures", short_name: "Candidatures", url: "/fr/dashboard/candidatures?source=pwa", icons: [{ src: i.app96, sizes: "96x96" }] },
      ...(brand.features.partners
        ? [{ name: "Partenaires", short_name: "Partenaires", url: "/fr/dashboard/partenaires?source=pwa", icons: [{ src: i.app96, sizes: "96x96" }] }]
        : []),
      { name: "Paramètres & notifications", short_name: "Paramètres", url: "/fr/dashboard/parametres?source=pwa", icons: [{ src: i.app96, sizes: "96x96" }] },
    ],
  };
  return new Response(JSON.stringify(manifest, null, 2), { headers: { "Content-Type": "application/manifest+json" } });
}
