import Image from "next/image";
import { ArrowRight, ArrowUpRight, Briefcase, ChevronDown, FileSearch, GraduationCap, MessageCircle, Plane, ShieldCheck } from "lucide-react";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";
import { AUDREY_PHOTOS } from "@/brand/audy/team";
import { fieldEvents } from "@/brand/audy/field";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/lib/programs";
import { getFaq } from "@/lib/content/faq";
import { getAdmissionLetters, getSitePhoto, getStats, proofCaption, statDetail, statLabel } from "@/lib/content/trust";
import { CountUp } from "@/components/ui/count-up";
import { AdmissionsTabs, type AdmissionGroup } from "./admissions-tabs";
import { ScholarshipCompare } from "./scholarships";
import { audyWhatsappLink } from "./wa";

/** Petit surtitre Audy : filet or + texte espacé. */
export function Eyebrow({ children, light = false }: { children: string; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] ${light ? "text-or" : "text-rouge"}`}>
      <span className="h-px w-8 bg-or" aria-hidden="true" />
      {children}
    </p>
  );
}

/**
 * Accueil « portail » (ODY-52) : titre, portrait d'Audrey en arche, bouton « Analyse gratuite »
 * et preuve visibles sans défiler sur téléphone, puis les deux portes (Études / Business).
 * Une seule image (pas de doublon mobile / bureau) : la grille change de zones selon la largeur.
 */
export function PortalHero({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const letters = getAdmissionLetters().length;
  const audrey = t.team.audrey;
  // Une photo par porte : une porte d'université (licence libre, créditée) ; pour le Business, la
  // dernière photo réelle d'un salon (« Sur le terrain »), sinon la Foire de Canton.
  const doorPhotos = { etudes: getSitePhoto("audy-service-candidatures"), business: fieldEvents()[0]?.photos[0] ? { image: fieldEvents()[0].photos[0].src } : getSitePhoto("audy-business-canton") };
  return (
    <section className="relative overflow-hidden bg-fond">
      <div className="wrap-site grid grid-cols-[1fr_auto] gap-x-4 pb-10 pt-6 [grid-template-areas:'title_title'_'sub_photo'_'cta_cta'_'doors_doors'] sm:gap-x-8 sm:pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-x-14 lg:pb-16 lg:pt-14 lg:[grid-template-areas:'title_photo'_'sub_photo'_'cta_photo'_'doors_photo']">
        <div className="reveal [grid-area:title] lg:self-end">
          <Eyebrow>{t.hero.eyebrow}</Eyebrow>
          <h1 className="mt-3 text-[1.95rem] leading-[1.08] text-texte sm:mt-4 sm:text-5xl lg:text-[3.4rem]">{t.hero.title}</h1>
        </div>
        <p className="reveal mt-4 max-w-xl self-center text-[15px] leading-relaxed text-gris [grid-area:sub] sm:text-[17px] lg:mt-5">{t.hero.subtitle}</p>
        <figure className="reveal relative mt-4 w-[118px] self-start [grid-area:photo] sm:w-[190px] lg:mt-0 lg:w-full lg:max-w-[430px] lg:self-center lg:justify-self-end" style={{ transitionDelay: "120ms" }}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] border-[4px] border-carte shadow-pop lg:border-[6px]">
            <Image src={AUDREY_PHOTOS.portrait.src} alt={audrey.alt} fill priority sizes="(min-width: 1024px) 430px, (min-width: 640px) 190px, 118px" className="audy-kenburns object-cover object-top" />
          </div>
          <span className="absolute -bottom-4 -right-4 hidden h-28 w-28 rounded-full border border-or lg:block" aria-hidden="true" />
          <figcaption className="mt-2 text-center leading-tight lg:absolute lg:-left-10 lg:bottom-10 lg:mt-0 lg:rounded-brand lg:border lg:border-bord lg:bg-carte lg:px-5 lg:py-4 lg:text-left lg:shadow-pop">
            <span className="block font-heading text-[15px] text-texte lg:text-xl">{audrey.name}</span>
            {/* Mobile (photo de 118 px) : « Fondatrice » seul, le titre complet ne tient pas. */}
            <span className="mt-0.5 block text-[11px] text-gris sm:hidden">{audrey.role.split(" · ")[0]}</span>
            <span className="mt-0.5 hidden text-[11px] text-gris sm:block lg:mt-1 lg:text-[13px]">{audrey.role}</span>
            <span className="mt-0.5 hidden text-[11px] text-gris sm:block lg:text-[13px]">{audrey.focus}</span>
          </figcaption>
        </figure>
        <div className="reveal mt-6 [grid-area:cta]" style={{ transitionDelay: "60ms" }}>
          <Link href="/postuler" className="btn-primary w-full sm:!w-auto sm:px-7" data-track-location="hero-analyse">
            {t.cta.apply} <ArrowRight className="h-5 w-5" />
          </Link>
          {letters > 0 && (
            <Link href="/etudes#admissions" className="mt-3 flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-texte underline decoration-or decoration-2 underline-offset-4 hover:text-rouge sm:inline-flex">
              <ShieldCheck className="h-4 w-4 flex-shrink-0 text-rouge" aria-hidden="true" />
              {t.heroProof(letters)}
            </Link>
          )}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 [grid-area:doors] sm:mt-7">
            <Link href="/etudes" className="reveal audy-door group overflow-hidden bg-rouge text-white" style={{ transitionDelay: "80ms" }} data-track-location="porte-etudes">
              {doorPhotos.etudes ? <DoorPhoto src={doorPhotos.etudes.image} /> : <GraduationCap className="h-7 w-7 text-or sm:h-8 sm:w-8" strokeWidth={1.5} />}
              <span className="mt-4 block font-heading text-xl leading-tight sm:mt-6 sm:text-2xl">{t.doors.etudes.label}</span>
              <span className="mt-1 block text-[13px] leading-snug text-white/80 sm:text-[15px]">{t.doors.etudes.text}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold sm:mt-4">
                {t.doors.etudes.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
            <Link href="/business" className="reveal audy-door group overflow-hidden border border-bord bg-carte text-texte" style={{ transitionDelay: "160ms" }} data-track-location="porte-business">
              {doorPhotos.business ? <DoorPhoto src={doorPhotos.business.image} /> : <Briefcase className="h-7 w-7 text-rouge sm:h-8 sm:w-8" strokeWidth={1.5} />}
              <span className="mt-4 block font-heading text-xl leading-tight sm:mt-6 sm:text-2xl">{t.doors.business.label}</span>
              <span className="mt-1 block text-[13px] leading-snug text-gris sm:text-[15px]">{t.doors.business.text}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-rouge sm:mt-4">
                {t.doors.business.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
        </div>
      </div>
    </section>
  );
}

/** Photo en tête d'une porte de l'accueil, bord à bord (décorative : le titre de la porte suffit). */
function DoorPhoto({ src }: { src: string }) {
  return (
    <span className="relative -mx-4 -mt-4 block h-24 overflow-hidden sm:-mx-6 sm:-mt-6 sm:h-36">
      <Image src={src} alt="" fill sizes="(min-width: 1024px) 320px, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
    </span>
  );
}

/** Bandeau des chiffres (les mêmes qu'Odysseo, D11) sur fond bordeaux, chiffres en or. */
export function StatsBand({ locale }: { locale: Locale }) {
  const stats = getStats();
  if (stats.length === 0) return null;
  const t = audyTexts(locale);
  return (
    <section className="bg-rouge-fonce text-white">
      <div className="wrap-site py-10 sm:py-12">
        <p className="reveal text-center font-heading text-xl text-white/90 sm:text-2xl">{t.stats.title}</p>
        <dl className="mt-8 grid grid-cols-2 gap-y-8 sm:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]">
          {stats.map((s, i) => (
            <div key={s.id} className="reveal px-3 text-center sm:border-l sm:border-white/15 sm:first:border-l-0" style={{ transitionDelay: `${i * 90}ms` }}>
              <dd className="font-heading text-4xl text-or sm:text-5xl">
                <CountUp value={s.valeur as number} locale={locale} suffix={s.suffixe} />
              </dd>
              <dt className="mt-2 text-sm text-white/80">{statLabel(s, locale)}</dt>
              {statDetail(s, locale) && <p className="mt-1 text-[11px] text-white/55">{statDetail(s, locale)}</p>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Lettres d'admission réelles (mêmes preuves qu'Odysseo, accords signés) : toutes, par rentrée, la plus récente d'abord. */
export function AdmissionsGrid({ locale }: { locale: Locale }) {
  const letters = getAdmissionLetters();
  if (letters.length === 0) return null;
  const t = audyTexts(locale);
  // Les deux rentrées les plus récentes ont chacune leur onglet ; les plus anciennes sont regroupées.
  const years = Array.from(new Set(letters.map((p) => p.annee ?? 0))).sort((a, b) => b - a);
  const own = years.slice(0, 2);
  const olderFrom = years[2];
  const groups: AdmissionGroup[] = [];
  for (const y of own) {
    groups.push({ key: String(y), label: y ? t.admissions.year(y) : "—", items: [] });
  }
  if (olderFrom !== undefined) groups.push({ key: "older", label: t.admissions.older(olderFrom), items: [] });
  for (const p of letters) {
    const y = p.annee ?? 0;
    const group = own.includes(y) ? groups.find((g) => g.key === String(y)) : groups.find((g) => g.key === "older");
    group?.items.push({ id: p.id, image: p.image, caption: proofCaption(p, locale) });
  }
  return (
    <section id="admissions" className="scroll-mt-24 bg-carte py-14 sm:py-20">
      <div className="wrap-site">
        <div className="reveal flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>{t.admissions.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{t.admissions.title}</h2>
            <p className="mt-2 max-w-xl text-gris">{t.admissions.text}</p>
          </div>
          <p className="flex items-baseline gap-2">
            <span className="font-heading text-5xl text-rouge">
              <CountUp value={letters.length} locale={locale} />
            </span>
            <span className="text-sm font-semibold text-gris">{t.admissions.count}</span>
          </p>
        </div>
        <div className="reveal mt-8">
          <AdmissionsTabs groups={groups} locale={locale} />
        </div>
        <p className="mt-6 flex items-start gap-2 text-sm text-gris">
          <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" /> {t.trust}
        </p>
      </div>
    </section>
  );
}

/** « Comment ça marche » : 3 étapes reliées par un filet or. */
export function HowSteps({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const icons = [MessageCircle, FileSearch, Plane];
  return (
    <section className="bg-fond py-14 sm:py-20">
      <div className="wrap-site">
        <h2 className="reveal text-center text-3xl sm:text-4xl">{t.how.title}</h2>
        <ol className="relative mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
          <span className="absolute left-[16.6%] right-[16.6%] top-8 hidden h-px bg-or md:block" aria-hidden="true" />
          {t.how.steps.map((s, i) => {
            const Icon = icons[i];
            return (
              <li key={s.title} className="reveal relative text-center" style={{ transitionDelay: `${i * 120}ms` }}>
                <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-or bg-carte text-rouge">
                  <Icon className="h-7 w-7" strokeWidth={1.5} />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-rouge text-xs font-bold text-white">{i + 1}</span>
                </span>
                <h3 className="mt-5 text-xl">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-gris">{s.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/** FAQ courte (5 questions de la FAQ commune), en accordéon. */
export function FaqShort({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const questions = getFaq(locale)
    .flatMap((c) => c.questions)
    .slice(0, 5);
  if (questions.length === 0) return null;
  return (
    <section className="bg-carte py-14 sm:py-20">
      <div className="wrap-site grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="reveal">
          <h2 className="text-3xl sm:text-4xl">{t.faq.title}</h2>
          <Link href="/faq" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-rouge">
            {t.faq.more} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="reveal divide-y divide-bord border-y border-bord">
          {questions.map((q) => (
            <details key={q.id} className="group py-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[17px] font-semibold text-texte">
                {q.q}
                <ChevronDown className="h-5 w-5 flex-shrink-0 text-rouge transition-transform group-open:rotate-180" />
              </summary>
              <p className="whitespace-pre-line pb-5 text-[15px] leading-relaxed text-gris">{q.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Appel final (fondateur, 05/12/2026) : l'analyse gratuite d'abord ; WhatsApp en simple lien, pour une question. */
export function CtaBand({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  return (
    <section className="bg-fond py-14 sm:py-16">
      <div className="wrap-site">
        <div className="reveal relative overflow-hidden rounded-brand bg-rouge px-6 py-10 text-center text-white sm:px-12 sm:py-14">
          <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-or/50" aria-hidden="true" />
          <span className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full border border-or/40" aria-hidden="true" />
          <h2 className="relative text-3xl sm:text-4xl">{t.cta.title}</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-white/85">{t.cta.text}</p>
          <div className="relative mt-7 flex flex-col items-center gap-4">
            <Link href="/postuler" className="btn w-full bg-white text-rouge hover:bg-fond sm:!w-auto sm:px-8" data-track-location="cta-final">
              {t.cta.apply} <ArrowRight className="h-5 w-5" />
            </Link>
            <a href={audyWhatsappLink(t.waTag)} target="_blank" rel="noopener noreferrer" data-track-location="cta-final-whatsapp" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-white/85 underline decoration-white/40 underline-offset-4 hover:text-white">
              <MessageCircle className="h-4 w-4" /> {t.cta.whatsapp}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}


/**
 * « Sur place en Chine avec vous » (ODY-52, page Études) : la photo réelle d'Audrey sur son campus,
 * au format d'origine (3:4), sans filtre ni recadrage du visage. C'est la preuve la plus forte.
 */
export function OnSiteBlock({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const p = AUDREY_PHOTOS.campus;
  return (
    <section className="bg-fond py-14 sm:py-20">
      <div className="wrap-site grid items-center gap-8 md:grid-cols-[0.8fr_1fr] md:gap-14 lg:grid-cols-[0.7fr_1fr]">
        <figure className="reveal relative mx-auto w-full max-w-[300px] md:max-w-[380px]">
          <span className="absolute -left-3 -top-3 h-full w-full rounded-brand border border-or" aria-hidden="true" />
          <Image src={p.src} alt={t.onSite.alt} width={p.width} height={p.height} sizes="(min-width: 768px) 380px, 300px" className="relative w-full rounded-brand" />
          <figcaption className="mt-3 text-[13px] text-gris">{t.onSite.caption}</figcaption>
        </figure>
        <div className="reveal max-w-xl" style={{ transitionDelay: "100ms" }}>
          <Eyebrow>{t.onSite.eyebrow}</Eyebrow>
          <h2 className="mt-3 text-3xl sm:text-4xl">{t.onSite.title}</h2>
          <p className="mt-4 text-[17px] leading-relaxed text-gris">{t.onSite.text}</p>
          <Link href="/postuler" data-track-location="etudes-sur-place" className="btn-primary mt-7 w-full sm:!w-auto sm:px-7">
            {t.cta.apply} <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Comparatif des bourses par niveau (page Études), données des grilles tarifaires 2027. */
export function BoursesSection({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  return (
    <section id="bourses" className="scroll-mt-24 bg-fond py-14 sm:py-20">
      <div className="wrap-site">
        <div className="reveal max-w-2xl">
          <Eyebrow>{t.bourses.eyebrow}</Eyebrow>
          <h2 className="mt-3 text-3xl sm:text-4xl">{t.bourses.title}</h2>
          <p className="mt-3 text-[17px] leading-relaxed text-gris">{t.bourses.text}</p>
        </div>
        <div className="reveal mt-8">
          <ScholarshipCompare t={t.bourses} brochuresDir={brand.images.brochuresDir} />
        </div>
        <div className="mt-6 space-y-2 text-sm text-gris">
          <p>{t.bourses.partial}</p>
          <p className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" aria-hidden="true" /> {t.bourses.source}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Résumé des bourses sur l'accueil (fond anthracite) : une ligne par niveau, lien vers le comparatif complet. */
export function BoursesSummary({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  return (
    <section className="bg-noir py-12 text-white sm:py-16">
      <div className="wrap-site">
        <div className="reveal flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow light>{t.bourses.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl sm:text-4xl">{t.bourses.title}</h2>
          </div>
          <Link href="/etudes#bourses" className="inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold text-or hover:text-white">
            {t.bourses.summary} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <dl className="reveal mt-6 grid grid-cols-2 border-t border-white/15 lg:grid-cols-4">
          {t.bourses.levels.map((l, i) => (
            <div key={l.id} className={`border-b border-white/15 py-4 pr-3 lg:border-b-0 lg:py-6 ${i % 2 === 1 ? "border-l pl-4 lg:pl-6" : ""} ${i === 2 ? "lg:border-l lg:pl-6" : ""}`}>
              <dt className="font-heading text-xl">{l.name}</dt>
              <dd className="mt-1 text-[15px] text-white/70">{l.target}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/**
 * « L'équipe » (ODY-52) : carte d'Audrey (portrait en arche sur grand écran, avatar rond sur
 * téléphone). La carte du co-fondateur attend sa photo : la section fonctionne avec Audrey seule.
 */
export function TeamSection({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const a = t.team.audrey;
  return (
    <section className="bg-carte py-14 sm:py-20">
      <div className="wrap-site">
        <div className="reveal">
          <Eyebrow>{t.team.eyebrow}</Eyebrow>
          <h2 className="mt-3 text-3xl sm:text-4xl">{t.team.title}</h2>
        </div>
        <article className="reveal mt-8 grid items-center gap-6 rounded-brand border border-bord bg-fond p-5 sm:grid-cols-[220px_1fr] sm:gap-10 sm:p-8 lg:grid-cols-[280px_1fr]">
          <Image src={AUDREY_PHOTOS.avatar.src} alt={a.alt} width={160} height={160} sizes="112px" className="h-28 w-28 rounded-full border-[3px] border-carte object-cover shadow-pop sm:hidden" />
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-t-[999px] border-[5px] border-carte shadow-pop sm:block">
            <Image src={AUDREY_PHOTOS.portrait.src} alt={a.alt} fill sizes="(min-width: 1024px) 280px, 220px" className="object-cover object-top" />
          </div>
          <div>
            <h3 className="font-heading text-3xl">{a.name}</h3>
            <p className="mt-1 text-[15px] font-semibold text-rouge">{a.role}</p>
            <p className="mt-0.5 text-[15px] text-gris">{a.focus}</p>
            <span className="mt-4 block h-px w-10 bg-or" aria-hidden="true" />
            <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-gris">{a.bio}</p>
            <a href={audyWhatsappLink(t.waTag)} target="_blank" rel="noopener noreferrer" data-track-location="equipe" className="btn-primary mt-6 w-full sm:!w-auto sm:px-7">
              <MessageCircle className="h-5 w-5" /> {t.team.whatsapp}
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
