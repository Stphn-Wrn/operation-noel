import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { CHARACTERS } from "../src/data/characters.js";

test("les sept pré-tirés suivent le récapitulatif du MJ", () => {
  const recap = {
    gribouille: { stats: { bricole: 2, baratin: 0, baston: 1 }, specialite: "Pyromanie" },
    rudolfine: { stats: { bricole: 0, baratin: 2, baston: 1 }, specialite: "Pilotage" },
    bernard: { stats: { bricole: 1, baratin: 2, baston: 0 }, specialite: "Administration" },
    kevin: { stats: { bricole: 1, baratin: 0, baston: 2 }, specialite: "Accès" },
    "jean-neige": { stats: { bricole: 0, baratin: 1, baston: 2 }, specialite: "Résistance" },
    ginette: { stats: { bricole: 2, baratin: 1, baston: 0 }, specialite: "Invention" },
    "maitre-grelot": { stats: { bricole: 0, baratin: 2, baston: 1 }, specialite: "Droit" }
  };

  const actual = Object.fromEntries(CHARACTERS.map(({ key, stats, specialite }) => [key, { stats, specialite }]));

  assert.deepEqual(actual, recap);
});

test("chaque pré-tiré a un portrait présent dans le système", () => {
  for (const character of CHARACTERS) {
    const relative = character.img.replace("systems/operation-noel/", "");
    assert.ok(existsSync(new URL(`../${relative}`, import.meta.url)), `portrait manquant : ${relative}`);
  }
});
