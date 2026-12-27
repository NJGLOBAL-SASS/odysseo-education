import { test } from "node:test";
import assert from "node:assert/strict";

import {
  averageToPct,
  bankStatementUsdMax,
  hskToInt,
  isValidEnglishScore,
  parseDecimal,
  allowedLevels,
  budgetFcfaMax,
  degreeRank,
} from "./qualification";
import { intakeSchema } from "./validations/intake";
import { validateStep, type Messages } from "@/components/forms/intake/validate-step";
import { emptyDraft, type IntakeDraft } from "@/components/forms/intake/types";
import fr from "@/i18n/messages/fr.json";

test("moyenne_pct : « 13,5 » sur /20 → 67.5, et les autres barèmes", () => {
  assert.equal(averageToPct(parseDecimal("13,5"), "20"), 67.5);
  assert.equal(averageToPct(parseDecimal("3.2"), "4"), 80);
  assert.equal(averageToPct(parseDecimal("4"), "5"), 80);
  assert.equal(averageToPct(parseDecimal("72"), "100"), 72);
  assert.equal(averageToPct(parseDecimal("14"), "unknown"), null);
  assert.equal(averageToPct(parseDecimal("21"), "20"), null, "hors barème");
  assert.equal(parseDecimal("abc"), null);
});

test("scores d'anglais : IELTS 6,5 accepté, 10 et 6,3 refusés ; TOEFL et Duolingo bornés", () => {
  assert.equal(isValidEnglishScore("ielts", parseDecimal("6,5")), true);
  assert.equal(isValidEnglishScore("ielts", 10), false);
  assert.equal(isValidEnglishScore("ielts", 6.3), false);
  assert.equal(isValidEnglishScore("ielts", null), false);
  assert.equal(isValidEnglishScore("toefl", 120), true);
  assert.equal(isValidEnglishScore("toefl", 121), false);
  assert.equal(isValidEnglishScore("duolingo", 9), false);
  assert.equal(isValidEnglishScore("duolingo", 110), true);
});

test("HSK et relevé bancaire", () => {
  assert.equal(hskToInt("2"), 2);
  assert.equal(hskToInt("0"), 0);
  assert.equal(hskToInt("7"), null);
  assert.deepEqual(
    ["lt2500", "2500-5000", "5000-10000", "gt10000", "unknown"].map(bankStatementUsdMax),
    [0, 2500, 5000, 10000, null],
  );
});

const messages: Messages = {
  required: "required",
  fullName: "fullName",
  whatsapp: "whatsapp",
  email: "email",
  dateOfBirth: "dateOfBirth",
  consent: "consent",
  domainsMax: "domainsMax",
  passportRequired: "passportRequired",
  passportNumber: "passportNumber",
  passportExpired: "passportExpired",
  passportTooShort: "passportTooShort",
  passportScanRequired: "passportScanRequired",
  transcriptsAlways: "transcriptsAlways",
  priceAck: "priceAck",
  transcriptsRequired: "transcriptsRequired",
  average: (max) => `average/${max}`,
  englishScore: ({ type }) => `englishScore:${type}`,
};
const degrees = fr.intake.fields.degree.options;
// Liste du 2026-12-10 : 0 Bac / BT / GCE A Level · 1 Licence / Bachelor · 2 Diplôme d'ingénieur · 3 Master.

const step2 = (over: Partial<IntakeDraft>) =>
  validateStep(1, { ...emptyDraft, currentSituation: "student", currentDegree: "none", highestDegree: degrees[1], degreeYear: "2024", averageScale: "20", averageValue: "13,5", originalDiplomas: "yes", degreeField: "Génie civil", country: "Cameroun", bacSeries: "bac-c", ...over }, messages, degrees, false);

