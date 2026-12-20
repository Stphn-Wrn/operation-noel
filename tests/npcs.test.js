import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { NPCS } from "../src/data/npcs.js";

test("chaque adversaire a sa propre Défense, du sbire au boss final", () => {
  const defense = (key) => NPCS.find((npc) => npc.key === key).defense;

  assert.equal(defense("lutin-comptable"), 10);
  assert.equal(defense("buche"), 12);
  assert.equal(defense("grinch"), 14);
});

test("les jetons dédiés des PNJ sont livrés", () => {
  for (const npc of NPCS.filter((candidate) => candidate.token)) {
    assert.equal(existsSync(new URL(`../${npc.token.replace("systems/operation-noel/", "")}`, import.meta.url)), true, npc.key);
  }
  assert.equal(NPCS.find((npc) => npc.key === "buche").token, "systems/operation-noel/assets/tokens/buche.png");
  assert.equal(NPCS.find((npc) => npc.key === "grinch").token, "systems/operation-noel/assets/tokens/grinch.png");
});

test("les boss tiennent face à une table de 7 : la bûche 30 PV, le Grinch 40 PV", () => {
  const npc = (key) => NPCS.find((candidate) => candidate.key === key);

  assert.equal(npc("buche").pv, 30);
  assert.equal(npc("grinch").pv, 40);
  assert.deepEqual(npc("buche").quickDamage, [
    { label: "Crème anglaise", amount: 10 },
    { label: "Chant de Noël", amount: 3 }
  ]);
  assert.deepEqual(npc("grinch").quickDamage.map((entry) => entry.amount), [8, 12, 15]);
});
