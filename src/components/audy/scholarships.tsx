"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Check, FileText, Minus } from "lucide-react";

import type { AUDY_TEXTS } from "@/brand/audy/texts";

type Bourses = (typeof AUDY_TEXTS)["fr" | "en"]["bourses"];
type Mark = "yes" | "maybe" | "unknown";

/** Pastille de couverture : pleine (couvert), contour (selon la bourse), tiret (à vérifier). */
function MarkIcon({ mark, onDark }: { mark: Mark; onDark: boolean }) {
  if (mark === "unknown") {
    return (
      <span className={`flex h-5 w-5 flex-shrink-0 items-center justify-center ${onDark ? "text-white/60" : "text-gris"}`} aria-hidden="true">
        <Minus className="h-4 w-4" />
      </span>
    );
  }
  const full = mark === "yes";
  return (
    <span
      className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-or ${full ? "bg-or text-white" : "text-or"}`}
      aria-hidden="true"
    >
      <Check className="h-3 w-3" strokeWidth={3} />
    </span>
  );
}

/**
 * Comparatif des bourses par niveau (ODY-52). Données : grilles tarifaires 2027 d'Audy
 * (public/brand/audy/brochures), rien d'autre. Téléphone : un onglet par niveau. Bureau : les
 * quatre colonnes, le niveau choisi en bordeaux.
 */
export function ScholarshipCompare({ t, brochuresDir }: { t: Bourses; brochuresDir: string }) {
  const [selected, setSelected] = useState(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const levels = t.levels;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? levels.length - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + levels.length) % levels.length;
    setSelected(n);
    tabs.current[n]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={t.tabs} className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {levels.map((l, i) => (
          <button
            key={l.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`bourse-tab-${l.id}`}
            aria-selected={i === selected}
            aria-controls={`bourse-panel-${l.id}`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
            onKeyDown={(e) => onKey(e, i)}
            className={`min-h-[44px] rounded-full border px-4 text-[15px] font-semibold transition-colors ${
              i === selected ? "border-rouge bg-rouge text-white" : "border-bord bg-carte text-texte hover:border-rouge"
            }`}
          >
            {l.name}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-4">
        {levels.map((l, i) => {
          const on = i === selected;
          return (
            <section
              key={l.id}
              role="tabpanel"
              id={`bourse-panel-${l.id}`}
              aria-labelledby={`bourse-tab-${l.id}`}
              className={`${on ? "flex border-rouge bg-rouge text-white" : "hidden border-bord bg-carte text-texte lg:flex"} flex-col rounded-brand border p-5 transition-colors sm:p-6`}
            >
              <h3 className="font-heading text-2xl leading-tight">{l.name}</h3>
              <p className={`mt-3 text-[13px] ${on ? "text-white/70" : "text-gris"}`}>{t.target}</p>
              <p className="text-[17px] font-semibold">{l.target}</p>
              {l.duration && (
                <>
                  <p className={`mt-2 text-[13px] ${on ? "text-white/70" : "text-gris"}`}>{t.duration}</p>
                  <p className="text-[15px] font-semibold">{l.duration}</p>
                </>
              )}
              <span className="mt-4 h-px w-10 bg-or" aria-hidden="true" />
              <p className={`mt-4 text-[13px] ${on ? "text-white/70" : "text-gris"}`}>{t.rowsLabel[l.scope]}</p>
              <dl className="mt-2 space-y-2.5">
                {l.rows.map((r) => (
                  <div key={r.key} className="flex items-start gap-2.5">
                    <MarkIcon mark={r.mark} onDark={on} />
                    <div className="text-[15px] leading-snug">
                      <dt className="font-semibold">{t.rows[r.key]}</dt>
                      <dd className={on ? "text-white/80" : "text-gris"}>{r.text}</dd>
                    </div>
                  </div>
                ))}
              </dl>
              <p className={`mt-4 text-[14px] leading-relaxed ${on ? "text-white/85" : "text-gris"}`}>{l.note}</p>
              <a
                href={`${brochuresDir}/${l.pdf}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-auto inline-flex min-h-[44px] items-center gap-2 pt-4 text-sm font-bold underline-offset-4 hover:underline ${on ? "text-or" : "text-rouge"}`}
              >
                <FileText className="h-4 w-4" aria-hidden="true" /> {t.brochure}
              </a>
            </section>
          );
        })}
      </div>
    </div>
  );
}
