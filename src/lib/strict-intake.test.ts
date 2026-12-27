import { test } from "node:test";
import assert from "node:assert/strict";

import { BAC_PENDING, followUpDate, minPassportExpiry, passportValidForIntake, shortTrackReason, strictIntakeIssues } from "./strict-intake";

const blob = (kind: string) => `https://abc.public.blob.vercel-storage.com/documents/formulaire/${kind}/20261207-1-x.jpg`;

test("ODY-58 : voie selon passeport puis projet", () => {
  assert.equal(shortTrackReason("none", "week"), "noPassport");
  assert.equal(shortTrackReason("inProgress", "week"), "passportInProgress");
  assert.equal(shortTrackReason("valid", "browsing"), "browsing");
  assert.equal(shortTrackReason("valid", ""), "browsing");
  assert.equal(shortTrackReason("valid", "month"), null);
});

test("ODY-58 : passeport valide 6 mois après la rentrée", () => {
  assert.equal(minPassportExpiry("march")?.toISOString().slice(0, 10), "2027-09-01");
  assert.equal(passportValidForIntake("2027-08-31", "march"), false);
  assert.equal(passportValidForIntake("2027-09-01", "march"), true);
  assert.equal(passportValidForIntake("2028-03-01", "september"), true);
  assert.equal(passportValidForIntake("2028-02-28", "september"), false);
});

test("ODY-58 : dossier complet conforme", () => {
  const ok = strictIntakeIssues({
    passportStatus: "valid", passportNumber: "AB1234567", passportExpiry: "2030-01-01",
    passportScanUrl: blob("passport"), transcriptsUrl: blob("transcripts"), startReadiness: "week", targetIntake: "september",
  });
  assert.deepEqual(ok, {});
});

test("ODY-58 : pièces manquantes et projet non prêt refusés", () => {
  const r = strictIntakeIssues({
    passportStatus: "inProgress", passportNumber: "", passportExpiry: "", passportScanUrl: "",
    transcriptsUrl: blob("passport"), startReadiness: "browsing", targetIntake: "march",
  });
  assert.deepEqual(Object.keys(r).sort(), ["passportExpiry", "passportNumber", "passportScanUrl", "passportStatus", "startReadiness", "transcriptsUrl"]);
});

test("en terminale : réponse courte « Bac en cours », relance après les résultats (20 juillet)", () => {
  assert.equal(shortTrackReason("valid", "week", BAC_PENDING), "bacPending");
  assert.equal(shortTrackReason("none", "browsing", BAC_PENDING), "bacPending", "le Bac prime sur le passeport");
  assert.equal(shortTrackReason("valid", "week", "Licence / Bachelor"), null);
  assert.equal(followUpDate("bacPending", new Date("2026-12-10T00:00:00Z")).toISOString().slice(0, 10), "2027-07-20");
  assert.equal(followUpDate("bacPending", new Date("2027-03-01T00:00:00Z")).toISOString().slice(0, 10), "2027-07-20");
  assert.equal(followUpDate("bacPending", new Date("2027-08-01T00:00:00Z")).toISOString().slice(0, 10), "2028-07-20");
});
