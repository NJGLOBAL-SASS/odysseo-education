import Image from "next/image";
import { ArrowRight, Check, Factory, MessageCircle, PackageSearch, Handshake } from "lucide-react";

import { audyTexts } from "@/brand/audy/texts";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/lib/programs";
import { getSitePhoto } from "@/lib/content/trust";
import { ProgramsStrip } from "@/components/home/sections";
import { CampusVideos } from "@/components/home/campus-videos";
import { OffersClosingSoon } from "@/components/offers/closing-soon";
import { AdmissionsGrid, BoursesSection, BoursesSummary, CtaBand, Eyebrow, FaqShort, HowSteps, OnSiteBlock, PortalHero, StatsBand } from "./sections";
import { audyWhatsappLink } from "./wa";

/** Accueil Audy « portail Chine » (ODY-50 §4) : une idée par bloc, mobile d'abord. */
export function AudyHome({ locale }: { locale: Locale }) {
  return (
    <>
      <PortalHero locale={locale} />
      <StatsBand locale={locale} />
      <AdmissionsGrid locale={locale} />
      <BoursesSummary locale={locale} />
      <HowSteps locale={locale} />
      <FaqShort locale={locale} />
      <CtaBand locale={locale} />
    </>
  );
}

/** /etudes : tout le parcours étudiant, mis en page à la façon d'Audy. */
export function AudyEtudes({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const photo = getSitePhoto("audy-etudes-cover");
  return (
    <>
      <section className="relative isolate overflow-hidden bg-noir text-white">
        {photo && <Image src={photo.image} alt="" fill priority sizes="100vw" className="audy-kenburns -z-10 object-cover object-[60%_center] opacity-80" />}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-noir via-noir/75 to-noir/10" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-noir/80 to-transparent" />
        <div className="wrap-site flex min-h-[460px] flex-col justify-end pb-12 pt-24 sm:min-h-[520px]">
          <div className="reveal max-w-2xl">
            <Eyebrow light>{t.etudes.eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[2.3rem] leading-[1.08] sm:text-6xl">{t.etudes.title}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-white/85">{t.etudes.subtitle}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/postuler" className="btn-primary sm:!w-auto" data-track-location="etudes-hero">
                {t.etudes.apply} <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/offres" className="btn border border-white/50 text-white hover:bg-white/10">
                {t.etudes.offers}
              </Link>
            </div>
            <ul className="mt-6 flex flex-col gap-2 text-sm text-white/85 sm:flex-row sm:gap-6">
              {t.etudes.points.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-or" strokeWidth={3} /> {p}
                </li>
              ))}
            </ul>
          </div>
          {photo && <p className="mt-6 text-right text-[10px] text-white/50">{(locale === "en" && photo.legende_en) || photo.legende_fr} · {photo.auteur} · {photo.licence}</p>}
        </div>
      </section>
      <StatsBand locale={locale} />
      <OnSiteBlock locale={locale} />
      <div className="bg-carte py-4">
        <ProgramsStrip locale={locale} />
      </div>
      <BoursesSection locale={locale} />
      <AdmissionsGrid locale={locale} />
      <HowSteps locale={locale} />
      <div className="bg-carte">
        <OffersClosingSoon locale={locale} />
        <CampusVideos locale={locale} />
      </div>
      <FaqShort locale={locale} />
      <CtaBand locale={locale} />
    </>
  );
}

/** /business : page « Bientôt disponible » (ODY-50 §4). */
export function AudyBusiness({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const icons = [PackageSearch, Factory, Handshake];
  return (
    <>
      <section className="bg-fond">
        <div className="wrap-site py-16 text-center sm:py-24">
          <div className="reveal mx-auto max-w-2xl">
            <div className="flex justify-center">
              <Eyebrow>{t.business.eyebrow}</Eyebrow>
            </div>
            <h1 className="mt-4 text-4xl sm:text-6xl">{t.business.title}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-gris">{t.business.text}</p>
          </div>
          <ul className="mt-12 grid gap-4 text-left md:grid-cols-3">
            {t.business.services.map((s, i) => {
              const Icon = icons[i];
              return (
                <li key={s.title} className="reveal card p-6" style={{ transitionDelay: `${i * 110}ms` }}>
                  <Icon className="h-8 w-8 text-rouge" strokeWidth={1.5} />
                  <h2 className="mt-5 text-xl">{s.title}</h2>
                  <p className="mt-2 text-[15px] leading-relaxed text-gris">{s.text}</p>
                </li>
              );
            })}
          </ul>
          <a href={audyWhatsappLink(`${t.waTag} (Business)`)} target="_blank" rel="noopener noreferrer" data-track-location="business" className="btn-primary reveal mx-auto mt-10 inline-flex !w-auto">
            <MessageCircle className="h-5 w-5" /> {t.business.whatsapp}
          </a>
        </div>
      </section>
    </>
  );
}
