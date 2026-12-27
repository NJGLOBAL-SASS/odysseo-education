import { equivSuffix } from "@/brand/price";

/** Équivalent en devise secondaire (euros pour Audy) en petit, après un prix (marques qui l'affichent). Rien sinon. */
export function EquivNote({ fcfa, locale, className = "text-xs font-semibold" }: { fcfa: number; locale: "fr" | "en"; className?: string }) {
  const s = equivSuffix(fcfa, locale);
  return s ? <span className={`${className} whitespace-nowrap`}>{s}</span> : null;
}
