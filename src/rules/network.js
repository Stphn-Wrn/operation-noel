import { NETWORK } from "../data/network.js";

// Navigation dans le réseau du Pôle Nord : chemins, dossiers, fichiers. Pur.

export const ROOT = "/";

function segments(path) {
  return path.split("/").filter((segment) => segment !== "");
}

function join(parts) {
  return `/${parts.join("/")}`;
}

function startSegments(location, input) {
  if (input.startsWith("/")) {
    return [];
  }
  return segments(location);
}

// Un pas dans le chemin : « . » reste sur place, « .. » remonte (null au-dessus de la racine).
function stepInto(parts, segment) {
  if (!parts || segment === ".") {
    return parts;
  }
  if (segment === "..") {
    if (parts.length === 0) {
      return null;
    }
    return parts.slice(0, -1);
  }
  return [...parts, segment];
}

// Chemin absolu normalisé, ou null si l'on tente de sortir de la racine.
export function resolvePath(location, input) {
  const start = startSegments(location, input);
  const parts = segments(input).reduce((current, segment) => stepInto(current, segment), start);
  if (!parts) {
    return null;
  }
  return join(parts);
}

export function dirAt(path, network = NETWORK) {
  return segments(path).reduce((node, segment) => node?.dirs?.[segment] ?? null, network);
}

export function dirName(path) {
  const parts = segments(path);
  if (parts.length === 0) {
    return ROOT;
  }
  return parts.at(-1);
}

export function fileAt(location, input, network = NETWORK) {
  const path = resolvePath(location, input);
  if (!path || path === ROOT) {
    return null;
  }
  const parts = segments(path);
  const directory = dirAt(join(parts.slice(0, -1)), network);
  return directory?.files?.[parts.at(-1)] ?? null;
}

export function isLocked(directory, foundFragments, totalFragments) {
  return directory.locked === "fragments" && foundFragments < totalFragments;
}

function placeStatus(name, directory, { current, visited, foundFragments, totalFragments }) {
  if (isLocked(directory, foundFragments, totalFragments)) {
    return "locked";
  }
  if (name === current) {
    return "current";
  }
  if (visited.some((path) => segments(path)[0] === name)) {
    return "visited";
  }
  return "unknown";
}

// Statut des lieux du Pôle Nord : current, visited, unknown ou locked.
export function places(location, visited, { foundFragments, totalFragments }, network = NETWORK) {
  const current = segments(location)[0] ?? null;
  return Object.entries(network.dirs).map(([name, directory]) => {
    const status = placeStatus(name, directory, { current, visited, foundFragments, totalFragments });
    return { name, path: join([name]), title: directory.title, status };
  });
}

// Dossier parent, ou null à la racine.
export function parentPath(path) {
  if (path === ROOT) {
    return null;
  }
  return resolvePath(path, "..");
}

// Chemins successifs de la racine jusqu'au dossier : /, /bureau, /bureau/.grinch.
export function ancestors(path) {
  const parts = segments(path);
  return [ROOT, ...parts.map((part, index) => join(parts.slice(0, index + 1)))];
}

export function allImages(network = NETWORK) {
  const images = [];
  const walk = (directory, path) => {
    for (const [name, file] of Object.entries(directory.files ?? {})) {
      if (file.type === "image") {
        images.push({ ...file, name, path: `${path}/${name}`.replace("//", "/") });
      }
    }
    for (const [name, child] of Object.entries(directory.dirs ?? {})) {
      walk(child, `${path}/${name}`.replace("//", "/"));
    }
  };
  walk(network, "");
  return images;
}
