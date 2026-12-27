import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { brand } from "@/brand";
import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { AudyBusinessPage } from "@/components/audy/business/page";
import { quoteLocale } from "@/brand/audy/quote-texts";
import { buildPageMetadata, toLocale } from "@/lib/seo";

/** /business : rubrique Business d'Audy (formules, visa d'affaires, demande BIZ-xxx). N'existe pas chez Odysseo. */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  // Marque sans rubrique Business (Odysseo) : page 404, métadonnées par défaut (aucun texte Audy).
  if (!brand.features.business) return {};
  const m = buildPageMetadata({
    locale: toLocale(params.locale),
    path: "/business",
    title: BUSINESS_TEXTS.seo.title,
    description: BUSINESS_TEXTS.seo.description,
    defaultImage: true,
  });
  // Le titre contient déjà « Audy Consulting » : pas de suffixe de marque ajouté.
  const title = BUSINESS_TEXTS.seo.title;
  return { ...m, title: { absolute: title }, openGraph: { ...m.openGraph, title }, twitter: { ...m.twitter, title } };
}

export default function BusinessPage({ params }: { params: { locale: string } }) {
  if (!brand.features.business) notFound();
  setRequestLocale(params.locale);
  return <AudyBusinessPage locale={quoteLocale(params.locale)} />;
}
