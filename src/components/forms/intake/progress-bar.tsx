"use client";

import { useTranslations } from "next-intl";
import { Check } from "lucide-react";

import { brand } from "@/brand";

const STEP_KEYS = ["vous", "parcours", "projet", "validation"] as const;

export function ProgressBar({
  step,
  total,
  stepName,
}: {
  step: number;
  total: number;
  stepName: string;
}) {
  const t = useTranslations("intake");

  // Audy : étapes nommées et numérotées (le formulaire ne ressemble pas à celui d'Odysseo).
  if (brand.id === "audy" && total === STEP_KEYS.length) {
    return (
      <nav aria-label={t("progress", { current: step + 1, total })} className="sticky top-0 z-10 -mx-4 bg-fond/90 px-4 py-3 backdrop-blur">
        <ol className="flex items-center">
          {STEP_KEYS.map((key, i) => {
            const done = i < step;
            const current = i === step;
            return (
              <li key={key} className="flex flex-1 items-center last:flex-none" aria-current={current ? "step" : undefined}>
                <span className="flex items-center gap-2">
                  <span
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                      done ? "bg-rouge text-white" : current ? "bg-rouge text-white ring-4 ring-rouge/15" : "border border-bord bg-carte text-gris"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
                  </span>
                  <span className={`text-[13px] font-semibold ${current ? "text-texte" : "hidden text-gris sm:inline"}`}>{t(`steps.${key}.name`)}</span>
                </span>
                {i < STEP_KEYS.length - 1 && <span className={`mx-2 h-px flex-1 ${done ? "bg-rouge" : "bg-bord"}`} aria-hidden="true" />}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  }

  return (
    <div className="sticky top-0 z-10 -mx-4 bg-fond/85 px-4 pb-2 pt-2 backdrop-blur">
      <div className="mb-1 flex justify-between text-[13px] font-semibold text-gris">
        <span>{t("progress", { current: step + 1, total })}</span>
        <span>{stepName}</span>
      </div>
      <div className="h-[7px] overflow-hidden rounded-full bg-[#E3E3E8]">
        <div
          className="h-full rounded-full bg-rouge transition-[width] duration-300"
          style={{ width: `${((step + 1) / total) * 100}%` }}
        />
      </div>
    </div>
  );
}
