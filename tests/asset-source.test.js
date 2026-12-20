import { test } from "node:test";
import assert from "node:assert/strict";
import { assetChanges, createAssetSource, cssAssetProperties, relocateAsset } from "../src/assets/asset-source.js";

test("en local, les images restent servies par le système", () => {
  const source = createAssetSource({ hostname: "localhost", forge: false, version: "0.3.0" });

  assert.equal(relocateAsset("systems/operation-noel/assets/portraits/t-rex.jpg", source), "systems/operation-noel/assets/portraits/t-rex.jpg");
});

test("sur The Forge, les images viennent de GitHub, à la version installée", () => {
  const source = createAssetSource({ hostname: "lequipe.eu.forge-vtt.com", forge: false, version: "0.3.0" });

  assert.equal(
    relocateAsset("systems/operation-noel/assets/portraits/t-rex.jpg", source),
    "https://raw.githubusercontent.com/Stphn-Wrn/operation-noel/v0.3.0/assets/portraits/t-rex.jpg"
  );
});

test("le module de The Forge suffit à détecter The Forge, même sous un autre nom de domaine", () => {
  const source = createAssetSource({ hostname: "jdr.example.org", forge: true, version: "0.3.0" });

  assert.equal(relocateAsset("systems/operation-noel/assets/items/poulet.png", source), "https://raw.githubusercontent.com/Stphn-Wrn/operation-noel/v0.3.0/assets/items/poulet.png");
});

test("sans numéro de version, on garde les chemins locaux plutôt que des images d'une autre version", () => {
  const source = createAssetSource({ hostname: "lequipe.eu.forge-vtt.com", forge: true, version: "" });

  assert.equal(relocateAsset("systems/operation-noel/assets/items/poulet.png", source), "systems/operation-noel/assets/items/poulet.png");
});

test("une image GitHub d'une ancienne version passe à la nouvelle, et revient en local hors de The Forge", () => {
  const forge = createAssetSource({ hostname: "lequipe.eu.forge-vtt.com", forge: false, version: "0.4.0" });
  const local = createAssetSource({ hostname: "localhost", forge: false, version: "0.4.0" });
  const old = "https://raw.githubusercontent.com/Stphn-Wrn/operation-noel/v0.3.0/assets/scenes/garage.jpg";

  assert.equal(relocateAsset(old, forge), "https://raw.githubusercontent.com/Stphn-Wrn/operation-noel/v0.4.0/assets/scenes/garage.jpg");
  assert.equal(relocateAsset(old, local), "systems/operation-noel/assets/scenes/garage.jpg");
});

test("les images qui ne viennent pas du système ne sont jamais touchées", () => {
  const source = createAssetSource({ hostname: "lequipe.eu.forge-vtt.com", forge: true, version: "0.3.0" });

  assert.equal(relocateAsset("icons/svg/mystery-man.svg", source), "icons/svg/mystery-man.svg");
  assert.equal(relocateAsset("systems/demonlord/assets/ui/thumbnail.webp", source), "systems/demonlord/assets/ui/thumbnail.webp");
  assert.equal(relocateAsset(null, source), null);
});

test("seules les images à déplacer donnent une mise à jour", () => {
  const source = createAssetSource({ hostname: "lequipe.eu.forge-vtt.com", forge: true, version: "0.3.0" });

  const changes = assetChanges(
    {
      img: "systems/operation-noel/assets/portraits/grinch.jpg",
      "prototypeToken.texture.src": "tokens/mon-grinch-perso.png"
    },
    source
  );

  assert.deepEqual(changes, { img: "https://raw.githubusercontent.com/Stphn-Wrn/operation-noel/v0.3.0/assets/portraits/grinch.jpg" });
});

test("sur The Forge, chaque image du CSS reçoit sa variable avec l'adresse GitHub", () => {
  const source = createAssetSource({ hostname: "lequipe.eu.forge-vtt.com", forge: true, version: "0.3.0" });

  const properties = cssAssetProperties(source, ["race/obstacle-sapin.png", "background/pole-nord.jpg"]);

  assert.deepEqual(properties, {
    "--noel-asset-race-obstacle-sapin": 'url("https://raw.githubusercontent.com/Stphn-Wrn/operation-noel/v0.3.0/assets/race/obstacle-sapin.png")',
    "--noel-asset-background-pole-nord": 'url("https://raw.githubusercontent.com/Stphn-Wrn/operation-noel/v0.3.0/assets/background/pole-nord.jpg")'
  });
});

test("en local, le CSS garde ses propres chemins : aucune variable", () => {
  const source = createAssetSource({ hostname: "localhost", forge: false, version: "0.3.0" });

  assert.deepEqual(cssAssetProperties(source, ["race/obstacle-sapin.png"]), {});
});

test("chaque image de noel.css a sa variable, et la liste du système les connaît toutes", async () => {
  const { readFile } = await import("node:fs/promises");
  const { STYLE_ASSETS } = await import("../src/assets/asset-source.js");
  const css = await readFile(new URL("../styles/noel.css", import.meta.url), "utf8");

  const plainUrls = css.match(/:\s*url\("\.\.\/assets\//g) ?? [];
  const referenced = new Set([...css.matchAll(/url\("\.\.\/assets\/([^"]+)"\)/g)].map((match) => match[1]));

  assert.deepEqual(plainUrls, []);
  assert.deepEqual([...referenced].sort(), [...STYLE_ASSETS].sort());
});
