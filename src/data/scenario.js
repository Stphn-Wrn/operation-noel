// Planning du one-shot (240 minutes) et indices de secours par scène.
// Les indices sont donnés dans l'ordre : le dernier débloque toujours la situation.

export const SESSION_MINUTES = 240;

export const FRAGMENTS = ["rouge", "bleu", "vert"];

// Ce que la balise NOËL-9000 dit d'un fragment tant qu'il manque : elle oriente les joueurs vers la scène suivante.
export const FRAGMENT_SIGNALS = {
  rouge: "FABRIQUE — signal immobile, à côté d'un stylo. Statut : confisqué par le syndicat.",
  bleu: "GARAGE — signal à 40 mètres d'altitude, au sommet du Grand Sapin.",
  vert: "CANTINE — contenant comestible, 38 °C. Rythme cardiaque détecté."
};

export const SCENES = [
  {
    id: "briefing",
    title: "Briefing et personnages",
    start: 0,
    minutes: 15,
    speaker: "Comité de direction",
    hints: ["Chacun choisit une voix, une démarche ou une mauvaise habitude. Ensuite, on y va."]
  },
  {
    id: "bureau",
    title: "Bureau du Père Noël",
    start: 15,
    minutes: 30,
    speaker: "Timothé (RH)",
    hints: [
      "« Je dis ça, je dis rien, mais les rennes ne sont pas des chevaux. »",
      "« Huit. Il y en a huit. Comme les lettres de PÈRE NOËL, sans l'espace. Je ne dis plus rien. »",
      "Timothé tape RUDOLPH88 en râlant : « Je vais devoir remplir un formulaire pour ça. »"
    ]
  },
  {
    id: "fabrique",
    title: "Fabrique syndiquée",
    start: 45,
    minutes: 40,
    speaker: "Michel le T-Rex",
    hints: [
      "« Une pause chocolat chaud, ça se discute. Une chaise adaptée, ça ne se discute pas. »",
      "« Deux concessions sérieuses et une proposition qui me fait rire. C'est tout ce que je demande. »",
      "Le T-Rex signe quand même — mais un représentant syndical montera dans le traîneau. Fragment rouge obtenu."
    ]
  },
  {
    id: "garage",
    title: "Garage des rennes",
    start: 85,
    minutes: 35,
    speaker: "Rudolfine",
    hints: [
      "« Le globe météo ? Il ne sert à rien. Vraiment à rien. »",
      "« Un traîneau, il lui faut de l'énergie, une direction et une destination. »",
      "Rudolfine nomme les trois pièces et répare la dernière en soupirant. Les rennes acceptent le vol d'essai : lancez la course. Fragment bleu à l'arrivée."
    ]
  },
  {
    id: "pause",
    title: "Pause",
    start: 120,
    minutes: 10,
    speaker: "Comité de direction",
    hints: ["« Le comité de direction vous remercie de votre engagement. Votre pause est considérée comme du temps de travail non rémunéré. Elle se prend à la cantine. »"]
  },
  {
    id: "cantine",
    title: "Cantine démoniaque",
    start: 130,
    minutes: 25,
    speaker: "Bûche démoniaque",
    hints: [
      "« JE SUIS BLANCHE, JE COULE, JE NE SUIS PAS DU LAIT. »",
      "« MON ENNEMIE VIENT D'UN PAYS DE L'AUTRE CÔTÉ DE LA MANCHE. ELLE A BON GOÛT. MALHEUREUSEMENT. »",
      "« D'ACCORD. RECONNAISSEZ-MOI COMME DESSERT PRINCIPAL ET NON COMME ACCOMPAGNEMENT. » Fragment vert obtenu."
    ]
  },
  {
    id: "serveur",
    title: "Serveur central / Grinch",
    start: 155,
    minutes: 65,
    speaker: "Le Grinch",
    hints: [
      "« Je ne déteste pas Noël. Je déteste votre organisation. »",
      "« Je ne veux pas fermer le Pôle Nord. Je veux un plan. Avec des dates. Et une mutuelle. »",
      "« Proposez-moi une réforme, une seule, sérieuse, et je lève les scellés. Le reste, je le mets en annexe. »"
    ]
  },
  {
    id: "epilogue",
    title: "Épilogue",
    start: 220,
    minutes: 20,
    speaker: "Comité de direction",
    hints: ["La solution des joueurs décide de la fin : réformé, SaaS Premium, chaos absolu ou Grinch en Père Noël."]
  }
];

export function sceneById(sceneId) {
  return SCENES.find((scene) => scene.id === sceneId) ?? null;
}
