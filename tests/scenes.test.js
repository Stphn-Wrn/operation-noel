import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { SCENES } from "../src/data/scenes.js";
import { NPCS } from "../src/data/npcs.js";
import { CHARACTERS } from "../src/data/characters.js";

test("l'atelier accueille le T-Rex, la cantine accueille la bûche, le garage accueille Rudolfine et les rennes en grève", () => {
  const sources = (key) => SCENES.find((scene) => scene.key === key).tokens.map((token) => token.source);

  assert.equal(SCENES.find((scene) => scene.key === "cantine").name, "Cantine");
  assert.deepEqual(sources("cantine"), ["npc.buche"]);
  assert.deepEqual(sources("atelier"), ["npc.t-rex"]);
  assert.deepEqual(sources("serveur"), ["npc.grinch"]);
  assert.ok(sources("garage").includes("character.rudolfine"));
  assert.ok(sources("garage").filter((source) => source === "npc.rennes").length >= 2);
});

test("chaque carte est livrée, et chaque jeton désigne un acteur connu, posé dans les limites de la carte", () => {
  const known = new Set([...NPCS.map((npc) => `npc.${npc.key}`), ...CHARACTERS.map((character) => `character.${character.key}`)]);

  for (const scene of SCENES) {
    assert.equal(existsSync(new URL(`../${scene.img.replace("systems/operation-noel/", "")}`, import.meta.url)), true, scene.key);
    assert.equal(existsSync(new URL(`../${scene.thumb.replace("systems/operation-noel/", "")}`, import.meta.url)), true, `${scene.key} : miniature`);
    for (const token of scene.tokens) {
      const size = (token.size ?? 1) * scene.gridSize;
      assert.equal(known.has(token.source), true, `${scene.key} : ${token.source}`);
      assert.ok(token.x >= 0 && token.x + size <= scene.width, `${scene.key} : ${token.source} x`);
      assert.ok(token.y >= 0 && token.y + size <= scene.height, `${scene.key} : ${token.source} y`);
    }
  }
});
