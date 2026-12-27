import { test } from "node:test";
import assert from "node:assert/strict";

import { reportLanguageOf } from "./language";
import { reminderMessage } from "./reminders";
import { SEND_TEMPLATES, sendTemplateText, parentReportMessage } from "./templates";
import fr from "../../../config/messages_relance.json";
import en from "../../../config/messages_relance.en.json";

test("ODY-59 : langue choisie, sinon langue du formulaire", () => {
  assert.equal(reportLanguageOf({ reportLanguage: "en", locale: "fr" }), "en");
  assert.equal(reportLanguageOf({ reportLanguage: null, locale: "en" }), "en");
  assert.equal(reportLanguageOf({ reportLanguage: null, locale: null }), "fr");
});

test("ODY-59 : mêmes modèles de relance en anglais", () => {
  assert.deepEqual(Object.keys(en).sort(), Object.keys(fr).sort());
});

test("ODY-59 : messages d'envoi en anglais", () => {
  for (const k of SEND_TEMPLATES) {
    const text = sendTemplateText(k, { prenom: "Ama", lien_rapport: "https://x/r" }, "en");
    assert.match(text, /^Hello Ama/);
    assert.doesNotMatch(text, /\{prenom\}/);
  }
  assert.match(parentReportMessage({ parentName: "Kofi Mensah", studentFirstName: "Ama", link: null, lang: "en" }), /^Hello Kofi/);
});

test("ODY-59 : relance 3 en anglais, date limite qui n'est pas demain", () => {
  const now = new Date("2026-12-07T10:00:00Z");
  const text = reminderMessage(3, {
    read: true, cas: "standard", parent: false, lang: "en", now,
    validUntil: new Date("2026-12-12T10:00:00Z"),
    vars: { prenom: "Ama", lien_rapport: null },
  });
  assert.match(text, /expires on 12\/12\/2026/);
  assert.doesNotMatch(text, /Bonjour/);
});
