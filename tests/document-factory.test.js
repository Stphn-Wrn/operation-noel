import { test } from "node:test";
import assert from "node:assert/strict";
import { createDocumentData } from "../src/content/document-factory.js";

test("un pré-tiré devient un acteur personnage lié à son jeton, avec 2 Panache et 12 PV", () => {
  const data = createDocumentData("character", {
    key: "kevin",
    name: "Kevin",
    role: "Stagiaire gobelin",
    specialite: "Accès",
    stats: { bricole: 1, baratin: 0, baston: 2 },
    pouvoir: "Son badge ouvre presque toutes les portes.",
    secret: "Son stage dure depuis 14 ans.",
    img: "systems/operation-noel/assets/portraits/kevin.jpg"
  });

  assert.equal(data.type, "personnage");
  assert.equal(data.system.panache, 2);
  assert.deepEqual(data.system.pv, { value: 12, max: 12 });
  assert.equal(data.system.specialite, "Accès");
  assert.equal(data.img, "systems/operation-noel/assets/portraits/kevin.jpg");
  assert.equal(data.prototypeToken.texture.src, "systems/operation-noel/assets/portraits/kevin.jpg");
  assert.equal(data.system.stats.baston, 2);
  assert.equal(data.prototypeToken.actorLink, true);
  assert.equal(data.flags["operation-noel"].sourceId, "character.kevin");
});

test("un PNJ illustré utilise son portrait pour l'acteur et le jeton", () => {
  const data = createDocumentData("npc", {
    key: "t-rex",
    name: "Michel le T-Rex",
    pv: 8,
    img: "systems/operation-noel/assets/portraits/t-rex.jpg"
  });

  assert.equal(data.img, "systems/operation-noel/assets/portraits/t-rex.jpg");
  assert.equal(data.prototypeToken.texture.src, "systems/operation-noel/assets/portraits/t-rex.jpg");
  assert.equal(data.prototypeToken.disposition, -1);
});

test("un objet de soin garde son soin", () => {
  const data = createDocumentData("item", { key: "chocolat", name: "Chocolat chaud", soin: 2, effet: "+2 PV" });

  assert.equal(data.system.soin, 2);
  assert.equal(data.system.soinComplet, false);
  assert.equal(data.system.quantite, 1);
});

test("une table devient une table aléatoire d'une face par entrée", () => {
  const data = createDocumentData("table", { key: "t", name: "Cibles", entries: ["A", "B", "C"] });

  assert.equal(data.formula, "1d3");
  assert.deepEqual(data.results.map((result) => result.range), [[1, 1], [2, 2], [3, 3]]);
  assert.equal(data.results[1].description, "B");
});

test("un livret devient un journal d'une page de texte par chapitre", () => {
  const data = createDocumentData("journal", { key: "j", name: "Livret", pages: [{ name: "Pitch", html: "<p>Bonjour</p>" }] });

  assert.equal(data.pages[0].type, "text");
  assert.equal(data.pages[0].text.content, "<p>Bonjour</p>");
});

test("un journal peut être ouvert en lecture aux joueurs", () => {
  const data = createDocumentData("journal", { key: "guide", name: "Guide", ownership: { default: 2 }, pages: [] });
  const privateData = createDocumentData("journal", { key: "livret", name: "Livret", pages: [] });

  assert.deepEqual(data.ownership, { default: 2 });
  assert.equal(privateData.ownership, undefined);
});

test("un type de document inconnu est une erreur de programmation", () => {
  assert.throws(() => createDocumentData("carte-postale", {}));
});

test("une scène porte sa carte, sa grille et des jetons qui désignent leur PNJ par sa source", () => {
  const data = createDocumentData("scene", {
    key: "cantine",
    name: "Cantine démoniaque",
    img: "systems/operation-noel/assets/scenes/cantine.jpg",
    thumb: "systems/operation-noel/assets/scenes/thumbs/cantine.jpg",
    width: 2720,
    height: 1530,
    gridSize: 100,
    tokens: [{ source: "npc.buche", x: 1625, y: 675, size: 2 }]
  });

  assert.equal(data.background.src, "systems/operation-noel/assets/scenes/cantine.jpg");
  assert.equal(data.levels[0].background.src, "systems/operation-noel/assets/scenes/cantine.jpg");
  assert.equal(data.backgroundColor, "#000000");
  assert.equal(data.levels[0].background.color, "#000000");
  assert.equal(data.levels[0]._id, "defaultLevel0000");
  assert.equal(data.initialLevel, "defaultLevel0000");
  assert.equal(data.thumb, "systems/operation-noel/assets/scenes/thumbs/cantine.jpg");
  assert.equal(data.width, 2720);
  assert.equal(data.grid.size, 100);
  assert.equal(data.tokenVision, false);
  assert.equal(data.flags["operation-noel"].sourceId, "scene.cantine");
  assert.deepEqual(data.tokens, [
    { x: 1625, y: 675, width: 2, height: 2, flags: { "operation-noel": { actorSource: "npc.buche" } } }
  ]);
});

test("un PNJ avec un jeton dédié garde son portrait sur la fiche et met le jeton sur la carte", () => {
  const data = createDocumentData("npc", {
    key: "buche",
    name: "Bûche démoniaque",
    img: "systems/operation-noel/assets/portraits/buche.jpg",
    token: "systems/operation-noel/assets/tokens/buche.png"
  });

  assert.equal(data.img, "systems/operation-noel/assets/portraits/buche.jpg");
  assert.equal(data.prototypeToken.texture.src, "systems/operation-noel/assets/tokens/buche.png");
});

test("les raccourcis de dégâts d'un PNJ sont rangés dans ses flags, et absents sinon", () => {
  const buche = createDocumentData("npc", { key: "buche", name: "Bûche", pv: 30, quickDamage: [{ label: "Crème anglaise", amount: 10 }] });
  const timothe = createDocumentData("npc", { key: "timothe-rh", name: "Timothé" });

  assert.deepEqual(buche.flags["operation-noel"].quickDamage, [{ label: "Crème anglaise", amount: 10 }]);
  assert.deepEqual(buche.system.pv, { value: 30, max: 30 });
  assert.deepEqual(timothe.flags["operation-noel"].quickDamage, []);
});
