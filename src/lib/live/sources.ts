/**
 * Provenance des dossiers et lives TikTok (ODY-51 §2, marque avec features.liveTracking).
 * Module pur : utilisable par le middleware, le navigateur, l'API et les tests.
 *
 *   Bio TikTok   /liens?src=tiktok-bio  → tiktok_bio
 *   Live         /live                  → tiktok_live
 *   Vidéo        /v                     → tiktok_video
 *   WhatsApp     /wa                    → whatsapp
 *   Autre        (aucun lien suivi)     → direct
 *
 * Le dernier lien suivi utilisé gagne (cookie de 30 jours, sans donnée personnelle).
 */
import { brandKey } from "@/brand";

export const SOURCES = ["tiktok_live", "tiktok_bio", "tiktok_video", "whatsapp", "direct"] as const;
export type Source = (typeof SOURCES)[number];

/** Cookie de provenance (lisible par le navigateur : pré-remplissage du formulaire, étiquette WhatsApp). */
export const SOURCE_COOKIE = brandKey("src");
export const SOURCE_COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 jours, en secondes

/** Liens courts à dire en live ou à écrire sous une vidéo : redirigent vers le formulaire. */
export const SHORT_LINKS: Record<string, Source> = {
  "/live": "tiktok_live",
  "/v": "tiktok_video",
  "/wa": "whatsapp",
};

/** Valeur de ?src= (« tiktok-bio », « tiktok_bio »…) → source, ou null si inconnue. */
export function parseSourceParam(value: string | null | undefined): Source | null {
  const v = (value ?? "").trim().toLowerCase().replace(/-/g, "_");
  return v && v !== "direct" && (SOURCES as readonly string[]).includes(v) ? (v as Source) : null;
}

/** Source → valeur de ?src= dans les URL (« tiktok-live »). */
export const sourceParam = (source: Source) => source.replace(/_/g, "-");

/** Lit la source dans un en-tête Cookie ou document.cookie. */
export function sourceFromCookieHeader(cookieHeader: string | null | undefined): Source | null {
  const m = (cookieHeader ?? "").match(new RegExp(`(?:^|;\\s*)${SOURCE_COOKIE}=([^;]+)`));
  return m ? parseSourceParam(decodeURIComponent(m[1]!)) : null;
}

// ---------------------------------------------------------------------------
// Question « Comment avez-vous connu … ? » (§2.3), enregistrée dans Candidate.discoverySource
// ---------------------------------------------------------------------------

export const DISCOVERY_OPTIONS = ["live", "video", "bio", "whatsapp", "friend", "other"] as const;
export type DiscoveryOption = (typeof DISCOVERY_OPTIONS)[number];

/** Réponse pré-remplie selon le lien utilisé (modifiable par l'étudiant). */
export function discoveryFromSource(source: Source | null): DiscoveryOption | "" {
  switch (source) {
    case "tiktok_live":
      return "live";
    case "tiktok_video":
      return "video";
    case "tiktok_bio":
      return "bio";
    case "whatsapp":
      return "whatsapp";
    default:
      return "";
  }
}

// ---------------------------------------------------------------------------
// Lives (§2.2)
// ---------------------------------------------------------------------------

/** Un dossier reçu jusqu'à 3 h après la fin du live y est encore rattaché. */
export const LIVE_GRACE_MS = 3 * 60 * 60 * 1000;
/** Live jamais terminé (oubli) : considéré comme fini 12 h après son début. */
export const LIVE_MAX_MS = 12 * 60 * 60 * 1000;

export interface LiveLike {
  startedAt: Date | string;
  endedAt?: Date | string | null;
}

const ms = (d: Date | string) => new Date(d).getTime();

/** Fin effective du live (fin réelle, ou début + 12 h si personne ne l'a terminé). */
export function liveEnd(live: LiveLike) {
  return live.endedAt ? ms(live.endedAt) : ms(live.startedAt) + LIVE_MAX_MS;
}

/** Live en cours (bouton « Terminer le live », bandeau de /live). */
export function isLiveOn(live: LiveLike, now = Date.now()) {
  return !live.endedAt && now >= ms(live.startedAt) && now < liveEnd(live);
}

/** Un dossier reçu à `at` est-il rattaché à ce live ? Pendant le live et jusqu'à 3 h après. */
export function isAttachable(live: LiveLike, at = Date.now()) {
  return at >= ms(live.startedAt) && at <= liveEnd(live) + LIVE_GRACE_MS;
}

/** Le plus récent des lives auxquels rattacher un dossier reçu à `at` (ou null). */
export function pickLive<T extends LiveLike>(lives: T[], at = Date.now()): T | null {
  return [...lives].filter((l) => isAttachable(l, at)).sort((a, b) => ms(b.startedAt) - ms(a.startedAt))[0] ?? null;
}

/** Durée lisible : « 45 min », « 1 h 20 ». */
export function durationLabel(fromMs: number, toMs: number) {
  const min = Math.max(0, Math.round((toMs - fromMs) / 60_000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const rest = min % 60;
  return rest ? `${h} h ${String(rest).padStart(2, "0")}` : `${h} h`;
}

// ---------------------------------------------------------------------------
// Étiquette des messages WhatsApp (§2.4) : « Bonjour Audy, je viens du LIVE … »
// ---------------------------------------------------------------------------

export type WaTag = "live" | "tiktok" | "site";

export function waTagFor(source: Source | null): WaTag {
  if (source === "tiktok_live") return "live";
  if (source === "tiktok_bio" || source === "tiktok_video") return "tiktok";
  return "site";
}

export interface WaTagTexts {
  /** Salutation ajoutée si le message n'en a pas (« Bonjour Audy »). */
  greeting: string;
  /** Phrase par étiquette (« je viens du LIVE »). */
  phrases: Record<WaTag, string>;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Ajoute (ou remplace) l'étiquette de provenance dans un message WhatsApp pré-rempli.
 *   « Bonjour Audy, je viens du SITE »               → « Bonjour Audy, je viens du LIVE »
 *   « Bonjour Audy, j'ai une question sur Offres. »  → « Bonjour Audy, je viens du LIVE. J'ai une question sur Offres. »
 */
export function tagWhatsappText(text: string, tag: WaTag, t: WaTagTexts) {
  const phrase = t.phrases[tag];
  // Message qui porte déjà une étiquette (celle du site par défaut, ou une autre) : on la remplace.
  for (const existing of Object.values(t.phrases)) {
    if (text.includes(existing)) return existing === phrase ? text : text.replace(existing, phrase);
  }
  const greeting = new RegExp(`^\\s*(${escapeRe(t.greeting)})[,!.]?\\s*`, "i");
  const m = text.match(greeting);
  const rest = m ? text.slice(m[0].length) : text.trim();
  const sentence = rest ? ` ${rest.charAt(0).toUpperCase()}${rest.slice(1)}` : "";
  return `${m ? m[1] : t.greeting}, ${phrase}.${sentence}`;
}
