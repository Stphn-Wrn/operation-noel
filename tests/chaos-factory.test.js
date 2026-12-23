import { test } from "node:test";
import assert from "node:assert/strict";
import { createChaosEvent } from "../src/rules/chaos-factory.js";

test("une catastrophe correspond à la face du d20", () => {
  const event = createChaosEvent("catastrophe", { roll: 20 });

  assert.equal(event.kind, "catastrophe");
  assert.match(event.text, /raclette/);
});

test("une complication correspond à la face du d20, et rien hors du dé", () => {
  const first = createChaosEvent("complication", { roll: 1 });
  const none = createChaosEvent("complication", { roll: 21 });

  assert.equal(first.kind, "complication");
  assert.equal(first.roll, 1);
  assert.match(first.text, /formulaire/);
  assert.equal(none, null);
});

test("un cadeau combine une cible et une contrainte tirées au hasard", () => {
  const event = createChaosEvent("gift", { random: () => 0 });

  assert.equal(event.target, "Un enfant qui déteste Noël");
  assert.equal(event.constraint, "Le cadeau doit être inutile.");
});

test("le dernier tirage possible reste dans les listes", () => {
  const event = createChaosEvent("gift", { random: () => 0.9999 });

  assert.equal(event.target, "Un extraterrestre allergique au plastique");
});

test("un indice est celui de la scène, dans l'ordre, et rien après le dernier", () => {
  const first = createChaosEvent("hint", { sceneId: "bureau", index: 0 });
  const none = createChaosEvent("hint", { sceneId: "bureau", index: 99 });

  assert.match(first.text, /chevaux/);
  assert.equal(first.speaker, "Timothé (RH)");
  assert.equal(none, null);
});

test("un type d'événement inconnu ne produit rien", () => {
  assert.equal(createChaosEvent("meteor", {}), null);
});
