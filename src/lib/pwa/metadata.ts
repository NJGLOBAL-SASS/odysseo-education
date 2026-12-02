import type { Metadata, Viewport } from "next";
import { brand } from "@/brand";

/** Métadonnées de la PWA équipe, partagées par le dashboard et les pages de connexion. */
export const teamAppMetadata: Metadata = {
  title: `${brand.name} — Équipe`,
  applicationName: brand.shortName,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: brand.icons.app192, sizes: "192x192", type: "image/png" },
      { url: brand.logo.favicon, sizes: "64x64", type: "image/png" },
    ],
    apple: [{ url: brand.icons.appleTouch, sizes: "180x180" }],
  },
  appleWebApp: { capable: true, title: brand.shortName, statusBarStyle: "black" },
  formatDetection: { telephone: false },
  // Espace privé : jamais indexé par les moteurs de recherche.
  robots: { index: false, follow: false },
};

export const teamAppViewport: Viewport = {
  themeColor: brand.colors.ink,
  width: "device-width",
  initialScale: 1,
};
