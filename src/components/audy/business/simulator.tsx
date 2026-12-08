"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

import { BUSINESS } from "@/brand/audy/business";
import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { groupageEstimate, money, onSiteQuote, percent, turnkeyCommission, usd, usdApprox, type OnSiteFormula } from "@/lib/business/pricing";
import { cn } from "@/lib/utils";
import { useCurrency } from "./currency";

const O = BUSINESS_TEXTS.offers;

function Stepper({ value, set, min, max, unit, label }: { value: number; set: (n: number) => void; min: number; max: number; unit: string; label: string }) {
  return (
    <div className="mt-2 flex items-center gap-2">
      <button type="button" onClick={() => set(value - 1)} disabled={value <= min} aria-label="Moins" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-bord bg-carte disabled:opacity-40">
        <Minus className="h-4 w-4" />
      </button>
      <input type="range" min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} aria-label={label} className="h-2 min-w-0 flex-1 accent-rouge" />
      <button type="button" onClick={() => set(value + 1)} disabled={value >= max} aria-label="Plus" className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-bord bg-carte disabled:opacity-40">
        <Plus className="h-4 w-4" />
      </button>
      <span className="w-14 flex-shrink-0 text-right text-lg font-bold tabular-nums">
        {value} {unit}
      </span>
    </div>
  );
}

/** Simulateur de l'accompagnement sur place : nombre de jours (2 à 14) et formule → total en $. */
export function OnSiteSimulator() {
  const t = O.simulator;
  const { currency } = useCurrency();
  const { minDays, maxDays } = BUSINESS.onSite;
  const [days, setDays] = useState(5);
  const [formula, setFormula] = useState<OnSiteFormula>("allIn");
  const q = onSiteQuote(days, formula);
  const set = (n: number) => setDays(Math.min(maxDays, Math.max(minDays, n)));
  const approx = q ? usdApprox(q.total, currency) : null;

  return (
    <div className="rounded-brand border border-or/70 bg-fond p-4 sm:p-5">
      <p className="font-heading text-xl">{t.title}</p>
      <p className="mt-4 text-sm font-semibold">{t.days}</p>
      <Stepper value={days} set={set} min={minDays} max={maxDays} unit="j" label={t.days} />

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
          {approx && <p className="text-sm text-gris">{approx}</p>}
          {formula === "expenses" && <p className="text-sm font-semibold">{t.plusExpenses}</p>}
          <p className="mt-1 text-sm text-gris">{t.perDay(usd(q.perDay))}</p>
          <p className="mt-2 text-sm">{t.deposit(usd(q.deposit))}</p>
        </div>
      )}
    </div>
  );
}

const fmt = (n: number) => n.toLocaleString("fr-FR").replace(/[  ]/g, " ");

/** Calculateur de commission de l'achat clé en main, dans la devise choisie. */
export function TurnkeyCalculator() {
  const t = O.turnkey.calculator;
  const { currency } = useCurrency();
  const defaults = { XAF: 3_000_000, EUR: 5_000, CAD: 7_000 };
  const [amounts, setAmounts] = useState<Partial<Record<string, number>>>({});
  const amount = amounts[currency] ?? defaults[currency];
  const r = amount > 0 ? turnkeyCommission(amount, currency) : null;

  return (
    <div className="rounded-brand border border-or/70 bg-fond p-4 sm:p-5">
      <p className="font-heading text-xl">{t.title}</p>
      <label className="mt-4 block text-sm font-semibold" htmlFor="turnkey-amount">
        {t.label}
      </label>
      <div className="mt-2 flex items-center gap-2">
        <input
          id="turnkey-amount"
          inputMode="numeric"
          value={amount ? fmt(amount) : ""}
          onChange={(e) => setAmounts((s) => ({ ...s, [currency]: Math.min(Number(e.target.value.replace(/\D/g, "")) || 0, 999_999_999) }))}
          className="field-input min-w-0 flex-1 tabular-nums"
        />
        <span className="flex-shrink-0 font-bold">{BUSINESS_TEXTS.currency.options[currency]}</span>
      </div>
      {r && (
        <div className="mt-4 border-t border-bord pt-4" aria-live="polite">
          {r.belowMinimum ? (
            <p className="text-[15px] font-semibold">{t.belowMin(money(BUSINESS.turnkey.minPurchase[currency], currency))}</p>
          ) : (
            <>
              <p className="text-sm text-gris">{t.fee}</p>
              <p className="text-3xl font-extrabold tabular-nums text-rouge">{money(r.fee, currency)}</p>
              <p className="mt-1 text-sm text-gris">{t.rate(percent(r.realRate))}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Estimation du groupage Afrique : volume × tarif de la destination (FCFA). */
export function GroupageCalculator() {
  const t = O.groupage.calculator;
  const dests = BUSINESS.groupage.destinations;
  const [cbm, setCbm] = useState(2);
  const [dest, setDest] = useState<string>(dests[0].key);
  const est = groupageEstimate(cbm, dest);

  return (
    <div className="rounded-brand border border-or/70 bg-fond p-4 sm:p-5">
      <p className="font-heading text-xl">{t.title}</p>
      <p className="mt-4 text-sm font-semibold">{t.destination}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label={t.destination}>
        {dests.map((d) => (
          <button
            key={d.key}
            type="button"
            role="radio"
            aria-checked={dest === d.key}
            onClick={() => setDest(d.key)}
            className={cn("rounded-full border px-3 py-1.5 text-sm font-semibold", dest === d.key ? "border-rouge bg-rouge text-white" : "border-bord bg-carte")}
          >
            {d.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm font-semibold">{t.volume}</p>
      <Stepper value={cbm} set={(n) => setCbm(Math.min(30, Math.max(1, n)))} min={1} max={30} unit="m³" label={t.volume} />
      {est !== null && (
        <div className="mt-4 border-t border-bord pt-4" aria-live="polite">
          <p className="text-sm text-gris">{t.estimate}</p>
          <p className="text-3xl font-extrabold tabular-nums text-rouge">{money(est, "XAF")}</p>
        </div>
      )}
    </div>
  );
}
