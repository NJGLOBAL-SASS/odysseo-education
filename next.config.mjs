import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Marque du build (src/brand). Audy : pas de programme partenaires (ODY-51 §1,
// features.partners = false dans src/brand/brands.ts) et logos propres pour les PDF.
const BRAND = (process.env.NEXT_PUBLIC_BRAND || "odysseo").trim().toLowerCase();
// Valeur normalisée et toujours présente : src/brand/index.ts ne garde que la marque du build.
process.env.NEXT_PUBLIC_BRAND = BRAND === "audy" ? "audy" : "odysseo";
const PARTNERS_OFF = BRAND === "audy";

const CONTRACT_FILES = [
  "./content/contrats/**/*",
  "./src/assets/fonts/*.ttf",
  "./public/images/logo/logo-full-black-tight.png",
  "./node_modules/pdfkit/js/data/**/*",
  ...(BRAND === "audy" ? ["./public/brand/audy/*.png"] : []),
];

/** Pages et API du programme partenaires, renvoyées en 404 quand il est désactivé. */
const PARTNER_REWRITES = [
  "/:locale(fr|en)/partenaires",
  "/:locale(fr|en)/partenaires/:path*",
  "/:locale(fr|en)/espace-partenaire",
  "/:locale(fr|en)/espace-partenaire/:path*",
  "/:locale(fr|en)/kit/:path*",
  "/:locale(fr|en)/dashboard/partenaires",
  "/:locale(fr|en)/dashboard/partenaires/:path*",
  "/:locale(fr|en)/dashboard/kits",
  "/:locale(fr|en)/dashboard/kits/:path*",
].map((source) => ({ source, destination: "/:locale/__route-indisponible-sur-ce-domaine" }));
const PARTNER_API_REWRITES = ["partners", "partner-applications", "partner-contract", "partner-contracts", "partner-space", "kits", "kit", "referral"].map((p) => ({
  source: `/api/${p}/:path*`,
  destination: "/api/__desactive",
}));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Développement : l'espace équipe s'ouvre sur team.localhost (voir src/lib/hosts.ts).
  allowedDevOrigins: ["team.localhost", "*.localhost"],
  images: {
    remotePatterns: [],
  },
  // PWA : le service worker et le manifest ne doivent jamais rester en cache
  // navigateur, sinon les mises à jour de l'application n'arrivent pas.
  // Ancienne page Parents (retirée du site public) : les liens déjà partagés mènent à l'accueil.
  ...(PARTNERS_OFF
    ? {
        async rewrites() {
          return {
            beforeFiles: [
              ...PARTNER_REWRITES,
              ...PARTNER_API_REWRITES,
              { source: "/api/partners", destination: "/api/__desactive" },
              { source: "/api/kits", destination: "/api/__desactive" },
              { source: "/api/partner-applications", destination: "/api/__desactive" },
              { source: "/r/:code", destination: "/fr/__route-indisponible-sur-ce-domaine" },
            ],
            afterFiles: [],
            fallback: [],
          };
        },
      }
    : {}),
  async redirects() {
    return [
      { source: "/:locale(fr|en)/parents", destination: "/:locale", permanent: false },
      { source: "/parents", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
      {
        source: "/manifest.webmanifest",
        headers: [
          { key: "Cache-Control", value: "no-cache" },
          { key: "Content-Type", value: "application/manifest+json" },
        ],
      },
    ];
  },
  webpack(config, { webpack }) {
    // Odysseo : les pages d'Audy, jamais affichées, sont remplacées par un composant vide.
    // Sans cela, leurs textes seraient envoyés à chaque visiteur (paquet du layout public).
    if (process.env.NEXT_PUBLIC_BRAND !== "audy") {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(
          /^@\/components\/audy\/(header|footer|pages|apply-hero|business\/page)$/,
          "@/components/audy/absent",
        ),
      );
    }
    return config;
  },
  experimental: {
    // pdfkit lit ses polices (data/*.afm) relativement à son propre dossier :
    // empaqueté par webpack, le chemin casse (ENOENT → export PDF en 500).
    // On le charge donc depuis node_modules au moment de l'exécution...
    serverComponentsExternalPackages: ["pdfkit"],
    // ...et on force l'inclusion des polices dans la fonction serverless Vercel.
    outputFileTracingIncludes: {
      "/api/export/[resource]": ["./node_modules/pdfkit/js/data/**/*"],
      // PACK-11 : contrat partenaire (modèle, signature et cachet privés, polices, logo, pdfkit).
      "/api/partner-contract/**/*": CONTRACT_FILES,
      "/api/partner-applications/[id]": CONTRACT_FILES,
      "/api/partners/[id]/contract": CONTRACT_FILES,
      "/[locale]/partenaires/contrat/[token]": CONTRACT_FILES,
      // Devis PDF de la rubrique Business (polices Inter et Playfair, logo Audy, pdfkit).
      "/api/business/quote": [...CONTRACT_FILES, "./public/brand/audy/fonts/*.ttf"],
      // Reçus de paiement (police, logo, cachet, signature, pdfkit).
      "/api/portal/payments/[id]/receipt": CONTRACT_FILES,
      "/api/candidatures/[id]/payments": CONTRACT_FILES,
      "/api/candidatures/[id]/payments/[pid]": CONTRACT_FILES,
      "/api/candidatures/[id]/payments/[pid]/receipt": CONTRACT_FILES,
    },
  },
};

export default withNextIntl(nextConfig);
