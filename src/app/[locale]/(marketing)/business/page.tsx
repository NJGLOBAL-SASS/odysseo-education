import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AudyBusiness } from "@/components/audy/pages";
import { buildPageMetadata, toLocale } from "@/lib/seo";

/** /business : « Bientôt disponible » (Audy, ODY-50 §4). N'existe pas chez Odysseo. */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  // Marque sans portail (Odysseo) : page 404, métadonnées par défaut (aucun texte Audy).
  if (brand.homeVariant !== "portail") return {};
  const t = audyTexts(params.locale);
  return buildPageMetadata({ locale: toLocale(params.locale), path: "/business", title: t.business.eyebrow, description: t.business.text, defaultImage: true });
}

export default function BusinessPage({ params }: { params: { locale: string } }) {
  if (brand.homeVariant !== "portail") notFound();
  setRequestLocale(params.locale);
  return <AudyBusiness locale={toLocale(params.locale)} />;
}
