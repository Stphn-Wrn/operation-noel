import { test } from "node:test";
import assert from "node:assert/strict";
import { GRINCH_EXIGENCES, GRINCH_REPLIQUES, GRINCH_SANCTIONS } from "../src/data/grinch.js";

test("les tables du Grinch ont la taille de leur dé, sans doublon", () => {
  assert.equal(GRINCH_REPLIQUES.length, 20);
  assert.equal(GRINCH_SANCTIONS.length, 12);
  assert.equal(GRINCH_EXIGENCES.length, 12);
  for (const table of [GRINCH_REPLIQUES, GRINCH_SANCTIONS, GRINCH_EXIGENCES]) {
    assert.equal(new Set(table).size, table.length);
  }
});
