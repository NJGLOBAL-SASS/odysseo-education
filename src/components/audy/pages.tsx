import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check, Factory, FileSearch, Handshake, MapPin, MessageCircle, Music2, PackageSearch } from "lucide-react";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AUDREY_PHOTOS } from "@/brand/audy/team";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/lib/programs";
import { getSitePhoto } from "@/lib/content/trust";
import { ProgramsStrip } from "@/components/home/sections";
import { CampusVideos } from "@/components/home/campus-videos";
import { UniversityLogos } from "@/components/home/university-logos";
import { OffersClosingSoon } from "@/components/offers/closing-soon";
import { AdmissionsGrid, BoursesSection, CtaBand, Eyebrow, FaqShort, HowSteps, OnSiteBlock, PortalHero, StatsBand, TeamSection } from "./sections";
import { HeroSlides, type HeroSlide } from "@/components/marketing/hero-slides";
import { audyWhatsappLink } from "./wa";

/** Accueil Audy « portail Chine » (ODY-50 §4) : une idée par bloc, mobile d'abord. */
/**
 * Accueil Audy : une présentation globale en 4 blocs (fondateur, 04/12/2026). Le détail est sur
 * chaque page : /etudes (lettres, bourses, étapes, FAQ) et /business.
 */
export function AudyHome({ locale }: { locale: Locale }) {
  return (
    <>
      <PortalHero locale={locale} />
      <UniversityLogos />
      <StatsBand locale={locale} />
      <CtaBand locale={locale} />
    </>
  );
}

