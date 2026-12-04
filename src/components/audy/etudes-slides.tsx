"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export type EtudesSlide = {
  src: string;
  /** Cadrage (classe object-position) : garde le visage d'Audrey ou les caractères chinois visibles. */
  position: string;
  caption: string;
  credit?: string;
};

/**
 * Bannière de la page Études (ODY-52) : Audrey sur son campus, puis des portes d'universités chinoises
 * (licence libre, créditées). Téléphone : bandeau photo au-dessus du texte. Bureau : panneau à droite,
 * le texte reste sur fond noir. Seule la première photo est chargée d'emblée (3G) ; les suivantes
 * arrivent ensuite. Défilement toutes les 6,5 s, en pause au survol, au focus, onglet caché ou
 * « moins d'animations ».
 */
export function EtudesSlides({ slides, label, goToLabels, interval = 6500 }: { slides: EtudesSlide[]; label: string; goToLabels: string[]; interval?: number }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready || paused || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = window.setInterval(() => setActive((i) => (i + 1) % slides.length), interval);
    const onVisibility = () => {
      window.clearInterval(timer);
      if (!document.hidden) timer = window.setInterval(() => setActive((i) => (i + 1) % slides.length), interval);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready, paused, slides.length, interval]);

  const current = slides[active];

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative h-[300px] overflow-hidden sm:h-[380px] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[46%]"
    >
      {slides.map((s, i) =>
        i === 0 || ready ? (
          <Image
            key={s.src}
            src={s.src}
            alt=""
            fill
            priority={i === 0}
            sizes="(min-width: 768px) 46vw, 100vw"
            className={`object-cover transition-opacity duration-[1200ms] ease-in-out motion-reduce:transition-none ${s.position} ${i === active ? "opacity-100" : "opacity-0"}`}
          />
        ) : null,
      )}
      {/* Fondu vers le texte : en bas sur téléphone, à gauche sur bureau ; et un pied sombre pour la légende. */}
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-28 bg-gradient-to-r from-noir to-transparent md:block" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-noir via-noir/70 to-transparent" aria-hidden="true" />

      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-5 pb-2 md:pl-12 md:pr-6">
        <p className="min-w-0 pb-3 text-white">
          <span className="block text-[13px] font-semibold leading-snug">{current.caption}</span>
          {current.credit && <span className="block truncate text-[10px] text-white/60">{current.credit}</span>}
        </p>
        {slides.length > 1 && (
          <div className="flex flex-shrink-0">
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => {
                  setReady(true);
                  setActive(i);
                }}
                aria-label={goToLabels[i]}
                aria-current={i === active ? "true" : undefined}
                className="group flex h-11 w-7 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-or"
              >
                <span className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? "w-5 bg-or" : "w-1.5 bg-white/60 group-hover:bg-white"}`} />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
