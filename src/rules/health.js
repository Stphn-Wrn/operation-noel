// Points de vie : dégâts, garde, soins, KO. Pas de mort dans ce one-shot. Pur.

export const STARTING_PV = 12;
export const GUARD_REDUCTION = 3;
export const SCENE_RECOVERY = 3;

const SEVERITIES = [
  { id: "bobo", max: 2 },
  { id: "serieux", max: 4 },
  { id: "gros", max: Infinity }
];

export function damageSeverity(amount) {
  if (amount <= 0) {
    return null;
  }
  return SEVERITIES.find((severity) => amount <= severity.max).id;
}

function guardedAmount(amount, guardUsed) {
  if (guardUsed) {
    return Math.max(0, amount - GUARD_REDUCTION);
  }
  return amount;
}

// Se défendre : -3 sur la prochaine attaque reçue, puis la garde tombe.
export function takeDamage({ value, guarded }, amount) {
  const incoming = Math.max(0, amount);
  const guardUsed = Boolean(guarded) && incoming > 0;
  const taken = guardedAmount(incoming, guardUsed);
  const next = Math.max(0, value - taken);
  return {
    value: next,
    taken,
    guardUsed,
    guarded: Boolean(guarded) && !guardUsed,
    ko: next === 0,
    knockedOut: value > 0 && next === 0,
    severity: damageSeverity(taken)
  };
}

export function heal({ value, max }, amount) {
  const next = Math.min(max, value + Math.max(0, amount));
  return { value: next, healed: next - value, revived: value === 0 && next > 0 };
}

// Un personnage KO récupère 3 PV après la scène.
export function recoverAfterScene({ value, max }) {
  if (value > 0) {
    return value;
  }
  return Math.min(max, SCENE_RECOVERY);
}
