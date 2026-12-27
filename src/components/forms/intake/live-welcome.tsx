"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { Radio } from "lucide-react";

import { brand } from "@/brand";
import { liveTexts } from "@/brand/audy/live-texts";
import { parseSourceParam } from "@/lib/live/sources";

/**
 * ODY-51 §2.2 : arrivée par /live pendant un live en cours → bandeau rassurant
 * « Bienvenue depuis le live d'Audy » (confirme à l'étudiant qu'il est sur le bon site).
 */
export function LiveWelcome() {
  const t = liveTexts(useLocale());
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (parseSourceParam(new URLSearchParams(window.location.search).get("src")) !== "tiktok_live") return;
    let cancelled = false;
    fetch("/api/lives/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { active: false }))
      .then((json: { active?: boolean }) => !cancelled && setActive(Boolean(json.active)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!active) return null;
  return (
    <div role="status" className="mt-2 flex items-start gap-3 rounded-brand border border-rouge/25 bg-rouge-50 px-3.5 py-3 text-sm">
      <span className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-rouge text-white">
        <Radio className="h-4 w-4" aria-hidden="true" />
      </span>
      <span>
        <b className="block text-[15px]">{t.banner.title(brand.name)}</b>
        {t.banner.text}
      </span>
    </div>
  );
}
