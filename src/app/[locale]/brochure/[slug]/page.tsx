import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";

import { locales } from "@/i18n/config";
import { PROGRAMS, getProgram, type Locale } from "@/lib/programs";
import { ProgramBody, ClosingCta } from "@/components/programs/program-sections";
import { BrochurePaginator } from "@/components/programs/brochure-paginator";
import { brand } from "@/brand";
import { cn } from "@/lib/utils";

/**
 * Mise en page A4 des brochures, imprimée en PDF par scripts/generate-brochures.mjs
 * (en-tête et pied de page ajoutés par Chrome). Non indexée : les visiteurs
 * utilisent /cursus/[slug] et téléchargent le PDF.
 */
export async function generateMetadata({ params }: { params: { locale: string; slug: string } }) {
  const program = getProgram(params.slug);
  const locale = (params.locale === "en" ? "en" : "fr") as Locale;
  const t = await getTranslations({ locale, namespace: "programs.brochure" });
  return {
    // Repris comme titre du PDF par Chrome (ex. « Odysseo Education – Bachelor fee schedule »).
    title: { absolute: `${brand.name} – ${program ? t("header", { name: program.short[locale] }) : ""}` },
    robots: { index: false, follow: false },
  };
}

export function generateStaticParams() {
  return locales.flatMap((locale) => PROGRAMS.map((p) => ({ locale, slug: p.slug })));
}

export default async function BrochurePrintPage({ params }: { params: { locale: string; slug: string } }) {
  setRequestLocale(params.locale);
  const program = getProgram(params.slug);
  if (!program) notFound();
  const locale = (params.locale === "en" ? "en" : "fr") as Locale;
  const t = await getTranslations("programs");
  const audy = brand.id === "audy";

  return (
    <div className="brochure mx-auto bg-white text-texte">
      {/* Couverture (haut de la page 1) */}
      <section data-cover className="brochure-bleed relative mb-7 overflow-hidden bg-noir !px-0 text-white">
        {/* Seul le portrait (à droite de l'image) est gardé : le grand logo en filigrane gênait la lecture. */}
        {/* eslint-disable @next/next/no-img-element */}
        {audy ? (
          // Audy (ODY-52) : photo nette à droite, sans fondu ; textes un peu plus petits pour tenir sur une ligne.
          <img src={brand.images.pageBanner} alt="" className="absolute inset-y-0 right-0 h-full w-[27%] border-l-[3px] border-or object-cover" />
        ) : (
          <>
            <img src={brand.images.pageBanner} alt="" className="absolute inset-y-0 right-0 h-full w-[52%] object-cover object-right" />
            <div className="absolute inset-y-0 left-[47%] w-[31%] bg-gradient-to-r from-noir from-60% to-transparent" />
          </>
        )}
        {/* eslint-enable @next/next/no-img-element */}
        <div className={audy ? "brochure-gutter relative max-w-[72%] !pr-0 pb-5 pt-[10mm]" : "brochure-gutter relative pb-5 pt-[10mm]"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.logo.fullWhite} alt={brand.shortName} className="h-[17mm] w-auto" />
          <p className="mt-5 max-w-[95mm] text-[21px] font-light leading-tight">{t("hero.banner")}</p>
          <p className={cn("mt-3 inline-block bg-rouge px-4 py-2 font-bold", audy ? "text-[17px]" : "text-[19px]")}>{t("hero.slogan")}</p>
          <p className="mt-7 text-[15px] font-extrabold uppercase text-rouge">{t("hero.label", { name: program.short[locale] })}</p>
          <h1 className={cn("font-extrabold leading-tight", audy ? "text-[27px]" : "text-[30px]")}>{t("hero.title")}</h1>
          <p className={cn("text-[#C9C9D1]", audy ? "text-[14px]" : "text-[15px]")}>
            {program.name[locale]} · {program.tagline[locale]}
          </p>
          <p className="mt-0.5 text-[14px] font-bold">{t("hero.intakes", { edition: program.edition[locale] })}</p>
        </div>
        <div className="relative h-[5px] bg-rouge" />
      </section>

      <ProgramBody program={program} locale={locale} print closing={<ClosingCta key="cta" program={program} locale={locale} />} />
      <BrochurePaginator />
    </div>
  );
}
