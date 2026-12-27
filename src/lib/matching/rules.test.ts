import { test } from "node:test";
import assert from "node:assert/strict";

import { clearlyBetter, filterPool, indicativeBlock, intakeNotYetOpen, pickToDrop, referenceIntakes } from "./rules";
import type { Offer } from "./types";

const offer = (ref: string, over: Partial<Offer> = {}): Offer =>
  ({ ref, rentree: "2027-09", date_limite: "2027-06-30", arguments: [], cout_annuel_rmb: 20_000, ...over }) as Offer;
const today = new Date("2027-01-10T12:00:00");

test("ODY-55 §6 : rentrée demandée seulement", () => {
  const pool = [offer("A"), offer("B", { rentree: "2027-03" })];
  assert.deepEqual(filterPool(pool, { targetIntake: "march" }, today).map((o) => o.ref), ["B"]);
  assert.deepEqual(filterPool(pool, { targetIntake: "march2028" }, today), [], "aucune offre Mars 2028");
  assert.equal(filterPool(pool, { targetIntake: "later" }, today).length, 2, "ancien dossier : pas de filtre");
});

test("ODY-55 §6 : sans passeport, pas d'offre qui ferme dans moins de 10 jours", () => {
  const pool = [offer("A", { date_limite: "2027-01-15" }), offer("B")];
  assert.deepEqual(filterPool(pool, { passportStatus: "none" }, today).map((o) => o.ref), ["B"]);
  assert.equal(filterPool(pool, { passportStatus: "valid" }, today).length, 2);
});

test("ODY-55 §6 : coût au-delà du budget + 20 % exclu", () => {
  const pool = [offer("A", { cout_annuel_rmb: 35_000 }), offer("B", { cout_annuel_rmb: 37_000 })];
  // 3 000 000 FCFA × 1,2 = 3 600 000 : 3 500 000 passe, 3 700 000 non.
  assert.deepEqual(filterPool(pool, { budgetFcfaMax: 3_000_000 }, today).map((o) => o.ref), ["A"]);
  assert.equal(filterPool(pool, { budgetFcfaMax: null }, today).length, 2, "tranche sans plafond");
});

test("ODY-55 §6 : une université par rapport ; sécurité jamais de premier rang ni hors budget", () => {
  const offers = new Map([
    ["A", offer("A")],
    ["B", offer("B", { arguments: ["Université de premier rang en Chine"] })],
    ["C", offer("C", { cout_annuel_rmb: 33_000 })],
  ]);
  const get = (r: string) => offers.get(r);
  const uni = (r: string) => (r === "D" ? "u-A" : `u-${r}`);
  assert.equal(pickToDrop([{ ref: "A", role: "ambitieuse" }, { ref: "D", role: "cible" }], get, uni, null), "D");
  assert.equal(pickToDrop([{ ref: "A", role: "ambitieuse" }, { ref: "B", role: "securite" }], get, uni, null), "B");
  assert.equal(pickToDrop([{ ref: "B", role: "ambitieuse" }, { ref: "A", role: "securite" }], get, uni, null), null);
  assert.equal(pickToDrop([{ ref: "C", role: "securite" }], get, uni, 3_000_000), "C", "3,3 M > 3 M");
});

test("ODY-56 : autre rentrée gardée seulement si nettement meilleure (au plus 2)", () => {
  const main = [offer("M1", { cout_annuel_rmb: 20_000 }), offer("M2", { cout_annuel_rmb: 15_000 })];
  const alts = [
    offer("A1", { scolarite_offerte_garantie: true }),
    offer("A2", { cout_annuel_rmb: 10_500 }), // 30 % de moins que 15 000 → gardée
    offer("A3", { cout_annuel_rmb: 11_000 }), // seulement 27 % de moins → écartée
    offer("A4", { scolarite_offerte_garantie: true }),
  ];
  assert.deepEqual(clearlyBetter(main, alts).map((o) => o.ref), ["A1", "A2"]);
  // Une offre principale déjà gratuite : la gratuité seule ne suffit plus.
  const freeMain = [offer("M3", { scolarite_offerte_garantie: true, cout_annuel_rmb: 0 })];
  assert.deepEqual(clearlyBetter(freeMain, alts).map((o) => o.ref), []);
});

test("rentrée future : pas encore ouverte, exemples de la même saison d'abord", () => {
  assert.equal(intakeNotYetOpen("2027-03", today), false, "mars 2027 est en cours de fermeture");
  assert.equal(intakeNotYetOpen("2027-09", today), true);
  assert.equal(intakeNotYetOpen("2028-03", today), true);
  assert.deepEqual(referenceIntakes("2028-03", ["2027-09", "2027-03", "2027-09"]), ["2027-03", "2027-09"]);
  assert.deepEqual(referenceIntakes("2027-09", ["2027-09", "2027-03"]), ["2027-03"]);
  assert.match(indicativeBlock("2028-03", "2027-03").text, /rentrée mars 2027, montrées à titre indicatif/);
});
