import Image from "next/image";
import { ArrowRight, ArrowUpRight, Briefcase, ChevronDown, FileSearch, GraduationCap, MessageCircle, Plane, ShieldCheck } from "lucide-react";

import { audyTexts } from "@/brand/audy/texts";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/lib/programs";
import { getFaq } from "@/lib/content/faq";
import { getAdmissionLetters, getSitePhoto, getStats, proofCaption, statDetail, statLabel } from "@/lib/content/trust";
import { CountUp } from "@/components/ui/count-up";
import { AdmissionsTabs, type AdmissionGroup } from "./admissions-tabs";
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

/** Accueil « portail » : titre, deux grandes portes (Études / Business), photo en arche. */
export function PortalHero({ locale }: { locale: Locale }) {
  const t = audyTexts(locale);
  const photo = getSitePhoto("audy-hero");
  return (
    <section className="relative overflow-hidden bg-fond">
      <div className="wrap-site grid items-center gap-8 pb-10 pt-6 sm:pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:pb-16 lg:pt-16">
        <div>
          <div className="reveal">
            <Eyebrow>{t.hero.eyebrow}</Eyebrow>
            <h1 className="mt-3 text-[1.95rem] leading-[1.08] text-texte sm:mt-4 sm:text-5xl lg:text-[3.4rem]">{t.hero.title}</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-gris sm:mt-4 sm:text-[17px]">{t.hero.subtitle}</p>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-7">
            <Link href="/etudes" className="reveal audy-door group bg-rouge text-white" style={{ transitionDelay: "80ms" }} data-track-location="porte-etudes">
              <GraduationCap className="h-7 w-7 text-or sm:h-8 sm:w-8" strokeWidth={1.5} />
              <span className="mt-4 block font-heading text-xl leading-tight sm:mt-6 sm:text-2xl">{t.doors.etudes.label}</span>
              <span className="mt-1 block text-[13px] leading-snug text-white/80 sm:text-[15px]">{t.doors.etudes.text}</span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold sm:mt-4">
                {t.doors.etudes.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
            <Link href="/business" className="reveal audy-door group border border-bord bg-carte text-texte" style={{ transitionDelay: "160ms" }} data-track-location="porte-business">
              <Briefcase className="h-7 w-7 text-rouge sm:h-8 sm:w-8" strokeWidth={1.5} />
              <span className="mt-4 block font-heading text-xl leading-tight sm:mt-6 sm:text-2xl">{t.doors.business.label}</span>
              <span className="mt-1 block text-[13px] leading-snug text-gris sm:text-[15px]">{t.doors.business.text}</span>
              <span className="mt-3 inline-flex sm:mt-4 items-center gap-1.5 rounded-full bg-rouge-100 px-3 py-1 text-xs font-bold text-rouge">{t.doors.business.soon}</span>
            </Link>
          </div>
        </div>
        {photo && (
          <figure className="reveal relative mx-auto w-full max-w-[300px] sm:max-w-sm lg:max-w-md" style={{ transitionDelay: "120ms" }}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] border-[6px] border-carte shadow-pop">
              <Image src={photo.image} alt={(locale === "en" && photo.legende_en) || photo.legende_fr} fill priority sizes="(min-width: 1024px) 420px, 300px" className="audy-kenburns object-cover object-top" />
            </div>
            <span className="absolute -bottom-3 -left-3 hidden h-24 w-24 rounded-full border border-or lg:block" aria-hidden="true" />
            <figcaption className="mt-3 text-center text-[11px] text-gris">
              {(locale === "en" && photo.legende_en) || photo.legende_fr} · {photo.auteur} · {photo.licence}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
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

/** Appel final : WhatsApp + analyse gratuite. */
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
          <div className="relative mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={audyWhatsappLink(t.waTag)} target="_blank" rel="noopener noreferrer" data-track-location="cta-final" className="btn bg-white text-rouge hover:bg-fond">
              <MessageCircle className="h-5 w-5" /> {t.cta.whatsapp}
            </a>
            <Link href="/postuler" className="btn border border-white/60 text-white hover:bg-white/10" data-track-location="cta-final">
              {t.cta.apply} <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

