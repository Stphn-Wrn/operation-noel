import { COMPLICATIONS } from "./complications.js";

// Livret MJ, une page de journal par chapitre.
export const HANDBOOK = {
  key: "livret",
  name: "Opération Noël, bordel ! — Livret MJ",
  pages: [
    {
      name: "1. Pitch (à lire aux joueurs)",
      html: `<p>Nous sommes le 24 décembre.</p>
<p>À 17h42, le Père Noël a disparu.<br>À 17h43, la production de jouets s'est arrêtée.<br>À 17h44, les rennes ont déposé un préavis de grève.<br>À 17h45, l'intelligence artificielle du Pôle Nord a remplacé tous les cadeaux par des factures.<br>À 17h46, le Grinch a pris le contrôle administratif de l'entreprise.</p>
<p>Vous êtes les employés les moins compétents du Pôle Nord. Vous êtes donc les seuls disponibles.</p>
<p><strong>Votre mission : sauver Noël avant minuit.</strong></p>
<p>Votre employeur vous rappelle que « sauver Noël » ne signifie pas nécessairement « améliorer les conditions de travail ».</p>`
    },
    {
      name: "2. Planning et règles express",
      html: `<h2>Planning : 240 minutes</h2>
<table><tr><th>Temps</th><th>Scène</th><th>Durée</th></tr>
<tr><td>00:00–00:15</td><td>Briefing et personnages</td><td>15 min</td></tr>
<tr><td>00:15–00:45</td><td>Bureau du Père Noël</td><td>30 min</td></tr>
<tr><td>00:45–01:25</td><td>Fabrique syndiquée</td><td>40 min</td></tr>
<tr><td>01:25–02:00</td><td>Garage des rennes</td><td>35 min</td></tr>
<tr><td>02:00–02:10</td><td>Pause</td><td>10 min</td></tr>
<tr><td>02:10–02:35</td><td>Cantine démoniaque</td><td>25 min</td></tr>
<tr><td>02:35–03:40</td><td>Serveur central / Grinch</td><td>65 min</td></tr>
<tr><td>03:40–04:00</td><td>Épilogue</td><td>20 min</td></tr></table>
<p><strong>Règle MJ :</strong> si une scène dépasse son créneau, déclenche une catastrophe, donne l'indice ou fait intervenir un PNJ pressé. On avance. (La console MJ affiche le créneau en orange puis en rouge.)</p>
<h2>Test</h2>
<p>1d20 + caractéristique.</p>
<table><tr><th>Résultat</th><th>Effet</th></tr>
<tr><td>8 ou moins</td><td>Échec catastrophique</td></tr>
<tr><td>9–14</td><td>Réussite avec complication</td></tr>
<tr><td>15–19</td><td>Réussite</td></tr>
<tr><td>20+</td><td>Réussite spectaculaire</td></tr></table>
<h3>Complications (D20)</h3>
<p>Une complication ne fait jamais échouer l'action : elle a lieu, mais elle coûte quelque chose. Improvisez-la selon la scène, ou tirez-la avec le bouton « Complication D20 » (sur la carte du jet ou dans la console). Elle vaut aussi pour une attaque spectaculaire ratée ou un raté rattrapé au Panache.</p>
<ol>${COMPLICATIONS.map((complication) => `<li>${complication}</li>`).join("")}</ol>
<ul><li><strong>Bricole</strong> : réparer, hacker, fabriquer, manipuler.</li><li><strong>Baratin</strong> : négocier, mentir, convaincre, improviser.</li><li><strong>Baston</strong> : combattre, intimider, foncer, résister.</li></ul>
<h2>Panache</h2>
<p>Chaque personnage commence avec 2 points. Un point permet de : ajouter +5 à un jet ; décrire un détail narratif favorable ; transformer un échec en réussite avec complication.</p>
<p>On regagne un point en faisant rire la table, en exploitant son défaut ou en prenant une décision particulièrement absurde.</p>
<h2>Points de vie</h2>
<p>Chaque personnage a <strong>12 PV</strong>. Pas de mort définitive : on veut des situations comiques, pas éliminer un joueur pendant 45 minutes.</p>
<table><tr><th>Dégâts</th><th>Effet</th></tr>
<tr><td>1–2</td><td>Petit bobo, humiliation</td></tr>
<tr><td>3–4</td><td>Coup sérieux, blessure cartoon</td></tr>
<tr><td>5–6</td><td>Gros impact, projection spectaculaire</td></tr>
<tr><td>0 PV</td><td>KO, mais pas mort</td></tr></table>
<p><strong>À 0 PV</strong>, le personnage est inconscient, enseveli sous des cadeaux ou coincé dans une imprimante. Il ne peut plus agir normalement. Un allié peut le relever avec une action et une idée absurde, ou un soin. Il récupère 3 PV après la scène (automatique au changement de scène dans la console).</p>
<h2>Combat</h2>
<p>Maximum 4 rounds. Pas de grille obligatoire. Une action par tour : attaquer, se défendre, aider un allié, utiliser un objet, tenter une action spéciale. Le combat peut être remplacé par une négociation, une ruse ou un gag.</p>
<ul>
<li><strong>Attaque</strong> : 1d20 + Baston contre la Défense de la cible (10 pour un lutin comptable, 12 pour la bûche, 14 pour le Grinch, 12 sans cible). Égal ou plus : touche. En dessous : échec ou complication.</li>
<li><strong>Dégâts</strong> : attaque normale 1d6 ; attaque spectaculaire 1d6 + 2, mais complication si elle rate ; objet spécial selon sa description.</li>
<li><strong>Se défendre</strong> : sacrifier son action pour réduire de 3 les dégâts de la prochaine attaque reçue, ou protéger un allié à proximité (le MJ coche « En garde » sur la fiche de l'allié).</li>
</ul>
<h2>Soins</h2>
<table><tr><th>Objet</th><th>Effet</th></tr>
<tr><td>Chocolat chaud</td><td>+2 PV</td></tr>
<tr><td>Biscuit magique</td><td>+4 PV</td></tr>
<tr><td>Trousse de secours elfique</td><td>+3 PV</td></tr>
<tr><td>Sieste syndicale</td><td>Récupération complète après une scène</td></tr></table>
<h2>Boss</h2>
<table><tr><th>Boss</th><th>PV</th><th>Défense</th></tr>
<tr><td>Lutin comptable (ennemi secondaire)</td><td>6</td><td>10</td></tr>
<tr><td>Bûche démoniaque</td><td>30</td><td>12</td></tr>
<tr><td>Grinch bureaucratique</td><td>40</td><td>14</td></tr></table>
<p><strong>Calibré pour 7 joueurs.</strong> À sept, une table qui cogne inflige environ 10 à 12 dégâts par round : la bûche tient 2 à 3 rounds, le Grinch tout le temps de ses trois phases. Avec moins de joueurs, baissez les PV max sur la fiche : environ 4 PV par joueur pour la bûche, 6 pour le Grinch (5 joueurs : 20 et 30).</p>
<p>La Défense est le score à atteindre avec 1d20 + Baston pour toucher. Ciblez le jeton du PNJ avant d'attaquer : la carte d'attaque utilise alors sa Défense. Sans cible, une attaque touche sur 12 ou plus.</p>
<p>Le Grinch peut aussi être vaincu par négociation, réforme ou sabotage : ses PV représentent sa résistance à la résolution de la crise, pas uniquement sa santé.</p>`
    },
    {
      name: "3. Scène 1 — Le bureau du Père Noël",
      html: `<p><em>00:15–00:45 · 30 minutes</em></p>
<p><strong>Objectif :</strong> entrer dans le terminal NOËL-9000, comprendre ce qui s'est passé et découvrir qu'il faut trois fragments de clé pour atteindre le Père Noël.</p>
<h2>Préparation</h2>
<ul>
<li>Dans la console MJ, passez à la scène « Bureau du Père Noël » : le chrono de scène démarre.</li>
<li>Gardez la fiche de Timothé (RH) ouverte : ses répliques y sont.</li>
<li>Le terminal est caché aux joueurs tant que vous ne cliquez pas sur « Montrer le terminal ».</li>
</ul>
<h2>Mise en place (à lire)</h2>
<blockquote><p>La porte du bureau du Père Noël s'ouvre sur un champ de bataille. Des lettres d'enfants jonchent le sol. Le feu crépite encore dans la cheminée. Sur le bureau, un café fume à côté d'un bonhomme en pain d'épices à moitié entamé. Au fond, la porte d'une grande armoire marquée SERVEUR est restée entrouverte, et une lueur verte en sort. Sur un vieil ordinateur couvert de post-it, un écran clignote :</p>
<p>NOËL-9000 — Production interrompue. Motif : management humain détecté. Père Noël : absent. Dernière activité : « J'en peux plus, je vais me mettre dans le serveur. »</p></blockquote>
<h2>Le lieu, coin par coin</h2>
<p>Pas de carte pour cette scène : décrivez le bureau à voix haute, puis laissez les joueurs dire où ils vont. Une pièce lambrissée, trop chauffée, qui sent le café froid, la cannelle et la panique.</p>
<table><tr><th>Où</th><th>Ce qu'on voit</th><th>Si on fouille</th></tr>
<tr><td>Le bureau</td><td>Un grand bureau en chêne sous des piles de dossiers. Le café fume encore. Un bonhomme en pain d'épices, une jambe en moins.</td><td>L'ordinateur couvert de post-it, avec l'énigme du mot de passe. Dans le tiroir : un tampon « REFUSÉ », une boîte de trombones en forme de sapin et un <strong>Biscuit de vérité</strong> dans son emballage.</td></tr>
<tr><td>La cheminée</td><td>Le feu crépite. Sur le manteau, une rangée de chaussettes brodées au nom de chaque renne. Celle de Rudolph est plus grande que les autres.</td><td>Dans les cendres, une lettre à moitié brûlée : « Démission » (on lit juste ce mot, et la signature : un gros « P. N. »). Une des chaussettes est la <strong>Chaussette de téléportation</strong> : qui la met disparaît un instant dans une autre chaussette du Pôle Nord.</td></tr>
<tr><td>Le sol</td><td>Des centaines de lettres d'enfants, ouvertes et piétinées.</td><td>Piochez-en une pour rire : « Cher Père Noël, je voudrais un poney. Et que papa arrête de parler de ses objectifs trimestriels. » En dessous, des traces de bottes vont droit vers l'armoire SERVEUR.</td></tr>
<tr><td>L'armoire SERVEUR</td><td>Une grande baie beige, porte entrouverte, lueur verte. Un bonnet rouge est resté coincé dans la porte.</td><td>Elle ronronne. Un écran : « ENTRÉE VERROUILLÉE. Accès par la salle serveur uniquement. » Si on insiste, elle recrache le joueur avec un bruit de modem.</td></tr>
<tr><td>Le fauteuil et le portemanteau</td><td>Un fauteuil en cuir encore tiède. Au portemanteau : le manteau rouge, mais pas la hotte.</td><td>Dans la poche du manteau : une liste « Choses à faire avant le 24 », toutes rayées sauf « Prendre des vacances » (entouré trois fois).</td></tr>
<tr><td>Le mur du fond</td><td>Un tableau de liège : planning des tournées, photos d'équipe, organigramme.</td><td>Sur l'organigramme, une case « Inspection » a été ajoutée au feutre, tout en haut, au-dessus du Père Noël. Une flèche, pas de nom. (Rien à expliquer : ça prépare la révélation finale.)</td></tr>
</table>
<h2>Timothé, lapin des RH</h2>
<p>Il vous attend, un dossier sous le bras, épuisé et terriblement poli. Il parle comme une note de service. Il ne sait rien d'utile, mais il le dit très bien.</p>
<ul>
<li>Il ouvre la scène : « Bonjour, les collaborateurs. Votre présence a été sélectionnée par défaut. »</li>
<li>Il refuse de toucher à l'ordinateur : « Ce n'est pas dans ma fiche de poste. »</li>
<li>Il sert de souffleur : c'est lui qui donne les indices de la console (voir plus bas).</li>
</ul>
<h2>Déroulement</h2>
<ol>
<li><strong>Fouiller le bureau</strong> (5 minutes). Laissez les joueurs décrire ce qu'ils examinent. Les post-it sont collés partout autour de l'écran : « Acheter des carottes », « Rappeler le syndicat », « NE PAS OUBLIER LE MOT DE PASSE »… et un seul qui compte, avec l'énigme.</li>
<li><strong>L'énigme du mot de passe.</strong> Lisez ou montrez le post-it : <em>PRÉNOM DU RENNE LE PLUS CÉLÈBRE · NOMBRE DE RENNES CLASSIQUES · NOMBRE DE LETTRES DANS PÈRE NOËL</em>. Réponse : <strong>RUDOLPH88</strong> (Rudolph, 8 rennes traditionnels, 8 lettres sans espace ni accent). Le terminal accepte les minuscules, les espaces et les accents.</li>
<li><strong>Montrer le terminal.</strong> Cliquez sur « Montrer le terminal » dans la console : il s'ouvre chez tout le monde. Les joueurs tapent eux-mêmes le mot de passe. Si votre table n'est pas à l'aise avec l'informatique, lisez d'abord le texte d'accueil de la section « 8 bis. Le réseau du terminal ». Un mauvais essai affiche « ACCESS DENIED. Administrator: GRINCH. » : c'est la première fois qu'ils voient le nom du Grinch, laissez l'effet.</li>
<li><strong>Explorer.</strong> Une fois connectés, ils arrivent dans le bureau et <code>mission.txt</code> s'ouvre tout seul : c'est le briefing (Père Noël dans le serveur, grèves, trois fragments à la FABRIQUE, au GARAGE et à la CANTINE). Ensuite, ils cliquent où ils veulent.</li>
</ol>
<h2>Ce qu'il y a dans le terminal (bureau)</h2>
<table><tr><th>Fichier</th><th>Ce que les joueurs apprennent</th></tr>
<tr><td><code>webcam_bureau.jpg</code></td><td>À 17h42, le Père Noël plonge dans la baie serveur du bureau, hotte sur le dos, l'air ravi.</td></tr>
<tr><td><code>santa.log</code></td><td>La chronologie : le Père Noël part, la production s'arrête, les rennes font grève, les cadeaux deviennent des factures, le Grinch obtient les droits d'administrateur.</td></tr>
<tr><td><code>mail_syndicat.txt</code></td><td>Le T-Rex de l'atelier exige des conditions de travail dignes : ça prépare la scène 2.</td></tr>
<tr><td><code>budget.xls</code>, <code>secret.txt</code></td><td>Des gags. <code>secret.txt</code> glisse que le Grinch avait raison sur les conditions de travail.</td></tr>
</table>
<h2>La baie serveur du bureau</h2>
<p>La baie du bureau n'est qu'une entrée : le Père Noël y a plongé, et le réseau l'a aspiré jusqu'au serveur central, dans la salle serveur. Une minute plus tard, le Grinch a verrouillé cette entrée (dernière ligne de <code>santa.log</code>). Si un joueur veut plonger à son tour, la baie le recrache poliment : « ENTRÉE VERROUILLÉE. Accès par la salle serveur uniquement. » Il n'y a pas d'autre chemin : il faut les trois fragments.</p>
<h2>Les dossiers cachés</h2>
<p>Deux dossiers n'apparaissent nulle part : <code>.grinch</code> (l'enquête du Grinch, qui annonce la révélation finale) et <code>.ne_pas_ouvrir</code> (le dossier perso du Père Noël : dix photos gênantes, un pur gag et un moyen de pression pour la négociation finale). Pour y entrer, il faut taper leur nom dans la barre d'adresse du terminal (en haut à droite) puis Entrée. Une fois découverts, ils restent affichés dans le bureau. Vous êtes prévenu en privé dans le chat la première fois qu'ils y entrent.</p>
<p>Deux fichiers du bureau soufflent leur nom : la dernière ligne de <code>santa.log</code> (« GRINCH: mkdir .grinch ») et <code>rappel_perso.txt</code> (« Ranger les photos dans .ne_pas_ouvrir »). Pour teaser à voix haute, piochez dans ces répliques, une par scène au plus :</p>
<ul>
<li><strong>Timothé</strong>, scène 1 : « Le Grinch rangeait ses affaires dans des dossiers qui commencent par un point. Il disait que ça les rendait invisibles. Je trouve ça très peu transparent. »</li>
<li><strong>Timothé</strong>, scène 1 : « Le Père Noël m'a fait signer une décharge : je ne dois jamais, au grand jamais, taper <em>point ne pas ouvrir</em>. Je ne sais même pas ce que ça veut dire. »</li>
<li><strong>Michel le T-Rex</strong>, scène 2 : « Le Grinch, il passait nous voir avec son petit carnet. Il notait tout. Il disait qu'il gardait ça dans un dossier à son nom. »</li>
<li><strong>Rudolfine</strong>, scène 3 : « Le patron passe ses nuits sur l'ordi à « ranger ses photos ». Il rigole tout seul. C'est inquiétant. »</li>
<li><strong>Le Père Noël</strong>, scène finale, s'il comprend qu'ils ont fouillé : « Vous… vous n'avez pas ouvert <em>ce</em> dossier ? Dites-moi que vous n'avez pas ouvert ce dossier. »</li>
</ul>
<p>S'ils trouvent ces dossiers dès la scène 1, ce n'est pas grave : ils arriveront à la scène finale avec des soupçons, et le Grinch s'en amusera.</p>
<h2>Plusieurs façons d'avancer</h2>
<p>Aucun personnage n'est indispensable. Quelques idées selon qui est à la table :</p>
<ul>
<li><strong>Kevin</strong> (Accès) : son badge ouvre la porte du bureau, et il connaît le Wi-Fi par cœur.</li>
<li><strong>Bernard</strong> (Administration) : il exige de Timothé un formulaire d'accès au terminal, que Timothé finit par remplir lui-même… en y écrivant le mot de passe.</li>
<li><strong>Ginette</strong> (Invention) : un jet de Bricole à 15 ou plus pour « hacker » l'ordinateur. Vous tapez alors le mot de passe pour eux.</li>
<li><strong>Maître Grelot</strong> (Droit) : il invoque le droit d'accès aux documents administratifs ; Timothé cède en soupirant.</li>
<li><strong>Gribouille</strong> (Pyromanie) : il veut brûler l'ordinateur. Laissez-le menacer : Timothé donne le mot de passe pour sauver le matériel.</li>
</ul>
<h2>Si ça bloque</h2>
<p>Bouton « Indice » de la console, dans l'ordre, dit par Timothé :</p>
<ol><li>Vers 5 minutes : « Je dis ça, je dis rien, mais les rennes ne sont pas des chevaux. »</li>
<li>Vers 8 minutes : « Huit. Il y en a huit. Comme les lettres de PÈRE NOËL, sans l'espace. »</li>
<li>Vers 10 minutes : Timothé tape RUDOLPH88 en râlant : « Je vais devoir remplir un formulaire pour ça. »</li></ol>
<h2>Fin de scène et transition</h2>
<p>La scène est finie quand les joueurs ont lu la mission et savent où sont les fragments. Il n'y a pas de fragment ici. Laissez le terminal ouvert : ils y reviendront pour la fabrique, le garage et la cantine.</p>
<blockquote><p>Timothé consulte sa montre : « Bien. La fabrique est à droite après la machine à café. Je vous préviens : ils sont en grève, et ils ont un T-Rex. »</p></blockquote>
<p>Passez à la scène suivante dans la console : les pouvoirs sont remis à zéro et chacun récupère 3 PV.</p>`
    },
    {
      name: "4. Scène 2 — La fabrique syndiquée",
      html: `<p><em>00:45–01:25 · 40 minutes</em></p>
<p>Michel le T-Rex syndicaliste (répliques sur sa fiche).</p>
<p><strong>Préparation :</strong> activez la scène Foundry « Atelier » (onglet Scènes, dossier Opération Noël). Michel est déjà posé au milieu de l'atelier, devant le tapis roulant à l'arrêt. Faites entrer les joueurs par la grande porte du haut.</p>
<h2>Mise en place (à lire)</h2>
<blockquote><p>La grande porte s'ouvre sur un hangar en bois qui sent la sciure, la peinture fraîche et le chocolat chaud refroidi. Des guirlandes clignotent au plafond. Au milieu, le grand tapis roulant est à l'arrêt : un cheval à bascule, un ours en peluche et des cubes attendent, figés, devant la machine à emballer rouge. Les établis sont abandonnés, les pinceaux encore trempés dans les pots. Les lutins sont assis par terre, bras croisés, une pancarte sur les genoux : « JOUETS OUI, EXPLOITATION NON ». Devant le tapis, un T-Rex en écharpe syndicale vous attend, un stylo coincé entre ses deux minuscules doigts. « Enfin. La direction. On commençait à croire que vous n'existiez pas. »</p></blockquote>
<h2>Le lieu, coin par coin</h2>
<p>Sur la carte « Atelier » : la grande porte en haut, une petite porte de service en bas, le tapis roulant au centre. Michel est debout juste devant, côté bas.</p>
<table><tr><th>Où</th><th>Ce qu'on voit</th><th>Si on fouille</th></tr>
<tr><td>Le tapis roulant (centre)</td><td>Une longue chaîne de jouets en cours : cubes, voitures, cheval à bascule, ours, et trois paquets déjà emballés au bout.</td><td>Les paquets emballés contiennent des factures pliées en forme de jouets. Une étiquette : « Généré par NOËL-9000 à 17h45 ». Le cadeau du milieu fait tic-tac (c'est un réveil, mais laissez-les paniquer).</td></tr>
<tr><td>La machine à emballer (centre droit)</td><td>Un gros caisson rouge, bandes jaunes et noires au sol : zone dangereuse.</td><td>Un voyant « GRÈVE » clignote. Un jet de Bricole la relance… et elle emballe le premier objet à portée : un joueur, un lutin ou Michel. C'est une complication parfaite si la négociation traîne.</td></tr>
<tr><td>Les établis (quatre coins)</td><td>Des pots de peinture renversés, des scies, des étaux, des jouets à moitié finis. Deux poêles à bois ronronnent en haut.</td><td>Un carnet de commandes vide depuis 17h45. Une boîte de pansements à paillettes : la <strong>Trousse de secours elfique</strong>. Sous un établi, un lutin qui dort, avec un panneau « JE SUIS EN PAUSE LÉGALE ».</td></tr>
<tr><td>Les caisses et les cartons (haut et bas)</td><td>Des caisses clouées, de la paille, des planches empilées.</td><td>Un carton marqué « RETOURS » : des jouets renvoyés par des enfants, avec des avis (« Une étoile. Le robot m'a jugé. »). Tout au fond, emballé dans du papier bulle, un <strong>Poulet de combat</strong>. Personne ne sait d'où il vient.</td></tr>
<tr><td>Les étagères (droite)</td><td>Des toupies, des pyramides à empiler, des boîtes de couleurs.</td><td>Le tableau de service : 364 jours cochés sur 365. Le seul jour libre est le 25 décembre, rayé à la main et remplacé par « inventaire ».</td></tr>
<tr><td>Le sol</td><td>De la sciure, des copeaux, des traces de pas.</td><td>Les grosses traces de Michel tournent en rond devant le tapis : il fait les cent pas depuis 17h43. À côté, une petite chaise d'enfant cassée : il a essayé de s'asseoir. (Voilà pourquoi il réclame une chaise adaptée.)</td></tr>
</table>
<h2>Mini-jeu : négociation syndicale</h2>
<ol><li><strong>Proposition</strong> : chaque joueur propose une revendication ou une concession (pause chocolat chaud, droit à la déconnexion, prime de dangerosité pour les jouets explosifs, mutuelle couvrant les blessures causées par les Lego…).</li>
<li><strong>Défense</strong> : un joueur défend la proposition pendant 20 secondes, sans rire ni se contredire.</li>
<li><strong>Objection</strong> : « Et si un enfant me met au micro-ondes ? » Le joueur doit répondre sérieusement.</li></ol>
<p><strong>Réussite :</strong> deux concessions pertinentes et une proposition drôle → accord signé, <strong>fragment rouge</strong>. <strong>Échec :</strong> il accepte quand même, mais impose un représentant syndical dans le traîneau.</p>
<h2>Mini-jeu cadeau — 90 secondes</h2>
<p><strong>Quand :</strong> juste après la négociation, qu'elle ait réussi ou échoué, et avant l'alarme. Comptez 5 à 10 minutes en tout, explications comprises. Si la négociation s'enlise, vous pouvez aussi le lancer au milieu pour relancer l'énergie de la table.</p>
<p><strong>Pourquoi dans la fiction :</strong> les lutins acceptent de reprendre le travail, mais ils n'ont plus rien à fabriquer. Depuis 17h45, NOËL-9000 envoie des factures à la place des commandes (c'est dans <code>santa.log</code>). Le syndicat exige donc que la « nouvelle direction », c'est-à-dire les joueurs, prouve qu'elle sait encore ce qu'est un cadeau.</p>
<h3>Amener le mini-jeu</h3>
<p>Lisez ou paraphrasez, en Michel le T-Rex :</p>
<blockquote><p>« Accord signé. Très bien. Mais je ne relance pas les tapis roulants pour rien : depuis ce soir, la machine ne nous envoie que des factures. Plus une seule commande. Alors c'est vous la direction, maintenant. Prouvez-nous que vous savez encore ce qu'est un cadeau. »</p></blockquote>
<p>Michel tend aux joueurs, de ses petits bras, un <em>bon de commande vierge</em>. Les lutins grévistes s'assoient en cercle comme un jury. L'un d'eux sort un sablier.</p>
<h3>Déroulement</h3>
<ol>
<li><strong>Le tirage</strong> : cliquez sur <strong>« Cadeau »</strong> dans la console MJ. Une carte arrive dans le chat pour toute la table, avec une <strong>cible</strong> (pour qui est le cadeau) et une <strong>contrainte</strong> (ce que le cadeau doit respecter). Lisez-la à voix haute, toujours en Michel. Sans la console, utilisez les tables aléatoires « Cadeau — cibles » et « Cadeau — contraintes » du dossier Opération Noël.</li>
<li><strong>La réflexion</strong> : 30 secondes, chacun pour soi, en silence. Le sablier tourne.</li>
<li><strong>Les présentations</strong> : chaque joueur présente son cadeau en 10 à 15 secondes, comme un pitch devant le comité syndical. Quoi, pourquoi ça respecte la contrainte, pourquoi la cible va l'adorer. Chronométrez à la montre et coupez sans pitié : ça fait partie du jeu. Avec 6 ou 7 joueurs, prévoyez 2 minutes plutôt que 90 secondes.</li>
<li><strong>Le vote</strong> : à main levée, et on ne vote pas pour soi. Les quatre critères (originalité, cohérence, potentiel commercial, risque de catastrophe) aident à argumenter, mais il n'y a pas de note à calculer : la table vote pour le cadeau qu'elle préfère. Michel annonce : « Le comité passe au vote. »</li>
<li><strong>La récompense</strong> : le gagnant gagne <strong>1 Panache</strong>. Ajoutez-le depuis la section Panache de la console MJ, ou le joueur clique sur « + » sur sa fiche. En cas d'égalité, Michel tranche : il choisit toujours le cadeau le plus dangereux.</li>
</ol>
<h3>Exemple</h3>
<p>Cible : <em>Un dragon végétarien</em>. Contrainte : <em>Il doit pouvoir exploser</em>.</p>
<ul>
<li>« Un chou-fleur pyrotechnique. Il le croque, ça fait un feu d'artifice, et pour la première fois il crache du feu sans culpabiliser. »</li>
<li>« Un potager en kit, livré avec des graines de piment qui explosent à maturité. Écologique, éducatif, dévastateur. »</li>
</ul>
<h3>Conseils au MJ</h3>
<ul>
<li>Il n'y a pas de mauvaise réponse : une idée absurde mais défendue avec conviction vaut mieux qu'une idée sage.</li>
<li>Si un joueur sèche, il peut reprendre l'idée d'un voisin en la rendant pire. Michel adore.</li>
<li>Si la combinaison tirée n'inspire personne, recliquez sur « Cadeau » : Michel froisse le bon et en prend un autre.</li>
<li>Avec des joueurs timides, jouez par équipes de deux.</li>
<li>Gardez le cadeau gagnant en tête : il devient la première commande de la fabrique, et vous pouvez le ressortir plus tard (il apparaît dans le traîneau, il explose à la cantine, le Grinch le passe en note de frais…).</li>
</ul>
<h3>Conclure</h3>
<p>Michel tamponne le bon de commande avec sa tête, faute de bras assez longs. Les tapis roulants redémarrent, les lutins se remettent au travail en chantant… et c'est là que l'alarme retentit.</p>
<p><em>Transition : une alarme retentit. Le garage est bloqué par les rennes.</em></p>`
    },
    {
      name: "5. Scène 3 — Le garage des rennes",
      html: `<p><em>01:25–02:00 · 35 minutes</em></p>
<p><strong>Objectif :</strong> réparer le traîneau, convaincre les rennes de voler, et gagner le vol d'essai pour récupérer le <strong>fragment bleu</strong>.</p>
<h2>Préparation</h2>
<ul>
<li>Passez à la scène « Garage des rennes » dans la console.</li>
<li>Activez la scène Foundry « Garage » (onglet Scènes, dossier Opération Noël) : le traîneau est au centre, les stalles à gauche, la réserve à droite. Rudolfine et trois jetons « Rennes en grève » sont déjà autour de la table de la réserve, en pleine partie de cartes. Si un joueur incarne Rudolfine, son jeton est déjà en place. Faites entrer les autres par la grande porte du bas.</li>
<li>Gardez le plan du traîneau sous la main : c'est l'image <code>schema_traineau.jpg</code> du terminal (dossier garage). Vous pouvez la montrer à toute la table depuis la console, section des images.</li>
<li>La course se joue au clavier, chacun sur son écran (étape 2). Sans ordinateur, prévoyez la version papier : un moyen de compter 12 cases (des jetons, une piste dessinée, un dé posé sur la table).</li>
</ul>
<h2>Mise en place (à lire)</h2>
<blockquote><p>Le garage sent le foin et l'huile de moteur. Le traîneau est posé sur des cales, capot ouvert, entouré de pièces détachées. Huit rennes jouent aux cartes autour d'un bidon retourné. Aucun ne lève les yeux. Au-dessus d'eux, une banderole : « PRÉAVIS DE GRÈVE — S.N.R. ». Un poste de radio grésille un chant de Noël. Une renne en blouson d'aviateur pose ses cartes et vous regarde enfin : « Vous êtes la direction ? Ça tombe bien. On a une liste. »</p></blockquote>
<h2>Le lieu, coin par coin</h2>
<p>Sur la carte « Garage » : trois parties séparées par des poteaux. Les stalles à gauche, l'atelier du traîneau au centre, la réserve à droite. La grande porte double, en bas, donne sur la neige.</p>
<table><tr><th>Où</th><th>Ce qu'on voit</th><th>Si on fouille</th></tr>
<tr><td>Le traîneau (centre)</td><td>Rouge et or, sur des cales, le panneau latéral ouvert sur des engrenages. Le cristal du moteur est éteint.</td><td>Les trois pièces à réparer (étape 1). Les patins dorés ont été démontés et traînent par terre : quelqu'un les a cirés au beurre de cacahuète.</td></tr>
<tr><td>L'établi et le tableau d'outils (centre gauche et haut)</td><td>Des clés, des tournevis, une burette, des jerricans rouges.</td><td>Tout ce qu'il faut pour Bricole. Un bidon étiqueté « Huile de renne — NE PAS BOIRE » (bien sûr que quelqu'un va la boire : 1 PV de moins, et il parle en rimes jusqu'à la fin de la scène).</td></tr>
<tr><td>La table à cartes (centre bas)</td><td>Un plan de vol déroulé, un compas, le schéma du traîneau.</td><td>C'est le <code>schema_traineau.jpg</code> du terminal, en vrai. Dans la marge, Rudolfine a écrit : « Le globe ne sert à rien. J'insiste. »</td></tr>
<tr><td>Les tonneaux (centre droit)</td><td>Trois tonneaux qui luisent faiblement en bleu.</td><td>De la poussière d'étoile, le carburant du moteur magique. Une poignée suffit à rallumer le cristal (jet de Bricole facilité, à 12). Trop, et le traîneau décolle tout seul de dix centimètres.</td></tr>
<tr><td>Les stalles (gauche)</td><td>Cinq box de paille, des harnais, des seaux. Un lit de camp avec une couverture dans le couloir.</td><td>Chaque box a une plaque : Tornade, Danseur, Furie… Sur le lit de camp, un réveil réglé à 4h du matin et un carnet : « Heures sup. de décembre : 212. Payées : 0. » Dans un seau, des carottes, et un <strong>Chocolat chaud</strong> encore tiède.</td></tr>
<tr><td>La réserve (droite)</td><td>Des caisses, des cordes, et la table de cartes des rennes.</td><td>Les rennes jouent à la belote, et ils trichent. Sur la table, la liste des revendications et un trousseau de clés de tous les box (le hangar des pièces détachées, lui, ne s'ouvre qu'avec un badge : celui de Kevin, par exemple). Dans une caisse : des guirlandes, des cloches, une banderole « MEILLEUR PATRON DU MONDE » jamais déroulée.</td></tr>
<tr><td>La grande porte (bas)</td><td>Grande ouverte sur la neige, des traces de patins qui partent vers la piste.</td><td>La piste d'essai. Au loin, tout en haut du Grand Sapin, une petite lueur bleue : le fragment.</td></tr>
</table>
<h2>Les rennes et Rudolfine</h2>
<p><strong>Rudolfine</strong> est la déléguée syndicale des rennes. Si un joueur l'incarne, c'est son moment : elle connaît tout le monde, et les rennes l'écoutent. Si personne ne la joue, elle est là comme PNJ et parle au nom des rennes.</p>
<p>Les revendications (elles sont aussi dans <code>preavis_greve.txt</code>) :</p>
<ul>
<li>la reconnaissance du rôle du nez rouge ;</li>
<li>la réparation du moteur magique ;</li>
<li>la fin des heures supplémentaires ;</li>
<li>un vrai plan de carrière.</li>
</ul>
<p>Les rennes acceptent de voler si le traîneau est réparé (c'est leur deuxième revendication) et si les joueurs leur promettent au moins une autre chose de façon convaincante. Un engagement écrit, un discours, une promotion inventée sur le moment : tout marche si c'est drôle ou sincère.</p>
<h2>Étape 1 — Réparer le traîneau (10 à 15 minutes)</h2>
<p>Le plan montre trois pièces indispensables et un globe barré :</p>
<table><tr><th>Pièce</th><th>Fonction</th><th>Problème et solutions possibles</th></tr>
<tr><td>Moteur magique</td><td>Fournit l'énergie</td><td>Le cristal est éteint. Le rallumer : Bricole, une source d'énergie absurde (le nez de Rudolfine, un pétard de Gribouille, une invention de Ginette), ou une bonne idée.</td></tr>
<tr><td>Gouvernail</td><td>Oriente le traîneau</td><td>Grippé par la rouille depuis 1997. Le débloquer : Baston pour forcer, Bricole pour le graisser.</td></tr>
<tr><td>Boussole festive</td><td>Définit la destination</td><td>Elle ne pointe que vers « vacances ». La reprogrammer : Bricole, ou Baratin pour la convaincre.</td></tr></table>
<p>Un jet par pièce, à 15 ou plus. Une réussite avec complication répare quand même, mais ajoute un défaut amusant (le traîneau klaxonne à chaque virage, la boussole parle). Un échec ne bloque pas : la pièce reste à réparer, et une catastrophe peut tomber (bouton « Catastrophe » de la console).</p>
<p><strong>Le globe météo</strong> est un piège : il ne sert à rien. Si quelqu'un le branche : « Félicitations. Vous avez activé la météo de vacances. Il pleut des congés payés. » Les rennes arrêtent aussitôt de travailler pour fêter ça, et il faut les remettre au travail.</p>
<h2>Étape 2 — Le vol d'essai (15 minutes)</h2>
<p><strong>Pourquoi une course ?</strong> La sécurité, c'est la première revendication des rennes : pas question de faire la tournée de Noël dans un traîneau réparé à la va-vite par des employés qu'ils ne connaissent pas. Le vol d'essai prouve deux choses à la fois : que la réparation tient, et que la nouvelle direction tient parole en venant voler avec eux. Les rennes gardent le fragment bleu comme garantie : ils l'ont accroché à la balise d'arrivée du circuit d'essai, au sommet du Grand Sapin. Pour l'avoir, il faut y arriver en volant, tous ensemble.</p>
<p>Rudolfine l'annonce ainsi :</p>
<blockquote><p>« Convention collective des rennes, article 12 : pas de tournée sans vol d'essai homologué. Le dernier traîneau non homologué a fini dans une cheminée en Belgique. Le fragment est au sommet du Grand Sapin. Vous le voulez ? Montez. Tous. La direction vole avec les équipes, ou elle ne vole pas. »</p></blockquote>
<h3>La course en direct (au clavier)</h3>
<p>Chaque joueur tient un poste et joue sur son propre écran, en temps réel. Le pilote conduit à l'aveugle : son écran est noir, il ne voit ni la piste ni les obstacles. Et plus le traîneau avance, plus il va vite. Tout repose sur la communication à voix haute. Comptez 2 à 3 minutes de course, et 5 minutes pour les explications.</p>
<table><tr><th>Poste</th><th>Ce qu'il voit</th><th>Touches</th><th>Son activité</th></tr>
<tr><td>Pilote</td><td>Rien : un écran noir</td><td>← →</td><td>Change de couloir (trois couloirs). Il ne voit rien, il ne sent que les chocs.</td></tr>
<tr><td>Copilote</td><td>Le radar : la piste et les obstacles</td><td>aucune</td><td>Guide le pilote à la voix : « Gauche ! Non, l'autre gauche ! »</td></tr>
<tr><td>Mécanicien</td><td>La vitesse et la température du moteur</td><td>↑ ↓</td><td>Règle la vitesse. Trop vite trop longtemps : le moteur surchauffe et cale 3 secondes.</td></tr>
<tr><td>Dresseur</td><td>L'humeur des rennes</td><td>R E N S</td><td>Quand un renne se déconcentre, une lettre s'affiche : 3 secondes pour la taper. Raté ou mauvaise lettre : les rennes boudent, vitesse bridée.</td></tr>
<tr><td>Gardien des cadeaux</td><td>La cargaison</td><td>Q (gauche) · D (droite)</td><td>Un cadeau glisse après un choc, un virage ou une attaque de lutins : 2,5 secondes pour le rattraper du bon côté, sinon il est perdu.</td></tr>
<tr><td>Navigateur</td><td>La boussole festive</td><td>J (gauche) · L (droite)</td><td>L'aiguille dérive : il la garde dans la zone verte. Hors du cap, le traîneau avance deux fois moins vite.</td></tr>
<tr><td>Radio</td><td>La tour de contrôle</td><td>chiffres 0 à 9</td><td>La tour demande le code de vol. Le code s'affiche <em>sur l'écran d'un autre poste</em> : la radio doit le demander et le taper en 8 secondes, sinon la tour bride la vitesse.</td></tr></table>
<p>Les postes s'enchaînent : chaque collision ralentit le traîneau et fait glisser un cadeau, chaque virage peut en faire glisser un, et plus le mécanicien accélère, moins le pilote a de temps pour réagir.</p>
<p><strong>Lancer la course.</strong></p>
<ol>
<li>Dans la console MJ, section « Course de traîneau », cliquez sur « Montrer la course » : la fenêtre s'ouvre chez tout le monde.</li>
<li>Chacun choisit son personnage pour un poste, dans la fenêtre. Un personnage ne tient qu'un poste : ceux déjà pris sont grisés dans les autres listes. Chaque poste rappelle ses touches.</li>
<li><strong>Entraînement (recommandé).</strong> Cliquez sur « Entraînement ». La course démarre, mais rien ne compte : chaque écran affiche une consigne simple, les événements (lettre des rennes, cadeau qui glisse, appel de la tour) arrivent vite pour que chacun essaie, et il n'y a pas de temps limite. Chaque poste est coché quand il a réussi son geste ; vous voyez la liste dans la vue d'ensemble. Quand tout le monde est coché, cliquez sur « Terminer l'entraînement » : on revient au choix des postes, sans bilan ni fragment.</li>
<li>Cliquez sur « Départ ! ». Chaque joueur voit maintenant l'écran de son poste. Vous, et les joueurs sans poste, voyez la vue d'ensemble : la piste avec les obstacles et l'état de chaque poste, et vous seul voyez le code de vol.</li>
<li>Pendant la course, les touches des postes ne bougent plus les jetons. Laissez la table crier.</li>
<li>Au Grand Sapin, la course s'arrête : le <strong>fragment bleu est coché automatiquement</strong> et le chat annonce le bilan (temps, collisions, cadeaux perdus, cadeaux rattrapés, rennes calmés, appels de la tour réussis). Notez les cadeaux perdus pour l'épilogue.</li>
</ol>
<p><strong>Bon à savoir.</strong></p>
<ul>
<li>Il y a sept postes, un par joueur. Un poste vide ne joue pas : sans dresseur, les rennes ne font pas de caprices ; sans mécanicien, le traîneau garde une vitesse de croisière ; sans radio, la tour n'appelle pas.</li>
<li>Un joueur qui a deux personnages peut tenir deux postes : les touches ne se chevauchent pas.</li>
<li>Le MJ tient lui-même les postes dont le personnage n'appartient à aucun joueur : pratique pour remplacer un absent.</li>
<li>Pour tester seul avant la partie : attribuez des personnages aux postes, cliquez sur « Mode test : jouer tous les postes » en bas de la fenêtre, puis sur « Départ ! ». Vous recevez les écrans et les touches de tous les postes.</li>
<li>La course a trois étapes : <em>Décollage de l'atelier</em> (obstacles espacés, pour s'échauffer), <em>Traversée de la forêt de sapins</em> (obstacles serrés) et <em>Tempête au-dessus du Grand Sapin</em> (obstacles très serrés, événements plus fréquents). Chaque passage d'étape s'annonce sur tous les écrans et laisse 3 secondes de répit, sans obstacle ni événement : profitez-en pour raconter le décor.</li>
<li>Le traîneau accélère tout au long du parcours : au pied du Grand Sapin, il va deux fois plus vite qu'au départ. Une équipe qui joue bien arrive en 2 minutes environ. Une équipe désorganisée met jusqu'à 5 minutes : au-delà, le traîneau arrive quand même, en retard.</li>
<li>« Arrivée narrative » arrête la course à tout moment (le fragment bleu est coché). « Nouvelle course » revient au choix des postes, pour rejouer avec d'autres postes.</li>
<li>La course tourne sur l'ordinateur du MJ : ne fermez pas Foundry et ne rechargez pas la page pendant la course.</li>
</ul>
<h3>Version papier (sans ordinateur)</h3>
<p>Si la table n'a pas d'écran, jouez la course en tours, avec les règles ci-dessous.</p>
<p><strong>Les postes.</strong> Chaque joueur prend un poste : <em>pilote</em> (direction), <em>mécanicien</em> (accélération), <em>dresseur</em> (les rennes), <em>gardien des cadeaux</em> et <em>copilote</em> (annonce les manœuvres). Sur papier, le navigateur et la radio deviennent des passagers qui donnent des conseils ; à moins de cinq joueurs, certains cumulent.</p>
<p><strong>Un tour de course.</strong> Annoncez un obstacle, ou tirez-le au d6. Le joueur dont le poste correspond fait le jet. Les autres décrivent ce qu'ils font, et une bonne idée donne +2.</p>
<table><tr><th>d6</th><th>Obstacle</th><th>Qui fait le jet</th><th>En cas d'échec</th></tr>
<tr><td>1</td><td>Sapin</td><td>Pilote, Bricole</td><td>Ralentissement : −1 case</td></tr>
<tr><td>2</td><td>Bonhomme de neige</td><td>Pilote, Baston</td><td>Détour : 1 case maximum au tour suivant</td></tr>
<tr><td>3</td><td>Inspecteur fiscal</td><td>Copilote, Baratin</td><td>Immobilisation : le traîneau n'avance pas ce tour-ci</td></tr>
<tr><td>4</td><td>Nid de lutins</td><td>Gardien des cadeaux, Baston</td><td>Un cadeau tombe (notez-le pour l'épilogue)</td></tr>
<tr><td>5</td><td>Panneau « travaux »</td><td>Mécanicien, Bricole</td><td>Recul d'une case</td></tr>
<tr><td>6</td><td>Les rennes veulent une pause</td><td>Dresseur, Baratin</td><td>Pas d'avancée ce tour-ci</td></tr></table>
<p><strong>Avancer.</strong> Réussite spectaculaire : 4 cases. Réussite : 3 cases. Réussite avec complication : 2 cases et une complication. Échec : l'effet de l'obstacle. Il faut 12 cases. Comptez 4 à 6 tours.</p>
<p><strong>Trop long ?</strong> Passez à trois jets collectifs maximum (le pilote, le dresseur et le mécanicien) et racontez le résultat. Le traîneau arrive toujours : la seule question est dans quel état.</p>
<h2>Plusieurs façons d'avancer</h2>
<ul>
<li><strong>Rudolfine</strong> (Pilotage) : la pilote toute désignée de la course en direct. En version papier, son pouvoir annule un obstacle par scène.</li>
<li><strong>Ginette</strong> (Invention) : elle répare une pièce avec un prototype, qui crée un nouveau problème pendant la course.</li>
<li><strong>Jean-Neige</strong> (Résistance) : il se met à l'avant comme bouclier contre le bonhomme de neige (un cousin).</li>
<li><strong>Bernard</strong> ou <strong>Maître Grelot</strong> : l'inspecteur fiscal est pour eux. Un bon argument et il remonte dans sa voiture.</li>
<li><strong>Kevin</strong> (Accès) : son badge ouvre le hangar des pièces détachées.</li>
</ul>
<h2>Si ça bloque</h2>
<p>Bouton « Indice », dit par Rudolfine :</p>
<ol><li>« Le globe météo ? Il ne sert à rien. Vraiment à rien. »</li>
<li>« Un traîneau, il lui faut de l'énergie, une direction et une destination. »</li>
<li>Elle nomme les trois pièces, répare elle-même la dernière en soupirant, et les rennes acceptent le vol d'essai : lancez la course.</li></ol>
<h2>Récompense et transition</h2>
<p>Au sommet du Grand Sapin, les joueurs décrochent le <strong>fragment bleu</strong>. Avec la course en direct, il est coché tout seul ; sinon, cochez-le dans la section « Fragments de clé » de la console : toute la table voit le compteur passer à 2/3. Si le représentant syndical de la scène 2 est dans le traîneau, il prend des notes sur chaque manœuvre.</p>
<blockquote><p>Le traîneau se pose dans un nuage de neige. Les rennes se félicitent, l'un d'eux pleure un peu. Puis une sirène retentit : « Pause réglementaire. Tout le personnel est prié de quitter son poste pendant dix minutes et de rejoindre la cantine, conformément à la convention collective. Goûter offert. »</p></blockquote>
<p>La balise du fragment, dans le chat, vient de localiser le dernier fragment : « CANTINE — contenant comestible, 38 °C. Rythme cardiaque détecté. » Laissez la table faire le lien entre la pause, le goûter et ce signal.</p>
<p>Passez à la pause dans la console.</p>`
    },
    {
      name: "6. Pause",
      html: `<p><em>02:00–02:10 · 10 minutes</em></p><p>Dans la fiction, la pause se prend devant les portes de la cantine, fermées « pour mise en place du goûter ». De l'autre côté, quelque chose respire. Les joueurs y entrent à la reprise.</p><p>Lancez une musique de Noël (le module « Lecteur YouTube synchronisé » s'en charge pour toute la table).</p><p>« Le comité de direction vous remercie de votre engagement. Votre pause est considérée comme du temps de travail non rémunéré. »</p>`
    },
    {
      name: "7. Scène 4 — La cantine démoniaque",
      html: `<p><em>02:10–02:35 · 25 minutes</em></p>
<p><strong>Objectif :</strong> calmer, vaincre ou convaincre la bûche démoniaque pour récupérer le <strong>fragment vert</strong>. C'est une scène courte et rythmée : maximum 4 rounds de combat.</p>
<h2>Pourquoi les joueurs viennent, et pourquoi la bûche</h2>
<ul>
<li><strong>Ils viennent pour la pause.</strong> La sirène de fin du garage envoie tout le personnel à la cantine pour le goûter. La scène démarre quand les portes s'ouvrent.</li>
<li><strong>Ils savent ce qu'ils cherchent.</strong> Depuis le fragment précédent, la balise du chat dit : « CANTINE — contenant comestible, 38 °C. Rythme cardiaque détecté. » Dans le terminal, <code>alerte_buche.txt</code> précise que le dessert brille en vert de l'intérieur et parle de sa fève.</li>
<li><strong>Le fragment est sa fève.</strong> Pour le récupérer, il faut couper la bûche, et la bûche refuse. C'est le conflit de la scène : elle ne rendra la fève que si on la bat, si on l'attendrit, ou si on la reconnaît enfin comme dessert principal.</li>
</ul>
<h2>Préparation</h2>
<ul>
<li>Passez à la scène « Cantine démoniaque » dans la console.</li>
<li>Activez la scène Foundry « Cantine » (onglet Scènes, dossier Opération Noël) : la bûche est déjà posée sur la grande table du réfectoire. Le frigo à l'énigme n'est pas dessiné : placez-le dans la cuisine, à gauche. Faites entrer les jetons des joueurs par la porte du bas.</li>
<li>Ouvrez la fiche de la Bûche démoniaque (PV 30, Défense 12, attaque 1d6) : double-clic sur son jeton.</li>
<li>Gardez sous la main l'objet « Crème anglaise » (dossier Opération Noël des objets) : vous le donnerez aux joueurs s'ils la fabriquent.</li>
</ul>
<h2>Mise en place (à lire)</h2>
<blockquote><p>Les portes de la cantine s'ouvrent enfin. La salle est vide : pas de goûter, pas de lutins. Ça sent le chocolat chaud et le marron grillé. Sur la grande table, sous une cloche à dessert géante, quelque chose respire, et une lueur verte pulse à l'intérieur, au rythme d'un cœur. À côté, un couteau à bûche long comme un bras. Une étiquette est scotchée sur la cloche : « RÉSERVÉ — NE PAS TOUCHER ». La cloche tremble. Les fourchettes s'entrechoquent dans leur bac. Et soudain, deux yeux jaunes s'allument sous le verre.</p></blockquote>
<p>Dès qu'un joueur touche la cloche ou le couteau, regarde la bûche de travers ou prononce le mot « dessert », elle se réveille et hurle :</p>
<blockquote><p>« VOUS AVEZ PRIS MON CRÉNEAU DE RÉSERVATION. ET MAINTENANT VOUS VOULEZ MA FÈVE ? PERSONNE NE ME COUPE. »</p></blockquote>
<h2>Le lieu, coin par coin</h2>
<p>Sur la carte « Cantine » : la cuisine à gauche (sol de pierre, fours), le réfectoire à droite (parquet, grandes tables), séparés par le comptoir de service. Deux petites salles au fond, en haut à droite. La porte d'entrée est en bas.</p>
<table><tr><th>Où</th><th>Ce qu'on voit</th><th>Si on fouille</th></tr>
<tr><td>La grande table (réfectoire, en haut)</td><td>La bûche sous sa cloche, au milieu des assiettes et des bonshommes en pain d'épices.</td><td>Un carton plié : « Menu du 24 : entrée, plat, fromage, dessert : <em>bûche (si reste de la place)</em> ». C'est ça qui l'a vexée. Le montrer à la bûche la met hors d'elle, ou ouvre la négociation.</td></tr>
<tr><td>Les autres tables</td><td>Des couverts pour cent lutins, des tasses encore pleines.</td><td>Des projectiles : fourchettes, biscuits durs comme du bois, tasses. Une assiette contient un <strong>Biscuit magique</strong> (« ne pas confondre avec le biscuit de vérité », dit une étiquette).</td></tr>
<tr><td>Le comptoir de service (milieu)</td><td>Des plats de tartes, de marrons, de sauces, une brique de lait.</td><td>De quoi se défendre : des tartes à lancer, un bac de marrons (la bûche adore et déteste ça à la fois). La brique de lait n'est pas de la crème anglaise : la bûche ricane si on la lui lance.</td></tr>
<tr><td>La cuisine (gauche)</td><td>Un four à pain, deux cheminées, un fourneau avec un chaudron qui bout, des tables couvertes de farine et de rouleaux à pâtisserie.</td><td>Placez-y le frigo à l'énigme (voir plus bas). Le chaudron, c'est du chocolat chaud. On peut y tremper n'importe quoi, ou n'importe qui. Les sacs de farine font de parfaits écrans de fumée (une attaque de la bûche ratée d'office).</td></tr>
<tr><td>Les petites salles (en haut à droite)</td><td>La salle des chefs et la salle des stagiaires, avec des tonneaux et des sacs.</td><td>Sur le mur de la salle des stagiaires, une photo encadrée : « Kevin, stagiaire de l'année (14 fois de suite) ». Dans un tonneau, de la vanille : un des ingrédients de la crème anglaise, si les joueurs l'ont oubliée.</td></tr>
<tr><td>La porte (bas)</td><td>Un paillasson rouge, un sapin en pot.</td><td>Un registre de réservation de la salle. Créneau de 18h à minuit : « Bûche ». Tout est raturé et réécrit au nom du comité de direction.</td></tr>
</table>
<h2>La bûche</h2>
<p>Trois mètres de chocolat, des cornes en sucre d'orge, du feu sur le dos. Elle parle EN MAJUSCULES et se prend très au sérieux. Elle n'est pas méchante : elle est vexée d'être toujours servie en dernier.</p>
<ul>
<li><strong>Marrons balistiques</strong> : attaque à distance, 1d6.</li>
<li><strong>Roulade chocolatée</strong> : elle roule sur deux ou trois personnages à la fois, 1d6 chacun, mais elle rate son tour suivant (elle doit se remettre debout).</li>
<li><strong>Défense 12</strong> : une attaque touche sur 12 ou plus à 1d20 + Baston.</li>
</ul>
<h2>Trois façons d'en venir à bout</h2>
<p><strong>1. La crème anglaise (10 dégâts).</strong> C'est sa faiblesse. Pour en avoir, il faut la trouver puis la fabriquer :</p>
<ul>
<li><em>La trouver.</em> L'énigme est gravée sur la porte du frigo, fermé par un cadenas à mot de passe : <em>« Je suis blanche, je coule, je ne suis pas du lait. Je suis l'ennemie de la bûche. Et mon nom évoque un pays qui a donné beaucoup de desserts à la France. »</em> Réponse : <strong>crème anglaise</strong>. Les joueurs qui ont ouvert <code>recette_tachee.jpg</code> dans le terminal ont déjà la réponse, et c'est très bien : ils ont été curieux.</li>
<li><em>La fabriquer.</em> Le frigo contient le lait, les œufs, le sucre et la vanille. Un jet de Bricole à 12 ou plus, pendant que les autres occupent la bûche. Réussite : donnez l'objet « Crème anglaise » au personnage (glissez-le sur sa fiche). Avec une réussite spectaculaire, il y en a pour deux lancers.</li>
<li><em>L'utiliser.</em> Lancer la crème ne demande pas de jet. Bouton « Crème anglaise (−10) » sur la fiche de la bûche.</li>
</ul>
<p><strong>2. Le chant de Noël (3 dégâts).</strong> Si toute la table chante ensemble, pour de vrai, la bûche perd 3 PV, attendrie. Ça marche une fois par round. Bouton « Chant de Noël (−3) » sur sa fiche.</p>
<p><strong>3. La négociation.</strong> À tout moment, un joueur peut arrêter le combat et parler. La bûche n'attend qu'une chose : <em>« Je veux être reconnue comme dessert principal et non comme accompagnement. »</em> Un jet de Baratin à 15 ou plus, ou une vraie promesse drôle (un menu réécrit, une affiche, un discours), et elle se calme.</p>
<p>Et bien sûr, on peut aussi la cogner. Au bout de 4 rounds, si elle n'est pas à 0 PV, elle s'effondre d'épuisement, ou elle accepte de négocier.</p>
<h2>Plusieurs façons d'avancer</h2>
<ul>
<li><strong>Ginette</strong> (Invention) : son pouvoir peut fournir une crème anglaise industrielle… instable.</li>
<li><strong>Gribouille</strong> (Pyromanie) : la bûche est déjà en feu. Lui dire qu'elle est inflammable n'arrange rien, mais c'est spectaculaire.</li>
<li><strong>Jean-Neige</strong> (Résistance) : il encaisse les marrons pour les autres, et peut se reformer s'il fond.</li>
<li><strong>Maître Grelot</strong> (Droit) : il plaide la cause de la bûche, ou la sienne, devant elle.</li>
<li><strong>Bernard</strong> (Administration) : il lui fait remplir une réclamation en trois exemplaires. Elle adore.</li>
</ul>
<h2>Si ça bloque</h2>
<p>Bouton « Indice », hurlé par la bûche elle-même (elle ne peut pas s'empêcher de parler de son ennemie) :</p>
<ol><li>« JE SUIS BLANCHE, JE COULE, JE NE SUIS PAS DU LAIT. »</li>
<li>« MON ENNEMIE VIENT D'UN PAYS DE L'AUTRE CÔTÉ DE LA MANCHE. ELLE A BON GOÛT. MALHEUREUSEMENT. »</li>
<li>« D'ACCORD. RECONNAISSEZ-MOI COMME DESSERT PRINCIPAL ET NON COMME ACCOMPAGNEMENT. » La bûche se rend.</li></ol>
<h2>Récompense et transition</h2>
<p>Vaincue, calmée ou convaincue, la bûche crache le <strong>fragment vert</strong>, sa fève, sans qu'on ait eu besoin de la couper. Cochez-le dans la console : le compteur passe à 3/3 et la salle serveur s'ouvre dans le terminal.</p>
<blockquote><p>Un bip retentit dans toutes les poches. Sur chaque écran du Pôle Nord, le même message : « CLÉ D'ACCÈS COMPLÈTE. Le directeur vous attend en salle serveur. Merci d'essuyer vos pieds. »</p></blockquote>
<p>Passez à la scène finale dans la console. Les joueurs cliquent sur « Salle serveur » dans le terminal.</p>`
    },
    {
      name: "8. Scène finale — Le serveur central",
      html: `<p><em>02:35–03:40 · 65 minutes</em></p>
<p><strong>Objectif :</strong> obtenir que le Grinch lève la fermeture du Pôle Nord, pour que le Père Noël sorte du serveur. On ne gagne pas en l'assommant : on gagne en le convainquant que le Pôle Nord peut changer.</p>
<h2>Le secret du Grinch</h2>
<p>Le Grinch s'appelle en réalité <strong>Grégoire Rinch</strong> (« G. Rinch » sur son badge). Il est <strong>inspecteur du travail</strong>, section Pôle Nord. Depuis des mois, il enquête discrètement sur l'entreprise : 14 ans de signalements restés sans réponse, dont un stagiaire en stage depuis 14 ans. Ce soir, il est venu pour un contrôle inopiné : le 24 décembre, le seul jour où personne ne peut lui dire « repassez plus tard ».</p>
<p>Il est arrivé à 17h43 dans un bureau vide : le Père Noël venait de plonger dans la baie serveur. Il a fait valoir son droit d'accès aux locaux et aux systèmes (droits d'administrateur à 17h46), mis les lieux sous scellés (baie du bureau verrouillée à 17h48), puis il s'est installé dans la salle serveur pour attendre « l'employeur ou son représentant ». C'est-à-dire les joueurs. Il n'a rien fait au Père Noël : celui-ci est parti tout seul, en burn-out.</p>
<p>Le Grinch n'est pas méchant. Il est méticuleux, sarcastique, épuisé, et il a raison sur le fond. Jusqu'ici, les joueurs n'ont vu que ses traces (« Administrator: GRINCH », <code>santa.log</code>, son dossier caché) : laissez-les croire qu'il est le méchant, et gardez la révélation pour le moment où il sort sa carte.</p>
<h2>Préparation</h2>
<ul>
<li>Les trois fragments ouvrent la salle serveur : cochez-les dans la section « Fragments de clé » de la console MJ ; les joueurs cliquent ensuite sur « Salle serveur » dans le terminal.</li>
<li>Activez la scène Foundry « Salle serveur » (onglet Scènes, dossier Opération Noël). Le Grinch est déjà posé devant la grande baie centrale, celle où le Père Noël est enfermé ; son bureau impeccable (formulaires, tampon, calculatrice) est à gauche. Les joueurs entrent par la porte du bas.</li>
<li>Pour montrer le Père Noël dans son écran, affichez <code>santa_ecran.jpg</code> depuis la console.</li>
<li>Ouvrez la fiche du Grinch : ses 40 PV servent de jauge pour toute la scène, et les boutons en haut de sa fiche appliquent le barème ci-dessous.</li>
</ul>
<h2>L'arrivée (à lire)</h2>
<blockquote><p>La porte s'ouvre sur une moquette grise qui n'a pas été changée depuis 1997. Des dizaines de machines beiges ronronnent, une imprimante crache des factures sans s'arrêter. Au fond, sur l'écran de la grande baie, le Père Noël en pyjama rouge vous fait coucou, puis se cache derrière une icône. Devant la baie, une silhouette poilue en costume trois pièces tamponne des formulaires sans lever les yeux. « Vous êtes l'employeur ? Non. Ses représentants, alors. Essuyez vos pieds, c'est de la moquette de 1997. »</p></blockquote>
<h2>Le lieu, coin par coin</h2>
<p>Sur la carte « Salle serveur » : la porte et son paillasson en bas, la grande baie NOËL-9000 en haut au centre, des rangées de machines beiges contre tous les murs. Des câbles rouges et blancs, scotchés au sol, relient tout à la baie : ce sont les scellés du Grinch.</p>
<table><tr><th>Où</th><th>Ce qu'on voit</th><th>Si on fouille</th></tr>
<tr><td>La grande baie NOËL-9000 (haut, centre)</td><td>Trois armoires soudées, des voyants, un nœud de câbles de toutes les couleurs. Sur l'écran, le Père Noël.</td><td>Il parle à travers le haut-parleur, la voix pixelisée. Débrancher un câble au hasard : il change de couleur, puis de langue. Un scellé officiel barre la trappe : « Ne pas ouvrir avant levée de la fermeture administrative ». Le casser compte comme un coup porté au Grinch (une ligne au procès-verbal).</td></tr>
<tr><td>Le bureau du Grinch (gauche)</td><td>Impeccable : lampe de banquier verte, piles de formulaires alignées, tampon, calculatrice, café, fauteuil en cuir.</td><td>Son dossier d'enquête, en papier, avec des onglets de couleur (c'est le <code>.grinch</code> du terminal). Un tiroir fermé contient sa carte professionnelle. Sur un post-it : « Ne pas s'énerver. Ils ne savent pas. » Il y a aussi une <strong>Agrafeuse administrative</strong> : s'ils la prennent, il le note.</td></tr>
<tr><td>Le petit bureau (haut, droite)</td><td>Un vieil ordinateur, une tasse, des classeurs bleus et jaunes.</td><td>Le poste de l'ancien informaticien, parti en 2003. Les classeurs : 14 ans de signalements des lutins, tamponnés « LU » par le Père Noël, jamais traités. Une preuve en or pour la négociation.</td></tr>
<tr><td>L'imprimante (bas, droite)</td><td>Une imprimante à aiguilles qui crache du papier en continu, un ruban de factures jusqu'au sol.</td><td>Les factures de NOËL-9000, une par enfant du monde. On peut l'arrêter (Bricole), lui lancer quelque chose ou s'y emmêler. Le Grinch : « Ne touchez pas, c'est une pièce à conviction. »</td></tr>
<tr><td>Les postes de travail (bas)</td><td>Deux vieux ordinateurs, des disquettes par terre.</td><td>Les disquettes s'appellent « Noël 1997 », « Noël 1998 »… jusqu'à aujourd'hui. Personne n'a jamais rien sauvegardé d'autre. L'un des écrans affiche « Sauvegarde de Noël : 3 % ».</td></tr>
<tr><td>Le paillasson (porte)</td><td>« BIENVENUE » brodé, avec du houx.</td><td>Celui qui ne s'essuie pas les pieds se fait reprendre, à chaque fois, sans exception : « C'est noté. » (Ses vrais tics sont dans « 8 ter. Antisèche : jouer le Grinch ».)</td></tr>
</table>
<h2>La révélation</h2>
<p>Laissez d'abord les joueurs l'accuser : vol de Noël, piratage, prise d'otage. Il écoute, prend des notes, demande l'orthographe de chaque nom. Puis il sort sa carte :</p>
<blockquote><p>« Grégoire Rinch. Inspection du travail, section Pôle Nord. Contrôle inopiné. Je n'ai rien volé : j'ai mis les locaux sous scellés. Et votre patron ne s'est pas fait enlever : il s'est mis en arrêt maladie dans un serveur. »</p></blockquote>
<p>Il déroule ses constats, ceux de son dossier : 364 jours de travail par an, des rennes payés en carottes, des lutins en contrat précaire, un stagiaire depuis 14 ans, une comptabilité des cadeaux douteuse, un informatique de 1997, des heures supplémentaires jamais déclarées. Si les joueurs ont lu <code>.grinch</code>, il le sait : « Vous avez lu mon dossier. Enfin quelqu'un qui lit mes rapports. »</p>
<p>Le Père Noël intervient depuis son écran, quand vous voulez : « Je ne sors pas tant qu'il est là ! Il m'a envoyé 412 lettres recommandées ! » Le Grinch, sans lever les yeux : « 413. Celle de ce matin compte. »</p>
<p><strong>Vous n'êtes pas à l'aise avec l'administratif ?</strong> Lisez d'abord la section « 8 ter. Antisèche : jouer le Grinch » : trois tics, des répliques toutes faites et trois tables aléatoires.</p>
<h2>Comment ça se joue</h2>
<p>Les <strong>40 PV du Grinch</strong> mesurent sa résistance : tant qu'il en reste, la fermeture administrative tient et le Père Noël reste dans son serveur. À 0, il lève les scellés. Retirez les PV sur sa fiche à chaque étape :</p>
<table><tr><th>Ce qui arrive</th><th>Effet</th></tr>
<tr><td>Une phase réussie</td><td>−8 PV</td></tr>
<tr><td>Une phase brillante (toute la table a été drôle ou convaincante)</td><td>−12 PV</td></tr>
<tr><td>Une phase ratée</td><td>Il ajoute une ligne au procès-verbal : un joueur perd 1 Panache (ou 1d6 PV de paperasse s'il n'en a plus)</td></tr>
<tr><td>Une vraie proposition de réforme (sa faiblesse)</td><td>−15 PV, à tout moment</td></tr>
<tr><td>Un coup de poing (Défense 14, 1d6)</td><td>Les dégâts comptent, mais chaque coup ajoute une ligne au procès-verbal, et il riposte à la paperasse (voir ci-dessous).</td></tr>
</table>
<h2>S'ils le frappent</h2>
<p>C'est permis, et ça marche : Défense 14, les dégâts comptent sur ses PV. Mais il ne se bat pas comme un monstre. Il encaisse, rajuste sa cravate, et note :</p>
<blockquote><p>« Obstacle aux fonctions d'un inspecteur du travail. Article 24-B. C'est noté. Continuez, je vous en prie, j'ai encore de l'encre. »</p></blockquote>
<ul>
<li><strong>Sa riposte, c'est la paperasse.</strong> À son tour, il « attaque » le dernier joueur qui l'a frappé (1d6, bouton d'attaque de sa fiche) : convocation, amende, formulaire en sept exemplaires, avertissement écrit. Les dégâts sont des PV de paperasse : le personnage s'effondre sous les dossiers, pas sous les coups.</li>
<li><strong>Chaque coup ajoute une ligne au procès-verbal.</strong> Comptez-les : vous les ressortirez dans l'épilogue (une amende par ligne, un stage de « management bienveillant » obligatoire, Kevin condamné à refaire son stage depuis le début…).</li>
<li><strong>À 0 PV par la force, rien n'est réglé.</strong> Le Grinch est KO, mais les scellés tiennent : seul un inspecteur peut les lever. Le Père Noël, depuis son écran : « Vous avez assommé l'inspecteur du travail ?! Je ne sors plus. Jamais. » Il revient à lui au round suivant, avec 10 PV, et dicte la suite du procès-verbal. Il faut quand même lui répondre (phases, formulaire, réforme) et passer par la question finale. Une table qui s'entête à cogner va droit à la fin C, le chaos absolu.</li>
</ul>
<p>Si un joueur frappe dès son entrée, avant la révélation, laissez faire : c'est le moment idéal pour qu'il sorte sa carte, en se frottant la joue.</p>
<h2>Phase 1 — Le contrôle des dépenses</h2>
<p>Il ouvre le registre des dépenses du Pôle Nord. Chaque joueur défend une dépense absurde pendant 20 secondes : 400 kg de fromage, 17 lance-flammes, 9 tonnes de paillettes, une piscine de crème anglaise, des costumes de Nicolas le lutin, un traîneau de remplacement en or massif. Réussite si plus de la moitié des défenses le font douter (ou rire, même s'il ne le montre pas).</p>
<h2>Phase 2 — L'audition</h2>
<p>Il exige un « langage administratif neutre ». Chaque joueur parle 15 secondes de la situation sans dire « Noël », « cadeau » ni « Père Noël ». À chaque faute : « Votre intervention sera inscrite au procès-verbal. » Réussite si plus de la moitié des joueurs tiennent.</p>
<h2>Phase 3 — Le formulaire 38-B</h2>
<p>Il pose sur la table la « demande de reprise d'activité » (le fichier <code>formulaire_38B.txt</code> du terminal) : motif, responsable, budget, nombre de lutins concernés, nombre de rennes sous-payés, justification de la tradition, signature d'un supérieur hiérarchique absent. Les joueurs peuvent le remplir, le falsifier, le détruire… ou le remplacer par une proposition de réforme. C'est là que la plupart des tables trouvent sa faiblesse.</p>
<h2>Plusieurs façons d'avancer</h2>
<ul>
<li><strong>Kevin</strong> : le stagiaire depuis 14 ans, c'est lui. Il est le témoin clé du dossier, et le Grinch le traite avec une douceur inattendue.</li>
<li><strong>Rudolfine</strong> : syndicaliste, elle est son alliée naturelle. Elle peut négocier à sa place, ou contre lui.</li>
<li><strong>Maître Grelot</strong> : il conteste la procédure. Un vice de forme bien trouvé vaut une phase réussie (−8).</li>
<li><strong>Bernard</strong> : il remplit le formulaire 38-B parfaitement, en trois exemplaires. Le Grinch en est ému aux larmes.</li>
<li><strong>Ginette</strong> : elle invente une machine à réformer. Elle marche à moitié.</li>
<li><strong>Gribouille</strong> : il veut brûler le procès-verbal. Il y en a une copie. Il y a toujours une copie.</li>
<li><strong>Jean-Neige</strong> : il propose un congé annuel en chambre froide pour tout le monde.</li>
</ul>
<h2>Question finale</h2>
<p>Quand le Grinch tombe à 0 PV, ou quand la discussion arrive à son terme, il pose sa question :</p>
<blockquote><p>« Est-ce que Noël peut être sauvé sans maintenir le système qui l'a rendu nécessaire ? »</p></blockquote>
<p>Réformer l'entreprise, libérer le Père Noël, créer une coopérative, confier Noël aux rennes, transformer le Pôle Nord en SaaS, faire du Grinch le nouveau Père Noël, donner tous les cadeaux au hasard… Leur réponse choisit la fin (section 9). Une réforme crédible mène à la fin A : le Grinch lève les scellés, le Père Noël sort de son écran en pyjama, et le Grinch accepte le poste de DRH.</p>
<h2>Si ça bloque</h2>
<p>Bouton « Indice » de la console, dit par le Grinch :</p>
<ol><li>« Je ne déteste pas Noël. Je déteste votre organisation. »</li>
<li>« Je ne veux pas fermer le Pôle Nord. Je veux un plan. Avec des dates. Et une mutuelle. »</li>
<li>« Proposez-moi une réforme, une seule, sérieuse, et je lève les scellés. Le reste, je le mets en annexe. »</li></ol>`
    },
    {
      name: "8 ter. Antisèche : jouer le Grinch",
      html: `<p><strong>Pas besoin de rien connaître à l'administratif.</strong> Le Grinch n'a pas besoin d'avoir raison sur le droit : il doit seulement <em>sonner</em> administratif, et rester calme pendant que les joueurs s'agitent. Plus ils s'énervent, plus il est poli. C'est ça qui fait rire.</p>
<h2>Ses trois tics</h2>
<ol>
<li><strong>Il demande un justificatif.</strong> À tout. « Vous avez un document ? » Quoi que les joueurs répondent, il veut une preuve écrite. S'ils en inventent une, il la tamponne.</li>
<li><strong>Il cite un article inventé.</strong> Toujours le même : <em>l'article 24-B</em>. Il ne dit jamais ce qu'il contient. Variante : « alinéa 3 », « annexe C ».</li>
<li><strong>Il note.</strong> Tout ce qui est drôle, bête ou insolent : « C'est noté. » Mimez l'écriture. Ça suffit.</li>
</ol>
<h2>Trois tables pour ne jamais sécher</h2>
<p>Dans les tables aléatoires du dossier Opération Noël :</p>
<ul>
<li><strong>Grinch — répliques (D20)</strong> : quand vous ne savez pas quoi répondre, lancez et lisez.</li>
<li><strong>Grinch — sanctions (D12)</strong> : quand une phase rate ou qu'un joueur le frappe, la ligne ajoutée au procès-verbal et sa conséquence.</li>
<li><strong>Grinch — exigences (D12)</strong> : ce qu'il veut entendre. Si les joueurs sèchent, le Grinch en lit une en exemple : « Par exemple, un contrat pour Kevin. Je dis ça, je dis rien. »</li>
</ul>
<h2>Si les joueurs disent… le Grinch répond</h2>
<table><tr><th>Les joueurs</th><th>Le Grinch</th></tr>
<tr><td>« C'est la magie de Noël ! »</td><td>« La magie n'est pas une ligne budgétaire. Reformulez. »</td></tr>
<tr><td>« C'est la tradition ! »</td><td>« Le travail des enfants aussi, c'était une tradition. Suivant. »</td></tr>
<tr><td>« On n'a pas le temps ! »</td><td>« Moi, j'ai tout mon temps. C'est mon métier d'avoir le temps. »</td></tr>
<tr><td>« Les lutins sont heureux ! »</td><td>« Vous avez une enquête de satisfaction ? Signée par des lutins ? Non. »</td></tr>
<tr><td>« C'est pas nous, c'est le Père Noël ! »</td><td>« Il est dans le serveur. Vous êtes ses représentants. Félicitations. »</td></tr>
<tr><td>Ils inventent une loi</td><td>Il la vérifie dans son classeur, longuement : « … Elle existe. Je suis aussi surpris que vous. » (Accordez-leur la victoire si c'est drôle.)</td></tr>
<tr><td>Ils le menacent</td><td>« Menace envers un agent. Article 24-B. Continuez, j'ai encore de l'encre. »</td></tr>
<tr><td>Ils le flattent</td><td>Il rougit, tousse, et retire 2 PV quand même : il est humain.</td></tr>
<tr><td>Ils proposent une vraie mesure</td><td>Il arrête d'écrire, lève les yeux : « … Développez. » C'est le signe qu'ils ont trouvé.</td></tr>
</table>
<h2>Comment juger une phase</h2>
<p>Ne jugez pas le droit, jugez la table. Une réponse est réussie si elle fait rire, si elle est sincère, ou si elle propose quelque chose de concret pour les lutins, les rennes ou Kevin. Une réponse ratée, c'est une réponse molle ou une esquive. Dans le doute, donnez la réussite : la scène doit avancer.</p>`
    },
    {
      name: "8 bis. Le réseau du terminal",
      html: `<p>Une fois RUDOLPH88 saisi, les joueurs arrivent dans <code>/bureau</code> et explorent le réseau à la souris : lieux à gauche, dossiers et fichiers au centre, visionneuse pour lire les textes et voir les images. L'écran est le même pour toute la table. La console MJ liste ce qui a été trouvé et permet de montrer une image directement.</p>
<table><tr><th>Lieu</th><th>À trouver</th><th>Sert à</th></tr>
<tr><td>/bureau</td><td>webcam_bureau.jpg, santa.log, mail_syndicat.txt, secret.txt, rappel_perso.txt</td><td>Le Père Noël est parti dans le serveur : la webcam le montre y plonger à 17h42, hotte sur le dos.</td></tr>
<tr><td>/bureau/.grinch (caché : à taper dans la barre d'adresse)</td><td>enquete.txt, photo_grinch.jpg</td><td>Prépare la révélation finale. Vous êtes prévenu en privé quand ils le trouvent.</td></tr>
<tr><td>/bureau/.ne_pas_ouvrir (caché : à taper dans la barre d'adresse)</td><td>10 photos compromettantes du Père Noël (rampe, cheminée, DJ…), a_supprimer.txt</td><td>Aucun indice : un gag, et un moyen de pression sur le Père Noël pour la négociation finale. Vous êtes prévenu en privé.</td></tr>
<tr><td>/fabrique</td><td>cam_atelier.jpg, revendications.txt</td><td>Les revendications du T-Rex : de quoi préparer la négociation.</td></tr>
<tr><td>/garage</td><td>schema_traineau.jpg, preavis_greve.txt</td><td>Les trois pièces du traîneau, et le globe météo inutile.</td></tr>
<tr><td>/cantine</td><td>recette_tachee.jpg, menu.txt</td><td>La recette de la crème anglaise, titre taché de café : elle donne la réponse de l'énigme de la bûche.</td></tr>
<tr><td>/serveur (3 fragments)</td><td>santa_ecran.jpg, formulaire_38B.txt</td><td>Ouvre la scène finale.</td></tr></table>
<p>Si les joueurs ignorent le terminal, montrez l'image utile depuis la console au moment où ils bloquent : elle vaut un indice.</p>
<h2>Expliquer le terminal à une table pas « tech »</h2>
<p>Le terminal fait peur à certains joueurs, alors qu'il se joue entièrement à la souris, sauf deux choses à taper. Avant le premier clic, lisez ou paraphrasez ce texte :</p>
<blockquote><p>« C'est l'ordinateur du Père Noël. Il marche comme un explorateur de fichiers, avec des lieux au lieu de dossiers. À gauche, les endroits du Pôle Nord : cliquez pour y aller. Au milieu, ce qu'il y a dans l'endroit : cliquez sur un fichier pour le lire ou regarder la photo, et fermez-le avec la croix. La flèche en haut vous fait revenir en arrière. Tout le monde voit le même écran, donc dites à voix haute ce que vous faites. »</p></blockquote>
<p>Le petit lexique, si une question tombe :</p>
<table><tr><th>Ce qu'ils voient</th><th>Ce que ça veut dire</th></tr>
<tr><td>Le champ « Mot de passe »</td><td>Ils tapent la réponse du post-it, puis Entrée. Les majuscules, les espaces et les accents ne comptent pas.</td></tr>
<tr><td>Les lieux à gauche</td><td>Une pièce du Pôle Nord. La coche : déjà visitée. Le cadenas : fermée pour l'instant (la salle serveur attend les trois fragments).</td></tr>
<tr><td>Le chemin en haut (<code>Pôle Nord › bureau</code>)</td><td>« Vous êtes ici. » Chaque morceau est cliquable pour revenir en arrière.</td></tr>
<tr><td><code>.txt</code>, <code>.log</code>, <code>.xls</code></td><td>Un texte à lire : une note, un mail, un journal de bord.</td></tr>
<tr><td><code>.jpg</code></td><td>Une photo. Souvent un indice pour une scène.</td></tr>
<tr><td>Un nom qui commence par un point (<code>.grinch</code>)</td><td>Un dossier caché : il n'apparaît pas tant qu'on ne l'a pas tapé.</td></tr>
<tr><td>La barre « Aller à… » (en haut à droite)</td><td>Pour aller quelque part en tapant son nom, puis Entrée. Le nom seul suffit : <code>.grinch</code> depuis le bureau. <code>/cantine</code> (avec la barre oblique) part du Pôle Nord entier, <code>..</code> remonte d'un cran.</td></tr>
<tr><td>« Chemin introuvable »</td><td>Faute de frappe ou dossier qui n'existe pas. Rien de cassé : on réessaie.</td></tr>
<tr><td>« ACCESS DENIED »</td><td>Mauvais mot de passe. Aucune pénalité, ils peuvent réessayer autant qu'ils veulent.</td></tr>
</table>
<p><strong>Si personne n'ose toucher.</strong> Désignez un « opérateur » (idéalement Kevin, le stagiaire) : il clique, les autres lui disent où aller. Ça fait un très bon jeu de rôle (« Clique là ! Non, l'autre là ! »). En dernier recours, le MJ clique lui-même pendant que les joueurs décident, ou montre l'image utile depuis la console.</p>
<p><strong>Pour les dossiers cachés.</strong> Si une réplique de PNJ ou <code>rappel_perso.txt</code> les a intrigués mais qu'ils ne savent pas quoi en faire, Timothé peut souffler : « Le Grinch tapait toujours ses trucs en haut, dans la petite barre. Avec un point devant. Je l'ai vu faire. »</p>`
    },
    {
      name: "9. Les fins possibles",
      html: `<h2>Fin A — Noël réformé</h2><p>Le Père Noël revient. Les lutins obtiennent des droits. Les rennes sont rémunérés. Le Grinch devient DRH.</p>
<h2>Fin B — Noël SaaS Premium</h2><p>Chaque enfant doit souscrire à Noël Premium. Les cadeaux sont livrés en version d'essai.</p>
<h2>Fin C — Chaos absolu</h2><p>Le serveur explose. Les cadeaux sont distribués aléatoirement. Kevin devient CEO.</p>
<h2>Fin D — Le Grinch remplace Santa</h2><p>Le Grinch prend le poste. Il livre les cadeaux, mais facture les frais de livraison.</p>`
    },
    {
      name: "10. Conseils MJ",
      html: `<h2>Les trois règles d'or</h2><ol><li>Une énigme ne bloque jamais la progression.</li><li>Une scène qui dépasse son créneau déclenche une complication puis avance.</li><li>Les joueurs doivent pouvoir réussir par l'humour, le roleplay ou une idée inattendue, pas uniquement par un jet.</li></ol>
<h2>À couper en cas de retard</h2><p>Les énigmes bonus, l'entraînement de la course (ou la course entière : bouton « Arrivée narrative », ou la version papier en trois jets), les combats secondaires, les négociations répétitives, le terminal si les joueurs ne l'exploitent pas.</p>
<h2>À garder absolument</h2><p>Le T-Rex syndicaliste, la course ou la réparation du traîneau, la bûche démoniaque, le Grinch bureaucratique, une fin décidée par les joueurs.</p>
<p>Le scénario fonctionne mieux quand les joueurs improvisent des solutions absurdes et que le monde réagit sérieusement à leurs conneries.</p>`
    }
  ]
};
