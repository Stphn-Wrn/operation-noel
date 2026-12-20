// Tirage uniforme dans une liste, avec une source de hasard injectée (Math.random en jeu, fixe en test).
export function pick(list, random) {
  const index = Math.min(list.length - 1, Math.floor(random() * list.length));
  return list[index];
}
