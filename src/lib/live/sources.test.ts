import { test } from "node:test";
import assert from "node:assert/strict";

import {
  LIVE_GRACE_MS,
  LIVE_MAX_MS,
  SHORT_LINKS,
  BRAND_SOURCES,
  discoveryFromSource,
  sourceFromCampaign,
  sourceOfCandidate,
  durationLabel,
  isAttachable,
  isLiveOn,
  parseSourceParam,
  pickLive,
  sourceFromCookieHeader,
  SOURCE_COOKIE,
  tagWhatsappText,
  waTagFor,
  type WaTagTexts,
} from "./sources";

import { brand } from "@/brand";

const H = 60 * 60 * 1000;
const T0 = Date.parse("2026-12-05T18:00:00Z");

test("liens courts et ?src= : sources reconnues, le reste ignoré", () => {
  assert.equal(SHORT_LINKS["/live"], "tiktok_live");
  assert.equal(SHORT_LINKS["/v"], "tiktok_video");
  assert.equal(SHORT_LINKS["/wa"], "whatsapp");
  assert.equal(parseSourceParam("tiktok-bio"), "tiktok_bio");
  assert.equal(parseSourceParam("TIKTOK_LIVE"), "tiktok_live");
  assert.equal(parseSourceParam("direct"), null); // jamais mémorisé : n'efface pas un vrai lien
  assert.equal(SHORT_LINKS["/fb"], "facebook");
  assert.equal(parseSourceParam("facebook"), "facebook");
  assert.equal(parseSourceParam("tiktok"), "tiktok_bio"); // /liens?src=tiktok
  assert.equal(parseSourceParam("TEST-001"), null); // un code partenaire n'est pas une source
  assert.equal(parseSourceParam(""), null);
  assert.equal(parseSourceParam(null), null);
});

test("cookie de provenance : lecture dans l'en-tête Cookie", () => {
  assert.equal(sourceFromCookieHeader(`a=1; ${SOURCE_COOKIE}=tiktok_bio; b=2`), "tiktok_bio");
  assert.equal(sourceFromCookieHeader(`${SOURCE_COOKIE}=n_importe_quoi`), null);
  assert.equal(sourceFromCookieHeader("x_src=tiktok_bio"), null);
  assert.equal(sourceFromCookieHeader(undefined), null);
});

test("question « Comment avez-vous connu » pré-remplie selon le lien", () => {
  assert.equal(discoveryFromSource("tiktok_live"), "live");
  assert.equal(discoveryFromSource("tiktok_video"), "video");
  assert.equal(discoveryFromSource("tiktok_bio"), "bio");
  assert.equal(discoveryFromSource("whatsapp"), "whatsapp");
  assert.equal(discoveryFromSource("facebook"), "facebook");
  assert.equal(discoveryFromSource("partner"), "partner");
  assert.equal(discoveryFromSource("direct"), "");
  assert.equal(discoveryFromSource(null), "");
});

test("rattachement au live : pendant le live et jusqu'à 3 h après la fin", () => {
  const live = { startedAt: new Date(T0), endedAt: new Date(T0 + 2 * H) };
  assert.equal(isAttachable(live, T0 - 1), false); // avant le début
  assert.equal(isAttachable(live, T0 + H), true); // pendant
  assert.equal(isAttachable(live, T0 + 2 * H + LIVE_GRACE_MS), true); // 3 h après la fin, pile
  assert.equal(isAttachable(live, T0 + 2 * H + LIVE_GRACE_MS + 1), false);
  assert.equal(isLiveOn(live, T0 + H), false); // terminé : plus « en cours »
});

test("live jamais terminé : en cours 12 h, puis 3 h de rattachement", () => {
  const live = { startedAt: new Date(T0), endedAt: null };
  assert.equal(isLiveOn(live, T0 + H), true);
  assert.equal(isLiveOn(live, T0 + LIVE_MAX_MS), false);
  assert.equal(isAttachable(live, T0 + LIVE_MAX_MS + LIVE_GRACE_MS), true);
  assert.equal(isAttachable(live, T0 + LIVE_MAX_MS + LIVE_GRACE_MS + 1), false);
});

