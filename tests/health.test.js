import { test } from "node:test";
import assert from "node:assert/strict";
import { damageSeverity, heal, recoverAfterScene, takeDamage } from "../src/rules/health.js";

test("la gravité des dégâts suit le tableau : bobo, coup sérieux, gros impact", () => {
  const cases = [
    { amount: 0, expected: null },
    { amount: 1, expected: "bobo" },
    { amount: 2, expected: "bobo" },
    { amount: 3, expected: "serieux" },
    { amount: 4, expected: "serieux" },
    { amount: 5, expected: "gros" },
    { amount: 8, expected: "gros" }
  ];

  for (const { amount, expected } of cases) {
    assert.equal(damageSeverity(amount), expected, `${amount} dégâts`);
  }
});

test("les dégâts retirent des PV sans descendre sous zéro, et zéro PV c'est KO", () => {
  const hurt = takeDamage({ value: 10, max: 10, guarded: false }, 4);
  const knocked = takeDamage({ value: 3, max: 10, guarded: false }, 6);

  assert.equal(hurt.value, 6);
  assert.equal(hurt.ko, false);
  assert.equal(knocked.value, 0);
  assert.equal(knocked.ko, true);
  assert.equal(knocked.knockedOut, true);
});

test("un personnage déjà KO ne retombe pas KO une seconde fois", () => {
  const result = takeDamage({ value: 0, max: 10, guarded: false }, 3);

  assert.equal(result.ko, true);
  assert.equal(result.knockedOut, false);
});

test("se défendre réduit de 3 les dégâts de la prochaine attaque, puis la garde tombe", () => {
  const result = takeDamage({ value: 10, max: 10, guarded: true }, 5);

  assert.equal(result.taken, 2);
  assert.equal(result.value, 8);
  assert.equal(result.guardUsed, true);
  assert.equal(result.guarded, false);
});

test("la garde absorbe entièrement une petite attaque", () => {
  const result = takeDamage({ value: 10, max: 10, guarded: true }, 2);

  assert.equal(result.taken, 0);
  assert.equal(result.value, 10);
  assert.equal(result.severity, null);
});

test("un soin rend des PV sans dépasser le maximum, et relève un personnage KO", () => {
  const capped = heal({ value: 9, max: 10 }, 4);
  const revived = heal({ value: 0, max: 10 }, 2);

  assert.equal(capped.value, 10);
  assert.equal(capped.healed, 1);
  assert.equal(revived.value, 2);
  assert.equal(revived.revived, true);
});

test("après la scène, un personnage KO récupère 3 PV ; les autres ne bougent pas", () => {
  assert.equal(recoverAfterScene({ value: 0, max: 10 }), 3);
  assert.equal(recoverAfterScene({ value: 0, max: 2 }), 2);
  assert.equal(recoverAfterScene({ value: 5, max: 10 }), 5);
});