test("étape 2 : filière obligatoire pour Licence, ingénieur, Master ; jamais pour le Bac", () => {
  assert.deepEqual(step2({}), {});
  assert.equal(step2({ degreeField: "" }).degreeField, "required");
  assert.equal(step2({ highestDegree: degrees[3], degreeField: "" }).degreeField, "required");
  assert.equal(step2({ highestDegree: degrees[2], degreeField: "" }).degreeField, "required", "ingénieur");
  assert.equal(step2({ highestDegree: degrees[0], degreeField: "" }).degreeField, undefined);
  assert.equal(step2({ highestDegree: "BTS" }).highestDegree, "required", "BTS / HND / DUT retirés de la liste");
  assert.equal(step2({ averageValue: "25" }).averageValue, "average/20");
  assert.equal(step2({ averageValue: "" }).averageValue, "average/20", "ODY-55 : moyenne obligatoire");
  assert.equal(step2({ averageUnknown: true, averageValue: "" }).averageValue, undefined);
  assert.equal(step2({ highestDegree: "Autre" }).highestDegree, "required", "ODY-55 : plus de « Autre »");
  assert.equal(step2({ currentDegree: "" }).currentDegree, "required", "ODY-55 : diplôme en cours");
});

const step3 = (over: Partial<IntakeDraft>) =>
  validateStep(2, { ...emptyDraft, highestDegree: degrees[1], targetLevel: "master", domains: ["ingenierie"], passportStatus: "valid", passportNumber: "AA1234567", passportExpiry: "2099-01-31", englishCertificate: "ielts", englishScore: "6,5", hsk: "0", bankStatement: "2500-5000", budgetBand: "1500-3000", targetIntake: "september", ...over }, messages, degrees, false);

test("étape 3 : IELTS sans score bloque, 6,5 passe, 10 est refusé ; 2 domaines maximum", () => {
  assert.deepEqual(step3({}), {});
  assert.equal(step3({ englishScore: "" }).englishScore, "englishScore:ielts");
  assert.equal(step3({ englishScore: "10" }).englishScore, "englishScore:ielts");
  assert.equal(step3({ englishCertificate: "none" }).englishLevel, "required", "niveau demandé sans certificat");
  assert.equal(step3({ englishCertificate: "studiedInEnglish", englishScore: "" }).englishLevel, undefined);
  assert.equal(step3({ domains: ["ingenierie", "sciences", "commerce"] }).domains, "domainsMax");
  assert.equal(step3({ domains: ["autre"] }).fieldOther, "required");
});

test("API : le schéma serveur accepte un dossier complet et refuse un IELTS hors bornes", () => {
  const base = {
    fullName: "Paul Kamga", whatsapp: "+237600000000", email: "paul@example.com", dateOfBirth: "2000-01-01",
    country: "Cameroun", city: "Douala", managedBy: "self", currentSituation: "student", highestDegree: degrees[1],
    degreeYear: "2024", degreeField: "Génie civil", bacSeries: "bac-d", averageValue: "13,5", averageScale: "20", originalDiplomas: "yes",
    targetLevel: "master", domains: ["ingenierie"], passportStatus: "valid", passportNumber: "aa 1234567",
    passportExpiry: "2099-01-31", englishCertificate: "ielts", englishScore: "6,5", hsk: "0", bankStatement: "5000-10000", budgetBand: "3000-5000", targetIntake: "september",
    referred: "no", consentGiven: true, submissionDurationSec: 60, startReadiness: "week", payer: "self", priceAcknowledged: true,
  };
  assert.equal(intakeSchema.safeParse(base).success, true);
  assert.equal(intakeSchema.safeParse({ ...base, englishScore: "10" }).success, false);
  assert.equal(intakeSchema.safeParse({ ...base, domains: ["a", "b"] }).success, false);
  assert.equal(intakeSchema.safeParse({ ...base, englishCertificate: "none" }).success, false, "niveau d'anglais requis");
  // ODY-55 : sans passeport la demande passe (numéro non demandé) ; série du bac exigée dès le bac.
  assert.equal(intakeSchema.safeParse({ ...base, passportStatus: "none", passportNumber: "", passportExpiry: "" }).success, true);
  assert.equal(intakeSchema.safeParse({ ...base, targetLevel: "master", highestDegree: "DUT" }).success, false, "ancien DUT → pas de Master");
  assert.equal(intakeSchema.safeParse({ ...base, targetIntake: "later" }).success, false, "plus de « Plus tard »");
  assert.equal(intakeSchema.safeParse({ ...base, averageScale: "100" }).success, false, "moyenne sur 20");
  assert.equal(intakeSchema.safeParse({ ...base, passportNumber: "" }).success, false);
  assert.equal(intakeSchema.safeParse({ ...base, passportExpiry: "2020-01-01" }).success, false, "passeport expiré");
  assert.equal(intakeSchema.safeParse({ ...base, bacSeries: "" }).success, false, "série du bac requise");
  assert.equal(intakeSchema.safeParse({ ...base, bacSeries: "bac-tech-industrial" }).success, false, "série technique à préciser");
  assert.equal(intakeSchema.safeParse({ ...base, bacSeries: "bac-tech-industrial", bacSeriesDetail: "F4" }).success, true);
  assert.equal(intakeSchema.safeParse({ ...base, country: "Sénégal", bacSeries: "foreign", bacSeriesDetail: "Bac S1" }).success, true);
  assert.equal(intakeSchema.safeParse({ ...base, country: "Sénégal", bacSeries: "foreign" }).success, false);
  assert.equal(intakeSchema.safeParse({ ...base, highestDegree: "BT (Brevet de technicien)", targetLevel: "licence", degreeField: "", bacSeries: "" }).success, true, "ancien BT : pas de série de bac");
});

