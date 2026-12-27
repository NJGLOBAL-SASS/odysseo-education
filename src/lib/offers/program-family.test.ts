import assert from "node:assert/strict";
import test from "node:test";

import { familleDuProgramme } from "./program-family";

test("famille déduite du nom du programme (ODY-53)", () => {
  assert.deepEqual(familleDuProgramme("Business Administration (0.5 + 4)", "bachelor"), ["economie-gestion-finance-commerce"]);
  assert.deepEqual(familleDuProgramme("International Economics and Trade", "bachelor"), ["economie-gestion-finance-commerce"]);
  assert.deepEqual(familleDuProgramme("Computer Science and Technology", "master"), ["informatique-ia-electronique-telecoms"]);
  assert.deepEqual(familleDuProgramme("Artificial Intelligence(Computer Science and Technology)（0.5+4）", "bachelor"), ["informatique-ia-electronique-telecoms"]);
  assert.deepEqual(familleDuProgramme("Pharmaceutical Science", "master"), ["pharmacie"]);
  assert.deepEqual(familleDuProgramme("Pediatrics", "phd"), ["medecine-sante"]);
  assert.deepEqual(familleDuProgramme("Civil Engineering（0.5+4）", "bachelor"), ["aeronautique-genie-civil-architecture-transports"]);
  assert.deepEqual(familleDuProgramme("Chinese Language (one year)", "langue"), ["langue-chinoise"]);
  assert.deepEqual(familleDuProgramme("Foundation Program", "preparatoire"), []);
});

import { niveauAccessible } from "../matching/profil";

test("niveau ramené à ce que permet le diplôme (ODY-53 §7)", () => {
  assert.equal(niveauAccessible("master", "BTS / HND / DUT"), "licence");
  assert.equal(niveauAccessible("doctorat", "BTS / HND / DUT"), "licence");
  assert.equal(niveauAccessible("master", "Bac / GCE A Level"), "licence");
  assert.equal(niveauAccessible("doctorat", "Licence"), "master");
  assert.equal(niveauAccessible("master", "Licence"), "master");
  assert.equal(niveauAccessible("doctorat", "Master"), "doctorat");
  assert.equal(niveauAccessible("language", "Licence"), "language");
  assert.equal(niveauAccessible("master", "Autre"), "master");
  assert.equal(niveauAccessible("master", null), "master");
});
