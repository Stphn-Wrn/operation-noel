import { FRAGMENTS, SCENES } from "../data/scenario.js";
import { createChaosEvent } from "./chaos-factory.js";
import { initialScreen, runExplorer } from "./explorer.js";
import { allImages } from "./network.js";
import { initialRace, runRace } from "./sleigh-race.js";
import { goToScene, initialTimer, pauseTimer, startTimer } from "./timer.js";

// État partagé de la console du MJ : chrono, fragments, indices donnés et écran du Pôle Nord.
// Chaque action reçoit l'état et renvoie { state, event }, ou null si rien ne change. Pur.

export function initialSession() {
  return {
    timer: initialTimer(),
    fragments: Object.fromEntries(FRAGMENTS.map((fragment) => [fragment, false])),
    hints: {},
    terminal: initialScreen(),
    terminalShown: false,
    race: initialRace(),
    event: null
  };
}

function withTimer(state, timer, event = null) {
  if (!timer) {
    return null;
  }
  return { state: { ...state, timer }, event };
}

// L'arrivée de la course donne le fragment bleu.
function fragmentsAfterRace(fragments, event) {
  if (event?.type === "raceFinished") {
    return { ...fragments, bleu: true };
  }
  return fragments;
}

function fragmentEvent(found, fragment) {
  if (found) {
    return { type: "fragmentFound", fragment };
  }
  return null;
}

function stampedEvent(event, id, userId) {
  if (event) {
    return { ...event, id, userId };
  }
  return null;
}

const ACTIONS = {
  explorer: {
    run(state, action) {
      const result = runExplorer(state.terminal, action.click, { fragments: state.fragments });
      if (!result) {
        return null;
      }
      return { state: { ...state, terminal: result.terminal }, event: result.event };
    }
  },

  // La course de traîneau : les joueurs la jouent, le MJ la montre et l'arbitre. L'arrivée donne le fragment bleu.
  race: {
    run(state, action, { isGM }) {
      const result = runRace(state.race, action.race, { isGM });
      if (!result) {
        return null;
      }
      return { state: { ...state, race: result.race, fragments: fragmentsAfterRace(state.fragments, result.event) }, event: result.event };
    }
  },

  resetTerminal: { gmOnly: true, run: (state) => ({ state: { ...state, terminal: initialScreen() }, event: null }) },

  showTerminal: {
    gmOnly: true,
    run(state, action) {
      const shown = Boolean(action.shown);
      if (shown === state.terminalShown) {
        return null;
      }
      return { state: { ...state, terminalShown: shown }, event: null };
    }
  },

  startTimer: { gmOnly: true, run: (state, action, { now }) => withTimer(state, startTimer(state.timer, now)) },

  pauseTimer: { gmOnly: true, run: (state, action, { now }) => withTimer(state, pauseTimer(state.timer, now)) },

  resetTimer: { gmOnly: true, run: (state) => ({ state: { ...state, timer: initialTimer(), hints: {} }, event: null }) },

  goToScene: {
    gmOnly: true,
    run(state, action, { now }) {
      const timer = goToScene(state.timer, action.index, now, SCENES.length);
      return withTimer(state, timer, { type: "sceneChanged", sceneId: SCENES[action.index]?.id });
    }
  },

  toggleFragment: {
    gmOnly: true,
    run(state, action) {
      if (!FRAGMENTS.includes(action.fragment)) {
        return null;
      }
      const found = !state.fragments[action.fragment];
      return { state: { ...state, fragments: { ...state.fragments, [action.fragment]: found } }, event: fragmentEvent(found, action.fragment) };
    }
  },

  showImage: {
    gmOnly: true,
    run(state, action) {
      const image = allImages().find((entry) => entry.id === action.imageId);
      if (!image) {
        return null;
      }
      return { state, event: { type: "imageOpened", image: { id: image.id, src: image.src, title: image.title, caption: image.caption } } };
    }
  },

  nextHint: {
    gmOnly: true,
    run(state) {
      const sceneId = SCENES[state.timer.sceneIndex].id;
      const index = state.hints[sceneId] ?? 0;
      const hint = createChaosEvent("hint", { sceneId, index });
      if (!hint) {
        return null;
      }
      return { state: { ...state, hints: { ...state.hints, [sceneId]: index + 1 } }, event: { type: "hint", hint } };
    }
  }
};

export function runConsoleAction(state, action, { isGM, userId, now, eventId }) {
  const handler = ACTIONS[action?.type];
  if (!handler) {
    return null;
  }
  if (handler.gmOnly && !isGM) {
    return null;
  }
  const current = state ?? initialSession();
  const result = handler.run(current, action, { userId, now, isGM });
  if (!result) {
    return null;
  }
  return { ...result.state, event: stampedEvent(result.event, eventId, userId) };
}
