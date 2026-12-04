import { Check } from "lucide-react";

import { brand } from "@/brand";
import { audyTexts } from "@/brand/audy/texts";

/** En-tête de la page /postuler d'Audy : bandeau bordeaux, titre en serif, trois engagements. */
export function ApplyHero({ locale }: { locale: string }) {
  const t = audyTexts(locale).apply;
  return (
    <header className="relative overflow-hidden bg-rouge text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(120%_90%_at_100%_0%,rgba(255,255,255,0.14),transparent_55%)]"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={brand.logo.markWhite}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-10 w-56 opacity-[0.09] sm:w-72"
      />
      <div className="wrap relative pb-9 pt-8 sm:pb-11 sm:pt-10">
        <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.2em] text-or">
          <span className="h-px w-8 bg-or" aria-hidden="true" />
          {t.eyebrow}
        </p>
        <h1 className="mt-3 font-heading text-[28px] leading-tight sm:text-4xl">{t.title}</h1>
        <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-white/85">{t.text}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {t.pills.map((p) => (
            <li key={p} className="flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[13px] font-semibold">
              <Check className="h-3.5 w-3.5 text-or" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
