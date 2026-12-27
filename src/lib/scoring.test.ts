import { test } from "node:test";
import assert from "node:assert/strict";

import { seriousnessScore, strictScore } from "./scoring";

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

// O1 : cas fictifs du formulaire strict (passeport et relevé toujours présents).
const strictCase = (average: number | null, startReadiness: string, payer: string, hasCompatibleOffer: boolean, guardianReachable = false) =>
  strictScore({
    highestDegree: "Licence", targetLevel: "master", averageKnown: average != null, averagePct: average == null ? null : average * 5,
    transcriptsUrl: "x", passportScanUrl: "x", passportStatus: "valid", startReadiness, payer, hasCompatibleOffer, guardianReachable,
  });

test("O1 : les dossiers stricts se répartissent entre A, B et C", () => {
  const cases = [
    [strictCase(15, "week", "self", true), 100, "A"],
    [strictCase(12.5, "month", "family", true, true), 80, "A"],
    [strictCase(10.5, "month", "family", true), 63, "B"],
    [strictCase(13, "month", "unknown", true), 55, "B"],
    [strictCase(12, "month", "self", false), 50, "B"],
    [strictCase(9, "week", "family", false), 35, "C"],
    [strictCase(11, "month", "unknown", false), 18, "C"],
    [strictCase(null, "month", "unknown", false), 10, "C"],
  ] as const;
  for (const [r, score, band] of cases) assert.deepEqual([r.score, r.band], [score, band]);
});

test("O1 : limites de la moyenne", () => {
  assert.deepEqual([14, 13.99, 12, 11.99, 10, 9.99].map((m) => strictCase(m, "", "", false).detail.moyenne), [25, 15, 15, 8, 8, 0]);
});
