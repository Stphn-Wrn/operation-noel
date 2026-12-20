import { test } from "node:test";
import assert from "node:assert/strict";
import { rescueAttack, resolveAttack, resolveTest, rescue, testFormula } from "../src/rules/test-resolver.js";

test("les bandes de résultat suivent le livret : 8, 14, 19 et au-delà", () => {
  const cases = [
    { total: -3, expected: "catastrophe" },
    { total: 8, expected: "catastrophe" },
    { total: 9, expected: "complication" },
    { total: 14, expected: "complication" },
    { total: 15, expected: "success" },
    { total: 19, expected: "success" },
    { total: 20, expected: "spectacular" },
    { total: 31, expected: "spectacular" }
  ];

  for (const { total, expected } of cases) {
    assert.equal(resolveTest(total).id, expected, `total ${total}`);
  }
});

test("seul un échec catastrophique déclenche la table des catastrophes", () => {
  assert.equal(resolveTest(4).catastrophe, true);
  assert.equal(resolveTest(12).catastrophe, false);
});

test("le Panache transforme un échec en réussite avec complication, et rien d'autre", () => {
  assert.equal(rescue("catastrophe"), "complication");
  assert.equal(rescue("complication"), null);
  assert.equal(rescue("spectacular"), null);
});

test("chaque point de Panache dépensé ajoute +5 au jet", () => {
  const result = testFormula({ stat: 2, panache: 2 });

  assert.equal(result.formula, "1d20 + @stat + @panache");
  assert.deepEqual(result.data, { stat: 2, panache: 10 });
});

test("sans Panache dépensé, la formule ne garde que la caractéristique", () => {
  const result = testFormula({ stat: -1, panache: 0 });

  assert.equal(result.formula, "1d20 + @stat");
  assert.deepEqual(result.data, { stat: -1 });
});

test("une attaque touche à 12 ou plus et fait 1d6", () => {
  const hit = resolveAttack(12, { mode: "normal" });
  const miss = resolveAttack(11, { mode: "normal" });

  assert.equal(hit.hit, true);
  assert.equal(hit.damage, "1d6");
  assert.equal(miss.hit, false);
  assert.equal(miss.damage, null);
  assert.equal(miss.complication, false);
});

test("une attaque spectaculaire fait 1d6 + 2, mais rater entraîne une complication", () => {
  const hit = resolveAttack(15, { mode: "spectacular" });
  const miss = resolveAttack(9, { mode: "spectacular" });

  assert.equal(hit.damage, "1d6 + 2");
  assert.equal(miss.complication, true);
});

test("la Défense d'un PNJ ciblé remplace le seuil de 12", () => {
  assert.equal(resolveAttack(13, { mode: "normal", defense: 14 }).hit, false);
  assert.equal(resolveAttack(13, { mode: "normal", defense: 0 }).hit, true);
});

test("le Panache transforme une attaque ratée en touche avec complication", () => {
  const rescued = rescueAttack(resolveAttack(5, { mode: "spectacular" }));

  assert.equal(rescued.hit, true);
  assert.equal(rescued.damage, "1d6 + 2");
  assert.equal(rescued.complication, true);
  assert.equal(rescueAttack(resolveAttack(15, { mode: "normal" })), null);
});
