// Le réseau du Pôle Nord, exploré depuis le terminal : une arborescence de lieux, de textes et d'images.
// Chaque image est un indice pour une scène ; src est relatif au dossier du système.

function text(...lines) {
  return { type: "text", lines };
}

// file est relatif à assets/ (network/ pour les images du réseau).
function image(id, file, title, caption) {
  return { type: "image", id, src: `assets/${file}`, title, caption };
}

export const NETWORK = {
  title: "Pôle Nord — réseau interne",
  description: ["Serveur NOEL-9000. Les couloirs sentent le sapin et la photocopieuse."],
  files: {
    "README.txt": text(
      "Bienvenue sur le réseau du Pôle Nord.",
      "Cliquez sur un lieu pour vous y rendre, sur un fichier pour l'ouvrir.",
      "Merci de ne pas débrancher le serveur central : le Père Noël est dedans."
    ),
    "mission.txt": text(
      "RAPPORT D'INCIDENT — 24/12, 17h46",
      " - Le Père Noël est enfermé dans le serveur central.",
      " - Les lutins sont en grève.",
      " - Les rennes ont cessé de travailler.",
      " - La salle serveur exige une clé d'accès en trois fragments.",
      " - Fragments localisés : FABRIQUE, GARAGE, CANTINE."
    )
  },
  dirs: {
    bureau: {
      title: "Bureau du Père Noël",
      description: ["Le feu crépite encore dans la cheminée. Des lettres jonchent le sol, le café fume sur le bureau, et la porte de la baie serveur est restée entrouverte. Derrière, un écran clignote : « ENTRÉE VERROUILLÉE. Accès par la salle serveur uniquement. »"],
      files: {
        "webcam_bureau.jpg": image("webcam-bureau", "network/webcam-bureau.jpg", "Webcam du bureau — 17h42", "Le Père Noël plonge dans le serveur, hotte sur le dos. Il n'a jamais eu l'air aussi heureux."),
        "santa.log": text(
          "17:42  Santa: \"J'en peux plus, je vais me mettre dans le serveur.\"",
          "17:42  Santa: transfert vers le serveur central... OK",
          "17:43  production: halted",
          "17:44  reindeer: strike notice received",
          "17:45  NOEL-9000: gifts replaced by invoices",
          "17:46  GRINCH: admin rights granted (reason: \"contrôle inopiné, art. 24-B\")",
          "17:47  GRINCH: mkdir .grinch  (dossier perso. Pas touche.)",
          "17:48  GRINCH: baie du bureau verrouillée. Accès uniquement par la salle serveur."
        ),
        "budget.xls": text("Budget festif : 0,00 €", "Merci de ne pas respirer trop fort."),
        "mail_syndicat.txt": text(
          "De : syndicat@atelier.pn",
          "Objet : URGENT — MISE À JOUR DU SYNDICAT",
          "",
          "« Nous exigeons des conditions de travail dignes. »",
          "Cordialement, le T-Rex de l'atelier."
        ),
        "secret.txt": text("The Grinch was right about the working conditions."),
        "rappel_perso.txt": text(
          "RAPPEL — à lire par moi, et moi seul",
          " - Ranger les photos dans .ne_pas_ouvrir (personne ne pensera à taper ça).",
          " - Mot de passe du réseau : changer RUDOLPH88. Un jour."
        )
      },
      dirs: {
        ".grinch": {
          title: "Dossier personnel du Grinch",
          hidden: true,
          secret: "Les joueurs sont entrés dans /bureau/.grinch : ils ont l'enquête du Grinch sur les conditions de travail.",
          description: ["Un dossier très bien rangé. Trop bien rangé."],
          files: {
            "enquete.txt": text(
              "CONSTATS — CONTRÔLE DU 24/12 — confidentiel",
              " - 364 jours de travail intense par an.",
              " - Rennes rémunérés en carottes.",
              " - Lutins en contrat précaire (un stagiaire depuis 14 ans).",
              " - Comptabilité des cadeaux douteuse.",
              " - Système informatique de 1997.",
              " - Heures supplémentaires jamais déclarées.",
              "Conclusion : je ne déteste pas Noël. Je déteste cette organisation."
            ),
            "photo_grinch.jpg": image("photo-grinch", "network/photo-grinch.jpg", "Photo de badge — G. Rinch", "Service : inspection. Ne pas déranger pendant les contrôles.")
          },
          dirs: {}
        },
        ".ne_pas_ouvrir": {
          title: "Dossier secret du Père Noël",
          hidden: true,
          secret: "Les joueurs ont fouillé le dossier perso du Père Noël. Aucun indice : du pur moyen de pression pour la négociation finale.",
          description: ["Un dossier protégé par le mot de passe « motdepasse ». Il n'aurait jamais dû être ouvert."],
          files: {
            "rampe_escalier.jpg": image("secret-rampe", "network/secret/rampe.jpg", "Descente express — hall principal", "« Plus rapide que l'ascenseur. » Trois lutins traumatisés, deux rapports d'accident égarés."),
            "fringale_minuit.jpg": image("secret-fringale", "network/secret/fringale.jpg", "Réserve de la cuisine — 3h12 du matin", "Le lutin de garde a vu. Il a été muté au service des chaussettes."),
            "tricycle.jpg": image("secret-tricycle", "network/secret/tricycle.jpg", "Contrôle qualité — jouet n° 48 213", "« Je teste la solidité, c'est mon métier. » Le tricycle n'a pas survécu."),
            "skate_park.jpg": image("secret-skate", "network/secret/skate.jpg", "Cour de l'entrepôt — essai non autorisé", "Deux lutins du BTP au tapis. Le casque, c'était pour eux, apparemment."),
            "essayage_guirlandes.jpg": image("secret-guirlandes", "network/secret/guirlandes.jpg", "Atelier déco — test d'éclairage", "Il a fallu 4 heures pour le démêler. Il prétend que c'était voulu."),
            "test_cheminee.jpg": image("secret-cheminee", "network/secret/cheminee.jpg", "Répétition générale — 23 novembre", "Résultat du test : la cheminée est trop étroite. Pas le Père Noël. La cheminée."),
            "dj_set.jpg": image("secret-dj", "network/secret/dj.jpg", "Pot de fin d'année — DJ Ho-Ho-Ho", "Facture de la boule à facettes passée en « matériel de navigation »."),
            "bonhomme_de_neige.jpg": image("secret-bonhomme", "network/secret/bonhomme.jpg", "Concours de sculpture — catégorie autoportrait", "Seul participant. Il s'est attribué la première place."),
            "chasse_neige.jpg": image("secret-chasse-neige", "network/secret/chasse-neige.jpg", "Déneigement du village — dimanche matin", "Le village est déneigé. Les lutins aussi. Les lutins sont dans la neige."),
            "emballage.jpg": image("secret-emballage", "network/secret/emballage.jpg", "Service emballage — « petit coup de main »", "Il est venu aider. Il a fallu 3 jours pour réparer son aide."),
            "a_supprimer.txt": text(
              "NOTE PERSO — NE PAS LAISSER TRAÎNER",
              " - Supprimer les photos (surtout celle de la cheminée) avant que Bernard ne les passe en note de frais.",
              " - Demander à Maître Grelot si c'est couvert par la clause 24-B.",
              " - Acheter un vrai mot de passe."
            )
          },
          dirs: {}
        }
      }
    },
    fabrique: {
      title: "Fabrique syndiquée",
      description: ["Les tapis roulants sont à l'arrêt. Une banderole : « JOUETS OUI, EXPLOITATION NON »."],
      files: {
        "cam_atelier.jpg": image("cam-atelier", "network/cam-atelier.jpg", "Caméra de la fabrique — 17h58, piquet de grève", "Michel le T-Rex signe enfin la pétition. Avec ses petits bras, il lui a fallu un quart d'heure."),
        "revendications.txt": text(
          "CAHIER DE REVENDICATIONS — section T-Rex et lutins",
          " 1. 35 heures.",
          " 2. Une mutuelle (blessures causées par les Lego incluses).",
          " 3. Ne plus être offert à des enfants qui mordent.",
          " 4. Une chaise adaptée aux petits bras.",
          "Toute proposition drôle sera étudiée avec bienveillance."
        ),
        "planning_lutins.xls": text("Lundi : jouets. Mardi : jouets. Mercredi : jouets.", "… (361 lignes identiques)", "24/12 : jouets + heures sup' non déclarées.")
      },
      dirs: {}
    },
    garage: {
      title: "Garage des rennes",
      description: ["Le traîneau est sur cales. Huit rennes jouent aux cartes en refusant de vous regarder."],
      files: {
        "schema_traineau.jpg": image("schema-traineau", "network/schema-traineau.jpg", "Schéma technique du traîneau PN-1997", "Trois pièces indispensables. Et un globe. Dessiné par Rudolfine, validé par personne."),
        "preavis_greve.txt": text(
          "PRÉAVIS DE GRÈVE — Syndicat des rennes",
          "Nous exigeons : reconnaissance du rôle du nez rouge, réparation du moteur magique,",
          "fin des heures supplémentaires, un vrai plan de carrière.",
          "Signé : Rudolfine (et 8 sabots)."
        ),
        "carnet_entretien.txt": text("Dernière révision : 1997.", "Remarque du mécanicien : « Le globe météo, on ne sait toujours pas à quoi il sert. »")
      },
      dirs: {}
    },
    cantine: {
      title: "Cantine",
      description: ["Ça sent le chocolat. Quelque chose de très grand respire sous une cloche à dessert."],
      files: {
        "recette_tachee.jpg": image("recette-tachee", "network/recette-tachee.jpg", "Fiche recette (tachée)", "Punaisée près du frigo. Quelqu'un a renversé son café sur le titre."),
        "menu.txt": text("MENU DU 24/12", "Entrée : soupe de marrons.", "Plat : dinde (en grève elle aussi).", "Dessert : BÛCHE (réservation : NE PAS TOUCHER).", "Fève surprise incluse : ne pas avaler."),
        "alerte_buche.txt": text("ALERTE HYGIÈNE : le dessert a des yeux.", "Ne pas le contrarier. Il est très attaché à son créneau.", "Depuis 17h46, il brille en vert de l'intérieur. Il prétend que c'est sa fève et refuse qu'on le coupe.")
      },
      dirs: {}
    },
    serveur: {
      title: "Salle serveur",
      locked: "fragments",
      description: ["Une baie informatique ronronne. Sur un écran, quelqu'un en pyjama rouge vous fait coucou."],
      files: {
        "santa_ecran.jpg": image("santa-ecran", "network/santa-ecran.jpg", "Écran du serveur central — santa.exe", "Le Père Noël, burn-out à 98 %, refuse de sortir sans vraie réforme. Et une mutuelle."),
        "formulaire_38B.txt": text(
          "FORMULAIRE 38-B — Demande de reprise de Noël",
          "Motif : ............  Responsable : ............  Budget : ............",
          "Nombre de lutins concernés : ....  Nombre de rennes sous-payés : ....",
          "Justification de la tradition capitaliste : ............",
          "Signature d'un supérieur hiérarchique (absent) : ............"
        )
      },
      dirs: {}
    }
  }
};