test("étape 2 : série du bac obligatoire dès le bac (menu au Cameroun, texte libre ailleurs)", () => {
  assert.equal(step2({ bacSeries: "" }).bacSeries, "required");
  assert.equal(step2({ highestDegree: degrees[0], bacSeries: "" }).bacSeries, "required");
  assert.equal(step2({ highestDegree: degrees[2], bacSeries: "" }).bacSeries, "required", "ingénieur : série du bac aussi");
  assert.equal(step2({ bacSeries: "gce-science" }).bacSeriesDetail, undefined, "matières GCE facultatives");
  assert.equal(step2({ bacSeries: "bac-tech-commercial" }).bacSeriesDetail, "required");
  assert.equal(step2({ bacSeries: "other", bacSeriesDetail: "Bac F7" }).bacSeriesDetail, undefined);
  assert.equal(step2({ country: "Gabon", bacSeries: "" }).bacSeriesDetail, "required", "hors Cameroun : texte libre");
  assert.deepEqual(step2({ country: "Gabon", bacSeries: "", bacSeriesDetail: "Bac D" }), {});
});

test("étape 3 : statut du passeport obligatoire ; numéro et date d'expiration si valide ; niveau filtré", () => {
  assert.equal(step3({ passportStatus: "" }).passportStatus, "required");
  assert.deepEqual(step3({ passportStatus: "none", passportNumber: "", passportExpiry: "" }), {});
  assert.equal(step3({ highestDegree: degrees[0] }).targetLevel, "required", "Bac → pas de Master");
  assert.deepEqual(step3({ highestDegree: degrees[2] }), {}, "ingénieur → Master possible");
  assert.equal(step3({ budgetBand: "" }).budgetBand, "required");
  assert.equal(step3({ targetIntake: "later" }).targetIntake, "required");
  assert.equal(step3({ passportNumber: "" }).passportNumber, "required");
  assert.equal(step3({ passportNumber: "A1" }).passportNumber, "passportNumber");
  assert.equal(step3({ passportNumber: "aa 123 4567" }).passportNumber, undefined);
  assert.equal(step3({ passportExpiry: "" }).passportExpiry, "required");
  assert.equal(step3({ passportExpiry: "2020-05-01" }).passportExpiry, "passportExpired");
});

