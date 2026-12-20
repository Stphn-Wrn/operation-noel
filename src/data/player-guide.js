// Guide du joueur : lisible par toute la table (droit « observateur »), ouvert depuis la fiche.
export const PLAYER_GUIDE_KEY = "guide-joueurs";
const OBSERVER = 2;

export const PLAYER_GUIDE = {
  key: PLAYER_GUIDE_KEY,
  name: "Opération Noël — Guide du joueur",
  ownership: { default: OBSERVER },
  pages: [
    {
      name: "1. En deux minutes",
      html: `<p>Vous êtes les employés les moins compétents du Pôle Nord. Vous avez jusqu'à minuit pour sauver Noël.</p>
<p><strong>La règle d'or :</strong> une idée absurde bien défendue vaut souvent mieux qu'un bon jet de dé. Le monde réagit sérieusement à vos bêtises : profitez-en.</p>
<ul>
<li>Pour tenter quelque chose de risqué, cliquez sur une caractéristique de votre fiche.</li>
<li>Le <strong>Panache</strong> est votre joker : gardez-en un pour les grands moments.</li>
<li>Personne ne meurt. Au pire, vous finissez coincé dans une imprimante.</li>
</ul>`
    },
    {
      name: "2. Votre fiche",
      html: `<ul>
<li><strong>Bricole</strong> : réparer, hacker, fabriquer, manipuler.</li>
<li><strong>Baratin</strong> : négocier, mentir, convaincre, improviser.</li>
<li><strong>Baston</strong> : combattre, intimider, foncer, résister.</li>
<li><strong>Panache</strong> : vos points de bravoure (2 au départ).</li>
<li><strong>PV</strong> : 12. À 0, vous êtes KO.</li>
<li><strong>Pouvoir</strong> : votre talent unique. S'il est limité à une fois par scène, cochez « Utilisé cette scène » ; la case se décoche toute seule à la scène suivante.</li>
<li><strong>Voix, démarche ou mauvaise habitude</strong> : choisissez-en une et tenez-la. Exploiter son défaut rapporte du Panache.</li>
<li><strong>Secret</strong> : ne le dites à personne… sauf si c'est drôle.</li>
</ul>`
    },
    {
      name: "3. Faire un test",
      html: `<p>Cliquez sur <strong>Bricole</strong>, <strong>Baratin</strong> ou <strong>Baston</strong>. Une fenêtre vous demande combien de Panache dépenser (+5 par point), puis le dé est lancé : 1d20 + la caractéristique. <em>Maj + clic</em> lance directement, sans Panache.</p>
<table><tr><th>Résultat</th><th>Ce qui se passe</th></tr>
<tr><td>8 ou moins</td><td>Échec catastrophique (et parfois une catastrophe tirée par le MJ)</td></tr>
<tr><td>9 à 14</td><td>Ça marche… avec une complication</td></tr>
<tr><td>15 à 19</td><td>Réussite</td></tr>
<tr><td>20 et plus</td><td>Réussite spectaculaire</td></tr></table>`
    },
    {
      name: "4. Le Panache",
      html: `<p>Un point de Panache permet de :</p>
<ul>
<li>ajouter <strong>+5</strong> à un jet (à choisir avant de lancer) ;</li>
<li>décrire un détail favorable dans la scène (« Heureusement, j'ai toujours un extincteur sur moi ») ;</li>
<li>transformer un échec en réussite avec complication : bouton <strong>« Panache »</strong> sur la carte du jet, dans le chat.</li>
</ul>
<p><strong>On en regagne</strong> en faisant rire la table, en exploitant son défaut ou en prenant une décision particulièrement absurde. C'est le MJ qui le donne.</p>`
    },
    {
      name: "5. Combat",
      html: `<p>Maximum 4 rounds, et un combat peut toujours être remplacé par une négociation, une ruse ou un gag. À votre tour, une action :</p>
<ul>
<li><strong>Attaque</strong> : 1d20 + Baston, touche si le résultat atteint la Défense de l'adversaire (12 en général), 1d6 dégâts. Ciblez son jeton avant d'attaquer.</li>
<li><strong>Attaque spectaculaire</strong> : pareil, mais 1d6 + 2 dégâts… et une complication si vous ratez.</li>
<li><strong>Se défendre</strong> : vous renoncez à agir ; la prochaine attaque reçue fait 3 dégâts de moins. Vous pouvez aussi protéger un allié proche (dites-le au MJ).</li>
<li><strong>Aider un allié</strong>, <strong>utiliser un objet</strong> ou <strong>tenter une action spéciale</strong> : décrivez, le MJ vous dit quoi lancer.</li>
</ul>
<h2>Comment faire dans Foundry</h2>
<ol>
<li><strong>Ciblez</strong> l'ennemi : survolez son jeton et appuyez sur <kbd>T</kbd>.</li>
<li>Cliquez sur <strong>Attaque</strong> ou <strong>Attaque spectaculaire</strong> sur votre fiche.</li>
<li>Si ça touche, cliquez sur <strong>« Dégâts »</strong> dans la carte du chat. Le MJ les applique.</li>
</ol>`
    },
    {
      name: "6. Points de vie, KO et soins",
      html: `<table><tr><th>Dégâts</th><th>Effet</th></tr>
<tr><td>1–2</td><td>Petit bobo, humiliation</td></tr>
<tr><td>3–4</td><td>Coup sérieux, blessure cartoon</td></tr>
<tr><td>5–6</td><td>Gros impact, projection spectaculaire</td></tr></table>
<p><strong>À 0 PV, vous êtes KO</strong> (inconscient, enseveli sous des cadeaux, coincé dans une imprimante…). Vous ne pouvez plus agir normalement, mais un allié peut vous relever avec une action et une idée absurde, ou un soin. Vous récupérez 3 PV à la fin de la scène. Pas de mort dans ce one-shot.</p>
<h2>Objets</h2>
<p>Le MJ distribue des objets absurdes en cours de partie ; ils apparaissent sur votre fiche.</p>
<ul>
<li>Objet de soin (chocolat chaud +2, trousse elfique +3, biscuit magique +4, sieste syndicale : tout) : bouton <strong>Utiliser</strong>. Il soigne le personnage que vous ciblez, ou vous-même si vous ne ciblez personne.</li>
<li>Objet qui fait des dégâts (poulet de combat…) : bouton avec la formule de dégâts.</li>
</ul>`
    },
    {
      name: "7. Le terminal du Pôle Nord",
      html: `<p>Quand le MJ le décide, l'écran du Pôle Nord s'ouvre chez tout le monde. C'est le même écran pour toute la table : quand quelqu'un clique, tout le monde voit le résultat.</p>
<p>Il commence <strong>verrouillé</strong> : le mot de passe est quelque part dans la pièce. Cherchez.</p>
<h2>Explorer le réseau</h2>
<p>Une fois connectés, vous pouvez vous promener dans tout le Pôle Nord, lieu par lieu, et fouiller les fichiers. Tout se fait à la souris :</p>
<ul>
<li><strong>À gauche, les lieux</strong> : cliquez pour y aller. Une coche pour ceux déjà visités, un cadenas pour ce qui est verrouillé.</li>
<li><strong>Au centre, les dossiers et fichiers</strong> : cliquez sur un texte pour le lire, sur une image pour l'afficher.</li>
<li><strong>En haut</strong>, le chemin où vous êtes (cliquable) et la flèche pour remonter d'un dossier.</li>
<li><strong>Pour fermer</strong> un texte ou une image, cliquez sur la croix.</li>
</ul>
<p>Petit lexique : <code>.txt</code> ou <code>.log</code>, c'est un texte à lire ; <code>.jpg</code>, une photo. Un nom qui commence par un point est un dossier caché. Pas de panique, rien ne peut se casser : on peut cliquer partout et se tromper autant qu'on veut.</p>
<p>Les images cachent des indices pour la suite. Certains dossiers ne se montrent pas au premier coup d'œil : si vous connaissez leur nom, tapez-le dans la barre d'adresse (en haut à droite) et validez avec Entrée. Et la salle serveur ne s'ouvre qu'avec une clé complète…</p>
<p>Vous pouvez rouvrir l'écran à tout moment : bouton « traîneau » dans la barre d'outils à gauche, puis « Terminal ».</p>`
    }
  ]
};