test("§2.5 : bio pendant le live → rattaché au live ; hors live → aucun live", () => {
  const lives = [
    { id: "ancien", startedAt: new Date(T0 - 24 * H), endedAt: new Date(T0 - 23 * H) },
    { id: "ce-soir", startedAt: new Date(T0), endedAt: null },
  ];
  assert.equal(pickLive(lives, T0 + 30 * 60 * 1000)?.id, "ce-soir");
  assert.equal(pickLive(lives, T0 - 2 * H), null);
  // Deux lives qui se chevauchent (le précédent dans ses 3 h) : le plus récent gagne.
  const overlap = [
    { id: "a", startedAt: new Date(T0 - 2 * H), endedAt: new Date(T0 - H) },
    { id: "b", startedAt: new Date(T0), endedAt: null },
  ];
  assert.equal(pickLive(overlap, T0 + 10 * 60 * 1000)?.id, "b");
});

test("durée lisible", () => {
  assert.equal(durationLabel(T0, T0 + 45 * 60 * 1000), "45 min");
  assert.equal(durationLabel(T0, T0 + 80 * 60 * 1000), "1 h 20");
  assert.equal(durationLabel(T0, T0 + 2 * H), "2 h");
});

const FR: WaTagTexts = {
  greeting: "Bonjour Audy",
  phrases: { live: "je viens du LIVE", tiktok: "je viens de TIKTOK", facebook: "je viens de FACEBOOK", site: "je viens du SITE" },
};

test("§2.4 : étiquette WhatsApp selon la provenance", () => {
  assert.equal(waTagFor("tiktok_live"), "live");
  assert.equal(waTagFor("tiktok_bio"), "tiktok");
  assert.equal(waTagFor("tiktok_video"), "tiktok");
  assert.equal(waTagFor("whatsapp"), "site");
  assert.equal(waTagFor(null), "site");

  // Message qui porte déjà l'étiquette du site : remplacée.
  assert.equal(tagWhatsappText("Bonjour Audy, je viens du SITE", "live", FR), "Bonjour Audy, je viens du LIVE");
  assert.equal(tagWhatsappText("Bonjour Audy, je viens du SITE (Business)", "tiktok", FR), "Bonjour Audy, je viens de TIKTOK (Business)");
  assert.equal(tagWhatsappText("Bonjour Audy, je viens du SITE", "site", FR), "Bonjour Audy, je viens du SITE");
  // Second clic : l'étiquette déjà posée n'est pas doublée.
  const once = tagWhatsappText("Bonjour Audy, j'ai une question sur Offres.", "live", FR);
  assert.equal(once, "Bonjour Audy, je viens du LIVE. J'ai une question sur Offres.");
  assert.equal(tagWhatsappText(once, "live", FR), once);
  // Message sans salutation.
  assert.equal(tagWhatsappText("Mon code dossier : AUD-1", "tiktok", FR), "Bonjour Audy, je viens de TIKTOK. Mon code dossier : AUD-1");
  assert.equal(tagWhatsappText("", "site", FR), "Bonjour Audy, je viens du SITE.");
});

test("§2.4 : une salutation existante n'est jamais coupée ni doublée", () => {
  const t = { ...FR, names: ["Audy Consulting", "Audy"] };
  assert.equal(tagWhatsappText("Bonjour Audy Consulting, je viens de remplir le formulaire.", "site", t), "Bonjour Audy, je viens du SITE. Je viens de remplir le formulaire.");
  assert.equal(tagWhatsappText("Bonjour, je viens d'envoyer mon dossier AUD-1", "live", t), "Bonjour Audy, je viens du LIVE. Je viens d'envoyer mon dossier AUD-1");
});

test("O3 : publicités, partenaires et sources propres à chaque marque", () => {
  assert.equal(sourceFromCampaign({ utm_source: "facebook" }), "facebook");
  assert.equal(sourceFromCampaign({ fbclid: "x" }), "facebook");
  assert.equal(sourceFromCampaign({ utm_source: "partenaire" }), null);
  assert.equal(sourceFromCampaign(null), null);
  assert.equal(BRAND_SOURCES.includes("partner"), brand.features.partners);
  assert.equal(BRAND_SOURCES.includes("facebook"), Boolean(brand.contacts.facebook));
  assert.equal(BRAND_SOURCES.includes("tiktok_live"), brand.features.lives);
  assert.equal(sourceOfCandidate({ source: "whatsapp", partnerId: "p" }), brand.features.partners ? "partner" : "whatsapp");
  assert.equal(sourceOfCandidate({ source: null }), "direct");
});
