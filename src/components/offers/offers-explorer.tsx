"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { X } from "lucide-react";

import { usePathname, useRouter } from "@/i18n/navigation";
import type { Cycle } from "@/lib/matching/types";
import { OfferCard, type OfferCardData } from "./offer-card";
import { formatIntake } from "./format";

const ALL_CYCLES: Cycle[] = ["langue", "preparatoire", "bachelor", "mbbs", "master", "phd"];
const LANGUAGES = ["chinois", "anglais", "bilingue"] as const;
/** Paliers du curseur « coût annuel maximum » (FCFA). */
const COST_STEPS = [0, 500_000, 1_000_000, 1_500_000, 2_000_000, 2_500_000, 3_000_000, 4_000_000];
/** Paramètres de suivi conservés jusqu'au formulaire (ODY-53 §8). */
const TRACKING_PARAMS = ["src", "partenaire", "utm_source", "utm_medium", "utm_campaign"];

type Key = "cycle" | "famille" | "ville" | "province" | "rentree" | "langue" | "cout" | "gratuit";

/**
 * Liste filtrable des offres (PACK-03, PACK-12, ODY-53 §8). Filtres dans l'URL
 * (?cycle=&famille=&ville=&province=&rentree=&langue=&cout=&gratuit=1) : partageables,
 * et le bouton retour du navigateur les restaure.
 */
