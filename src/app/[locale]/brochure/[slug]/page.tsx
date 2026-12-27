import { notFound } from "next/navigation";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { Plus_Jakarta_Sans } from "next/font/google";

import { locales } from "@/i18n/config";
import { PROGRAMS, getProgram, type Locale } from "@/lib/programs";
import { ProgramBody, ClosingCta } from "@/components/programs/program-sections";
import { BrochurePaginator } from "@/components/programs/brochure-paginator";
import { brand } from "@/brand";
import { cn } from "@/lib/utils";

// Audy (ODY-52) : police des grilles tarifaires d'origine (Plus Jakarta Sans, licence SIL OFL).
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-jakarta" });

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
  const audy = brand.pdf.style === "audy";

  return (
    <div className={cn("brochure mx-auto bg-white text-texte", audy && `brochure-audy ${jakarta.variable}`)}>
      {/* Couverture (haut de la page 1) */}
      {audy ? <AudyCover program={program} locale={locale} /> : (
      <section data-cover className="brochure-bleed relative mb-7 overflow-hidden bg-noir !px-0 text-white">
        {/* Seul le portrait (à droite de l'image) est gardé : le grand logo en filigrane gênait la lecture. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brand.images.pageBanner} alt="" className="absolute inset-y-0 right-0 h-full w-[52%] object-cover object-right" />
        <div className="absolute inset-y-0 left-[47%] w-[31%] bg-gradient-to-r from-noir from-60% to-transparent" />
        <div className="brochure-gutter relative pb-5 pt-[10mm]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brand.logo.fullWhite} alt={brand.shortName} className="h-[17mm] w-auto" />
          <p className="mt-5 max-w-[95mm] text-[21px] font-light leading-tight">{t("hero.banner")}</p>
          <p className="mt-3 inline-block bg-rouge px-4 py-2 text-[19px] font-bold">{t("hero.slogan")}</p>
          <p className="mt-7 text-[15px] font-extrabold uppercase text-rouge">{t("hero.label", { name: program.short[locale] })}</p>
          <h1 className="text-[30px] font-extrabold leading-tight">{t("hero.title")}</h1>
          <p className="text-[15px] text-[#C9C9D1]">
            {program.name[locale]} · {program.tagline[locale]}
          </p>
          <p className="mt-0.5 text-[14px] font-bold">{t("hero.intakes", { edition: program.edition[locale] })}</p>
        </div>
        <div className="relative h-[5px] bg-rouge" />
      </section>
      )}

      <ProgramBody program={program} locale={locale} print closing={<ClosingCta key="cta" program={program} locale={locale} />} />
      <BrochurePaginator />
    </div>
  );
}

/**
 * Couverture Audy (ODY-52) : reprend la grille tarifaire d'origine envoyée par le fondateur
 * (Audy_Consulting_Tarifs_Bachelor_2027, 27/11/2026) : fond bordeaux, grand anneau, slogan
 * sur fond or, filet or en bas. Sans photo.
 */
async function AudyCover({ program, locale }: { program: NonNullable<ReturnType<typeof getProgram>>; locale: Locale }) {
  const t = await getTranslations("programs");
  return (
    <section data-cover className="brochure-bleed relative mb-7 overflow-hidden !px-0 text-white" style={{ background: "linear-gradient(135deg, #82303E 0%, #6A2432 55%, #5E1F2B 100%)" }}>
      <div aria-hidden="true" className="absolute -right-[22mm] -top-[30mm] h-[118mm] w-[118mm] rounded-full border-[13mm] border-white/[0.06]" />
      <div className="brochure-gutter relative pb-6 pt-[10mm]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={brand.logo.fullWhite} alt={brand.shortName} className="h-[15mm] w-auto" />
        <p className="mt-6 max-w-[110mm] text-[20px] font-medium leading-snug">{t("hero.banner")}</p>
        <p className="mt-3 inline-block bg-or px-4 py-2 text-[17px] font-bold">{t("hero.slogan")}</p>
        <p className="mt-12 text-[13px] font-extrabold uppercase text-or">{t("hero.label", { name: program.short[locale] })}</p>
        <h1 className="mt-1 text-[32px] font-extrabold leading-tight">{t("hero.title")}</h1>
        <p className="mt-1 text-[14px] text-white/90">
          {program.name[locale]} · {program.tagline[locale]}
        </p>
        <p className="mt-1 text-[14px] font-bold">{t("hero.intakes", { edition: program.edition[locale] })}</p>
      </div>
      <div className="relative h-[6px] bg-or" />
    </section>
  );
}
