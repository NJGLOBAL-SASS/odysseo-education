"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check, Minus } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { SiteTexts } from "./texts";

/** Comparatif des bourses (Odysseo) : un onglet par niveau sur téléphone, quatre colonnes sur ordinateur. */
export function ScholarshipCompare({ t }: { t: SiteTexts["scholarships"] }) {
  const [selected, setSelected] = useState(1);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { levels } = t;

  const onKey = (e: KeyboardEvent, i: number) => {
    const step = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: levels.length - 1 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    const n = (step + levels.length) % levels.length;
    setSelected(n);
    tabs.current[n]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label={t.tabs} className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:hidden">
        {levels.map((l, i) => (
          <button
            key={l.slug}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`bourse-tab-${l.slug}`}
            aria-selected={i === selected}
            aria-controls={`bourse-${l.slug}`}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => setSelected(i)}
            onKeyDown={(e) => onKey(e, i)}
            className={cn(
              "min-h-[46px] rounded-[10px] border-[1.5px] px-3 text-[15px] font-bold",
              i === selected ? "border-noir bg-noir text-white" : "border-bord bg-white text-noir"
            )}
          >
            {l.name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:mt-0 lg:grid-cols-4">
        {levels.map((l, i) => (
          <section key={l.slug} id={`bourse-${l.slug}`} aria-label={l.name} className={cn("card flex-col p-5", i === selected ? "flex" : "hidden lg:flex")}>
            <h3 className="text-xl font-extrabold">{l.name}</h3>
            <p className="mt-3 text-[13px] text-gris">{t.target}</p>
            <p className="font-bold text-rouge">{l.target}</p>
            <p className="mt-2 text-[13px] text-gris">{t.duration}</p>
            <p className="text-[15px] font-bold">{l.duration}</p>
            <p className="mt-4 border-t border-bord pt-4 text-[13px] text-gris">{l.language ? t.language : t.full}</p>
            <ul className="mt-2 space-y-2.5">
              {l.rows.map((r) => (
                <li key={r.key} className="flex items-start gap-2.5 text-[15px] leading-snug">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-[1.5px]",
                      r.mark === "yes" ? "border-rouge bg-rouge text-white" : r.mark === "maybe" ? "border-rouge text-rouge" : "border-bord text-gris"
                    )}
                  >
                    {r.mark === "check" ? <Minus className="h-3 w-3" /> : <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span>
                    <b className="block">{t.rows[r.key]}</b>
                    <span className="text-gris">{r.text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mb-3 mt-4 text-sm leading-relaxed text-gris">{l.note}</p>
            <Link href={`/cursus/${l.slug}`} className="mt-auto inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold underline-offset-4 hover:underline">
              {t.more} <ArrowRight className="h-4 w-4 flex-shrink-0" />
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