/** /etudes : tout le parcours étudiant, mis en page à la façon d'Audy. */
export function AudyEtudes({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  // Bannière comme celle d'Odysseo (même composant, même dégradé) : Audrey sur son campus (photo
  // réelle) d'abord, puis des portes d'universités chinoises sous licence libre, créditées.
  const slides: HeroSlide[] = [{ src: AUDREY_PHOTOS.campusWide.src, position: "object-[90%_center] md:object-[75%_center]", opacity: "opacity-90", credit: t.etudes.audreyCaption }];
  for (const [id, position] of [
    ["audy-etudes-wuhan", "object-[50%_40%]"],
    ["audy-etudes-tsinghua", "object-[60%_30%]"],
    ["audy-etudes-pku", "object-[60%_50%]"],
  ] as const) {
    const p = getSitePhoto(id);
    if (p) slides.push({ src: p.image, position, opacity: "opacity-90", credit: `${(locale === "en" && p.legende_en) || p.legende_fr} · ${p.auteur ?? ""} · ${p.licence}` });
  }
  return (
    <>
      <section className="relative overflow-hidden bg-noir text-white">
        <HeroSlides slides={slides} interval={6500} />
        <div className="relative wrap-site pb-14 pt-12 sm:py-24">
          <div className="reveal max-w-2xl">
            <Eyebrow light>{t.etudes.eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[2.3rem] leading-[1.08] sm:text-6xl">{t.etudes.title}</h1>
            <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-white/85">{t.etudes.subtitle}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/postuler" className="btn-primary sm:!w-auto" data-track-location="etudes-hero">
                {t.etudes.apply} <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/offres" className="btn border border-white/50 text-white hover:bg-white/10">
                {t.etudes.offers}
              </Link>
            </div>
            <ul className="mt-6 flex flex-col gap-2 text-sm text-white/85 sm:flex-row sm:flex-wrap sm:gap-x-6">
              {t.etudes.points.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-or" strokeWidth={3} /> {p}
                </li>
              ))}
            </ul>
          </div>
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

/**
 * /business (ODY-50 §4, refonte ODY-52) : en-tête photo (illustration d'Audrey, générée à partir de
 * ses photos, jamais présentée comme un événement réel), services, puis WhatsApp. Le service reste
 * « Bientôt disponible » : mêmes textes, nouvelle mise en page.
 */
export function AudyBusiness({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const icons = [PackageSearch, Factory, Handshake];
  const p = AUDREY_PHOTOS.business;
  const wa = audyWhatsappLink(`${t.waTag} (Business)`);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-noir text-white">
        <div className="relative aspect-[16/9] w-full md:absolute md:inset-0 md:-z-10 md:aspect-auto">
          <Image src={p.src} alt={t.team.audrey.alt} fill priority sizes="100vw" className="object-cover object-[75%_center]" />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-noir via-noir/80 to-transparent md:block" />
        </div>
        <div className="wrap-site pb-12 pt-8 md:flex md:min-h-[540px] md:items-center md:py-20">
          <div className="reveal max-w-xl">
            <Eyebrow light>{t.business.eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[2.3rem] leading-[1.08] sm:text-6xl">{t.business.title}</h1>
            <p className="mt-4 text-[17px] leading-relaxed text-white/85">{t.business.text}</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" data-track-location="business" className="btn-primary mt-7 w-full sm:!w-auto sm:px-7">
              <MessageCircle className="h-5 w-5" /> {t.business.whatsapp}
            </a>
            <p className="mt-6 text-[13px] text-white/65">
              {t.team.audrey.name} · {t.team.audrey.roleBusiness}
            </p>
          </div>
        </div>
      </section>
      <section className="bg-fond py-14 sm:py-20">
        <ul className="wrap-site grid gap-8 md:grid-cols-3 md:gap-10">
          {t.business.services.map((s, i) => {
            const Icon = icons[i];
            return (
              <li key={s.title} className="reveal border-t border-or pt-6" style={{ transitionDelay: `${i * 110}ms` }}>
                <Icon className="h-8 w-8 text-rouge" strokeWidth={1.5} />
                <h2 className="mt-5 text-2xl">{s.title}</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-gris">{s.text}</p>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="bg-fond pb-14 sm:pb-16">
        <div className="wrap-site">
          <div className="reveal relative overflow-hidden rounded-brand bg-rouge px-6 py-10 text-center text-white sm:px-12 sm:py-12">
            <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-or/50" aria-hidden="true" />
            <h2 className="relative text-3xl sm:text-4xl">{t.doors.business.label}</h2>
            <p className="relative mx-auto mt-3 max-w-lg text-white/85">{t.business.text}</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" data-track-location="business-fin" className="btn relative mt-7 bg-white px-7 text-rouge hover:bg-fond">
              <MessageCircle className="h-5 w-5" /> {t.business.whatsapp}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

/** /a-propos (ODY-52) : qui est Audy, l'équipe, ce qui nous distingue, la photo réelle sur place. */
export function AudyAbout({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  return (
    <>
      <section className="bg-fond">
        <div className="wrap-site py-12 sm:py-20">
          <div className="reveal max-w-3xl">
            <Eyebrow>{t.about.eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[2.2rem] leading-[1.08] sm:text-6xl">{t.about.title}</h1>
            <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-gris sm:text-lg">{t.about.text}</p>
          </div>
        </div>
      </section>
      <TeamSection locale={locale} />
      <section className="bg-noir text-white">
        <div className="wrap-site py-14 sm:py-20">
          <dl className="grid gap-8 md:grid-cols-3 md:gap-10">
            {t.about.points.map((p, i) => (
              <div key={p.title} className="reveal border-t border-or pt-5" style={{ transitionDelay: `${i * 100}ms` }}>
                <dt className="font-heading text-2xl">{p.title}</dt>
                <dd className="mt-3 text-[15px] leading-relaxed text-white/75">{p.text}</dd>
              </div>
            ))}
          </dl>
          <Link href="/#admissions" className="mt-10 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-or hover:text-white">
            {t.about.proofs} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
      <OnSiteBlock locale={locale} />
      <CtaBand locale={locale} />
    </>
  );
}

/** /contact (ODY-52) : WhatsApp d'abord (Audy n'envoie pas d'e-mails, D12). Pas de second formulaire. */
export function AudyContact({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const c = t.contact;
  return (
    <>
      <section className="bg-fond">
        <div className="wrap-site py-12 sm:py-20">
          <div className="reveal max-w-2xl">
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[2.2rem] leading-[1.08] sm:text-6xl">{c.title}</h1>
            <p className="mt-5 text-[17px] leading-relaxed text-gris">{c.text}</p>
          </div>
          <div className="mt-10 grid gap-3 lg:grid-cols-[1.3fr_1fr]">
            <a
              href={audyWhatsappLink(t.waTag)}
              target="_blank"
              rel="noopener noreferrer"
              data-track-location="contact"
              className="reveal group relative flex flex-col justify-between overflow-hidden rounded-brand bg-rouge p-6 text-white sm:p-8 lg:row-span-2"
            >
              <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-or/50" aria-hidden="true" />
              <span>
                <MessageCircle className="h-8 w-8 text-or" strokeWidth={1.5} />
                <span className="mt-5 block text-sm font-semibold text-white/75">{c.whatsapp.title}</span>
                <span className="mt-1 block text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">{brand.contacts.whatsappDisplay}</span>
              </span>
              <span className="mt-8 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-white px-6 font-bold text-rouge transition-colors group-hover:bg-fond sm:w-auto sm:self-start">
                {c.whatsapp.cta} <ArrowUpRight className="h-5 w-5" />
              </span>
            </a>
            {brand.contacts.tiktok && (
              <a href={brand.contacts.tiktok} target="_blank" rel="noopener noreferrer" className="reveal group flex items-start gap-4 rounded-brand border border-bord bg-carte p-5 hover:border-rouge sm:p-6">
                <Music2 className="mt-1 h-6 w-6 flex-shrink-0 text-rouge" strokeWidth={1.5} />
                <span>
                  <span className="block font-heading text-xl">
                    {c.tiktok.title} {brand.contacts.tiktokHandle}
                  </span>
                  <span className="mt-1 block text-[15px] text-gris">{c.tiktok.text}</span>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-rouge">
                    {c.tiktok.cta} <ArrowUpRight className="h-4 w-4" />
                  </span>
                </span>
              </a>
            )}
            <div className="reveal flex items-start gap-4 rounded-brand border border-bord bg-carte p-5 sm:p-6">
              <MapPin className="mt-1 h-6 w-6 flex-shrink-0 text-rouge" strokeWidth={1.5} />
              <span>
                <span className="block font-heading text-xl">{c.place.title}</span>
                <span className="mt-1 block text-[15px] text-gris">{c.place.text}</span>
              </span>
            </div>
          </div>
          <Link href="/postuler" data-track-location="contact" className="reveal group mt-3 flex flex-col gap-4 rounded-brand bg-noir p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <span className="flex items-start gap-4">
              <FileSearch className="mt-1 h-6 w-6 flex-shrink-0 text-or" strokeWidth={1.5} />
              <span>
                <span className="block font-heading text-2xl">{c.apply.title}</span>
                <span className="mt-1 block max-w-xl text-[15px] text-white/75">{c.apply.text}</span>
              </span>
            </span>
            <span className="inline-flex min-h-[50px] flex-shrink-0 items-center justify-center gap-2 rounded-full bg-or px-6 font-bold text-noir">
              {c.apply.cta} <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
