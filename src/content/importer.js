import { SYSTEM_ID, t } from "../constants.js";
import { CHARACTERS } from "../data/characters.js";
import { NPCS } from "../data/npcs.js";
import { ITEMS } from "../data/items.js";
import { CATASTROPHES } from "../data/catastrophes.js";
import { COMPLICATIONS } from "../data/complications.js";
import { GIFT_CONSTRAINTS, GIFT_TARGETS } from "../data/gifts.js";
import { GRINCH_EXIGENCES, GRINCH_REPLIQUES, GRINCH_SANCTIONS } from "../data/grinch.js";
import { HANDBOOK } from "../data/handbook.js";
import { PLAYER_GUIDE, PLAYER_GUIDE_KEY } from "../data/player-guide.js";
import { SCENES } from "../data/scenes.js";
import { createDocumentData, quickDamageOf } from "./document-factory.js";
import { assetSource, assetUrl } from "../assets/assets.js";
import { assetChanges } from "../assets/asset-source.js";

const FOLDER_NAME = "Opération Noël";
const FOLDER_COLOR = "#9b1c1c";

// Les images d'une définition (portrait, jeton, carte, miniature) prennent l'adresse de la source active :
// le dossier du système, ou GitHub sur The Forge.
const IMAGE_FIELDS = ["img", "token", "thumb"];

function withAssets(definitions) {
  return definitions.map((definition) => {
    const resolved = { ...definition };
    for (const field of IMAGE_FIELDS.filter((candidate) => definition[candidate])) {
      resolved[field] = assetUrl(definition[field]);
    }
    return resolved;
  });
}

// Tout ce que le one-shot installe dans le monde : type de document Foundry, fabrique, définitions
// et, au besoin, un sous-dossier du dossier « Opération Noël ».
function contentPlan() {
  return [
    { documentName: "Actor", kind: "character", definitions: withAssets(CHARACTERS), subfolder: "Personnages joueurs" },
    { documentName: "Actor", kind: "npc", definitions: withAssets(NPCS), tokenArt: true, stats: true },
    { documentName: "Item", kind: "item", definitions: withAssets(ITEMS), refreshItems: true },
    {
      documentName: "RollTable",
      kind: "table",
      definitions: [
        { key: "catastrophes", name: "Catastrophes (D20)", entries: CATASTROPHES },
        { key: "complications", name: "Complications (D20)", entries: COMPLICATIONS },
        { key: "gift-targets", name: "Cadeau — cibles", entries: GIFT_TARGETS },
        { key: "gift-constraints", name: "Cadeau — contraintes", entries: GIFT_CONSTRAINTS },
        { key: "grinch-repliques", name: "Grinch — répliques (D20)", entries: GRINCH_REPLIQUES },
        { key: "grinch-sanctions", name: "Grinch — sanctions (D12)", entries: GRINCH_SANCTIONS },
        { key: "grinch-exigences", name: "Grinch — exigences (D12)", entries: GRINCH_EXIGENCES }
      ]
    },
    { documentName: "JournalEntry", kind: "journal", definitions: [PLAYER_GUIDE, HANDBOOK], refresh: true },
    // Après les acteurs : les jetons des scènes se relient aux PNJ installés juste avant.
    { documentName: "Scene", kind: "scene", definitions: withAssets(SCENES), thumbs: true }
  ];
}

async function findOrCreateFolder(documentName, name, parent) {
  const parentId = parent?.id ?? null;
  const existing = game.folders.find((folder) => folder.type === documentName && folder.name === name && (folder.folder?.id ?? null) === parentId);
  if (existing) {
    return existing;
  }
  return Folder.create({ name, type: documentName, color: FOLDER_COLOR, folder: parentId });
}

async function folderFor(documentName, subfolder) {
  const root = await findOrCreateFolder(documentName, FOLDER_NAME, null);
  if (!subfolder) {
    return root;
  }
  return findOrCreateFolder(documentName, subfolder, root);
}

// Les documents déjà installés rejoignent leur sous-dossier, s'ils n'y sont pas encore.
async function moveIntoSubfolder({ documentName, kind, definitions, subfolder }) {
  if (!subfolder) {
    return;
  }
  const sourceIds = new Set(definitions.map((definition) => `${kind}.${definition.key}`));
  const strays = game.collections.get(documentName).filter((document) => sourceIds.has(document.getFlag(SYSTEM_ID, "sourceId")));
  if (strays.length === 0) {
    return;
  }
  const folder = await folderFor(documentName, subfolder);
  const updates = strays.filter((document) => document.folder?.id !== folder.id).map((document) => ({ _id: document.id, folder: folder.id }));
  if (updates.length > 0) {
    await CONFIG[documentName].documentClass.updateDocuments(updates);
  }
}

