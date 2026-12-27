import { ArrowRight, Check, Plus } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { formatFcfa, type Locale } from "@/lib/programs";
import { cn } from "@/lib/utils";
import { ScholarshipCompare } from "./scholarship-compare";
import { siteTexts } from "./texts";

/** Même conversion que l'exemple Bachelor des grilles tarifaires : 1 RMB ≈ 100 FCFA. */
const FCFA_PER_RMB = 100;

/** Le bouton principal de toutes les pages publiques : l'analyse gratuite. */
export function AnalysisButton({ locale, place, className }: { locale: Locale; place: string; className?: string }) {
  return (
    <Link href="/postuler" className={cn("btn-primary w-full sm:w-auto", className)} data-track-location={place}>
      {siteTexts(locale).cta} <ArrowRight className="h-5 w-5" />
    </Link>
  );
}

/** « Ce que couvre une bourse, niveau par niveau » (accueil et liste des cursus). */
export function ScholarshipSection({ locale, className }: { locale: Locale; className?: string }) {
  const t = siteTexts(locale).scholarships;
  return (
    <section id="bourses" aria-labelledby="bourses-title" className={cn("scroll-mt-20", className)}>
      <p className="text-sm font-extrabold uppercase tracking-wide text-rouge">{t.eyebrow}</p>
      <h2 id="bourses-title" className="text-2xl font-extrabold sm:text-3xl">{t.title}</h2>
      <p className="mb-5 mt-1 max-w-2xl text-gris">{t.text}</p>
      <ScholarshipCompare t={t} />
      <p className="mt-4 text-[15px]">{t.partial}</p>
      <p className="mt-1 text-sm text-gris">{t.source}</p>
    </section>
  );
}

/** Trois vraies bourses, avant / après. Aucun nom d'université (règle des offres publiques). */
export function RealCases({ level, locale }: { level: "master" | "doctorat"; locale: Locale }) {
  const t = siteTexts(locale).cases;
  return (
    <section aria-labelledby="cases-title">
      <p className="text-sm font-extrabold uppercase tracking-wide text-rouge">{t.eyebrow}</p>
      <h2 id="cases-title" className="text-[26px] font-extrabold leading-tight tracking-tight sm:text-[30px]">{t.title[level]}</h2>
      <p className="mb-5 mt-1.5 max-w-3xl text-[15px] text-gris">{t.intro}</p>
      <ul className="grid gap-4 lg:grid-cols-3">
        {t[level].map((c) => (
          <li key={c.detail} className="card flex flex-col p-5">
            <p className="text-lg font-extrabold leading-snug">{c.kind}</p>
            <p className="mt-1 text-sm text-gris">{c.detail}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-bord pt-4">
              <div>
                <dt className="text-sm text-gris">{t.without}</dt>
                <dd>
                  <s className="text-lg font-bold tabular-nums text-gris">{formatFcfa(c.rmb * FCFA_PER_RMB, locale)}</s>
                  <span className="block text-xs text-gris">{t.perYear}</span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-bold text-rouge">{t.with}</dt>
                <dd>
                  <b className="text-2xl leading-7 tabular-nums text-rouge">0</b>
                  <span className="block text-xs text-gris">{t.zero}</span>
                </dd>
              </div>
            </dl>
            <p className="mt-2 text-xs text-gris">{c.before}</p>
            <p className="mt-4 text-sm font-bold">{t.covered}</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1.5 text-[15px]">
              {c.covers.map((x) => (
                <li key={x} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 flex-shrink-0 text-rouge" strokeWidth={3} aria-hidden="true" /> {x}
                </li>
              ))}
            </ul>
            {c.extra && (
              <p className="mt-auto flex gap-1.5 pt-4 text-sm leading-snug text-gris">
                <Plus className="mt-0.5 h-4 w-4 flex-shrink-0 text-rouge" aria-hidden="true" /> {c.extra}
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-gris">{t.note}</p>
    </section>
  );
}

type Cell = "off" | "window" | "maybe" | "intake";
/** D'octobre à septembre. Mêmes périodes que chez Audy (fondateur, 04/12/2026). */
const CELLS: Record<"march" | "september", Cell[]> = {
  march: ["window", "window", "window", "window", "window", "intake", "off", "off", "off", "off", "off", "off"],
  september: ["off", "off", "off", "window", "maybe", "maybe", "maybe", "maybe", "maybe", "maybe", "maybe", "intake"],
};
const TONE: Record<Cell, string> = { off: "bg-[#DCDCE0]", window: "bg-rouge", maybe: "bg-rouge/30", intake: "bg-noir" };

/** Calendrier des candidatures, mois par mois, sous les deux cartes « mars » et « septembre » (site, pas les brochures). */
export function ApplicationCalendar({ intake, locale }: { intake: "march" | "september"; locale: Locale }) {
  const t = siteTexts(locale).calendar;
  const cells = CELLS[intake];
  return (
    <div className="mt-4">
      <div role="img" aria-label={t.label[intake]} className="grid grid-cols-12 gap-[3px]">
        {cells.map((cell, i) => (
          <div key={t.months[i]} className="text-center">
            <div className={cn("h-3 rounded-[2px]", TONE[cell])} />
            <span className={cn("mt-1 block text-[11px] leading-3", cell === "off" ? "text-gris" : "font-bold")}>{t.months[i]!.slice(0, 1)}</span>
          </div>
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px]" aria-hidden="true">
        {(["window", "maybe", "intake"] as const)
          .filter((k) => cells.includes(k))
          .map((k) => (
            <li key={k} className="flex items-center gap-1.5">
              <span className={cn("h-2.5 w-2.5 rounded-[2px]", TONE[k])} /> {t.legend[k]}
            </li>
          ))}
      </ul>
    </div>
  );
}
