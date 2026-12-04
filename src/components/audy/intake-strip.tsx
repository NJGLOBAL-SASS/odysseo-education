import type { ReactNode } from "react";

import { audyTexts } from "@/brand/audy/texts";
import type { Locale } from "@/lib/programs";
import { cn } from "@/lib/utils";

/** État de chaque mois, d'octobre (0) à septembre (11). */
type Cell = "off" | "window" | "maybe" | "intake";
const CELLS: Record<"march" | "september", Cell[]> = {
  // Dossiers d'octobre à février, rentrée en mars.
  march: ["window", "window", "window", "window", "window", "intake", "off", "off", "off", "off", "off", "off"],
  // Recrutement ouvert généralement dès janvier ; la suite dépend de l'université (teinte claire).
  september: ["off", "off", "off", "window", "maybe", "maybe", "maybe", "maybe", "maybe", "maybe", "maybe", "intake"],
};
const TONE: Record<Cell, string> = { off: "bg-[#DCDCE0]", window: "bg-rouge", maybe: "bg-rouge/30", intake: "bg-or" };

/**
 * Mini-frise d'octobre à septembre dans les cartes du Calendrier des cursus (Audy seulement,
 * web et brochures), sous le texte de la carte : rouge = candidatures, or = rentrée.
 */
export function IntakeMonths({ intake, locale, text }: { intake: "march" | "september"; locale: Locale; text: ReactNode }) {
  const t = audyTexts(locale).intakeStrip;
  return (
    // Texte de la carte puis frise calée en bas : les deux frises restent alignées.
    <div className="flex h-full flex-col">
      <p>{text}</p>
      <div role="img" aria-label={t.label[intake]} className="mt-auto grid grid-cols-12 gap-[3px] pt-3">
        {CELLS[intake].map((cell, i) => (
          <div key={t.months[i]} className="text-center">
            <div className={cn("h-2 rounded-[2px]", TONE[cell])} />
            <span className={cn("mt-1 block text-[10px] leading-3", cell === "off" ? "text-gris" : "font-bold text-texte")}>
              {t.months[i]!.slice(0, 1)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
