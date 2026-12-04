import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AudyContact } from "@/components/audy/pages";
import { buildPageMetadata, toLocale } from "@/lib/seo";

/** /contact : WhatsApp d'abord (pas d'e-mail, D12), TikTok, ville, analyse gratuite (Audy, ODY-52). N'existe pas chez Odysseo. */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  // Marque sans portail (Odysseo) : page 404, métadonnées par défaut (aucun texte Audy).
  if (brand.homeVariant !== "portail") return {};
  const t = audyTexts(params.locale);
  return buildPageMetadata({ locale: toLocale(params.locale), path: "/contact", title: t.contact.title, description: t.contact.text, defaultImage: true });
}

export default function ContactPage({ params }: { params: { locale: string } }) {
  if (brand.homeVariant !== "portail") notFound();
  setRequestLocale(params.locale);
  return <AudyContact locale={toLocale(params.locale)} />;
}
