import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { ITEMS } from "../src/data/items.js";

test("chaque objet a son icône, livrée avec le système", () => {
  for (const item of ITEMS) {
    assert.ok(item.img, item.key);
    assert.equal(existsSync(new URL(`../${item.img.replace("systems/operation-noel/", "")}`, import.meta.url)), true, item.key);
  }
});

test("la crème anglaise fait 10 dégâts, comme le bouton de la bûche", () => {
  assert.equal(ITEMS.find((item) => item.key === "creme").degats, "10");
});
