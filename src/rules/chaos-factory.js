import { CATASTROPHES } from "../data/catastrophes.js";
import { COMPLICATIONS } from "../data/complications.js";
import { GIFT_CONSTRAINTS, GIFT_TARGETS } from "../data/gifts.js";
import { sceneById } from "../data/scenario.js";
import { pick } from "./random-pick.js";

// Fabrique des événements que le MJ déclenche depuis sa console. Pur.
// Pour un nouveau type : une fonction ici, qui reçoit son contexte et renvoie l'événement (ou null).
const CREATORS = {
  catastrophe({ roll }) {
    const text = CATASTROPHES[roll - 1];
    if (!text) {
      return null;
    }
    return { kind: "catastrophe", roll, text };
  },

  complication({ roll }) {
    const text = COMPLICATIONS[roll - 1];
    if (!text) {
      return null;
    }
    return { kind: "complication", roll, text };
  },

  gift({ random }) {
    return { kind: "gift", target: pick(GIFT_TARGETS, random), constraint: pick(GIFT_CONSTRAINTS, random) };
  },

  hint({ sceneId, index }) {
    const scene = sceneById(sceneId);
    if (!scene) {
      return null;
    }
    const text = scene.hints[index];
    if (!text) {
      return null;
    }
    return { kind: "hint", sceneId, index, last: index === scene.hints.length - 1, speaker: scene.speaker, text };
  }
};

export function createChaosEvent(kind, context) {
  const creator = CREATORS[kind];
  if (!creator) {
    return null;
  }
  return creator(context);
}
