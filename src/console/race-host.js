import { createLiveRace, stepLiveRace } from "../rules/live-race.js";
import { activeRoles, normalizeRace } from "../rules/sleigh-race.js";
import { ConsoleStore, emitSocketMessage } from "./store.js";

// La course en direct tourne chez le MJ actif : il reçoit les touches, fait avancer la course
// dix fois par seconde et envoie l'état à toute la table. À l'arrivée, il enregistre le bilan.
const TICK_MS = 100;
const MAX_STEP_MS = 500;

// L'état de la boucle, chez le MJ actif : la course en cours, le minuteur, l'heure du dernier pas, l'affichage local.
const loop = { live: null, ticker: null, lastTick: 0, render: null };
// Les touches reçues depuis le dernier pas.
const pending = [];

function snapshotOf(race) {
  const { obstacles, ...snapshot } = race;
  return snapshot;
}

// Une touche n'est acceptée que du joueur qui possède le personnage à ce poste.
function isAllowed(userId, input) {
  const roles = normalizeRace(ConsoleStore.session().race).roles;
  const actor = game.actors.get(roles[input?.role] ?? "");
  const user = game.users.get(userId);
  if (!actor || !user) {
    return false;
  }
  return actor.testUserPermission(user, "OWNER");
}

function resultOf(race) {
  return {
    timeMs: race.time,
    collisions: race.collisions,
    giftsLost: race.giftsLost,
    giftsSaved: race.giftsSaved,
    reindeerCalmed: race.reindeerCalmed,
    callsAnswered: race.callsAnswered,
    late: race.late
  };
}

function tick() {
  const now = performance.now();
  const elapsed = Math.min(MAX_STEP_MS, now - loop.lastTick);
  loop.lastTick = now;
  loop.live = stepLiveRace(loop.live, elapsed, pending.splice(0));
  const snapshot = snapshotOf(loop.live);
  emitSocketMessage("raceSnapshot", { snapshot });
  loop.render?.(snapshot);
  if (loop.live.finished) {
    const result = resultOf(loop.live);
    RaceHost.stop();
    ConsoleStore.dispatch({ type: "race", race: { kind: "finish", result } });
  }
}

export const RaceHost = {
  isRunning() {
    return loop.ticker !== null;
  },

  onSnapshot(handler) {
    loop.render = handler;
  },

  start(race) {
    loop.live = createLiveRace({ seed: race.seed, roles: activeRoles(race), practice: race.practice });
    pending.length = 0;
    loop.lastTick = performance.now();
    loop.ticker = setInterval(tick, TICK_MS);
  },

  stop() {
    clearInterval(loop.ticker);
    loop.ticker = null;
    loop.live = null;
    pending.length = 0;
  },

  queue(userId, input) {
    if (loop.ticker === null || !isAllowed(userId, input)) {
      return;
    }
    pending.push(input);
  },

  // Démarre ou arrête la boucle selon l'état de la course, chez le MJ actif seulement.
  sync(savedRace) {
    if (!game.users.activeGM?.isSelf) {
      return;
    }
    const race = normalizeRace(savedRace);
    const running = race?.status === "running";
    if (running && loop.ticker === null) {
      this.start(race);
      return;
    }
    if (!running && loop.ticker !== null) {
      this.stop();
    }
  }
};
