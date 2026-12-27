import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AudyEtudes } from "@/components/audy/pages";
import { buildPageMetadata, toLocale } from "@/lib/seo";

/** /etudes : parcours étudiant de la marque « portail » (Audy, ODY-50 §4). N'existe pas chez Odysseo. */
export const revalidate = 86400;

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  // Marque sans portail (Odysseo) : page 404, métadonnées par défaut (aucun texte Audy).
  if (brand.homeVariant !== "portail") return {};
  const t = audyTexts(params.locale);
  return buildPageMetadata({ locale: toLocale(params.locale), path: "/etudes", title: t.etudes.title, description: t.etudes.subtitle, defaultImage: true });
}

export default function EtudesPage({ params }: { params: { locale: string } }) {
  if (brand.homeVariant !== "portail") notFound();
  setRequestLocale(params.locale);
  return <AudyEtudes locale={toLocale(params.locale)} />;
}
