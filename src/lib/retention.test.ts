import { test } from "node:test";
import assert from "node:assert/strict";

import { DRAFT_RETENTION_DAYS, draftRetentionLimit, prospectRetentionLimit } from "./retention";
import { isClientFormEvent } from "./form-counters";

test("O4 : brouillons effacés après 60 jours, prospects après 12 mois", () => {
  const now = new Date("2027-03-01T07:00:00Z");
  assert.equal(DRAFT_RETENTION_DAYS, 60);
  assert.equal(draftRetentionLimit(now).toISOString(), "2026-12-31T07:00:00.000Z");
  assert.equal(prospectRetentionLimit(now).toISOString(), "2026-03-01T07:00:00.000Z");
});

test("O5 : le navigateur ne peut compter que les ouvertures et les étapes", () => {
  assert.equal(isClientFormEvent("open"), true);
  assert.equal(isClientFormEvent("step3"), true);
  assert.equal(isClientFormEvent("sent"), false);
  assert.equal(isClientFormEvent("x'); DROP TABLE"), false);
});
