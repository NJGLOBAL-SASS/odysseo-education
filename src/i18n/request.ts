import type { AbstractIntlMessages } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";

import { applyBrandTokensDeep } from "@/brand/tokens";

import { locales, defaultLocale, type Locale } from "./config";

// Textes avec jetons de marque ({brandName}, {brand}…) remplacés une fois par langue (ODY-50 étape A).
const branded = new Map<string, AbstractIntlMessages>();
async function loadMessages(locale: string) {
  if (!branded.has(locale)) branded.set(locale, applyBrandTokensDeep((await import(`./messages/${locale}.json`)).default));
  return branded.get(locale)!;
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !locales.includes(locale as Locale)) {
    if (locale) notFound();
    locale = defaultLocale;
  }

  return {
    locale,
    messages: await loadMessages(locale),
  };
});
