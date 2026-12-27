import { ArrowRight, Check, Facebook, Mail, MapPin, MessageCircle, Music2, Radio } from "lucide-react";

import { brand } from "@/brand";
import { AdmissionWall } from "@/components/home/admission-wall";
import { Link } from "@/i18n/navigation";
import { getStats, statDetail, statLabel } from "@/lib/content/trust";
import type { Locale } from "@/lib/programs";
import { AnalysisButton } from "./sections";
import { siteTexts } from "./texts";

function PageHeader({ eyebrow, title, text, children }: { eyebrow: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <section className="bg-noir text-white">
      <div className="wrap-site py-12 sm:py-16">
        <p className="text-sm font-extrabold uppercase tracking-wide text-rouge">{eyebrow}</p>
        <h1 className="mt-1 max-w-3xl text-3xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-[#D4D4DA] sm:text-lg">{text}</p>
        {children}
      </div>
      <div className="h-[5px] bg-rouge" />
    </section>
  );
}

/** /a-propos (Odysseo) : ce que fait l'équipe, chiffres réels, engagements, lettres d'admission. */
export function SiteAbout({ locale }: { locale: Locale }) {
  const t = siteTexts(locale).about;
  const stats = getStats();
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} text={t.text}>
        <AnalysisButton locale={locale} place="a-propos" className="mt-7" />
      </PageHeader>
      {stats.length > 0 && (
        <section className="wrap-site pt-10" aria-labelledby="facts-title">
          <h2 id="facts-title" className="text-2xl font-extrabold sm:text-3xl">{t.factsTitle}</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.id} className="card flex flex-col-reverse justify-end p-5">
                <dt className="text-[15px]">
                  {statLabel(s, locale)}
                  {statDetail(s, locale) && <span className="mt-1 block text-sm text-gris">{statDetail(s, locale)}</span>}
                </dt>
                <dd className="text-4xl font-extrabold tabular-nums text-rouge">
                  {(s.valeur as number).toLocaleString(locale === "en" ? "en-US" : "fr-FR")}
                  {s.suffixe}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <section className="wrap-site py-10" aria-labelledby="points-title">
        <h2 id="points-title" className="text-2xl font-extrabold sm:text-3xl">{t.pointsTitle}</h2>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2">
          {t.points.map((p) => (
            <li key={p.title} className="card flex gap-3 p-5">
              <Check className="mt-1 h-5 w-5 flex-shrink-0 text-rouge" strokeWidth={3} aria-hidden="true" />
              <div>
                <h3 className="text-lg font-extrabold">{p.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-gris">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-brand bg-noir p-6 text-white">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <MapPin className="h-5 w-5 text-rouge" aria-hidden="true" /> {t.basedTitle}
          </h2>
          <p className="mt-2 text-[15px] text-[#D4D4DA]">{t.based}</p>
          <Link href="/contact" className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-bold underline-offset-4 hover:underline">
            {t.contact} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
      <AdmissionWall locale={locale} />
    </>
  );
}

/** /contact (Odysseo) : WhatsApp d'abord, puis les autres moyens ; un seul bouton principal, l'analyse gratuite. */
export function SiteContact({ locale }: { locale: Locale }) {
  const t = siteTexts(locale).contact;
  const c = brand.contacts;
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || c.whatsapp).replace(/\D/g, "");
  const others = [
    { icon: Mail, title: t.email, text: c.email, href: c.email ? `mailto:${c.email}` : null },
    { icon: Music2, title: t.tiktok, text: c.tiktokHandle, href: c.tiktok },
    { icon: Facebook, title: t.facebook, text: t.facebookText, href: c.facebook },
    { icon: Radio, title: t.channel, text: t.channelText, href: c.whatsappChannel },
  ].filter((o) => o.href);
  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} text={t.text(brand.replyHours)} />
      <div className="wrap-site py-10">
        <a
          href={`https://wa.me/${number}?text=${encodeURIComponent(t.waMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          data-track-location="contact"
          className="card flex items-center gap-4 p-5 hover:shadow-pop sm:p-6"
        >
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-wa text-white">
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-extrabold">{t.whatsapp}</span>
            <span className="block text-[17px] tabular-nums text-gris">{c.whatsappDisplay}</span>
          </span>
          <ArrowRight className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
        </a>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {others.map((o) => (
            <li key={o.title}>
              <a
                href={o.href!}
                {...(o.href!.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                className="card flex h-full items-center gap-4 p-5 hover:shadow-pop"
              >
                <o.icon className="h-6 w-6 flex-shrink-0 text-rouge" aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block font-extrabold">{o.title}</span>
                  <span className="block break-words text-[15px] text-gris">{o.text}</span>
                </span>
              </a>
            </li>
          ))}
          <li className="card flex items-center gap-4 p-5">
            <MapPin className="h-6 w-6 flex-shrink-0 text-rouge" aria-hidden="true" />
            <span>
              <span className="block font-extrabold">{t.place}</span>
              <span className="block text-[15px] text-gris">{t.placeText}</span>
            </span>
          </li>
        </ul>
        <section className="mt-10 rounded-brand bg-noir p-6 text-white sm:p-8">
          <h2 className="text-xl font-extrabold sm:text-2xl">{t.applyTitle}</h2>
          <p className="mb-5 mt-2 text-[15px] text-[#D4D4DA]">{t.applyText}</p>
          <AnalysisButton locale={locale} place="contact" />
        </section>
      </div>
    </>
  );
}
