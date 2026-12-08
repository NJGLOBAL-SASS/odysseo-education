"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

import type { Currency, Tri } from "@/brand/audy/business";
import { BUSINESS_TEXTS } from "@/brand/audy/business-texts";
import { money } from "@/lib/business/pricing";
import { cn } from "@/lib/utils";

const KEY = "audy-business-currency";
const CURRENCIES: Currency[] = ["XAF", "EUR", "CAD"];
const isCurrency = (v: unknown): v is Currency => typeof v === "string" && (CURRENCIES as string[]).includes(v);

const Ctx = createContext<{ currency: Currency; setCurrency: (c: Currency) => void }>({ currency: "XAF", setCurrency: () => {} });

/**
 * Devise des prix de la page Business : FCFA par défaut (page générée au déploiement), puis le choix
 * du visiteur gardé dans le navigateur. Le pays de résidence du formulaire la change aussi.
 */
export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setState] = useState<Currency>("XAF");
  useEffect(() => {
    const saved = window.localStorage.getItem(KEY);
    if (isCurrency(saved)) setState(saved);
  }, []);
  const setCurrency = useCallback((c: Currency) => {
    setState(c);
    try {
      window.localStorage.setItem(KEY, c);
    } catch {
      /* navigation privée : choix non gardé */
    }
  }, []);
  return <Ctx.Provider value={{ currency, setCurrency }}>{children}</Ctx.Provider>;
}

export const useCurrency = () => useContext(Ctx);

/** Sélecteur « Prix en : FCFA · € · CA$ ». */
export function CurrencySwitch({ light = false }: { light?: boolean }) {
  const t = BUSINESS_TEXTS.currency;
  const { currency, setCurrency } = useCurrency();
  return (
    <div className="flex items-center gap-2" role="radiogroup" aria-label={t.label}>
      <span className={cn("text-sm font-semibold", light ? "text-white/80" : "text-gris")}>{t.label}</span>
      {CURRENCIES.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={currency === c}
          onClick={() => setCurrency(c)}
          className={cn(
            "min-w-[3.25rem] rounded-full border px-3 py-1.5 text-sm font-bold",
            currency === c ? "border-rouge bg-rouge text-white" : light ? "border-white/50 text-white" : "border-bord bg-carte",
          )}
        >
          {t.options[c]}
        </button>
      ))}
    </div>
  );
}

/** Un prix de la grille dans la devise choisie. */
export function Money({ value, className }: { value: Tri; className?: string }) {
  const { currency } = useCurrency();
  return <span className={cn("tabular-nums", className)}>{money(value[currency], currency)}</span>;
}

/** Texte qui dépend de la devise : « {0} », « {1} »… remplacés par les prix formatés. */
export function MoneyText({ template, values }: { template: string; values: Tri[] }) {
  const { currency } = useCurrency();
  return <>{template.replace(/\{(\d)\}/g, (_, i) => money(values[Number(i)][currency], currency))}</>;
}