test("ODY-55 : rang des diplômes (nouvelle et ancienne liste) et niveaux proposés", () => {
  assert.equal(degreeRank("BT (Brevet de technicien)"), 1);
  assert.equal(degreeRank("BTS"), 2);
  assert.equal(degreeRank("BTS / HND / DUT"), 2, "ancienne liste");
  assert.equal(degreeRank("Probatoire / GCE O Level"), 0, "ancienne liste");
  assert.equal(degreeRank("Bachelor's"), 3);
  assert.deepEqual(allowedLevels("DUT"), ["language", "licence"]);
  assert.deepEqual(allowedLevels("Licence"), ["master"]);
  assert.deepEqual(allowedLevels("Master"), ["doctorat"]);
  assert.equal(budgetFcfaMax("1500-3000"), 3_000_000);
  assert.equal(budgetFcfaMax("gt5000"), null);
});

test("liste réduite (2026-12-10) : Bac / BT / GCE, Licence, Diplôme d'ingénieur, Master", () => {
  assert.equal(degreeRank("Bac / BT / GCE A Level"), 1);
  assert.equal(degreeRank("Licence / Bachelor"), 3);
  assert.equal(degreeRank("Bachelor's degree (Licence)"), 3);
  assert.equal(degreeRank("Diplôme d'ingénieur"), 4);
  assert.equal(degreeRank("Engineering degree"), 4);
  assert.equal(degreeRank("Master's degree"), 4);
  assert.equal(degreeRank("__terminale"), -1, "« en terminale » n'est pas un diplôme");
  assert.deepEqual([...allowedLevels("Diplôme d'ingénieur")], ["master", "doctorat"]);
  assert.deepEqual([...allowedLevels("Master")], ["doctorat"]);
});

// Mêmes étapes avec le formulaire strict (ODY-58) : les deux modes sont testés quelle que soit la marque.
const strictStep = (step: number, over: Partial<IntakeDraft>) =>
  validateStep(step, {
    ...emptyDraft, currentSituation: "student", currentDegree: "none", highestDegree: degrees[1], degreeYear: "2024", averageScale: "20",
    averageValue: "13,5", originalDiplomas: "yes", degreeField: "Génie civil", country: "Cameroun", bacSeries: "bac-c", transcriptsUrl: "https://x/releve.jpg",
    targetLevel: "master", domains: ["ingenierie"], passportStatus: "valid", passportNumber: "AA1234567", passportExpiry: "2099-01-31",
    passportScanUrl: "https://x/passeport.jpg", englishCertificate: "ielts", englishScore: "6,5", budgetBand: "1500-3000", targetIntake: "september", ...over,
  }, messages, degrees, true);

test("formulaire strict, étape 2 : relevés exigés même avec une moyenne", () => {
  assert.deepEqual(strictStep(1, {}), {});
  assert.equal(strictStep(1, { transcriptsUrl: "" }).transcriptsUrl, "transcriptsAlways");
  assert.equal(step2({ transcriptsUrl: "" }).transcriptsUrl, undefined, "facultatifs hors mode strict");
});

test("formulaire strict, étape 3 : passeport valide exigé, HSK et relevé bancaire non demandés", () => {
  assert.deepEqual(strictStep(2, { hsk: "", bankStatement: "" }), {});
  assert.equal(strictStep(2, { passportStatus: "none" }).passportStatus, "passportRequired");
  assert.equal(strictStep(2, { passportNumber: "" }).passportNumber, undefined, "numéro demandé à la dernière étape");
  assert.equal(step3({ hsk: "" }).hsk, "required");
  assert.equal(step3({ bankStatement: "" }).bankStatement, "required");
});

test("formulaire strict, étape 4 : numéro, date (6 mois après la rentrée), photo et projet prêt", () => {
  const e = strictStep(3, { passportNumber: "", passportExpiry: "2027-12-01", passportScanUrl: "", startReadiness: "browsing" });
  assert.equal(e.passportNumber, "required");
  assert.equal(e.passportExpiry, "passportTooShort");
  assert.equal(e.passportScanUrl, "passportScanRequired");
  assert.equal(e.startReadiness, "required");
  assert.equal(strictStep(3, { startReadiness: "week" }).passportNumber, undefined);
});
