// Résolution d'un test : 1d20 + caractéristique (+5 par point de Panache dépensé).
// Pur : aucun appel à Foundry.

export const PANACHE_BONUS = 5;

// Chaque bande de résultat porte ses propres conséquences : on la choisit par son seuil.
const OUTCOMES = [
  { id: "catastrophe", max: 8, success: false, catastrophe: true, rescuedTo: "complication" },
  { id: "complication", max: 14, success: true, catastrophe: false, rescuedTo: null },
  { id: "success", max: 19, success: true, catastrophe: false, rescuedTo: null },
  { id: "spectacular", max: Infinity, success: true, catastrophe: false, rescuedTo: null }
];

export function outcomeById(id) {
  return OUTCOMES.find((outcome) => outcome.id === id) ?? null;
}

export function resolveTest(total) {
  return OUTCOMES.find((outcome) => total <= outcome.max);
}

// Un point de Panache transforme un échec en réussite avec complication.
export function rescue(outcomeId) {
  const outcome = outcomeById(outcomeId);
  if (!outcome) {
    return null;
  }
  return outcome.rescuedTo;
}

export function testFormula({ stat, panache }) {
  if (panache > 0) {
    return { formula: "1d20 + @stat + @panache", data: { stat, panache: panache * PANACHE_BONUS } };
  }
  return { formula: "1d20 + @stat", data: { stat } };
}

// Attaque : 1d20 + Baston, touche à 12+ (ou à la Défense du PNJ ciblé, s'il en a une).
export const ATTACK_THRESHOLD = 12;
const ATTACK_DAMAGE = { normal: "1d6", spectacular: "1d6 + 2" };

function attackThreshold(defense) {
  if (defense > 0) {
    return defense;
  }
  return ATTACK_THRESHOLD;
}

export function resolveAttack(total, { mode, defense = null }) {
  const threshold = attackThreshold(defense);
  const hit = total >= threshold;
  if (hit) {
    return { mode, threshold, hit, damage: ATTACK_DAMAGE[mode], complication: false };
  }
  return { mode, threshold, hit, damage: null, complication: mode === "spectacular" };
}

// Un point de Panache : l'attaque ratée touche quand même, avec une complication.
export function rescueAttack(attack) {
  if (attack.hit) {
    return null;
  }
  return { ...attack, hit: true, damage: ATTACK_DAMAGE[attack.mode], complication: true };
}
