import { test } from "node:test";
import assert from "node:assert/strict";

import { seriousnessScore } from "./scoring";

test("ODY-55 §3 : Bac C 16/20, passeport valide, cette semaine → A", () => {
  const r = seriousnessScore({
    highestDegree: "Bac / GCE A Level", targetLevel: "licence", averageKnown: true, passportStatus: "valid",
    startReadiness: "week", payer: "family", hasCompatibleOffer: true,
  });
  assert.equal(r.score, 90);
  assert.equal(r.band, "A");
});

test("ODY-55 §3 : « je me renseigne », pas de passeport → C", () => {
  const r = seriousnessScore({
    highestDegree: "Bac / GCE A Level", targetLevel: "licence", averageKnown: true, passportStatus: "none",
    startReadiness: "browsing", payer: "unknown", hasCompatibleOffer: true,
  });
  assert.equal(r.score, 35);
  assert.equal(r.band, "C");
});

test("ODY-55 §3 : niveau incohérent avec le diplôme → 0 point de profil ; documents +10", () => {
  const r = seriousnessScore({
    highestDegree: "DUT", targetLevel: "master", averageKnown: false, transcriptsUrl: "x", passportStatus: "inProgress",
    startReadiness: "month", payer: "self", hasCompatibleOffer: false,
  });
  assert.deepEqual(r.detail, { profil: 0, passeport: 10, demarrage: 10, paiement: 15, budget: 0, documents: 10 });
  assert.equal(r.band, "B");
});
