import { test } from "node:test";
import assert from "node:assert/strict";

import { BUSINESS } from "@/brand/audy/business";
import { fcfa, fcfaEquivalents, maybeVisaFree, onSiteQuote, turnkeyCommission, usdToFcfa } from "./pricing";
import { bizConfirmMessage, formatBizCode, isTravelPeriod, parseBizSource, travelLabel, travelMonths, visaWhatsappMessage } from "./options";

test("accompagnement sur place : paliers, minimum 2 jours, sur devis au-delà de 14", () => {
  assert.equal(onSiteQuote(1, "allIn"), null);
  assert.deepEqual(onSiteQuote(2, "allIn"), { perDay: 240, total: 480, deposit: 240 });
  assert.deepEqual(onSiteQuote(4, "expenses"), { perDay: 150, total: 600, deposit: 300 });
  // Cas 1 : commerçante camerounaise, voyage de 5 jours.
  assert.deepEqual(onSiteQuote(5, "allIn"), { perDay: 200, total: 1000, deposit: 500 });
  assert.equal(onSiteQuote(9, "expenses")?.total, 1080);
  // Cas 2 : entrepreneuse en France, 10 jours (exemple de la spécification).
  assert.equal(onSiteQuote(10, "allIn")?.total, 1800);
  assert.equal(onSiteQuote(10, "expenses")?.total, 1000);
  assert.equal(onSiteQuote(14, "allIn")?.total, 2520);
  assert.equal(onSiteQuote(15, "allIn"), null);
  assert.equal(onSiteQuote(2.5, "allIn"), null);
});

test("achat clé en main : 10 / 9 / 8 %, minimum 50 000 FCFA, négociable au-delà de 10 M", () => {
  assert.deepEqual(turnkeyCommission(300_000), { percent: 10, fee: 50_000 }); // minimum
  assert.deepEqual(turnkeyCommission(1_500_000), { percent: 10, fee: 150_000 });
  // Cas 1 : budget de 2 M FCFA → palier « 2 à 5 M ».
  assert.deepEqual(turnkeyCommission(2_000_000), { percent: 9, fee: 180_000 });
  assert.deepEqual(turnkeyCommission(5_000_000), { percent: 9, fee: 450_000 });
  assert.deepEqual(turnkeyCommission(8_000_000), { percent: 8, fee: 640_000 });
  assert.deepEqual(turnkeyCommission(10_000_000), { percent: 8, fee: 800_000 });
  assert.equal(turnkeyCommission(10_000_001), null);
});

test("prix affichés : FCFA, équivalent en euros, rien en $ tant que le taux n'est pas confirmé", () => {
  assert.equal(fcfa(50_000), "50 000 FCFA");
  assert.equal(fcfaEquivalents(BUSINESS.consultation.fcfa), "environ 76 €");
  assert.equal(fcfaEquivalents(BUSINESS.premium.fcfa), "environ 152 €");
  assert.equal(fcfaEquivalents(BUSINESS.productSearch.fcfa), "environ 46 €");
  assert.equal(BUSINESS.rates.usdFcfa, null);
  assert.equal(usdToFcfa(240), null);
  const withUsd = { ...BUSINESS, rates: { ...BUSINESS.rates, usdFcfa: 600 } };
  assert.equal(fcfaEquivalents(60_000, withUsd as typeof BUSINESS), "environ 91 € · 100 $");
  // Visa : prix en euros fixé, jamais recalculé (750 000 / 655,957 ≈ 1 143 €, mais on affiche 1 200 €).
  assert.equal(BUSINESS.visa.eur, 1200);
});

test("visa : pays exemptés tenus par l'équipe (liste vide au départ), message WhatsApp", () => {
  assert.equal(maybeVisaFree("Cameroun"), false);
  const cfg = { ...BUSINESS, visa: { ...BUSINESS.visa, visaFreeCountries: ["Singapour"] } };
  assert.equal(maybeVisaFree("singapour", cfg as typeof BUSINESS), true);
  assert.equal(maybeVisaFree("", cfg as typeof BUSINESS), false);
  // Cas 4 : client qui demande seulement le visa d'affaires.
  assert.equal(visaWhatsappMessage(" Gabon "), "Bonjour Audy, je souhaite un visa d'affaires pour la Chine. Mon pays : Gabon.");
});

test("demande : numéro BIZ, message de confirmation, période de voyage, provenance", () => {
  assert.equal(formatBizCode(7), "BIZ-007");
  assert.equal(formatBizCode(1234), "BIZ-1234");
  // Cas 3 : client sans voyage, Recherche de produits.
  assert.equal(
    bizConfirmMessage("BIZ-012", "product_search"),
    "Bonjour Audy, je viens du site. Ma demande : BIZ-012, formule Recherche de produits.",
  );
  const months = travelMonths(new Date("2026-12-08T10:00:00Z"));
  assert.equal(months.length, 12);
  assert.deepEqual(months[0], { value: "2026-12", label: "décembre 2026" });
  assert.deepEqual(months[3], { value: "2027-03", label: "mars 2027" });
  assert.ok(isTravelPeriod("2027-03") && isTravelPeriod("remote") && isTravelPeriod("undecided"));
  assert.ok(!isTravelPeriod("2027-13") && !isTravelPeriod("demain"));
  assert.equal(travelLabel("remote"), "Achat à distance, sans voyage");
  assert.equal(travelLabel("2027-04"), "avril 2027");
  assert.equal(parseBizSource("bio"), "bio");
  assert.equal(parseBizSource("tiktok-live"), "live");
  assert.equal(parseBizSource("WA"), "whatsapp");
  assert.equal(parseBizSource("facebook"), null);
});
