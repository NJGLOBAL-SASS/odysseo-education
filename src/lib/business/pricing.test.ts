import { test } from "node:test";
import assert from "node:assert/strict";

import { BUSINESS } from "@/brand/audy/business";
import {
  currencyFor,
  groupageEstimate,
  isAfrica,
  isVisaFree,
  money,
  onSiteQuote,
  priceIn,
  turnkeyCommission,
  usdApprox,
  visaAfricaRange,
  visaCase,
} from "./pricing";
import {
  bizConfirmMessage,
  budgetLabel,
  formatBizCode,
  isTravelPeriod,
  parseBizSource,
  showCity,
  showDestination,
  showEcomLevel,
  showMinPurchase,
  showNationality,
  showTravel,
  showVisaQuestion,
  travelLabel,
  travelMonths,
} from "./options";

const NOW = new Date("2026-12-08T10:00:00Z");

test("devise selon le pays de résidence : Afrique → FCFA, Canada → CA$, ailleurs → €", () => {
  assert.equal(currencyFor("Cameroun"), "XAF");
  assert.equal(currencyFor("Guinée"), "XAF");
  assert.equal(currencyFor("Maroc"), "XAF");
  assert.equal(currencyFor("France"), "EUR");
  assert.equal(currencyFor("Suisse"), "EUR");
  assert.equal(currencyFor("Canada"), "CAD");
  assert.equal(currencyFor(""), "XAF");
  assert.ok(isAfrica("Côte d'Ivoire") && !isAfrica("Belgique"));
});

test("grille : trois prix fixés séparément (cas « visiteur au Cameroun » : Pack Premium = 150 000 F)", () => {
  assert.equal(money(priceIn(BUSINESS.premium.price, currencyFor("Cameroun")), "XAF"), "150 000 F");
  assert.equal(money(priceIn(BUSINESS.immersion.price, "EUR"), "EUR"), "2 500 €");
  assert.equal(money(priceIn(BUSINESS.consultation.price, "CAD"), "CAD"), "139 CA$");
  assert.equal(money(BUSINESS.hongKong.from.EUR, "EUR"), "1 405 €");
});

test("devis 2027 : les lignes font le total dans chaque devise (Chine et Hong Kong)", () => {
  const C = BUSINESS.installChina;
  const H = BUSINESS.hongKong;
  for (const k of ["XAF", "EUR", "CAD"] as const) {
    assert.equal(C.lines.company[k] + C.lines.permits[k] + C.lines.fee[k], C.lines.pack[k], `pack Chine ${k}`);
    assert.equal(C.lines.pack[k] + C.lines.virtualOffice[k], C.from[k], `total Chine ${k}`);
    assert.equal(C.fee[k], C.lines.fee[k]);
    assert.equal(H.lines.company[k] + H.lines.account[k] + H.lines.fee[k], H.from[k], `pack Hong Kong ${k}`);
    assert.equal(H.fee[k], H.lines.fee[k]);
    assert.ok(C.otherCities.min[k] < C.otherCities.max[k]);
  }
  // Cahier 2027 : FCFA et euros des totaux repris tels quels.
  assert.deepEqual([C.from.XAF, C.from.EUR, H.from.XAF, H.from.EUR], [2_283_000, 3_480, 923_000, 1_405]);
  // CA$ = euros × 1,46, arrondis à 5.
  for (const t of [C.lines.company, C.lines.permits, C.lines.fee, C.lines.virtualOffice, H.lines.company, H.lines.account, H.lines.fee, H.yearly]) {
    assert.equal(t.CAD, Math.round((t.EUR * 1.46) / 5) * 5, `CA$ ${t.EUR} €`);
  }
});

test("achat clé en main : commission par tranches, minimum et taux réel (§5.6)", () => {
  assert.deepEqual(turnkeyCommission(500_000, "XAF"), { fee: 50_000, realRate: 10, belowMinimum: false });
  assert.deepEqual(turnkeyCommission(3_000_000, "XAF"), { fee: 280_000, realRate: 9.3, belowMinimum: false });
  assert.deepEqual(turnkeyCommission(5_000_000, "XAF"), { fee: 440_000, realRate: 8.8, belowMinimum: false });
  assert.deepEqual(turnkeyCommission(10_000_000, "XAF"), { fee: 740_000, realRate: 7.4, belowMinimum: false });
  assert.deepEqual(turnkeyCommission(20_000_000, "XAF"), { fee: 1_240_000, realRate: 6.2, belowMinimum: false });
  assert.deepEqual(turnkeyCommission(5_000, "EUR"), { fee: 460, realRate: 9.2, belowMinimum: false });
  assert.deepEqual(turnkeyCommission(10_000, "CAD"), { fee: 888, realRate: 8.9, belowMinimum: false });
  // Budget de 400 000 F : sous le minimum d'achat, commission minimum.
  assert.equal(turnkeyCommission(400_000, "XAF").belowMinimum, true);
  assert.equal(turnkeyCommission(400_000, "XAF").fee, 50_000);
  // Acheter plus ne coûte jamais moins cher.
  let prev = 0;
  for (let a = 500_000; a <= 30_000_000; a += 250_000) {
    const { fee } = turnkeyCommission(a, "XAF");
    assert.ok(fee >= prev, `${a}`);
    prev = fee;
  }
});

