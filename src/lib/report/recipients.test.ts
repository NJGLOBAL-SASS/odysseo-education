import { test } from "node:test";
import assert from "node:assert/strict";

import { effectiveRecipients, filledByLabel, reportRecipientsFor, sendsToParent, sendsToStudent } from "./recipients";
import { parentReportMessage } from "./templates";

test("création : mineur → les deux, même si un autre choix arrive", () => {
  assert.equal(reportRecipientsFor({ minor: true, hasGuardian: true, chosen: "student" }), "both");
});

test("création : sans parent ou tuteur renseigné → l'étudiant seul", () => {
  assert.equal(reportRecipientsFor({ minor: false, hasGuardian: false, chosen: "both" }), "student");
});

test("création : majeur avec parent → choix du formulaire, « les deux » par défaut", () => {
  assert.equal(reportRecipientsFor({ minor: false, hasGuardian: true, chosen: "parent" }), "parent");
  assert.equal(reportRecipientsFor({ minor: false, hasGuardian: true, chosen: "" }), "both");
});

test("anciens dossiers : déduction depuis « Qui gère et finance »", () => {
  assert.equal(effectiveRecipients({ managedBy: "parent", guardianWhatsapp: "+237600000000", age: 24 }), "both");
  assert.equal(effectiveRecipients({ managedBy: "self", guardianWhatsapp: "+237600000000", age: 24 }), "student");
  assert.equal(effectiveRecipients({ managedBy: "parent", guardianWhatsapp: null, age: 24 }), "student");
  assert.equal(effectiveRecipients({ managedBy: "self", guardianWhatsapp: "+237600000000", age: 17, reportRecipients: "student" }), "both");
});

test("envois : message 1 à l'étudiant, message 2 au parent", () => {
  assert.equal(sendsToStudent("both"), true);
  assert.equal(sendsToParent("both"), true);
  assert.equal(sendsToParent("student"), false);
  assert.equal(sendsToStudent("parent"), false);
});

test("« Rempli par » : réponse du formulaire, sinon déduction signalée", () => {
  assert.equal(filledByLabel({ filledBy: "student", managedBy: "parent" }), "étudiant");
  assert.equal(filledByLabel({ filledBy: null, managedBy: "parent" }), "parent (déduit)");
});

test("message 2 : adressé au parent, parle de l'étudiant à la 3e personne", () => {
  const txt = parentReportMessage({ parentName: "Rachel Ebelle", studentFirstName: "Esther", link: "https://x.test/r/abc" });
  assert.match(txt, /^Bonjour Rachel 👋/);
  assert.match(txt, /profil de Esther/);
  assert.match(txt, /https:\/\/x\.test\/r\/abc/);
});
