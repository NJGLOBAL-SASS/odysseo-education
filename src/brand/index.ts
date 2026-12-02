/**
 * Marque active (ODY-50 §2) : NEXT_PUBLIC_BRAND = odysseo | audy (défaut : odysseo).
 * NEXT_PUBLIC_* est figé au build par Next.js : chaque projet Vercel construit sa marque.
 */
import { BRANDS, type Brand, type BrandId, type Hex } from "./brands";

export type { Brand, BrandId, BrandColors, Hex } from "./brands";
export { BRANDS } from "./brands";

export function resolveBrandId(value: string | undefined | null): BrandId {
  const v = (value || "").trim().toLowerCase();
  return v in BRANDS ? (v as BrandId) : "odysseo";
}

export const brand: Brand = BRANDS[resolveBrandId(process.env.NEXT_PUBLIC_BRAND)];

/** Clé technique préfixée par la marque (cookies, stockage local, caches) : « odysseo_ref ». */
export const brandKey = (suffix: string, sep = "_") => `${brand.storagePrefix}${sep}${suffix}`;

/** « #FF0000 » → « 255 0 0 » (format des variables CSS --brand-*, pour l'opacité Tailwind). */
export function hexToRgbChannels(hex: Hex | string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}
