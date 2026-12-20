// La course de traîneau, vue de la table : postes, départ, arrivée. Pur.
// La course elle-même (piste, touches, collisions) se joue dans live-race.js, chez le MJ actif.

export const RACE_ROLES = ["pilote", "copilote", "mecanicien", "dresseur", "gardien", "navigateur", "radio"];

function emptyRoles() {
  return Object.fromEntries(RACE_ROLES.map((role) => [role, null]));
}

export function initialRace() {
  return { shown: false, status: "lobby", seed: null, practice: false, result: null, roles: emptyRoles(), names: emptyRoles() };
}

// Une course lue dans la sauvegarde : on ne garde que les champs connus, les postes en tête.
export function normalizeRace(saved) {
  const empty = initialRace();
  const race = { ...empty, roles: { ...empty.roles, ...saved?.roles }, names: { ...empty.names, ...saved?.names } };
  for (const key of ["shown", "status", "seed", "practice", "result"]) {
    if (saved?.[key] !== undefined) {
      race[key] = saved[key];
    }
  }
  if (!["lobby", "running", "finished"].includes(race.status)) {
    race.status = "lobby";
  }
  return race;
}

// Les postes occupés, pour le moteur de course : un poste vide ne joue pas.
export function activeRoles(race) {
  return Object.fromEntries(RACE_ROLES.map((role) => [role, Boolean(race.roles[role])]));
}

function assignedName(actorId, action) {
  if (actorId) {
    return action.actorName ?? null;
  }
  return null;
}

// Arrivée réelle (bilan de la course en direct) ou narrative (le MJ arrête la course).
function finishResult(result) {
  if (result) {
    return { ...result, narrative: false };
  }
  return { timeMs: null, collisions: 0, giftsLost: 0, late: false, narrative: true };
}

const ACTIONS = {
  show: {
    gmOnly: true,
    run(race, action) {
      const shown = Boolean(action.shown);
      if (shown === race.shown) {
        return null;
      }
      return { race: { ...race, shown } };
    }
  },

  // Un personnage ne tient qu'un poste. Le nom est gardé avec l'identifiant : un joueur ne voit pas forcément les personnages des autres.
  assign: {
    run(race, action) {
      if (!RACE_ROLES.includes(action.role) || race.status === "running") {
        return null;
      }
      const actorId = action.actorId || null;
      if (actorId && RACE_ROLES.some((role) => role !== action.role && race.roles[role] === actorId)) {
        return null;
      }
      return { race: { ...race, roles: { ...race.roles, [action.role]: actorId }, names: { ...race.names, [action.role]: assignedName(actorId, action) } } };
    }
  },

  start: {
    gmOnly: true,
    run(race, action) {
      if (race.status !== "lobby" || !Number.isInteger(action.seed)) {
        return null;
      }
      return { race: { ...race, status: "running", seed: action.seed, practice: action.practice === true, result: null } };
    }
  },

  finish: {
    gmOnly: true,
    run(race, action) {
      if (race.status !== "running") {
        return null;
      }
      // L'entraînement ne compte pas : retour au choix des postes, sans bilan ni fragment.
      if (race.practice) {
        return { race: { ...race, status: "lobby", seed: null, practice: false, result: null } };
      }
      const result = finishResult(action.result);
      return { race: { ...race, status: "finished", result }, event: { type: "raceFinished", ...result } };
    }
  },

  reset: {
    gmOnly: true,
    run: (race) => ({ race: { ...initialRace(), shown: race.shown, roles: { ...race.roles }, names: { ...race.names } } })
  }
};

// (course, action, { isGM }) → { race, event } ou null si l'action est refusée.
export function runRace(savedRace, action, { isGM }) {
  const handler = ACTIONS[action?.kind];
  if (!handler) {
    return null;
  }
  if (handler.gmOnly && !isGM) {
    return null;
  }
  const race = normalizeRace(savedRace);
  const result = handler.run(race, action);
  if (!result) {
    return null;
  }
  return { race: result.race, event: result.event ?? null };
}
