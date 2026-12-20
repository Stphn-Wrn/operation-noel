import { systemPath } from "../constants.js";

// Les sept pré-tirés. Chaque joueur choisit en plus une voix, une démarche ou une mauvaise habitude.
// Aucun n'est indispensable : chaque défi doit pouvoir se résoudre de plusieurs façons.

function portrait(key) {
  return systemPath(`assets/portraits/${key}.jpg`);
}

export const CHARACTERS = [
  {
    key: "gribouille",
    name: "Gribouille",
    role: "Lutin pyromane",
    specialite: "Pyromanie",
    stats: { bricole: 2, baratin: 0, baston: 1 },
    pouvoir: "Une fois par scène, déclare qu'un objet est inflammable.",
    secret: "A brûlé les locaux de l'assurance du Pôle Nord.",
    img: portrait("gribouille")
  },
  {
    key: "rudolfine",
    name: "Rudolfine",
    role: "Renne pilote syndicaliste",
    specialite: "Pilotage",
    stats: { bricole: 0, baratin: 2, baston: 1 },
    pouvoir: "Une fois par scène, conduit absolument tout.",
    secret: "A tenté un atterrissage sur un IKEA.",
    img: portrait("rudolfine")
  },
  {
    key: "bernard",
    name: "Bernard",
    role: "Comptable",
    specialite: "Administration",
    stats: { bricole: 1, baratin: 2, baston: 0 },
    pouvoir: "Une fois par scène, exige un document officiel : personne n'agit tant qu'il n'est pas rempli.",
    secret: "Facture des frais kilométriques au Père Noël.",
    img: portrait("bernard")
  },
  {
    key: "kevin",
    name: "Kevin",
    role: "Stagiaire gobelin",
    specialite: "Accès",
    stats: { bricole: 1, baratin: 0, baston: 2 },
    pouvoir: "Une fois par scène, son badge ouvre presque n'importe quelle porte.",
    secret: "Son stage dure depuis 14 ans.",
    img: portrait("kevin")
  },
  {
    key: "jean-neige",
    name: "Jean-Neige",
    role: "Chevalier bonhomme de neige",
    specialite: "Résistance",
    stats: { bricole: 0, baratin: 1, baston: 2 },
    pouvoir: "Peut se reformer après avoir été détruit, en dépensant 1 Panache.",
    secret: "Allergique au froid.",
    img: portrait("jean-neige")
  },
  {
    key: "ginette",
    name: "Ginette",
    role: "Scientifique instable",
    specialite: "Invention",
    stats: { bricole: 2, baratin: 1, baston: 0 },
    pouvoir: "Une fois par scène, sort de sa blouse un prototype qui règle le problème… et en crée un nouveau.",
    secret: "Le nez de Rudolfine est une de ses ampoules. Elle touche des royalties.",
    img: portrait("ginette")
  },
  {
    key: "maitre-grelot",
    name: "Maître Grelot",
    role: "Avocat du Pôle Nord",
    specialite: "Droit",
    stats: { bricole: 0, baratin: 2, baston: 1 },
    pouvoir: "Une fois par scène, invoque une clause du Contrat de Noël : un PNJ doit s'y plier ou négocier.",
    secret: "N'a jamais eu son diplôme : celui qui est encadré est en papier cadeau.",
    img: portrait("maitre-grelot")
  }
];