test("accompagnement sur place : nouvelle grille, total croissant de 2 à 14 jours (§5.7)", () => {
  assert.equal(onSiteQuote(1, "allIn"), null);
  assert.equal(onSiteQuote(15, "allIn"), null);
  assert.equal(onSiteQuote(9, "expenses")?.total, 1125);
  assert.equal(onSiteQuote(10, "expenses")?.total, 1150);
  const expected = { 4: [960, 600], 5: [1000, 625], 9: [1800, 1125], 10: [1850, 1150], 14: [2590, 1610] } as const;
  for (const [d, [a, e]] of Object.entries(expected)) {
    assert.equal(onSiteQuote(Number(d), "allIn")?.total, a);
    assert.equal(onSiteQuote(Number(d), "expenses")?.total, e);
  }
  for (const f of ["allIn", "expenses"] as const) {
    for (let d = 3; d <= 14; d++) assert.ok(onSiteQuote(d, f)!.total > onSiteQuote(d - 1, f)!.total, `${f} ${d}`);
  }
  assert.equal(onSiteQuote(5, "allIn")?.deposit, 500);
  // Taux $ non fourni : pas d'équivalent « env. ».
  assert.equal(usdApprox(240, "XAF"), null);
  const cfg = { ...BUSINESS, rates: { ...BUSINESS.rates, usd: { XAF: 610, EUR: 0.93, CAD: 1.38 } } } as unknown as typeof BUSINESS;
  assert.equal(usdApprox(240, "XAF", cfg), "env. 145 000 F");
  assert.equal(usdApprox(240, "EUR", cfg), "env. 225 €");
});

test("groupage Afrique : volume × tarif de la destination, sur devis ailleurs", () => {
  assert.equal(groupageEstimate(2, "douala"), 700_000);
  assert.equal(groupageEstimate(1.5, "abidjan"), 480_000);
  assert.equal(groupageEstimate(2, "paris"), null);
  assert.equal(groupageEstimate(0, "douala"), null);
});

test("visa : les trois cas de la règle du fondateur", () => {
  // Diaspora exemptée (passeport français, belge, canadien…) : pas de procédure.
  assert.equal(visaCase("France", "France", NOW), "exempt");
  assert.equal(visaCase("Canada", "Canada", NOW), "exempt");
  assert.equal(visaCase("Cameroun", "Suisse", NOW), "exempt");
  // Client résidant en Afrique, passeport soumis au visa : fourchette, devis selon le profil.
  assert.equal(visaCase("Cameroun", "Cameroun", NOW), "africa");
  assert.equal(visaCase("Gabon", "Gabon", NOW), "africa");
  // Ivoirien résidant en France : diaspora non exemptée → étude puis rapport avec le tarif.
  assert.equal(visaCase("France", "Côte d'Ivoire", NOW), "diaspora");
  assert.equal(visaCase("Canada", "Cameroun", NOW), "diaspora");
  assert.equal(visaCase("France", "", NOW), null);
  // Fin de la règle d'exemption : le passeport français redevient soumis au visa.
  assert.equal(isVisaFree("France", new Date("2029-01-02T00:00:00Z")), false);
  assert.equal(visaCase("France", "France", new Date("2029-01-02T00:00:00Z")), "diaspora");
  assert.equal(BUSINESS.visa.visaFreeCountries.length, 49);
  // Fourchette Afrique (fondateur, 08/12/2026) ; sans fourchette, rien d'affiché.
  assert.equal(visaAfricaRange(), "de 550 000 à 750 000\u00a0F");
  const cfg = { ...BUSINESS, visa: { ...BUSINESS.visa, africaRange: null } } as unknown as typeof BUSINESS;
  assert.equal(visaAfricaRange(cfg), null);
});

test("formulaire : champs conditionnels (§8)", () => {
  assert.ok(showDestination("turnkey") && showDestination("groupage") && !showDestination("premium"));
  assert.ok(showVisaQuestion("immersion") && showVisaQuestion("unsure") && !showVisaQuestion("turnkey"));
  assert.ok(showNationality("visa", "") && showNationality("on_site", "unsure") && !showNationality("on_site", "no"));
  assert.ok(showTravel("visa") && !showTravel("unsure"));
  assert.ok(showCity("install_china") && !showCity("hong_kong"));
  assert.ok(showEcomLevel("ecommerce"));
  assert.ok(showMinPurchase("turnkey", "below_min") && !showMinPurchase("premium", "below_min") && !showMinPurchase("turnkey", "b1"));
  assert.equal(budgetLabel("below_min", "EUR"), "Moins de 750 €");
  assert.equal(budgetLabel("b2", "XAF"), "2 à 5 M F");
});

test("demande : numéro BIZ, message de confirmation, période de voyage, provenance", () => {
  assert.equal(formatBizCode(7), "BIZ-007");
  assert.equal(bizConfirmMessage("BIZ-012", "premium"), "Bonjour Audy, je viens du site. Ma demande : BIZ-012, offre Pack Premium.");
  const months = travelMonths(NOW);
  assert.equal(months.length, 12);
  assert.deepEqual(months[3], { value: "2027-03", label: "mars 2027" });
  assert.ok(isTravelPeriod("2027-03") && isTravelPeriod("undecided") && !isTravelPeriod("2027-13"));
  assert.equal(travelLabel("2027-04"), "avril 2027");
  assert.equal(parseBizSource("tiktok-live"), "live");
  assert.equal(parseBizSource("fb"), "facebook");
  assert.equal(parseBizSource("instagram"), null);
});
