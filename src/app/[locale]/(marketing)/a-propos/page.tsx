import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AudyAbout } from "@/components/audy/pages";
import { SiteAbout } from "@/components/site/pages";
import { siteTexts } from "@/components/site/texts";
import { buildPageMetadata, toLocale } from "@/lib/seo";

/** /a-propos : qui est Audy, l'équipe, les preuves (Audy, ODY-52). Odysseo a sa propre version (components/site). */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const audy = brand.homeVariant === "portail";
  const t = audy ? audyTexts(params.locale).about : siteTexts(params.locale).about;
  return buildPageMetadata({ locale: toLocale(params.locale), path: "/a-propos", title: t.title, description: t.text, defaultImage: true });
}

export default function AboutPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const locale = toLocale(params.locale);
  return brand.homeVariant === "portail" ? <AudyAbout locale={locale} /> : <SiteAbout locale={locale} />;
}
