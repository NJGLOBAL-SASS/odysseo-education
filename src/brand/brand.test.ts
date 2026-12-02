import assert from "node:assert/strict";
import { test } from "node:test";

import { BRANDS, resolveBrandId } from "./index";
import { formatPrix, montantUsd, usdSuffix } from "./price";
import { applyBrandTokens } from "./tokens";

test("marque : odysseo par défaut, valeur inconnue → odysseo", () => {
  assert.equal(resolveBrandId(undefined), "odysseo");
  assert.equal(resolveBrandId("AUDY"), "audy");
  assert.equal(resolveBrandId("autre"), "odysseo");
});

test("prix : Odysseo en FCFA seul, Audy avec l'équivalent USD arrondi à la dizaine", () => {
  assert.equal(formatPrix(2_900_000, "fr", BRANDS.odysseo), "2 900 000 FCFA");
  assert.equal(usdSuffix(2_900_000, "fr", BRANDS.odysseo), "");
  assert.equal(montantUsd(2_900_000, BRANDS.audy), 4800);
  assert.equal(formatPrix(2_900_000, "fr", BRANDS.audy), "2 900 000 FCFA (≈ 4 800 USD)");
  assert.equal(formatPrix(2_900_000, "en", BRANDS.audy), "2,900,000 FCFA (≈ 4,800 USD)");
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
