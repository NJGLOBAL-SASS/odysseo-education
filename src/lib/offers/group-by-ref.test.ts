import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { deadlineText, tuitionText } from "@/lib/matching/offer-text";
import { recommander } from "@/lib/matching/recommander";
import type { Offer, OfferCatalogue } from "@/lib/matching/types";
import { groupByRef } from "./group-by-ref";

const offres = (JSON.parse(readFileSync("data/offres/offres_2027.json", "utf8")) as OfferCatalogue).offres;
const get = (ref: string) => offres.find((o) => o.ref === ref)!;
const rows = (o: Offer, programs = o.filieres.map((f) => f.nom)) => programs.map((program) => ({ offer: o, program }));

test("18 lignes MA-28 → une seule offre avec ses 18 filières", () => {
  const g = groupByRef([...rows(get("MA-28")), ...rows(get("P-15"))]);
  assert.deepEqual(g.map((o) => [o.ref, o.filieres.length]), [["MA-28", 18], ["P-15", 5]]);
  const p = { cycle: "master" as const, domaines: [], filiere_libre: "Civil Engineering", age: 27 };
  assert.deepEqual(recommander(g, p).map((r) => [r.ref, r.filieres_correspondantes]), [["MA-28", ["Civil Engineering"]]]);
  assert.deepEqual(recommander(g, { ...p, age: 31 }), [], "31 ans : pas MA-28");
});

test("une filière désactivée par l'équipe sort de l'offre ; fiche RK sur une ligne inchangée", () => {
  const [o] = groupByRef(rows(get("P-15"), ["Animal Science"]));
  assert.deepEqual([o!.filieres.map((f) => f.nom), o!.familles], [["Animal Science"], ["agronomie-veterinaire-agroalimentaire"]]);
  const rk = get("MA-26");
  assert.equal(groupByRef([{ offer: rk, program: rk.filieres.map((f) => f.nom).join(" · ") }])[0], rk);
});

test("scolarité d'origine et date d'arrêt dans le texte du rapport", () => {
  assert.equal(tuitionText(get("B-08")), "scolarité 4 250 RMB/an après bourse (au lieu de 11 250 RMB/an)");
  assert.equal(tuitionText(get("MA-28")), "scolarité offerte (au lieu de 25 000 RMB/an)");
  assert.equal(tuitionText(get("MA-26")), null, "scolarité d'origine inconnue : rien d'inventé");
  assert.equal(deadlineText(get("P-15")), "Dossiers acceptés jusqu'au 30/03/2027. Candidatures déposées dès l'ouverture, le 30/03/2027");
  assert.equal(deadlineText(get("B-08")), "date limite 30/06/2027");
});
