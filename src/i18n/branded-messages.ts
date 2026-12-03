/**
 * Messages FR / EN avec les jetons de marque remplacés ({brandName} → « Odysseo Education »…).
 * À importer côté serveur à la place des fichiers JSON bruts (ODY-50 étape A).
 */
import { applyBrandTokensDeep } from "../brand/tokens";
import { withBrandOverrides } from "./overrides";

import rawEn from "./messages/en.json";
import rawFr from "./messages/fr.json";

export const fr: typeof rawFr = applyBrandTokensDeep(withBrandOverrides(rawFr, "fr"));
export const en: typeof rawEn = applyBrandTokensDeep(withBrandOverrides(rawEn, "en"));
