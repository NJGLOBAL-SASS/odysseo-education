"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { audyTexts } from "@/brand/audy/texts";
import { ProofGallery, type ProofItem } from "@/components/trust/proof-gallery";

export interface AdmissionGroup {
  key: string;
  label: string;
  items: ProofItem[];
}

/** Au plus 2 lignes de 6 lettres (12) par rentrée ; le reste derrière « Voir les autres ». */
const VISIBLE = 12;

/**
 * Lettres d'admission Audy rangées par rentrée (la plus récente d'abord), en onglets :
 * la page reste compacte et toutes les lettres restent accessibles.
 */
export function AdmissionsTabs({ groups, locale }: { groups: AdmissionGroup[]; locale: string }) {
  const labels = audyTexts(locale).admissions;
  const [active, setActive] = useState(groups[0]?.key);
  const [expanded, setExpanded] = useState(false);
  const group = groups.find((g) => g.key === active) ?? groups[0];
  if (!group) return null;
  const hidden = Math.max(0, group.items.length - VISIBLE);
  const items = expanded ? group.items : group.items.slice(0, VISIBLE);

  return (
    <div>
      <div role="tablist" aria-label={labels.tabs} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {groups.map((g) => {
          const selected = g.key === group.key;
          return (
            <button
              key={g.key}
              type="button"
              role="tab"
              id={`adm-tab-${g.key}`}
              aria-selected={selected}
              aria-controls="adm-panel"
              onClick={() => {
                setActive(g.key);
                setExpanded(false);
              }}
              className={`flex flex-shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                selected ? "border-rouge bg-rouge text-white" : "border-bord bg-fond text-texte hover:border-rouge/50"
              }`}
            >
              {g.label}
              <span className={`rounded-full px-1.5 text-xs tabular-nums ${selected ? "bg-white/20" : "bg-carte text-gris"}`}>{g.items.length}</span>
            </button>
          );
        })}
      </div>
      <div id="adm-panel" role="tabpanel" aria-labelledby={`adm-tab-${group.key}`} className="mt-5">
        <ProofGallery key={group.key} layout="compact" items={items} />
      </div>
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mx-auto mt-5 flex items-center gap-1.5 text-sm font-bold text-rouge"
        >
          {expanded ? labels.less : labels.more(hidden)}
          <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
