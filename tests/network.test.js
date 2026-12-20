import { test } from "node:test";
import assert from "node:assert/strict";
import { allImages, fileAt, resolvePath } from "../src/rules/network.js";

test("un chemin relatif se résout depuis le lieu courant, sans jamais sortir de la racine", () => {
  assert.equal(resolvePath("/bureau", "../garage"), "/garage");
  assert.equal(resolvePath("/bureau", "/cantine"), "/cantine");
  assert.equal(resolvePath("/", ".."), null);
});

test("un fichier se trouve par son chemin complet", () => {
  assert.match(fileAt("/", "/garage/preavis_greve.txt").lines.join("\n"), /grève/i);
  assert.equal(fileAt("/", "/garage/inexistant.txt"), null);
});

test("chaque image du réseau a un identifiant unique et un fichier", () => {
  const images = allImages();

  assert.equal(new Set(images.map((image) => image.id)).size, images.length);
  assert.ok(images.every((image) => /^assets\/network\//.test(image.src)));
});
