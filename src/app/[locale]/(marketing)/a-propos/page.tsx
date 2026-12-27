import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AudyAbout } from "@/components/audy/pages";
import { buildPageMetadata, toLocale } from "@/lib/seo";

/** /a-propos : qui est Audy, l'équipe, les preuves (Audy, ODY-52). N'existe pas chez Odysseo. */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  // Marque sans portail (Odysseo) : page 404, métadonnées par défaut (aucun texte Audy).
  if (brand.homeVariant !== "portail") return {};
  const t = audyTexts(params.locale);
  return buildPageMetadata({ locale: toLocale(params.locale), path: "/a-propos", title: t.about.title, description: t.about.text, defaultImage: true });
}

export default function AboutPage({ params }: { params: { locale: string } }) {
  if (brand.homeVariant !== "portail") notFound();
  setRequestLocale(params.locale);
  return <AudyAbout locale={toLocale(params.locale)} />;
}
