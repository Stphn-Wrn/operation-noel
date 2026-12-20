import { systemPath } from "../constants.js";

// Objets absurdes à distribuer en cours de partie. Icônes dans assets/items/<clé>.png.
const icon = (key) => systemPath(`assets/items/${key}.png`);

export const ITEMS = [
  { key: "poulet", img: icon("poulet"), name: "Poulet de combat", degats: "1d6", effet: "Fait cot-cot avant chaque attaque." },
  { key: "chaussette", img: icon("chaussette"), name: "Chaussette de téléportation", effet: "Téléporte le porteur dans une autre chaussette." },
  { key: "biscuit", img: icon("biscuit"), name: "Biscuit de vérité", effet: "Le prochain personnage qui le mange doit dire une vérité embarrassante." },
  { key: "agrafeuse", img: icon("agrafeuse"), name: "Agrafeuse administrative", effet: "Immobilise une cible en l'agrafant à un formulaire." },
  { key: "creme", img: icon("creme"), name: "Crème anglaise", degats: "10", effet: "L'ennemie jurée de la bûche : lui fait perdre 10 PV." },
  { key: "chocolat", img: icon("chocolat"), name: "Chocolat chaud", soin: 2, effet: "+2 PV. Avec ou sans guimauve, selon la convention collective." },
  { key: "biscuit-magique", img: icon("biscuit-magique"), name: "Biscuit magique", soin: 4, effet: "+4 PV. Ne pas confondre avec le biscuit de vérité." },
  { key: "trousse", img: icon("trousse"), name: "Trousse de secours elfique", soin: 3, effet: "+3 PV. Contient surtout des pansements à paillettes." },
  { key: "sieste", img: icon("sieste"), name: "Sieste syndicale", soinComplet: true, effet: "Récupération complète, à utiliser après une scène. Droit acquis de haute lutte." }
];
