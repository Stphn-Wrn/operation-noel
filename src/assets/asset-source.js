import { SYSTEM_ID } from "../constants.js";

// D'où viennent les images du système. En temps normal, Foundry les sert depuis le dossier du système.
// Sur The Forge, un système installé depuis un manifeste hors Bazaar n'a pas ses images servies
// (« Cannot GET /systems/operation-noel/assets/… ») : elles sont alors lues sur GitHub, au tag de la version
// installée, pour toujours correspondre au code. Pur : testé sous Node.

export const ASSET_REPOSITORY = "https://raw.githubusercontent.com/Stphn-Wrn/operation-noel";

const LOCAL_PREFIX = `systems/${SYSTEM_ID}/assets/`;
const REMOTE_PATTERN = /^https:\/\/raw\.githubusercontent\.com\/Stphn-Wrn\/operation-noel\/[^/]+\/assets\//;
const FORGE_DOMAIN = ".forge-vtt.com";

// Les images utilisées par noel.css, relatives à assets/. Chacune a sa variable CSS (voir cssPropertyName).
export const STYLE_ASSETS = [
  "background/pole-nord.jpg",
  "race/atelier.jpg",
  "race/foret.jpg",
  "race/tempete.jpg",
  "race/traineau.png",
  "race/obstacle-sapin.png",
  "race/obstacle-bonhomme.png",
  "race/obstacle-inspecteur.png",
  "race/obstacle-travaux.png",
  "race/pilote-renes.png",
  "race/moteur.png",
  "race/renne-calme.png",
  "race/renne-boude.png",
  "race/cargaison.png",
  "race/cadeau-glisse.png",
  "race/boussole-cadran.png",
  "race/boussole-aiguille.png",
  "race/tour-controle.png"
];

class LocalAssetSource {
  get remote() {
    return false;
  }

  url(relativePath) {
    return `${LOCAL_PREFIX}${relativePath}`;
  }
}

class GitHubAssetSource {
  constructor(version) {
    this.base = `${ASSET_REPOSITORY}/v${version}/assets/`;
  }

  get remote() {
    return true;
  }

  url(relativePath) {
    return `${this.base}${relativePath}`;
  }
}

function runsOnTheForge({ hostname, forge }) {
  if (forge === true) {
    return true;
  }
  return typeof hostname === "string" && hostname.endsWith(FORGE_DOMAIN);
}

// Fabrique : GitHub sur The Forge, si l'on connaît la version installée ; le dossier du système sinon.
export function createAssetSource({ hostname, forge, version }) {
  if (runsOnTheForge({ hostname, forge }) && version) {
    return new GitHubAssetSource(version);
  }
  return new LocalAssetSource();
}

// Le chemin relatif à assets/ d'une image du système, qu'elle soit locale ou déjà sur GitHub ; null sinon.
function assetRelativePath(path) {
  if (typeof path !== "string") {
    return null;
  }
  if (path.startsWith(LOCAL_PREFIX)) {
    return path.slice(LOCAL_PREFIX.length);
  }
  const remote = path.match(REMOTE_PATTERN);
  if (remote) {
    return path.slice(remote[0].length);
  }
  return null;
}

// Résolveur : une image du système prend l'adresse de la source active. Toute autre image est rendue telle quelle.
export function relocateAsset(path, source) {
  const relativePath = assetRelativePath(path);
  if (relativePath === null) {
    return path;
  }
  return source.url(relativePath);
}

// Les champs d'un document (chemin Foundry → image) qui doivent changer de source, prêts pour update().
export function assetChanges(fields, source) {
  const changes = {};
  for (const [field, path] of Object.entries(fields)) {
    const relocated = relocateAsset(path, source);
    if (relocated !== path) {
      changes[field] = relocated;
    }
  }
  return changes;
}

export function cssPropertyName(relativePath) {
  const withoutExtension = relativePath.replace(/\.[^.]+$/, "");
  return `--noel-asset-${withoutExtension.replaceAll("/", "-")}`;
}

// Les variables CSS qui remplacent les url() relatives de noel.css. En local, aucune : le CSS garde ses chemins.
export function cssAssetProperties(source, relativePaths) {
  const properties = {};
  if (!source.remote) {
    return properties;
  }
  for (const relativePath of relativePaths) {
    properties[cssPropertyName(relativePath)] = `url("${source.url(relativePath)}")`;
  }
  return properties;
}
