import { NETWORK } from "../data/network.js";
import { DENIED_LINES, START_LOCATION, fragmentContext, isPassword, visit } from "./access.js";
import { ancestors, dirAt, dirName, fileAt, isLocked, parentPath, places, resolvePath } from "./network.js";

// L'écran du Pôle Nord : on clique sur les lieux, dossiers et fichiers. Pur.
// Chaque clic est une stratégie : (action, contexte) → { patch, event? }, ou null si le clic est refusé.

const MISSION_PATH = "/mission.txt";

export function initialScreen() {
  return {
    locked: true,
    attempts: 0,
    location: START_LOCATION,
    visited: [],
    found: [],
    serverOpened: false,
    opened: null,
    notice: []
  };
}

// Un dossier caché n'apparaît (et ne se clique) qu'une fois découvert, en tapant son nom dans la barre d'adresse.
function discovered(path, terminal) {
  return !dirAt(path, NETWORK)?.hidden || terminal.visited.includes(path);
}

function reachable(path, terminal) {
  return ancestors(path).every((ancestor) => discovered(ancestor, terminal));
}

function enter(path, context) {
  const result = visit(path, context);
  if (result.refused) {
    return { patch: { notice: result.refused } };
  }
  return { patch: { ...result.patch, opened: null, notice: result.greeting }, event: result.event };
}

const ACTIONS = {
  login(action, { terminal }) {
    if (isPassword(action.password)) {
      return {
        patch: { locked: false, location: START_LOCATION, visited: [START_LOCATION], opened: MISSION_PATH, notice: [] },
        event: { type: "unlocked" }
      };
    }
    return { patch: { attempts: terminal.attempts + 1, notice: DENIED_LINES }, event: { type: "denied" } };
  },

  go(action, context) {
    const path = String(action.path ?? "");
    if (!dirAt(path, NETWORK) || !reachable(path, context.terminal)) {
      return null;
    }
    return enter(path, context);
  },

  type(action, context) {
    const path = resolvePath(context.terminal.location, String(action.path ?? "").trim());
    if (!path || !dirAt(path, NETWORK)) {
      return { patch: { notice: [`Chemin introuvable : ${String(action.path ?? "").trim()}`] } };
    }
    return enter(path, context);
  },

  open(action, { terminal }) {
    const path = String(action.path ?? "");
    const file = fileAt("/", path, NETWORK);
    if (!file || parentPath(path) !== terminal.location) {
      return null;
    }
    const patch = { opened: path, notice: [] };
    if (file.type === "image") {
      patch.found = [...new Set([...terminal.found, file.id])];
    }
    return { patch };
  },

  close: () => ({ patch: { opened: null } })
};

export function runExplorer(savedTerminal, action, world) {
  const terminal = { ...initialScreen(), ...savedTerminal };
  const handler = ACTIONS[action?.kind];
  if (!handler) {
    return null;
  }
  if (terminal.locked !== (action.kind === "login")) {
    return null;
  }
  const result = handler(action, { terminal, world });
  if (!result) {
    return null;
  }
  return { terminal: { ...terminal, ...result.patch }, event: result.event ?? null };
}

function entriesOf(path, terminal, world) {
  const directory = dirAt(path, NETWORK);
  const { foundFragments, totalFragments } = fragmentContext(world);
  const folders = Object.entries(directory.dirs ?? {})
    .map(([name, child]) => ({ name, child, path: `${path}/${name}`.replace("//", "/") }))
    .filter(({ path: childPath }) => discovered(childPath, terminal))
    .map(({ name, child, path: childPath }) => ({
      kind: "folder",
      name,
      path: childPath,
      title: child.title,
      hidden: Boolean(child.hidden),
      locked: isLocked(child, foundFragments, totalFragments)
    }));
  const files = Object.keys(directory.files ?? {}).sort().map((name) => ({
    kind: directory.files[name].type,
    name,
    path: `${path}/${name}`.replace("//", "/"),
    title: name,
    hidden: false,
    locked: false
  }));
  return [...folders, ...files];
}

function openedFile(path) {
  if (!path) {
    return null;
  }
  const file = fileAt("/", path, NETWORK);
  if (!file) {
    return null;
  }
  const name = dirName(path);
  if (file.type === "image") {
    return { kind: "image", name, path, title: file.title, src: file.src, caption: file.caption, lines: [] };
  }
  return { kind: "text", name, path, title: name, src: null, caption: null, lines: file.lines };
}

// Ce que l'écran affiche, calculé depuis l'état partagé.
export function explorerView(savedTerminal, world) {
  const terminal = { ...initialScreen(), ...savedTerminal };
  const directory = dirAt(terminal.location, NETWORK);
  return {
    locked: terminal.locked,
    attempts: terminal.attempts,
    notice: terminal.notice,
    location: terminal.location,
    title: directory.title,
    description: directory.description,
    parent: parentPath(terminal.location),
    crumbs: ancestors(terminal.location).map((path) => ({ path, label: dirName(path), current: path === terminal.location })),
    places: places(terminal.location, terminal.visited, fragmentContext(world), NETWORK),
    entries: entriesOf(terminal.location, terminal, world),
    opened: openedFile(terminal.opened)
  };
}