// Les journaux sont des textes de référence : à chaque installation, leurs pages sont remplacées
// par la version du système. Le journal garde son identifiant, son dossier et ses droits.
async function refreshJournals({ kind, definitions, refresh }) {
  if (!refresh) {
    return 0;
  }
  const installed = definitions
    .map((definition) => ({ definition, journal: game.journal.find((entry) => entry.getFlag(SYSTEM_ID, "sourceId") === `${kind}.${definition.key}`) }))
    .filter(({ journal }) => journal);
  for (const { definition, journal } of installed) {
    const { pages } = createDocumentData(kind, definition);
    await journal.deleteEmbeddedDocuments("JournalEntryPage", journal.pages.map((page) => page.id));
    await journal.createEmbeddedDocuments("JournalEntryPage", pages);
  }
  return installed.length;
}

// Résolveur de jetons : la source (npc.buche, character.rudolfine) devient l'acteur installé et son jeton prototype.
// Un jeton dont l'acteur a été supprimé du monde est simplement laissé de côté.
async function resolveTokens(data) {
  if (!data.tokens) {
    return data;
  }
  const tokens = [];
  for (const placement of data.tokens) {
    const source = placement.flags[SYSTEM_ID].actorSource;
    const actor = game.actors.find((candidate) => candidate.getFlag(SYSTEM_ID, "sourceId") === source);
    if (!actor) {
      continue;
    }
    const { flags, ...position } = placement;
    const token = await actor.getTokenDocument(position);
    tokens.push(foundry.utils.mergeObject(token.toObject(), { flags }));
  }
  return { ...data, tokens };
}

// Les PNJ déjà installés reçoivent leur image de jeton dédiée : sur le jeton prototype, et sur les jetons
// déjà posés qui montraient encore le portrait. Un jeton que le MJ a changé lui-même n'est pas touché.
async function refreshTokenArt({ kind, definitions, tokenArt }) {
  if (!tokenArt) {
    return;
  }
  for (const definition of definitions.filter((candidate) => candidate.token)) {
    const actor = game.actors.find((candidate) => candidate.getFlag(SYSTEM_ID, "sourceId") === `${kind}.${definition.key}`);
    if (!actor || actor.prototypeToken.texture.src === definition.token) {
      continue;
    }
    const previous = actor.prototypeToken.texture.src;
    await actor.update({ "prototypeToken.texture.src": definition.token });
    for (const scene of game.scenes) {
      const updates = scene.tokens
        .filter((token) => token.actorId === actor.id && token.texture.src === previous)
        .map((token) => ({ _id: token.id, "texture.src": definition.token }));
      if (updates.length > 0) {
        await scene.updateEmbeddedDocuments("Token", updates);
      }
    }
  }
}

// Les PNJ installés avant l'équilibrage pour 7 joueurs reçoivent leurs raccourcis de dégâts et leurs nouveaux PV.
// Les PV ne bougent que si le PNJ est intact (pas en plein combat) ; une fiche déjà à jour n'est pas touchée.
async function refreshNpcStats({ kind, definitions, stats }) {
  if (!stats) {
    return;
  }
  for (const definition of definitions) {
    const actor = game.actors.find((candidate) => candidate.getFlag(SYSTEM_ID, "sourceId") === `${kind}.${definition.key}`);
    if (!actor || actor.getFlag(SYSTEM_ID, "quickDamage")) {
      continue;
    }
    const changes = { [`flags.${SYSTEM_ID}.quickDamage`]: quickDamageOf(definition) };
    const { pv } = actor.system;
    const pristine = pv.value === pv.max;
    if (pristine && definition.pv && pv.max !== definition.pv) {
      changes["system.pv"] = { value: definition.pv, max: definition.pv };
    }
    await actor.update(changes);
  }
}

// Les objets du dossier Opération Noël sont des modèles à glisser sur les fiches : à chaque installation, ils
// reprennent l'icône et les règles du système (la crème anglaise à −10, par exemple). Les copies déjà données
// aux personnages ne sont pas touchées.
async function refreshItems({ kind, definitions, refreshItems: refresh }) {
  if (!refresh) {
    return;
  }
  for (const definition of definitions) {
    const item = game.items.find((candidate) => candidate.getFlag(SYSTEM_ID, "sourceId") === `${kind}.${definition.key}`);
    if (!item) {
      continue;
    }
    const { img, system } = createDocumentData(kind, definition);
    const changes = { img, system: { ...system, quantite: item.system.quantite } };
    await item.update(changes);
  }
}

// Les scènes installées sans miniature (créées quand le canevas n'était pas prêt) reçoivent la leur.
async function refreshThumbs({ kind, definitions, thumbs }) {
  if (!thumbs) {
    return;
  }
  for (const definition of definitions) {
    const scene = game.scenes.find((candidate) => candidate.getFlag(SYSTEM_ID, "sourceId") === `${kind}.${definition.key}`);
    if (scene && !scene.thumb) {
      await scene.update({ thumb: definition.thumb });
    }
  }
}

