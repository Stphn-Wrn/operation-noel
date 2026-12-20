# Opération Noël, bordel !

Un mini-système Foundry VTT (v13–v14) pour le one-shot humoristique du même nom : jusqu'à 7 joueurs (7 pré-tirés illustrés), 4 heures chrono, sauver Noël avant minuit.

## Règles

- **Test** : 1d20 + Bricole, Baratin ou Baston. 8 ou moins : échec catastrophique ; 9–14 : réussite avec complication ; 15–19 : réussite ; 20+ : réussite spectaculaire.
- **Panache** : 2 points au départ. +5 au jet (choisi avant de lancer), ou transformer un échec catastrophique en réussite avec complication (bouton sur la carte du jet). Le MJ en redonne depuis sa console.
- **Pouvoir** une fois par scène : case « utilisé », décochée pour tout le monde au changement de scène.
- **Points de vie** : 12 PV par personnage. À 0, KO (état sur le jeton, annonce comique dans le chat) mais jamais mort ; +3 PV automatiquement au changement de scène.
- **Combat** : Attaque (1d20 + Baston, 12+ touche, 1d6) ou Attaque spectaculaire (1d6 + 2, complication si ratée). « Se défendre » met le personnage en garde : -3 sur la prochaine attaque reçue. Le MJ applique les dégâts aux jetons ciblés d'un clic, PJ comme PNJ.
- **Soins** : chocolat chaud (+2), biscuit magique (+4), trousse de secours elfique (+3), sieste syndicale (tout). Bouton « Utiliser » sur la fiche : soigne le PJ ciblé, sinon le porteur.
- **Boss** (calibrés pour 7 joueurs) : bûche 30 PV, Grinch 40 PV (sa résistance à la résolution de la crise), lutin comptable 6 PV. Leurs fiches ont des boutons de dégâts dédiés (crème anglaise, chant de Noël, phases du Grinch).

## Console du MJ

Bouton « traîneau » dans les contrôles de scène (avec une scène active), boutons en haut de l'onglet Acteurs, ou raccourcis Alt+C (console), Alt+T (terminal), Alt+G (guide) :

- chrono de session et de scène, planning des 240 minutes, créneau qui passe à l'orange puis au rouge ;
- indices de secours par scène, dans l'ordre, donnés dans le chat par le bon PNJ ;
- catastrophe D20, mini-jeu cadeau, fragments de clé rouge / bleu / vert ;
- Panache de chaque personnage ;
- installation du scénario : pré-tirés, PNJ (avec leurs jetons), objets absurdes illustrés, tables aléatoires (dont l'antisèche du Grinch), quatre cartes illustrées avec leurs PNJ déjà posés (Atelier, Garage, Cantine, Salle serveur), livret MJ et guide du joueur (lisible par tous, ouvert depuis la fiche ou la barre d'outils). Relancer l'installation ne crée que ce qui manque et met à jour le livret, les objets et les jetons.

## Course de traîneau

Un mini-jeu en direct pour la scène du garage, au clavier, un poste par joueur (sept en tout). Le MJ montre la course depuis sa console, chacun choisit son poste, puis le MJ donne le départ. Chaque poste voit son propre écran et joue avec ses propres touches :

- **pilote** (← →) : conduit à l'aveugle, écran noir ;
- **copilote** : voit le radar et guide le pilote à la voix ;
- **mécanicien** (↑ ↓) : règle la vitesse sans faire caler le moteur ;
- **dresseur** (R E N S) : calme les rennes qui se déconcentrent ;
- **gardien des cadeaux** (Q D) : rattrape les cadeaux qui glissent ;
- **navigateur** (J L) : garde la boussole sur le cap ;
- **radio** (chiffres) : donne à la tour le code de vol, affiché sur l'écran d'un autre poste.

La course tourne chez le MJ et s'affiche chez tout le monde en temps réel. À l'arrivée au Grand Sapin, le fragment bleu est coché et le bilan (temps, collisions, cadeaux perdus) est annoncé dans le chat. Le livret donne aussi une version papier.

## Terminal du Pôle Nord

Le MJ le montre aux joueurs, et toute la table voit le même écran. Mot de passe : celui du post-it. Ensuite tout se fait à la souris : les lieux à gauche, les dossiers et fichiers au centre, une visionneuse pour les textes et les images, et une barre d'adresse pour taper le nom des dossiers secrets du Grinch et du Père Noël (des indices les soufflent). La salle serveur ne s'ouvre qu'avec les trois fragments. Le MJ coche les fragments dans sa console, au fil des scènes.

## Avec les autres modules

- **Horloges à dés** : modèle « Avant minuit », 3d6 de 18h à minuit.
- **Lecteur YouTube synchronisé** : la musique de Noël de la pause, pour toute la table.

## Sur The Forge

The Forge ne sert pas les images d'un système installé depuis son manifeste hors du Bazaar. Le système le détecte et charge alors ses images depuis GitHub, au tag de la version installée (`v0.3.0`, par exemple). Ailleurs, rien ne change. Après une installation ou une mise à jour sur The Forge, relancez l'installation du scénario depuis la console MJ : les acteurs, objets et cartes déjà créés prennent les bonnes adresses.

## Développement

```bash
npm test
```

Les règles (`src/rules`), les données du scénario (`src/data`) et la fabrique de documents (`src/content/document-factory.js`) n'appellent jamais Foundry et sont testées sous Node.
