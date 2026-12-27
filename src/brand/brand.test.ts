import assert from "node:assert/strict";
import { test } from "node:test";

import { BRANDS } from "./all";
import { resolveBrandId } from "./index";
import { formatPrix, montantEquivalent, equivSuffix } from "./price";
import { applyBrandTokens } from "./tokens";

test("marque : odysseo par défaut, valeur inconnue → odysseo", () => {
  assert.equal(resolveBrandId(undefined), "odysseo");
  assert.equal(resolveBrandId("AUDY"), "audy");
  assert.equal(resolveBrandId("autre"), "odysseo");
});

test("prix : Odysseo en FCFA seul, Audy avec l'équivalent en euros arrondi à la dizaine", () => {
  assert.equal(formatPrix(2_900_000, "fr", BRANDS.odysseo), "2 900 000 FCFA");
  assert.equal(equivSuffix(2_900_000, "fr", BRANDS.odysseo), "");
  assert.equal(montantEquivalent(2_900_000, BRANDS.audy), 4420);
  assert.equal(formatPrix(2_900_000, "fr", BRANDS.audy), "2\u00A0900\u00A0000 FCFA (≈ 4\u00A0420\u00A0€)");
  assert.equal(formatPrix(2_900_000, "en", BRANDS.audy), "2,900,000 FCFA (≈ €4,420)");
});

test("jetons de marque dans les textes", () => {
  const t = "Votre rapport {brand} · {brandName} · {prenom}";
  assert.equal(applyBrandTokens(t, BRANDS.odysseo), "Votre rapport Odysseo · Odysseo Education · {prenom}");
  assert.equal(applyBrandTokens(t, BRANDS.audy), "Votre rapport Audy · Audy Consulting · {prenom}");
});

test("Audy : pas de partenaires, aucune valeur Odysseo dans la configuration", () => {
  assert.equal(BRANDS.audy.features.partners, false);
  assert.equal(BRANDS.odysseo.features.partners, true);
  assert.doesNotMatch(JSON.stringify(BRANDS.audy), /odysseo|8613179468571/i);
});

test("rapport PDF : équivalent en euros ajouté après les montants FCFA (Audy seulement)", async () => {
  const { addEquivToText } = await import("./price");
  const t = "Ouverture : **200 000 FCFA**, total 2 900 000 FCFA.";
  assert.equal(addEquivToText(t, BRANDS.odysseo), t);
  assert.equal(addEquivToText(t, BRANDS.audy), "Ouverture : **200 000 FCFA** (≈ 300\u00A0€), total 2 900 000 FCFA (≈ 4\u00A0420\u00A0€).");
});
