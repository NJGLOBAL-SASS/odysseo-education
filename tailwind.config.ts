import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

import { brand } from "./src/brand";

// Couleurs de la marque active (NEXT_PUBLIC_BRAND, figée au build) : voir src/brand/brands.ts.
// Les noms historiques (rouge, noir…) sont des rôles : chez Audy, « rouge » est le bordeaux.
const c = brand.colors;

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        noir: c.ink,
        rouge: {
          DEFAULT: c.primary,
          fonce: c.primaryDark,
          ...c.primaryScale,
        },
        or: c.accent,
        fond: c.bg,
        carte: c.surface,
        texte: c.ink,
        gris: c.muted,
        bord: c.border,
        erreur: {
          DEFAULT: c.error,
          fond: c.errorBg,
        },
        ok: c.success,
        wa: c.whatsapp,
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Arial",
          "sans-serif",
        ],
      },
      borderRadius: {
        brand: "12px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,11,13,.04), 0 0 0 1px rgba(11,11,13,.05)",
        pop: "0 12px 32px -8px rgba(11,11,13,.18), 0 0 0 1px rgba(11,11,13,.06)",
      },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(8px) scale(.98)" },
          to: { opacity: "1", transform: "none" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "none" },
        },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      },
      animation: {
        "toast-in": "toast-in .2s ease-out",
        "fade-up": "fade-up .25s ease-out both",
        marquee: "marquee var(--marquee-duration, 60s) linear infinite",
      },
      maxWidth: {
        wrap: "560px",
        site: "1180px",
      },
    },
  },
  plugins: [
    // Variables CSS de la marque (styles en ligne, SVG) : --brand-primary, --brand-ink…
    plugin(({ addBase }) => {
      addBase({
        ":root": {
          "--noir": c.ink,
          "--rouge": c.primary,
          "--brand-primary": c.primary,
          "--brand-primary-dark": c.primaryDark,
          "--brand-accent": c.accent,
          "--brand-ink": c.ink,
          "--brand-muted": c.muted,
          "--brand-bg": c.bg,
          "--brand-surface": c.surface,
          "--brand-tint": c.primaryScale[100],
          "--brand-success": c.success,
        },
      });
    }),
  ],
};

export default config;