function installedDocuments(collection) {
  return collection.filter((document) => document.getFlag(SYSTEM_ID, "sourceId"));
}

async function relocateFields(document, fields, source) {
  const changes = assetChanges(fields, source);
  if (Object.keys(changes).length > 0) {
    await document.update(changes);
  }
}

async function relocateEmbedded(parent, embeddedName, documents, fieldsOf, source) {
  const updates = documents
    .map((document) => ({ _id: document.id, ...assetChanges(fieldsOf(document), source) }))
    .filter((update) => Object.keys(update).length > 1);
  if (updates.length > 0) {
    await parent.updateEmbeddedDocuments(embeddedName, updates);
  }
}

// Les images déjà installées suivent la source active : en passant sur The Forge (ou en le quittant),
// et à chaque nouvelle version, puisque les adresses GitHub portent le numéro de version.
// Une image changée par le MJ (hors du dossier du système) n'est jamais touchée.
async function relocateInstalledImages() {
  const source = assetSource();
  for (const actor of installedDocuments(game.actors)) {
    await relocateFields(actor, { img: actor.img, "prototypeToken.texture.src": actor.prototypeToken.texture.src }, source);
  }
  for (const item of installedDocuments(game.items)) {
    await relocateFields(item, { img: item.img }, source);
  }
  for (const scene of game.scenes) {
    await relocateEmbedded(scene, "Token", scene.tokens, (token) => ({ "texture.src": token.texture.src }), source);
  }
  for (const scene of installedDocuments(game.scenes)) {
    // Foundry v14 range l'image de la carte dans les niveaux ; v13 dans background (déprécié en v14).
    if (scene.levels) {
      await relocateFields(scene, { thumb: scene.thumb }, source);
      await relocateEmbedded(scene, "Level", scene.levels, (level) => ({ "background.src": level.background?.src }), source);
      continue;
    }
    await relocateFields(scene, { thumb: scene.thumb, "background.src": scene.background?.src }, source);
  }
}

function existingSourceIds(documentName) {
  const collection = game.collections.get(documentName);
  return new Set(collection.map((document) => document.getFlag(SYSTEM_ID, "sourceId")).filter(Boolean));
}

// Le guide du joueur, s'il a été installé.
export function playerGuide() {
  return game.journal.find((entry) => entry.getFlag(SYSTEM_ID, "sourceId") === `journal.${PLAYER_GUIDE_KEY}`) ?? null;
}

export function openPlayerGuide() {
  const guide = playerGuide();
  if (!guide) {
    ui.notifications.info(t("NOEL.Guide.Missing"));
    return null;
  }
  guide.sheet.render({ force: true });
  return guide;
}

// Une entrée du plan : met à jour ce qui existe, puis crée ce qui manque. Renvoie les deux comptes.
async function installEntry(entry) {
  const { documentName, kind, definitions, subfolder } = entry;
  await moveIntoSubfolder(entry);
  const refreshed = await refreshJournals(entry);
  await refreshTokenArt(entry);
  await refreshNpcStats(entry);
  await refreshItems(entry);
  await refreshThumbs(entry);
  const known = existingSourceIds(documentName);
  const missing = definitions
    .map((definition) => createDocumentData(kind, definition))
    .filter((data) => !known.has(data.flags[SYSTEM_ID].sourceId));
  if (missing.length === 0) {
    return { created: 0, refreshed };
  }
  const folder = await folderFor(documentName, subfolder);
  const documentClass = CONFIG[documentName].documentClass;
  const resolved = await Promise.all(missing.map((data) => resolveTokens(data)));
  await documentClass.createDocuments(resolved.map((data) => ({ ...data, folder: folder.id })));
  return { created: missing.length, refreshed };
}

// Crée ce qui manque, sans jamais dupliquer : relancer l'installation ne recrée que les documents supprimés.
export async function installScenario() {
  if (!game.user.isGM) {
    return 0;
  }
  await relocateInstalledImages();
  // Une entrée après l'autre : les scènes ont besoin des acteurs créés juste avant.
  const results = [];
  for (const entry of contentPlan()) {
    results.push(await installEntry(entry));
  }
  const created = results.reduce((sum, result) => sum + result.created, 0);
  const refreshed = results.reduce((sum, result) => sum + result.refreshed, 0);
  if (refreshed > 0) {
    ui.notifications.info(t("NOEL.Install.Refreshed", { count: refreshed }));
  }
  if (created === 0) {
    ui.notifications.info(t("NOEL.Install.UpToDate"));
    return 0;
  }
  ui.notifications.info(t("NOEL.Install.Done", { count: created }));
  return created;
}