export function OffersExplorer({
  offers,
  families,
  cities,
  provinces = [],
}: {
  offers: OfferCardData[];
  families: { slug: string; label: string }[];
  cities: string[];
  provinces?: string[];
}) {
  const t = useTranslations("offers.index");
  const tCycles = useTranslations("offers.cycles");
  const tLang = useTranslations("offers.card.languages");
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  // Seuls les niveaux, rentrées et langues présents dans le catalogue public sont proposés.
  const CYCLES = ALL_CYCLES.filter((c) => offers.some((o) => o.cycle === c));
  const langs = LANGUAGES.filter((l) => offers.some((o) => o.langue_code === l));
  const intakes = [...new Set(offers.map((o) => o.rentree))].sort();
  const maxCost = Math.max(0, ...offers.map((o) => o.cout_fcfa ?? 0));
  const steps = COST_STEPS.filter((s) => s < maxCost);
  const hasCosts = offers.some((o) => o.cout_fcfa != null);
  const hasFree = offers.some((o) => o.scolarite_offerte);

  const cycleParam = params.get("cycle");
  const cycle = CYCLES.includes(cycleParam as Cycle) ? (cycleParam as Cycle) : null;
  const famille = families.some((f) => f.slug === params.get("famille")) ? params.get("famille") : null;
  const ville = cities.includes(params.get("ville") ?? "") ? params.get("ville") : null;
  const province = provinces.includes(params.get("province") ?? "") ? params.get("province") : null;
  const rentree = intakes.includes(params.get("rentree") ?? "") ? params.get("rentree") : null;
  const langue = (langs as readonly string[]).includes(params.get("langue") ?? "") ? params.get("langue") : null;
  const coutRaw = params.get("cout");
  const coutParam = coutRaw != null && coutRaw !== "" ? Number(coutRaw) : NaN;
  const cout = steps.includes(coutParam) ? coutParam : null;
  const gratuit = params.get("gratuit") === "1";
  const keepQuery = TRACKING_PARAMS.flatMap((k) => (params.get(k) ? [`${k}=${encodeURIComponent(params.get(k)!)}`] : [])).join("&");

  const visible = useMemo(
    () =>
      offers.filter(
        (o) =>
          (!cycle || o.cycle === cycle) &&
          (!famille || o.familles.includes(famille)) &&
          (!ville || o.ville === ville) &&
          (!province || o.province === province) &&
          (!rentree || o.rentree === rentree) &&
          (!langue || o.langue_code === langue) &&
          (cout == null || (o.cout_fcfa != null && o.cout_fcfa <= cout)) &&
          (!gratuit || o.scolarite_offerte),
      ),
    [offers, cycle, famille, ville, province, rentree, langue, cout, gratuit],
  );

  function setParam(key: Key, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function reset() {
    const next = new URLSearchParams();
    for (const k of TRACKING_PARAMS) if (params.get(k)) next.set(k, params.get(k)!);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const filtered = Boolean(cycle || famille || ville || province || rentree || langue || cout != null || gratuit);
  const money = (n: number) => `${n.toLocaleString(locale === "en" ? "en-US" : "fr-FR").replace(/[  ]/g, " ")} FCFA`;
  const sliderIndex = cout == null ? steps.length : steps.indexOf(cout);

  return (
    <div>
      <div role="group" aria-label={t("filters.label")} className="card space-y-3 p-4">
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-gris">{t("filters.level")}</p>
          <div className="flex flex-wrap gap-2">
            {[null, ...CYCLES].map((c) => (
              <button
                key={c ?? "all"}
                type="button"
                aria-pressed={cycle === c}
                onClick={() => setParam("cycle", c)}
                className={cycle === c ? "chip-selected" : "chip"}
              >
                {c ? tCycles(c) : t("filters.all")}
              </button>
            ))}
          </div>
        </div>
        {langs.length > 1 && (
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-gris">{t("filters.language")}</p>
            <div className="flex flex-wrap gap-2">
              {[null, ...langs].map((l) => (
                <button
                  key={l ?? "all"}
                  type="button"
                  aria-pressed={langue === l}
                  onClick={() => setParam("langue", l)}
                  className={langue === l ? "chip-selected" : "chip"}
                >
                  {l ? tLang(l) : t("filters.all")}
                </button>
              ))}
            </div>
          </div>
        )}
        {intakes.length > 1 && (
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-gris">{t("filters.intake")}</p>
            <div className="flex flex-wrap gap-2">
              {[null, ...intakes].map((r) => (
                <button
                  key={r ?? "all"}
                  type="button"
                  aria-pressed={rentree === r}
                  onClick={() => setParam("rentree", r)}
                  className={rentree === r ? "chip-selected" : "chip"}
                >
                  {r ? t("filters.intakeOption", { date: formatIntake(r, locale) }) : t("filters.allIntakes")}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-gris">{t("filters.domain")}</span>
            <select value={famille ?? ""} onChange={(e) => setParam("famille", e.target.value || null)} className="field-input">
              <option value="">{t("filters.allDomains")}</option>
              {families.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-gris">{t("filters.province")}</span>
            <select value={province ?? ""} onChange={(e) => setParam("province", e.target.value || null)} className="field-input">
              <option value="">{t("filters.allProvinces")}</option>
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-gris">{t("filters.city")}</span>
            <select value={ville ?? ""} onChange={(e) => setParam("ville", e.target.value || null)} className="field-input">
              <option value="">{t("filters.allCities")}</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        {(hasCosts || hasFree) && (
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            {hasCosts && steps.length > 0 && (
              <label className="block">
                <span className="mb-1.5 flex justify-between gap-2 text-[13px] font-semibold text-gris">
                  <span>{t("filters.maxCost")}</span>
                  <span className="font-bold text-noir">{cout == null ? t("filters.anyCost") : t("filters.upTo", { amount: money(cout) })}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={steps.length}
                  step={1}
                  value={sliderIndex}
                  onChange={(e) => {
                    const i = Number(e.target.value);
                    setParam("cout", i >= steps.length ? null : String(steps[i]));
                  }}
                  aria-valuetext={cout == null ? t("filters.anyCost") : money(cout)}
                  className="w-full accent-rouge"
                />
              </label>
            )}
            {hasFree && (
              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[14px] font-semibold">
                <input type="checkbox" checked={gratuit} onChange={(e) => setParam("gratuit", e.target.checked ? "1" : null)} className="h-5 w-5" />
                {t("filters.freeOnly")}
              </label>
            )}
          </div>
        )}
      </div>

      <div className="mb-3 mt-5 flex items-center justify-between gap-3" aria-live="polite">
        <p className="text-[15px] font-bold">{t("results", { count: visible.length })}</p>
        {filtered && (
          <button type="button" onClick={reset} className="flex items-center gap-1 text-[14px] font-semibold text-gris hover:text-noir">
            <X className="h-4 w-4" /> {t("filters.reset")}
          </button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="card p-6 text-center text-gris">{t("empty")}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((o) => (
            <li key={o.ref}>
              <OfferCard offer={o} keepQuery={keepQuery} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
