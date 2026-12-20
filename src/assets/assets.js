import { STYLE_ASSETS, createAssetSource, cssAssetProperties, relocateAsset } from "./asset-source.js";

// La source d'images active pour cette page. Locale tant que configureAssets() n'a pas tourné.
const state = { source: createAssetSource({}) };

// À l'init : The Forge est reconnu à son module (ForgeVTT) ou à son nom de domaine. Les images du CSS
// reçoivent leurs variables, que noel.css préfère à ses chemins relatifs.
export function configureAssets() {
  state.source = createAssetSource({
    hostname: globalThis.location?.hostname,
    forge: globalThis.ForgeVTT?.usingTheForge,
    version: game.system.version
  });
  const properties = cssAssetProperties(state.source, STYLE_ASSETS);
  for (const [name, value] of Object.entries(properties)) {
    document.documentElement.style.setProperty(name, value);
  }
}

export function assetSource() {
  return state.source;
}

// L'adresse à utiliser pour une image du système (chemin systems/operation-noel/assets/…).
export function assetUrl(path) {
  return relocateAsset(path, state.source);
}
