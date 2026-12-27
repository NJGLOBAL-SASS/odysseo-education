/**
 * Jetons de marque dans les textes (i18n, messages WhatsApp, relances) : {brandName},
 * {brand}, {brandUpper}, {brandEmail}, {brandWhatsapp}, {brandPortal}, {replyHours} (délai de réponse).
 * Ils sont remplacés au chargement, avant tout formatage : t.raw() et les messages
 * ICU reçoivent donc un texte déjà « marqué ».
 */
import { brand as activeBrand, type Brand } from "./index";

export function brandTokens(b: Brand = activeBrand): Record<string, string> {
  return {
    brandName: b.name,
    brand: b.shortName,
    brandUpper: b.upperName,
    brandEmail: b.contacts.email,
    brandWhatsapp: b.contacts.whatsappDisplay,
    replyHours: String(b.replyHours),
    brandPortal: b.portalHostname.split(".")[0],
  };
}

const TOKEN = /\{(brandName|brandUpper|brandEmail|brandWhatsapp|brandPortal|replyHours|brand)\}/g;

/** Remplace les jetons de marque dans une chaîne (les autres {variables} sont laissées telles quelles). */
export function applyBrandTokens(text: string, b: Brand = activeBrand): string {
  const t = brandTokens(b);
  return text.replace(TOKEN, (_m, k: string) => t[k]);
}

/** Version profonde (objets de messages i18n, fichiers de configuration JSON). */
export function applyBrandTokensDeep<T>(value: T, b: Brand = activeBrand): T {
  if (typeof value === "string") return applyBrandTokens(value, b) as T;
  if (Array.isArray(value)) return value.map((v) => applyBrandTokensDeep(v, b)) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) out[k] = applyBrandTokensDeep(v, b);
    return out as T;
  }
  return value;
}
