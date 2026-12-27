/**
 * Textes propres à une marque (content/brands/<id>/messages.<langue>.json), fusionnés par-dessus
 * les messages communs. Odysseo n'en a pas : ses textes restent ceux de src/i18n/messages.
 */
import audyEn from "../../content/brands/audy/messages.en.json";
import audyFr from "../../content/brands/audy/messages.fr.json";

type Tree = { [k: string]: unknown };
const OVERRIDES: Record<string, Tree> | undefined = process.env.NEXT_PUBLIC_BRAND === "audy" ? { fr: audyFr, en: audyEn } : undefined;

function merge<T>(base: T, over: Tree | undefined): T {
  if (!over) return base;
  const out: Tree = { ...(base as Tree) };
  for (const [k, v] of Object.entries(over)) {
    if (k === "_comment") continue;
    const b = out[k];
    out[k] = v && typeof v === "object" && !Array.isArray(v) && b && typeof b === "object" && !Array.isArray(b) ? merge(b, v as Tree) : v;
  }
  return out as T;
}

/** Messages d'une langue avec les textes propres à la marque active. */
export function withBrandOverrides<T>(messages: T, locale: string): T {
  return merge(messages, OVERRIDES?.[locale]);
}
