import { test } from "node:test";
import assert from "node:assert/strict";

import { brand } from "@/brand";
import { SEND_TEMPLATES, parentReportMessage, profileForClaude, sendTemplateText } from "./templates";

const on = brand.features.offersNote;

test("note « offres du jour » : messages d'envoi du rapport, avant « OUI »", () => {
  for (const lang of ["fr", "en"] as const)
    for (const k of SEND_TEMPLATES) {
      const text = sendTemplateText(k, { prenom: "Ama", lien_rapport: "https://x/r" }, lang);
      // Ni demande d'informations, ni rapport mis à jour (offres déjà revérifiées).
      const expected = on && k !== "MSG-INFOS-MANQUANTES" && k !== "MSG-MAJ";
      assert.equal((text.match(/⚠️/g) ?? []).length, expected ? 1 : 0, `${k} ${lang}`);
      if (expected) assert.match(text, /⚠️[^\n]+\n[^\n]*« (OUI|YES) »/);
    }
});

test("note « offres du jour » : parent et consigne pour Claude, dans la langue du rapport", () => {
  const p = { code: "X", createdAt: new Date(), filledBy: "", fullName: "", whatsapp: "", country: "", city: "", age: 20, level: "", intake: "", degree: "", average: "", field: "", budget: "", scholarship: "", comment: "" };
  assert.equal(/⚠️/.test(parentReportMessage({ studentFirstName: "Ama", link: "l" })), on);
  assert.equal(/ces offres sont celles du \[date du rapport\]/.test(profileForClaude(p)), on);
  assert.equal(/these offers are those of \[report date\]/.test(profileForClaude({ ...p, language: "en" })), on);
});
