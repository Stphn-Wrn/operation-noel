// Réserve de Panache d'un personnage. Pur.

export const STARTING_PANACHE = 2;

export function spendPanache(current, points) {
  if (points > current) {
    return { ok: false, remaining: current };
  }
  return { ok: true, remaining: current - points };
}

export function gainPanache(current, amount) {
  return Math.max(0, current + amount);
}
