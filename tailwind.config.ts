import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

import { brand, hexToRgbChannels } from "./src/brand";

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
          vif: c.primaryOnDark,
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
        brand: brand.ui.radius,
      },
      boxShadow: {
        card: brand.ui.cardShadow,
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
    // Marque « portail » (Audy) : boutons en pilule, portes, soulignés animés, apparition au défilement.
    plugin(({ addComponents }) => {
      if (brand.homeVariant !== "portail") return;
      addComponents({
        // Sélecteur renforcé : passe devant l'arrondi des classes .btn-* de globals.css.
        "html :is(.btn, .btn-primary, .btn-ghost, .btn-dark, .btn-wa, .btn-sm, .btn-sm-dark, .btn-sm-ghost)": { borderRadius: "9999px" },
        ".font-heading": { fontFamily: `"${brand.fonts.heading}", Georgia, serif`, fontWeight: "700" },
        ".audy-door": {
          display: "block",
          borderRadius: brand.ui.radius,
          padding: "1rem",
          transition: "transform .35s ease, box-shadow .35s ease, opacity .7s ease",
        },
        "@media (min-width: 640px)": { ".audy-door": { padding: "1.5rem" } },
        ".audy-door:hover": { transform: "translateY(-4px)", boxShadow: "0 18px 40px -18px rgba(43,35,37,.45)" },
        ".audy-underline": { position: "relative" },
        ".audy-underline::after": {
          content: '""', position: "absolute", left: "0", right: "0", bottom: "-6px", height: "1px",
          background: c.accent, transform: "scaleX(0)", transformOrigin: "left", transition: "transform .3s ease",
        },
        ".audy-underline:hover::after": { transform: "scaleX(1)" },
        "@keyframes audy-kenburns": { from: { transform: "scale(1.08)" }, to: { transform: "scale(1)" } },
        ".audy-kenburns": { animation: "audy-kenburns 9s ease-out both" },
        ".reveal-on .reveal": { opacity: "0", transform: "translateY(18px)", transition: "opacity .7s ease, transform .7s ease" },
        ".reveal-on .reveal.is-visible": { opacity: "1", transform: "none" },
        "@media (prefers-reduced-motion: reduce)": {
          ".reveal-on .reveal": { opacity: "1", transform: "none", transition: "none" },
          ".audy-kenburns": { animation: "none" },
        },
      });
    }),
    // Fondu du filigrane (formulaires) vers la couleur de fond de la marque.
    plugin(({ addComponents }) => {
      const [r, g, b] = hexToRgbChannels(c.bg).split(" ");
      addComponents({
        ".brand-fade": {
          backgroundImage: `radial-gradient(ellipse 55% 60% at 50% 42%,${c.bg} 35%,rgba(${r},${g},${b},0.55) 70%,transparent 100%)`,
        },
      });
    }),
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
          "--brand-primary-rgb": hexToRgbChannels(c.primary),
        },
        // Fond sombre : la couleur principale devient « primaryOnDark » si elle diffère
        // (Audy : or au lieu du bordeaux, peu lisible sur l'anthracite). Odysseo : rien.
        ...(c.primaryOnDark !== c.primary
          ? {
              ".bg-noir .text-rouge": { color: c.primaryOnDark },
              ".bg-noir :is(.bg-white, .bg-carte, .bg-fond) .text-rouge": { color: c.primary },
            }
          : {}),
        // Titres en serif pour une marque dont la police de titre diffère (Audy : Playfair Display).
        ...(brand.fonts.heading !== brand.fonts.body && brand.fonts.headingSrc
          ? {
              "@font-face": {
                fontFamily: `"${brand.fonts.heading}"`,
                src: `url("${brand.fonts.headingSrc}") format("truetype")`,
                fontWeight: "700",
                fontDisplay: "swap",
              },
              "h1, h2, h3, .font-heading": { fontFamily: `"${brand.fonts.heading}", Georgia, serif`, letterSpacing: "-0.01em" },
            }
          : {}),
      });
    }),
  ],
};

export default config;
