import { systemPath } from "../constants.js";

// Les cartes du one-shot, avec leurs personnages déjà posés. x et y sont en pixels sur la carte (coin haut gauche
// du jeton), size en cases. source désigne un acteur installé (npc.<clé> ou character.<clé>) : le jeton est relié
// à sa fiche à l'installation. thumb est la miniature de l'onglet Scènes (Foundry ne la génère pas sans canevas).
export const SCENES = [
  {
    key: "atelier",
    name: "Atelier",
    img: systemPath("assets/scenes/atelier.jpg"),
    thumb: systemPath("assets/scenes/thumbs/atelier.jpg"),
    width: 2720,
    height: 1530,
    gridSize: 100,
    // Michel le T-Rex (2 × 2 cases) tient le piquet de grève au milieu de l'atelier, devant le tapis roulant à l'arrêt.
    tokens: [{ source: "npc.t-rex", x: 1300, y: 900, size: 2 }]
  },
  {
    key: "cantine",
    name: "Cantine",
    img: systemPath("assets/scenes/cantine.jpg"),
    thumb: systemPath("assets/scenes/thumbs/cantine.jpg"),
    width: 2720,
    height: 1530,
    gridSize: 100,
    // La bûche (trois mètres, 2 × 2 cases) trône sur la grande table du réfectoire, sous sa cloche.
    tokens: [{ source: "npc.buche", x: 1625, y: 675, size: 2 }]
  },
  {
    key: "garage",
    name: "Garage",
    img: systemPath("assets/scenes/garage.jpg"),
    thumb: systemPath("assets/scenes/thumbs/garage.jpg"),
    width: 2720,
    height: 1530,
    gridSize: 100,
    // Les rennes jouent aux cartes à la table de la réserve, à droite ; Rudolfine pose ses cartes et parle pour eux.
    // Si un joueur incarne Rudolfine, c'est son jeton : il est déjà au bon endroit.
    tokens: [
      { source: "character.rudolfine", x: 2010, y: 430 },
      { source: "npc.rennes", x: 2010, y: 560 },
      { source: "npc.rennes", x: 2260, y: 470 },
      { source: "npc.rennes", x: 2140, y: 700 }
    ]
  },
  {
    key: "serveur",
    name: "Salle serveur",
    img: systemPath("assets/scenes/serveur.jpg"),
    thumb: systemPath("assets/scenes/thumbs/serveur.jpg"),
    width: 2720,
    height: 1530,
    gridSize: 100,
    // Le Grinch attend « la direction » devant la baie centrale, où le Père Noël est enfermé.
    // Son bureau impeccable est à gauche ; les joueurs entrent par la porte du bas.
    tokens: [{ source: "npc.grinch", x: 1320, y: 680 }]
  }
];
