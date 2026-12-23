import { test } from "node:test";
import assert from "node:assert/strict";
import { remainingSignals } from "../src/rules/fragment-locator.js";

test("la balise localise chaque fragment manquant, dans l'ordre de la clé", () => {
  const signals = remainingSignals({ rouge: true, bleu: false, vert: false });

  assert.deepEqual(signals.map((signal) => signal.fragment), ["bleu", "vert"]);
});

test("le fragment vert est signalé à l'intérieur de la bûche", () => {
  const [signal] = remainingSignals({ rouge: true, bleu: true, vert: false });

  assert.equal(signal.fragment, "vert");
  assert.match(signal.text, /CANTINE/);
  assert.match(signal.text, /comestible/);
});

test("la clé complète ne laisse plus rien à localiser", () => {
  assert.deepEqual(remainingSignals({ rouge: true, bleu: true, vert: true }), []);
});
