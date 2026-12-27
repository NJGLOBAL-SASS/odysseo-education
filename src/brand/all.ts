/**
 * Toutes les marques à la fois : tests et scripts UNIQUEMENT. Le site importe « @/brand »,
 * qui n'embarque que la marque du build (sinon les textes de l'une partent chez l'autre).
 */
import { AUDY } from "./audy";
import type { Brand, BrandId } from "./brands";
import { ODYSSEO } from "./odysseo";

export const BRANDS: Record<BrandId, Brand> = { odysseo: ODYSSEO, audy: AUDY };
