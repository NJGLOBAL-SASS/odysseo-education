"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

import { BUSINESS } from "@/brand/audy/business";
import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { onSiteQuote, usd, type OnSiteFormula } from "@/lib/business/pricing";
import { cn } from "@/lib/utils";

/** Simulateur de l'accompagnement sur place : nombre de jours (2 à 14) et formule → total en $. */
export function OnSiteSimulator() {
  const t = BUSINESS_TEXTS.offers.simulator;
  const { minDays, maxDays } = BUSINESS.onSite;
  const [days, setDays] = useState(5);
  const [formula, setFormula] = useState<OnSiteFormula>("allIn");
  const q = onSiteQuote(days, formula);
  const set = (n: number) => setDays(Math.min(maxDays, Math.max(minDays, n)));

  return (
    <div className="rounded-brand border border-or/70 bg-fond p-4 sm:p-5">
      <p className="font-heading text-xl">{t.title}</p>

      <p className="mt-4 text-sm font-semibold">{t.days}</p>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" onClick={() => set(days - 1)} disabled={days <= minDays} aria-label="Un jour de moins" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-bord bg-carte disabled:opacity-40">
          <Minus className="h-4 w-4" />
        </button>
        <input
          type="range"
          min={minDays}
          max={maxDays}
          value={days}
          onChange={(e) => set(Number(e.target.value))}
          aria-label={t.days}
          className="h-2 min-w-0 flex-1 accent-rouge"
        />
        <button type="button" onClick={() => set(days + 1)} disabled={days >= maxDays} aria-label="Un jour de plus" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-bord bg-carte disabled:opacity-40">
          <Plus className="h-4 w-4" />
        </button>
        <span className="w-11 flex-shrink-0 text-right text-lg font-bold tabular-nums">{days} j</span>
      </div>

      <p className="mt-4 text-sm font-semibold">{t.formula}</p>
      <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.formula}>
        {(["allIn", "expenses"] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={formula === f}
            onClick={() => setFormula(f)}
            className={cn("rounded-brand border px-3 py-2.5 text-sm font-semibold", formula === f ? "border-rouge bg-rouge text-white" : "border-bord bg-carte")}
          >
            {t[f]}
          </button>
        ))}
      </div>

      {q && (
        <div className="mt-4 border-t border-bord pt-4" aria-live="polite">
          <p className="text-sm text-gris">{t.total}</p>
          <p className="text-3xl font-extrabold tabular-nums text-rouge">{usd(q.total)}</p>
          {formula === "expenses" && <p className="text-sm font-semibold">{t.plusExpenses}</p>}
          <p className="mt-1 text-sm text-gris">{t.perDay(usd(q.perDay))}</p>
          <p className="mt-2 text-sm">{t.deposit(usd(q.deposit))}</p>
          <p className="text-[13px] text-gris">{t.trains}</p>
        </div>
      )}
    </div>
  );
}
