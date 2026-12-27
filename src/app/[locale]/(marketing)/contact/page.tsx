import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AudyContact } from "@/components/audy/pages";
import { SiteContact } from "@/components/site/pages";
import { siteTexts } from "@/components/site/texts";
import { buildPageMetadata, toLocale } from "@/lib/seo";

/** /contact : WhatsApp d'abord (pas d'e-mail, D12), TikTok, ville, analyse gratuite (Audy, ODY-52). Odysseo a sa propre version (components/site). */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const audy = brand.homeVariant === "portail";
  const t = audy ? audyTexts(params.locale).contact : siteTexts(params.locale).contact;
  const description = typeof t.text === "function" ? t.text(brand.replyHours) : t.text;
  return buildPageMetadata({ locale: toLocale(params.locale), path: "/contact", title: t.title, description, defaultImage: true });
}

export default function ContactPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const locale = toLocale(params.locale);
  return brand.homeVariant === "portail" ? <AudyContact locale={locale} /> : <SiteContact locale={locale} />;
}
