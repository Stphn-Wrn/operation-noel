import { FRAGMENTS } from "../data/scenario.js";
import { NETWORK } from "../data/network.js";
import { dirAt, isLocked } from "./network.js";

// Les règles d'accès au réseau, pour l'écran du Pôle Nord. Pur.

export const PASSWORD = "RUDOLPH88";
export const START_LOCATION = "/bureau";
export const SERVER_PATH = "/serveur";

export const DENIED_LINES = [
  "ACCESS DENIED.",
  "Administrator: GRINCH.",
  "Hint: see post-it. (Il y en a plein, collés autour de l'écran.)"
];

export function isPassword(input) {
  const normalized = String(input ?? "").normalize("NFD").replace(/[̀-ͯ\s]/g, "").toUpperCase();
  return normalized === PASSWORD;
}

export function foundCount(fragments) {
  return FRAGMENTS.filter((fragment) => fragments?.[fragment]).length;
}

export function fragmentContext(world) {
  return { foundFragments: foundCount(world.fragments), totalFragments: FRAGMENTS.length };
}

const SERVER_GREETING = ["KEY ACCEPTED.", "GRINCH: « Entrez. Et essuyez vos pieds, c'est de la moquette de 1997. »"];

// Le dossier secret l'emporte sur l'ouverture du serveur : un seul événement par visite.
function visitEvent(directory, path, firstVisit, opensServer) {
  if (directory.secret && firstVisit) {
    return { type: "secretFound", path, note: directory.secret };
  }
  if (opensServer) {
    return { type: "serverOpened" };
  }
  return null;
}

function visitGreeting(opensServer) {
  if (opensServer) {
    return SERVER_GREETING;
  }
  return [];
}

// Entrer dans un dossier : verrou du serveur, découverte du dossier secret, lieux visités.
// Renvoie { refused } si la porte reste close, sinon { patch, event, greeting }.
export function visit(path, { terminal, world }) {
  const directory = dirAt(path, NETWORK);
  const { foundFragments, totalFragments } = fragmentContext(world);
  if (isLocked(directory, foundFragments, totalFragments)) {
    return {
      refused: [
        `ACCESS KEY INCOMPLETE: ${foundFragments}/${totalFragments} fragments.`,
        "Badge stagiaire détecté : ce badge ouvre presque toutes les portes. Pas celle-ci."
      ]
    };
  }
  const firstVisit = !terminal.visited.includes(path);
  const opensServer = path === SERVER_PATH && !terminal.serverOpened;
  const patch = { location: path, visited: [...new Set([...terminal.visited, path])] };
  if (opensServer) {
    patch.serverOpened = true;
  }
  return { patch, event: visitEvent(directory, path, firstVisit, opensServer), greeting: visitGreeting(opensServer) };
}
