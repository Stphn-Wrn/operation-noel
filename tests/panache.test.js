import { test } from "node:test";
import assert from "node:assert/strict";
import { gainPanache, spendPanache } from "../src/rules/panache.js";

test("dépenser du Panache le retire de la réserve", () => {
  assert.deepEqual(spendPanache(2, 1), { ok: true, remaining: 1 });
});

test("on ne dépense pas plus de Panache qu'on n'en a", () => {
  assert.deepEqual(spendPanache(1, 2), { ok: false, remaining: 1 });
});

test("dépenser zéro point ne coûte rien", () => {
  assert.deepEqual(spendPanache(0, 0), { ok: true, remaining: 0 });
});

test("le Panache regagné s'ajoute, et ne descend jamais sous zéro", () => {
  assert.equal(gainPanache(2, 1), 3);
  assert.equal(gainPanache(0, -1), 0);
});
