import { Check, Plus } from "lucide-react";

import { audyTexts } from "@/brand/audy/texts";
import { formatFcfa, type Locale } from "@/lib/programs";

/** 1 RMB ≈ 100 FCFA : la même conversion que l'exemple Bachelor (fondateur, 04/12/2026). */
const FCFA_PER_RMB = 100;

/**
 * Trois vraies bourses par niveau (Master, Doctorat), tirées des lettres d'admission publiées
 * (content/preuves.json, noms masqués). Frais sans bourse : lettres, sinon communiqués par le
 * fondateur le 04/12/2026 (Northwestern Polytechnical University, Chongqing University).
 * Audy seulement, jamais dans les brochures PDF.
 */
export function ScholarshipCases({ level, locale }: { level: "master" | "doctorat"; locale: Locale }) {
  const t = audyTexts(locale).cases;
  const cases = t[level];
  return (
    <section>
      <div className="mb-5">
        <p className="text-sm font-extrabold uppercase tracking-wide text-rouge">{t.eyebrow}</p>
        <h2 className="text-[26px] font-extrabold leading-tight tracking-tight sm:text-[30px]">{t.title[level]}</h2>
        <p className="mt-1.5 max-w-3xl text-[15px] text-gris">{t.intro}</p>
      </div>
      <ul className="grid gap-4 lg:grid-cols-3">
        {cases.map((c) => (
          <li key={c.university + c.detail} className="flex flex-col rounded-brand border border-bord bg-white p-5">
            <span className="self-start rounded-full bg-rouge-100 px-3 py-1 text-xs font-bold text-rouge">{c.kind}</span>
            <p className="mt-3 text-lg font-extrabold leading-snug">{c.university}</p>
            <p className="text-sm text-gris">{c.detail}</p>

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
            <p className="mt-2 text-xs text-gris">{c.beforeLabel}</p>

            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-gris">{t.covered}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-[15px]">
              {c.covers.map((x) => (
                <li key={x} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 flex-shrink-0 text-or" strokeWidth={3} aria-hidden="true" /> {x}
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
