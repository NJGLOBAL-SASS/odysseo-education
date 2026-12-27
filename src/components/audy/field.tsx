import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";

import { FIELD_TEXTS, fieldEvents, type FieldLocale, type FieldPhoto, type FieldVideo } from "@/brand/audy/field";
import { Link } from "@/i18n/navigation";
import { Eyebrow } from "@/components/audy/sections";

/** Vidéo verticale (format téléphone) : rien n'est chargé avant le clic, affiche en attendant. */
function FieldVideoTile({ v, locale }: { v: FieldVideo; locale: FieldLocale }) {
  const t = FIELD_TEXTS[locale];
  return (
    <figure className="min-w-0">
      <div className="relative aspect-[9/16] overflow-hidden rounded-brand bg-noir">
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={v.src}
          poster={v.poster}
          controls
          playsInline
          preload="none"
          aria-label={v.title[locale]}
        />
      </div>
      <figcaption className="mt-2 text-sm">
        <span className="font-semibold">{v.title[locale]}</span>
        <span className="text-gris"> · {t.duration(v.seconds)}</span>
      </figcaption>
    </figure>
  );
}

function PhotoTile({ p, locale, aspect, sizes }: { p: FieldPhoto; locale: FieldLocale; aspect: string; sizes: string }) {
  return (
    <div className={`relative ${aspect} overflow-hidden rounded-brand bg-bord`}>
      <Image src={p.src} alt={p.alt[locale]} fill sizes={sizes} className={`object-cover transition-transform duration-700 hover:scale-105 ${p.position ?? ""}`} />
    </div>
  );
}

/** Page Business : tous les salons, le plus récent en premier, photos puis vidéos. */
export function FieldSection({ locale = "fr" }: { locale?: FieldLocale }) {
  const t = FIELD_TEXTS[locale];
  const events = fieldEvents();
  if (events.length === 0) return null;
  return (
    <section id="terrain" className="scroll-mt-20 bg-carte py-14 sm:py-20" aria-labelledby="terrain-title">
      <div className="wrap-site">
        <div className="reveal max-w-3xl">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h2 id="terrain-title" className="mt-3 text-3xl sm:text-4xl">
            {t.title}
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed text-gris">{t.intro}</p>
        </div>

        <div className="mt-10 space-y-14">
          {events.map((e) => {
            const single = e.photos.length === 1 && e.videos.length === 0;
            const head = (
              <div className="reveal">
                <p className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-rouge">
                  <MapPin className="h-4 w-4" aria-hidden="true" /> {e.city} · {e.date[locale]}
                </p>
                <h3 className="mt-2 text-2xl sm:text-3xl">{e.title[locale]}</h3>
                <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-gris">{e.text[locale]}</p>
              </div>
            );
            if (single) {
              return (
                <article key={e.key} className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10">
                  {head}
                  <div className="reveal">
                    <PhotoTile p={e.photos[0]} locale={locale} aspect="aspect-[4/3]" sizes="(min-width: 1024px) 60vw, 100vw" />
                  </div>
                </article>
              );
            }
            return (
              <article key={e.key}>
                {head}
                {e.photos.length > 0 && (
                  <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                    {e.photos.map((p) => (
                      <li key={p.src} className="reveal">
                        <PhotoTile p={p} locale={locale} aspect="aspect-[3/4]" sizes="(min-width: 768px) 25vw, 50vw" />
                      </li>
                    ))}
                  </ul>
                )}
                {e.videos.length > 0 && (
                  <>
                    <p className="mt-8 text-sm font-bold uppercase tracking-wide text-gris">{t.videos}</p>
                    <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                      {e.videos.map((v) => (
                        <li key={v.src} className="reveal">
                          <FieldVideoTile v={v} locale={locale} />
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </article>
            );
          })}
        </div>
        <p className="mt-10 text-sm text-gris">{t.brandsNote}</p>
      </div>
    </section>
  );
}

/** Accueil : bandeau « Business en Chine » avec deux photos de salon et une vidéo, lien vers /business. */
export function FieldHomeBand({ locale }: { locale: FieldLocale }) {
  const t = FIELD_TEXTS[locale];
  const events = fieldEvents();
  const photos = events.map((e) => e.photos[0]).filter(Boolean).slice(0, 2);
  const video = events.flatMap((e) => e.videos)[0];
  if (photos.length === 0) return null;
  return (
    <section className="bg-noir text-white" aria-labelledby="home-terrain-title">
      <div className="wrap-site grid grid-cols-1 items-center gap-8 py-14 sm:py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12">
        <div className="reveal">
          <Eyebrow light>{t.homeEyebrow}</Eyebrow>
          <h2 id="home-terrain-title" className="mt-3 text-3xl sm:text-4xl">
            {t.homeTitle}
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed text-white/80">{t.homeText}</p>
          <Link href="/business#terrain" className="btn-primary mt-7 sm:!w-auto sm:px-7" data-track-location="home-terrain">
            {t.homeCta} <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
        <ul className="reveal grid grid-cols-3 gap-2 sm:gap-3">
          {photos.map((p) => (
            <li key={p.src}>
              <PhotoTile p={p} locale={locale} aspect="aspect-[9/16]" sizes="(min-width: 1024px) 20vw, 33vw" />
            </li>
          ))}
          {video && (
            <li>
              <div className="relative aspect-[9/16] overflow-hidden rounded-brand bg-black">
                <video className="absolute inset-0 h-full w-full object-cover" src={video.src} poster={video.poster} controls playsInline preload="none" aria-label={video.title[locale]} />
              </div>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
}
