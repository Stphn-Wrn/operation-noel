import { SYSTEM_ID } from "../constants.js";
import { STARTING_PANACHE } from "../rules/panache.js";
import { STARTING_PV } from "../rules/health.js";

// Données de création des documents du one-shot, à partir des définitions de src/data. Pur.
// sourceId permet de ne jamais créer deux fois le même document.

function sourceFlags(kind, key) {
  return { [SYSTEM_ID]: { sourceId: `${kind}.${key}` } };
}

// Le fond autour des cartes : noir, pour que la carte ressorte.
const SCENE_BACKGROUND = "#000000";

// Foundry v14 range chaque jeton dans un niveau, par défaut celui-ci : le niveau de la carte doit porter cet identifiant,
// sinon les jetons visent un niveau absent et restent invisibles.
const SCENE_LEVEL_ID = "defaultLevel0000";

// Les boutons de dégâts propres à un PNJ (crème anglaise, phase réussie…), affichés sur sa fiche.
export function quickDamageOf(definition) {
  return (definition.quickDamage ?? []).map(({ label, amount }) => ({ label, amount }));
}

const BUILDERS = {
  character(definition) {
    const img = definition.img ?? "icons/svg/mystery-man.svg";
    return {
      name: definition.name,
      type: "personnage",
      img,
      system: {
        role: definition.role,
        specialite: definition.specialite ?? "",
        stats: { ...definition.stats },
        panache: STARTING_PANACHE,
        pv: { value: STARTING_PV, max: STARTING_PV },
        pouvoir: definition.pouvoir,
        secret: definition.secret
      },
      prototypeToken: { name: definition.name, actorLink: true, disposition: 1, texture: { src: img } },
      flags: sourceFlags("character", definition.key)
    };
  },

  npc(definition) {
    const pv = definition.pv ?? 0;
    const img = definition.img ?? "icons/svg/mystery-man.svg";
    // Le jeton peut avoir sa propre image (ronde, recadrée) ; sinon il reprend le portrait.
    const token = definition.token ?? img;
    return {
      name: definition.name,
      type: "pnj",
      img,
      system: {
        role: definition.role ?? "",
        pv: { value: pv, max: pv },
        defense: definition.defense ?? 12,
        attaque: definition.attaque ?? "",
        faiblesse: definition.faiblesse ?? "",
        description: definition.description ?? ""
      },
      prototypeToken: { name: definition.name, actorLink: true, disposition: -1, texture: { src: token } },
      flags: { [SYSTEM_ID]: { ...sourceFlags("npc", definition.key)[SYSTEM_ID], quickDamage: quickDamageOf(definition) } }
    };
  },

  item(definition) {
    return {
      name: definition.name,
      type: "objet",
      img: definition.img ?? "icons/svg/item-bag.svg",
      system: {
        degats: definition.degats ?? "",
        soin: definition.soin ?? 0,
        soinComplet: Boolean(definition.soinComplet),
        quantite: definition.quantite ?? 1,
        effet: definition.effet ?? ""
      },
      flags: sourceFlags("item", definition.key)
    };
  },

  table(definition) {
    return {
      name: definition.name,
      formula: `1d${definition.entries.length}`,
      replacement: true,
      displayRoll: true,
      results: definition.entries.map((text, index) => ({ type: "text", name: "", description: text, range: [index + 1, index + 1] })),
      flags: sourceFlags("table", definition.key)
    };
  },

  // Les jetons ne connaissent que la source de leur acteur : l'importeur les relie à l'acteur installé.
  // L'image est donnée deux fois : background pour Foundry v13, le premier niveau (levels) pour v14,
  // qui ignore background à la création. Chaque version écarte le champ qu'elle ne connaît pas.
  scene(definition) {
    return {
      name: definition.name,
      thumb: definition.thumb,
      background: { src: definition.img },
      backgroundColor: SCENE_BACKGROUND,
      levels: [{ _id: SCENE_LEVEL_ID, name: definition.name, background: { src: definition.img, color: SCENE_BACKGROUND } }],
      initialLevel: SCENE_LEVEL_ID,
      width: definition.width,
      height: definition.height,
      padding: 0,
      grid: { type: 1, size: definition.gridSize, alpha: 0.15 },
      tokenVision: false,
      navigation: true,
      tokens: (definition.tokens ?? []).map((token) => ({
        x: token.x,
        y: token.y,
        width: token.size ?? 1,
        height: token.size ?? 1,
        flags: { [SYSTEM_ID]: { actorSource: token.source } }
      })),
      flags: sourceFlags("scene", definition.key)
    };
  },

  journal(definition) {
    const data = {
      name: definition.name,
      pages: definition.pages.map((page, index) => ({
        name: page.name,
        type: "text",
        sort: (index + 1) * 100,
        text: { content: page.html, format: 1 }
      })),
      flags: sourceFlags("journal", definition.key)
    };
    if (definition.ownership) {
      data.ownership = { ...definition.ownership };
    }
    return data;
  }
};

export function createDocumentData(kind, definition) {
  const builder = BUILDERS[kind];
  if (!builder) {
    throw new Error(`Type de document inconnu : ${kind}`);
  }
  return builder(definition);
}
