import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { brand } from "@/brand";

/**
 * Fuseau d'affichage des dates rendues côté serveur. Les serveurs Vercel sont en
 * UTC : sans fuseau explicite, heures des exports, emails et fiches décalées.
 */
export const APP_TIME_ZONE = "Africa/Douala";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Génère un code dossier lisible, ex. ODY-7K2QX9 (préfixe de la marque : AUD- chez Audy). */
export function generateCandidateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `${brand.filePrefix}-${code}`;
}

/** Génère un code de parrainage à partir du nom du partenaire. */
export function slugifyReferralCode(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 6);
  const suffix = Math.floor(100 + Math.random() * 900);
  return `${base || "PART"}-${suffix}`;
}
