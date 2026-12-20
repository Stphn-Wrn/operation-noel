import { systemPath } from "../constants.js";

// PNJ du scénario. Les répliques sont celles du livret : le MJ les a sous les yeux sur la fiche.
export const NPCS = [
  {
    key: "timothe-rh",
    name: "Timothé (RH)",
    role: "Lapin des ressources humaines",
    img: systemPath("assets/portraits/timothe-rh.jpg"),
    description: `<p><em>Accueille les joueurs dans le bureau du Père Noël.</em></p>
<ul>
<li>« Bonjour, les collaborateurs. Votre présence a été sélectionnée par défaut. »</li>
<li>« Le Père Noël est indisponible pour raisons personnelles, professionnelles, existentielles et probablement fiscales. »</li>
<li>« Votre mission consiste à rétablir la chaîne logistique festive. »</li>
<li>« Le budget est de zéro euro. Merci de ne pas respirer trop fort. »</li>
</ul>`
  },
  {
    key: "t-rex",
    name: "Michel le T-Rex",
    img: systemPath("assets/portraits/t-rex.jpg"),
    role: "T-Rex syndicaliste de la fabrique",
    faiblesse: "Une chaise adaptée",
    description: `<p><em>Porte une écharpe syndicale et tente de signer un document avec ses petits bras.</em></p>
<ul>
<li>« Nous ne reprendrons pas tant que nos revendications ne seront pas satisfaites. »</li>
<li>« Nous voulons 35 heures, une mutuelle, et qu'on arrête de nous offrir à des enfants qui mordent. »</li>
<li>« Et je veux une chaise adaptée. J'ai des bras minuscules, pas une absence de dignité. »</li>
<li>Objection : « Et si un enfant me met au micro-ondes ? »</li>
</ul>
<p><strong>Accord :</strong> deux concessions pertinentes et une proposition drôle. Sinon il signe quand même, mais impose un représentant syndical dans le traîneau. Récompense : fragment rouge.</p>`
  },
  {
    key: "buche",
    name: "Bûche démoniaque",
    img: systemPath("assets/portraits/buche.jpg"),
    token: systemPath("assets/tokens/buche.png"),
    role: "Dessert de trois mètres",
    pv: 30,
    quickDamage: [
      { label: "Crème anglaise", amount: 10 },
      { label: "Chant de Noël", amount: 3 }
    ],
    defense: 12,
    attaque: "1d6",
    faiblesse: "Crème anglaise",
    description: `<p><em>Des yeux en raisins secs et des amandes en dents.</em></p>
<ul>
<li>« VOUS AVEZ PRIS MON CRÉNEAU DE RÉSERVATION. »</li>
<li>« JE SUIS LE DESSERT. JE SUIS LE DERNIER PLAT. JE SUIS LE DÉLAI DE LIVRAISON. »</li>
</ul>
<p><strong>Actions :</strong></p>
<ul>
<li><strong>Marrons balistiques</strong> : attaque à distance.</li>
<li><strong>Roulade chocolatée</strong> : renverse plusieurs personnages.</li>
<li><strong>Chant de Noël</strong> : si les joueurs chantent ensemble, la bûche perd 3 PV (une fois par round).</li>
<li><strong>Crème anglaise</strong> : lui fait perdre 10 PV.</li>
</ul>
<p><strong>Négociation :</strong> « Je veux être reconnue comme dessert principal et non comme accompagnement. » Récompense : fragment vert.</p>`
  },
  {
    key: "rennes",
    name: "Rennes en grève",
    img: systemPath("assets/race/renne-boude.png"),
    role: "Syndicat national des rennes (S.N.R.), huit grévistes",
    description: `<p><em>Ils jouent aux cartes autour d'un bidon retourné et ne lèvent pas les yeux. Rudolfine parle pour eux.</em></p>
<ul>
<li>« Belote. Et rebelote. Et préavis de grève. »</li>
<li>« On vole quand le moteur est réparé. C'est dans la revendication numéro deux. »</li>
<li>« Un plan de carrière. Même un petit. Même en carottes. »</li>
</ul>
<p><strong>Revendications :</strong> reconnaissance du nez rouge, réparation du moteur magique, fin des heures supplémentaires, un vrai plan de carrière. Ils volent si le traîneau est réparé et si on leur promet au moins une autre chose de façon convaincante.</p>`
  },
  {
    key: "grinch",
    name: "Le Grinch",
    img: systemPath("assets/portraits/grinch.jpg"),
    token: systemPath("assets/tokens/grinch.png"),
    role: "Administrateur, en costume trois pièces (en secret : inspecteur du travail)",
    pv: 40,
    quickDamage: [
      { label: "Phase réussie", amount: 8 },
      { label: "Phase brillante", amount: 12 },
      { label: "Vraie réforme", amount: 15 }
    ],
    defense: 14,
    attaque: "1d6",
    faiblesse: "Une vraie proposition de réforme",
    description: `<p><strong>Secret :</strong> Grégoire Rinch, inspecteur du travail, section Pôle Nord. Venu pour un contrôle inopiné, il a mis les lieux sous scellés après la fuite du Père Noël. À révéler quand il sort sa carte (voir le livret).</p>
<ul>
<li>« Grégoire Rinch. Inspection du travail. Contrôle inopiné. »</li>
<li>« Je ne déteste pas Noël. Je déteste votre organisation. »</li>
<li>« Vous appelez ça de la magie. Moi, j'appelle ça une chaîne logistique sous-financée. »</li>
<li>« Votre Père Noël est un CEO qui porte du velours. »</li>
</ul>
<p><strong>40 PV : sa résistance à la résolution de la crise</strong>, pas seulement sa santé. Une négociation, une réforme ou un sabotage réussis lui en retirent autant qu'un coup de poing.</p>
<p><strong>Se joue en trois phases</strong> : contrôle des dépenses, audition, formulaire 38-B (voir le livret). Phase réussie −8 PV, brillante −12, vraie proposition de réforme −15 : boutons en haut de la fiche.</p>
<p><strong>S'il est frappé :</strong> les dégâts comptent, chaque coup ajoute une ligne au procès-verbal, et il riposte à la paperasse (1d6 sur le dernier qui l'a frappé). À 0 PV par la force, les scellés tiennent : il revient à 10 PV au round suivant.</p>
<p>« Votre intervention sera inscrite au procès-verbal. »</p>`
  },
  {
    key: "lutin-comptable",
    name: "Lutin comptable",
    img: systemPath("assets/portraits/lutin-comptable.jpg"),
    role: "Ennemi secondaire (en général, ils viennent en groupe)",
    pv: 6,
    defense: 10,
    attaque: "1d6",
    faiblesse: "Une note de frais mal remplie",
    description: `<p><em>Surgit de l'invasion de lutins comptables (catastrophe 8) ou de n'importe quel tiroir de bureau.</em></p>
<ul>
<li>« Ce coup de poing n'est pas imputable sur le budget formation. »</li>
<li>« Je vais avoir besoin d'un justificatif pour votre douleur. »</li>
</ul>`
  }
];
