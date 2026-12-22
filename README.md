# Dr. John — Musique optimiste

Le site de Dr. John : une page unique, dessinée comme la façade d'une machine (aluminium, sérigraphie, touches de séquenceur, afficheurs à LED), avec la fiche technique en PDF, plus la page de vidéoprojection pour les concerts.

Aucun son sur le site : la musique, c'est sur [Bandcamp](https://drjohnmusiqueoptimiste.bandcamp.com/), [SoundCloud](https://soundcloud.com/drjohnmusiqueoptimiste) et [YouTube](https://www.youtube.com/@drjohnmusiqueoptimiste), liés en bas de l'À propos avec [Instagram](https://www.instagram.com/drjohnmusiqueoptimiste), et sur scène.

## Ce qu'il y a dedans

| Fichier | Rôle |
|---|---|
| `index.html` | le site : disque, concerts, à propos, machines, fiche technique, booking |
| `css/site.css` | les styles (jour = dent de scie, nuit = carrée), le soleil, les chats, les autocollants et la mise en page A4 de la fiche |
| `js/site.js` | afficheurs, touches, diodes, booking, dates passées, étoiles, glitchs, cœurs, chats qui sautent, dates à volets |
| `fiche-technique.pdf` | la fiche technique, une page A4, à télécharger depuis le site |
| `outils/fiche-pdf.sh` | régénère `fiche-technique.pdf` à partir de la fiche de `index.html` |
| `projection.html` | la page à envoyer au vidéoprojecteur pendant les concerts |
| `projection.webmanifest`, `sw.js` | la projection installable comme une application, qui marche sans internet |
| `data/morceaux.js` | les patterns des morceaux, utilisés par la projection seulement |
| `assets/pochette-album.jpg` | la pochette de l'album (1200 × 1200) : sur le site, en image de partage et dans la projection |
| `assets/icone-192.png`, `assets/icone-512.png` | les icônes de l'application de projection, tirées de la pochette |
| `assets/jost-700.woff2`, `assets/jost-OFL.txt` | Jost, police libre (licence OFL) dessinée sur le modèle de Futura : elle remplace Futura dans la projection et sur les autocollants du site, sur les ordinateurs qui ne l'ont pas (Ubuntu, Windows) |
| `outils/extraire-patterns.py` | régénère `data/morceaux.js` depuis l'Atelier |
| `favicon.svg`, `404.html` | l'icône d'onglet et la page « pattern vide », avec la tête de tigre |
| `propositions/` | les trois pistes de direction artistique de départ (archive locale, non publiée : ignorée par git) |

Pas de dépendance, pas de compilation : ce sont des fichiers statiques.

## Voir le site en local

```bash
python3 -m http.server 4173
```

Puis ouvrir http://localhost:4173.

## Mettre le site en ligne sur GitHub Pages

1. Le dépôt : [Dr-John-8bits/dr-john-musique-optimiste](https://github.com/Dr-John-8bits/dr-john-musique-optimiste), branche `main`.
2. Dans le dépôt : **Settings → Pages → Build and deployment**, source **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Le site est publié à https://drjohnmusiqueoptimiste.fr après une minute ou deux.

Le fichier `.nojekyll` évite que GitHub transforme les fichiers.

**Le nom de domaine** : drjohnmusiqueoptimiste.fr, acheté chez OVH le 17 décembre 2026, payé jusqu'en décembre 2029. Le fichier `CNAME` donne ce nom à GitHub ; l'ancienne adresse, https://dr-john-8bits.github.io/dr-john-musique-optimiste/, renvoie dessus. Dans la zone DNS d'OVH :

- quatre lignes `A` pour le domaine lui-même : 185.199.108.153, 185.199.109.153, 185.199.110.153 et 185.199.111.153 (les adresses de GitHub Pages) ;
- une ligne `CNAME` pour `www`, vers `dr-john-8bits.github.io.` ;
- une ligne `TXT` `_github-pages-challenge-Dr-John-8bits`, qui prouve à GitHub que le domaine est à nous (réglages du compte → **Pages → Verified domains**) : personne d'autre ne peut le brancher sur un site GitHub ;
- les lignes `MX` et `SPF` servent à l'adresse e-mail Zimbra fournie avec le domaine.

## Les choses à mettre à jour

- **Le jour de la sortie du single** : dans `index.html`, section `#disque`, la pochette et son « YOUPI ! » restent ; le lecteur Bandcamp vient à côté, sous le titre. Il est déjà écrit, en commentaire : y mettre l'identifiant du single (sur Bandcamp, « Partager / Intégrer » donne le code, avec `album=…` ou `track=…` ; celui qui y est, 1279858892, est celui de l'album), retirer les marques de commentaire, puis ajuster la hauteur (`.disque-texte .bandcamp` dans `css/site.css`) au nombre de pistes. Changer aussi la ligne « Single Amour / Stop ! prochainement disponible ». Tant que la sortie n'a pas de piste en ligne, Bandcamp affiche « Sorry, this track or album is not available », d'où le commentaire.
- **La pochette** : `assets/pochette-album.jpg`. Pour la changer, remplacer ce fichier en gardant son nom. S'il venait à manquer, le site et la projection prendraient celle de Bandcamp.
- **Les concerts** : une ligne `<tr data-date="AAAA-MM-JJ">` par date dans `index.html`. Les dates passées s'estompent toutes seules.
- **À propos** : le texte se change dans `index.html`, section `#apropos`. Sous le titre, un bandeau de mots en capitales (« Solo · Machines · Pas à pas · Projection »), puis une phrase d'accroche en plus gros et le texte. Il parle de 2026 et 2027 : à relire une fois la fête commencée.
- **La fiche technique** : on la modifie dans `index.html` (section `#fiche`), puis on régénère le PDF :

  ```bash
  sh outils/fiche-pdf.sh
  ```

  Le script imprime `index.html?impression=fiche` avec Google Chrome en mode sans fenêtre : la page n'affiche alors que la fiche, en une page A4. Une seule source pour le site et le PDF.
- **Le booking** : contact@drjohnmusiqueoptimiste.fr (la boîte Zimbra fournie avec le domaine). L'adresse est assemblée dans `js/site.js` (constante `COURRIEL`), pour ne pas la laisser en clair aux robots. Le PDF, lui, la porte en clair.
- **L'image de partage** (`og:image`) pointe vers la pochette du site, à son adresse GitHub Pages : la changer si le site passe un jour sur un nom de domaine à soi.

Le site ne contient rien qui dépende des morceaux : le schéma des machines tourne seul, sur des motifs fixes. Un nouveau morceau ne demande aucune mise à jour du site. Les textes visibles s'adressent au public : pas de commentaire sur le site lui-même.

## Le jour et la nuit

Le site suit le thème de l'appareil : clair, c'est le jour (dent de scie) ; sombre, c'est la nuit (onde carrée). Si l'appareil change en cours de visite (le soir, par exemple), le site suit, avec la bande VHS. L'interrupteur fait passer de l'un à l'autre pour la visite en cours ; à la visite suivante, le site suit de nouveau l'appareil. À l'impression, il reste en version jour.

## La fête sur le site

Des clins d'œil à la projection, à petites doses :

- **Le soleil rayé** se lève derrière DR.JOHN, posé sur l'horizon (la ligne de l'interrupteur). En onde carrée, c'est la nuit : il se couche, la Lune et les étoiles s'allument, avec de temps en temps une étoile filante.
- **Le chat noir aux yeux jaunes** est assis sur l'horizon, à gauche du nom. Il remue la queue, cligne des yeux et saute quand on bascule l'interrupteur. La nuit, on ne voit plus que ses yeux.
- **Les glitchs** : « MUSIQUE OPTIMISTE BY » se brouille puis se remet en place à l'ouverture. DR.JOHN se dédouble en magenta et cyan à l'ouverture, puis toutes les 11 à 24 secondes (`glitchDeTempsEnTemps` dans `js/site.js`). Une bande VHS balaie la page quand on bascule l'interrupteur, et la pochette glitche au passage de la souris.
- **Les autocollants** : « YOUPI ! » sur la pochette, « EN 2027 ON FAIT LA FÊTE » à côté des concerts, « MERCI ♡ » en bas de page. Ils se collent quand on arrive dessus. La phrase, la couleur (`--fond`) et l'inclinaison (`--angle`) se changent dans la balise `<span class="autocollant">` de `index.html`, la place dans `css/site.css`. Celui des concerts parle de 2027 : à changer une fois l'année passée.
- **Les cœurs** : le bouton « Copier » du booking lâche une volée de cœurs.
- **Le chat du menu** est assis sur la touche de la section où l'on est, et bondit de touche en touche quand on fait défiler la page. Il reste sur la touche, sous les étiquettes.
- **Le chat du schéma** saute de pas en pas sur le séquenceur de la TR-6S : il se pose sur la lumière à chaque temps (120 BPM), et revient d'un grand bond au premier pas à la fin de la mesure.
- **Les carrés du schéma** : à côté du nom de chaque machine, une rangée de petits carrés pâles, huit pour la console (ses huit voies). De temps en temps, une rangée glitche un instant en magenta, cyan ou jaune. Les machines n'ont pas d'autre étiquette que leur nom.
- **Le vidéoprojecteur du schéma** : côté salle, au-dessus de l'enceinte, un vidéoprojecteur éclaire la console et les machines d'une lumière chaude, qui s'estompe vers les bords. Elle passe derrière elles, pour laisser les noms lisibles, et s'avive un peu sur le premier temps de chaque mesure. Elle reste fixe avec moins d'animations, et disparaît à l'impression.
- **Les dates en panneau à volets** : en arrivant aux concerts, les chiffres des dates défilent comme sur un tableau de gare, puis se figent de gauche à droite. Les lecteurs d'écran lisent directement la vraie date.
- **Les deux chats d'« Amour »**, l'emblème du morceau dans la projection, sont assis sur le filet du bas de page, au-dessus de « Made in Lille » : leurs queues dessinent un cœur qui bat. La nuit, on voit surtout leurs yeux et le cœur.
- **La tête de tigre** de « Tigre » est sur la page 404 : elle guette, rugit, puis ses yeux deviennent des cœurs et elle sourit. Un clic sur elle, et ça recommence. La page 404 suit aussi le thème de l'appareil.
- **Le secret « miaou »**, que rien n'annonce sur le site : on tape « miaou » au clavier, ou on touche trois fois de suite le chat du haut (à chaque toucher, il plie sur ses pattes). Les yeux de tous les chats deviennent des cœurs, DR.JOHN glitche, la bande VHS passe et il pleut des cœurs, comme sur l'écran de fin de la projection. Au bout de quatre secondes, tout redevient comme avant.

Les règles :

- rien par-dessus un texte à lire ;
- des glitchs courts et rares, jamais plus de trois éclairs par seconde ;
- si l'appareil demande moins d'animations (réglage d'accessibilité), tout s'arrête : le soleil reste levé, les autocollants restent collés, les chats restent assis, les dates s'affichent tout de suite, le tigre sourit d'emblée, le secret « miaou » change seulement les yeux des chats, plus de glitch ni de cœurs ;
- rien de tout ça n'apparaît dans la fiche PDF ni à l'impression ;
- tout est dessiné en SVG et en CSS : pas d'image en plus, et le site ne charge rien de la projection.

## La projection

`projection.html` (aucun lien depuis le site : ouvrir directement l'adresse `…/projection.html`), en plein écran sur l'ordinateur relié au vidéoprojecteur : bouton « Commencer en plein écran » de l'écran d'accueil, ou touche `F`. `H` rouvre l'écran d'accueil : en haut, ce qui sert en concert ; « Toutes les touches » et « Bon à savoir » se déplient en dessous.

**Les scènes** : le titre qui défile (avec ses glitchs et le chat noir qui lui court après), les pas (le chat bondit de note en note), la pochette en points de trame, le soleil levant (le chat assis devant, des planètes en orbite), les ondes (le chat court après un point laser), le titre du morceau en grand, et la façade entre les morceaux. Derrière, un ciel étoilé qui défile lentement, avec des étoiles filantes sur les cymbales. Soleils, étoiles et planètes surgissent sur les temps. Le numéro et le titre du morceau en cours s'affichent en haut à gauche, sur un panneau à volets comme dans les gares. De temps en temps, au hasard, une phrase surgit comme un autocollant (« EN 2027 ON FAIT LA FÊTE »…) : la liste `PHRASES`, en tête du script de `projection.html`, se modifie librement. Les phrases disent « on », jamais d'ordre : « ON DANSE ! », pas « DANSEZ ! ».

**Les emblèmes des morceaux** : chaque morceau a son dessin, en grand dans la scène du titre (touche `6` ; le titre passe en dessous), et en petit parmi les soleils et les étoiles qui surgissent sur les temps. Tout bouge au tempo du morceau.

- « Encore » : la boucle d'un séquenceur, qui fait un tour par mesure ;
- « Amour » : deux chats dont les queues dessinent un cœur ; en grand, le cœur monte, se dédouble en glitchs, puis explose en une multitude de cœurs (toutes les quatre mesures) ;
- « Tigre » : sa tête ; en grand, il ouvre la gueule et montre ses crocs, puis, d'un coup, ses yeux deviennent des cœurs (ou des étoiles, une fois sur deux) et il sourit (toutes les quatre mesures) ;
- « Stop ! » : la touche STOP d'une boîte à rythmes, enfoncée sur le premier temps de chaque mesure ;
- « Vibrations » : un haut-parleur qui envoie une onde à chaque temps ;
- « Rêves » : des moutons sautent la barrière, un par temps, comptés sur un petit panneau à volets ;
- « Diable » : la bande de chats, avec des cornes et une queue en flèche.

Dans les scènes, le chat se déguise aussi : rayé pour « Tigre », des cornes et une queue en flèche pour « Diable », un bonnet de nuit pour « Rêves », un casque pour « Vibrations », un cœur au-dessus de la tête pour « Amour » ; sur la façade, il reste tel quel. Les dessins sont rangés par titre, dans `EMBLEMES` et `DEGUISEMENTS` (dans `projection.html`) : un nouveau morceau sans emblème garde la projection d'avant, il n'y a rien à faire. `E` coupe aussi les petits emblèmes, `K` le chat et ses déguisements.

**Les jeux** : un morceau peut avoir le sien, et les sept du set ont chacun le leur. Il revient de lui-même dans la rotation, après trois autres scènes (le premier au bout d'une scène), et la touche `7` (ou le pas « jeu » de la barre) le lance quand on veut, au début de la mesure suivante ; dans un morceau qui n'a pas de jeu à lui, `7` lance la course. Pendant un jeu, pas de phrases ni d'apparitions. Les jeux sont rangés par titre dans `JEUX` (dans `projection.html`) : un nouveau morceau sans jeu garde la rotation habituelle, il n'y a rien à faire. « Amour » en a deux, le roller et le match : la rotation prend le roller ; quand il est à l'écran, `7` passe au match (et `7` encore, au roller), jusqu'au prochain START. Pour que le match redevienne celui de la rotation, mettre sa ligne en premier, à « Amour », dans `JEUX`.

**Le looping**, dans « Encore » : le chat, aux commandes d'un biplan, lunettes sur le front et écharpe rouge au vent, décolle (« ON DÉCOLLE ! » sur le panneau à volets) et écrit « ENCORE ! » dans le ciel, une lettre de fumée par mesure (le O est un looping). Puis il enchaîne huit loopings et repasse sur le mot, qui s'envole lettre par lettre dans l'ordre inverse, comme le morceau, qui s'endort dans l'ordre où il s'est réveillé ; il repart par où il est venu, et pendant ce temps le soleil s'est levé. Les grands gestes vont au temps ; les petits vont au double temps, le ressenti du morceau quand la grosse caisse tombe sur toutes les croches (la TR-6S, elle, envoie toujours 67) : une perle de fumée et un éclat de l'hélice sur chaque croche, et pendant les loopings, un quart de tour par croche, une gerbe de cœurs, les lettres qui sautent l'une après l'autre. En bas, les loopings bouclés et le tempo, qui passe à 134 avec un « ×2 » pendant les loopings. Un looping dure 16 mesures, presque une minute à 67.

**Le roller disco**, dans « Amour » : deux chats en patins à roulettes, sous une boule à facettes, sur une piste qui s'allume (« EN PISTE ! » sur le panneau à volets). La piste est un séquenceur : seize dalles de large, une par pas, et neuf rangées, une par note que joue la TB-03 LEAD (le raga Todi, du plus grave, devant, au plus aigu, au fond) ; chaque dalle s'allume quand sa note sonne, et un slide fait glisser la lumière d'une rangée à l'autre. Une poussée de patin par temps, avec la grosse caisse, et un ruban de lumière derrière chaque patineur. Un as du patin fait le tour de la piste : une arabesque, une toupie, un saut. Le chat de Dr. John, lui, débute : il arrive en vacillant (« OUH LÀ ! »), et sur le 1 de la huitième mesure ils se rentrent dedans : « ON TOMBE… », puis, quand leurs regards se croisent, « …AMOUREUX ! ». L'as lui tend les mains et lui apprend (« ON APPREND ») ; il se lance tout seul (« ÇA ROULE ! ») et réussit l'arabesque à son tour. Ensuite, ils patinent à deux : des huit, où ils se croisent et se tapent dans les mains sur le 1 de chaque mesure (« ON GLISSE ! »), un manège, les deux mains jointes (« ÇA TOURNE ! »), et un porté, où c'est lui qui porte l'as (« ON S'ENVOLE ! »). À la fin, la caméra monte au-dessus de la piste, et leurs traces dessinent un cœur, une moitié chacun (« ÇA SE DESSINE ») ; il se remplit dalle après dalle, bat sur la grosse caisse (« ON S'AIME ! »), et ils reviennent au milieu, main dans la main : « ON GLISSE ENSEMBLE ! ». En bas, les figures réussies (à la chute, tout retombe à zéro) et le tempo, en BPM ; au-dessus du tempo, huit diodes, une par mesure de la partie. Le jeu dure 32 mesures, une minute à 122. Les figures, les sauts et les mots du panneau sont dans `PROGRAMME`, `SAUTS` et `sceneRoller` (dans `projection.html`).

**Le match**, l'autre jeu d'« Amour » (`7` quand le roller est à l'écran) : deux chats jouent au tennis sur une piste de danse, sous une boule à facettes qui descend du plafond (« ON JOUE ! » sur le panneau du score, suspendu au-dessus du filet). Chaque frappe tombe sur le temps, avec la grosse caisse ; chaque rebond sur le contretemps, avec la charleston ouverte, et la dalle où la balle rebondit s'allume. Six points de quatre mesures : le chat de Dr. John sert, la balle fait quelques allers-retours, puis l'un des deux marque ; l'autre saute trop tard et boude, assis, pendant que le gagnant saute de joie. Le public, trois rangs de chats, suit la balle des yeux et hoche la tête sur 2 et 4. Au panneau, zéro se dit « AMOUR », comme « love » en anglais : « AMOUR PARTOUT », « 15 – AMOUR »… jusqu'à « ÉGALITÉ ». Au dernier échange, les chats montent au filet (« AU FILET ! », en bas) et volleyent au double temps, une frappe par croche ; le tempo, lui, ne bouge pas ; la dernière balle monte jusqu'à la boule, qui devient un cœur, et les deux chats s'assoient face à face : « JEU, SET ET AMOUR ! ». En bas, les coups de l'échange et le tempo, en BPM. Un match dure 32 mesures, une minute à 122.

**La jungle**, dans « Tigre » : le chat tigré court dans une jungle en silhouettes, vue de côté, entre les palmiers, les bananiers et les lucioles (« ON FONCE ! » sur le panneau à volets, qui pend à deux lianes). Il saute sur les temps, en un temps par-dessus une bûche ou un rocher, en deux par-dessus un ravin ; il glisse sous les lianes, grimpe sur les troncs couchés, et attrape au passage un cœur par obstacle. Toutes les huit mesures, la Bête surgit derrière lui : d'abord deux yeux jaunes dans l'ombre (« LA BÊTE ! »), puis une ombre géante qui ouvre la gueule. La jungle s'arrête, le chat se retourne et rugit avec la gueule de l'emblème (« GRAOU ! ») ; la Bête prend peur et rapetisse jusqu'à n'être plus qu'un chaton rayé (« MÊME PAS PEUR ! »), qui miaule et se met à le suivre. Les trois Bêtes sont de plus en plus grandes ; les chatons sautent les mêmes obstacles, un peu après lui, et se retournent avec lui aux rencontres suivantes. À la fin, tout le monde s'assoit, le chat rugit face à la salle, et le soleil se lève : « FAITS L'UN POUR L'AUTRE ! ». La jungle va au tempo de la TR-6S : quand elle enchaîne ses patterns, de 164 à 178, le chat file plus vite, le décor plus vite encore, des traits de vitesse apparaissent, et la jauge, en bas à droite, allume une diode tous les deux BPM ; dès 176, « À FOND ». Les lucioles clignotent sur les croches, la Bête respire tous les deux temps. En bas, les cœurs attrapés et le tempo, en BPM, qui ne retombe pas quand la jungle s'arrête. Une jungle dure 32 mesures, 47 secondes à 164 ; à chaque passage, les obstacles sont tirés au hasard parmi des motifs d'une mesure, rangés dans `MOTIFS_JUNGLE` (dans `projection.html`).

**La course**, dans « Stop ! » : le chat, vu de dos, fait la course sur une route en fausse 3D, comme dans les vieux jeux de course, mais avec les couleurs de la projection. Au portique de départ, le compte à rebours (3, 2, 1, puis « ON Y VA ! » sur le panneau à volets) ; ensuite des virages et des bosses, un cœur à attraper sur chaque temps (le chat zigzague de l'un à l'autre), une borne de chaque côté sur chaque temps, un portique toutes les quatre mesures avec seize diodes, comme les pas d'une boîte à rythmes, et sur les bas-côtés les cœurs, les étoiles, les soleils et les planètes. En bas, les cœurs attrapés et la vitesse, qui est le tempo. Une course dure 32 mesures (une minute à 126) ; l'arrivée tombe deux mesures avant la fin, le temps d'afficher « ON A GAGNÉ ! ». Les virages et les bosses se règlent mesure par mesure dans `VIRAGES` et `BOSSES` (dans `projection.html`).

**Le surf**, dans « Vibrations » : le chat au casque surfe, vu de côté, sur la mer qui sort du haut-parleur de l'emblème, devant un soleil couchant rayé (« ON ATTEND » sur le panneau à volets, suspendu à deux câbles). La vague, ce sont les vraies notes de la TB-03 LEAD : une crête par note, d'autant plus haute que la note est aiguë, avec son front raide à l'attaque ; les slides glissent d'une note à l'autre, les accents moussent (une perle jaune), les silences laissent l'eau calme ; derrière, plus petite, la houle de la BASS. Les notes arrivent du haut-parleur, à gauche du chat, et chacune le soulève pile quand elle sonne : il plie les pattes, la perle s'allume, une gerbe part de sa planche. Les TB-03 enchaînent leurs huit patterns en 1+8, une mesure chacun depuis le START : le jeu se cale sur cette boucle de huit mesures et en dure quatre (lancé en cours de boucle, il attend la suivante, le chat assis sur sa planche, face au haut-parleur). Première boucle : le chat attend la vague, se retourne et se lève sur l'antara (« LA VOILÀ ! »). À chaque tihai, la même phrase trois fois avant le 1, il fait trois sauts et retombe sur le 1 (« ON SURFE ! »). À la troisième boucle, la vague monte (« ELLE MONTE ! ») et, au tihai, elle s'enroule au-dessus de lui (« LE TUBE ! ») ; il ressort du tube sur le 1 : « ON EST PASSÉ ! ». La quatrième boucle est un tour d'honneur, qui finit par un salto sur le dernier saut. En bas, les notes surfées et le tempo, en BPM ; au-dessus du tempo, huit diodes, une par mesure de la boucle. La projection ne voit pas les changements de chaîne de la conduite (le tihai sur 7+8) : la vague garde la boucle 1+8 comptée depuis le START, et peut rester décalée de la musique ensuite. Un surf dure 32 mesures, une minute à 125.

**Les moutons**, dans « Rêves » : on compte les moutons, comme dans l'emblème. Ils sautent la barrière, un par temps, et le compteur à volets les compte (« ON COMPTE » sur le panneau) ; mais au lieu de retomber, ils montent dans le ciel et font un escalier. Sur le 1 de la troisième mesure, le chat, en bonnet de nuit, saute sur le premier et grimpe, un mouton par temps (« ON MONTE ! ») : l'escalier zigzague sur chaque mesure, avec un grand saut d'un bord à l'autre sur le 1. Derrière lui, chaque mouton s'en va en étoile : plus il monte, plus le ciel se remplit d'étoiles, qui battent sur la grosse caisse. Toutes les huit mesures, un mouton en couleur, les yeux ouverts quand les autres rêvent (rouge avec les couleurs 808, lilas avec celles de l'affiche, jaune avec la pochette), rue et l'envoie, en deux temps et en salto, sur le 1 de la partie suivante (« BÊÊ ! »). La deuxième partie passe dans les nuages (« PLUS HAUT ! ») ; dans la troisième, on flotte, un saut tous les deux temps, entre les planètes (« ON FLOTTE ») ; dans la quatrième, la Lune, un croissant couché comme un berceau, grandit et descend à sa rencontre (« LA LUNE ! »). Le dernier mouton en couleur l'y envoie : il s'y pose sur le 1 de la vingt-neuvième mesure et s'y endort, roulé en boule (« ON EST SUR LA LUNE ! », puis « BONNE NUIT ») ; la Lune se balance, et les moutons sautent par-dessus, un par temps. En bas, les moutons comptés, sur les volets de l'emblème, et le tempo, en BPM ; au-dessus du tempo, huit diodes, une par mesure de la partie. Le jeu dure 32 mesures, un peu plus d'une minute à 118.

**Le flipper**, dans « Diable » : une table de flipper en fausse 3D, vue du joueur, comme la route de la course. En bas, deux chats diables, de face comme dans l'emblème : leurs queues en flèche sont les flips. La bille est une boule de feu ; les bumpers, un cœur, un soleil et une planète, s'allument à chaque temps ; entre les flips, les flammes de l'enfer ; au pied de la table, seize diodes suivent les pas de la boîte à rythmes. Comme la projection ne reçoit que l'horloge, tout tombe sur les temps : la bille touche un bumper par temps, et les flips frappent sur les temps. Le lanceur se tend d'un cran par temps sur la première mesure et envoie la bille sur le 1 de la deuxième (« ON LANCE ! », puis « ÇA CHAUFFE ! » sur le panneau à volets) ; un coup de flip toutes les deux mesures. Dans la deuxième partie, un coup de flip par mesure, et la bille allume à chaque fois une lettre de PARADIS, que le panneau épelle ; le mot complet, la porte du paradis s'ouvre, tout en haut (« C'EST OUVERT ! »). Dans la troisième, deux billes de plus (« TROIS BILLES ! ») : un coup de flip par temps, à gauche, à droite, et les trois billes jonglent, chacune dessine un huit (flip, soleil, bumper d'en face, flip d'en face) ; le soleil s'allume sur chaque temps, le cœur et la planète tour à tour, et jamais deux billes ne se croisent. Dans la quatrième, elles montent au paradis, une par mesure, d'un saut par-dessus le soleil (« ON MONTE ! ») ; à la dernière, « ON MONTE AU PARADIS ! » : les cornes des chats deviennent des auréoles, et ils sautillent de joie, les yeux fermés. Le bonus compte les lettres, une par temps (« BONUS »), puis une nouvelle bille arrive au lanceur (« ON REJOUE ! »). En bas, le score en sept segments et le tempo, en BPM ; au-dessus du tempo, huit diodes, une par mesure de la partie. Le jeu dure 32 mesures, un peu plus de 50 secondes à 150.

**Le déroulé du concert**, sans rien toucher :

- avant le premier morceau, la séquence de démarrage : sur la façade, un panneau à volets dit « BONSOIR » (« BONJOUR » avant 18 h, à l'heure de l'ordinateur), « HELLO », « SALUT » ; les diodes s'allument une à une ; le chat dort roulé en boule ;
- au START de la TR-6S, le chat se réveille et file ; la page reconnaît le morceau au tempo du pattern sur lequel la TR-6S démarre (un pattern jamais réglé est à 125, le tempo de « Vibrations ») et affiche son titre, ou prend le suivant dans l'ordre du set ; chaque morceau change de couleurs ; les scènes tournent toutes seules, toutes les 16 mesures (dans chaque morceau du set, son jeu s'y glisse après trois scènes) ;
- au STOP, la façade revient, le chat s'y rendort ;
- au STOP de « Stop ! », la fin du concert, l'écran de fin : le panneau à volets dit « MERCI », « AU REVOIR », « À BIENTÔT » ; les diodes s'éteignent une à une, sauf la diode de veille, qui respire ; le chat regarde la salle, puis se rendort ; une pluie de cœurs tombe et de grands cœurs s'envolent. Il revient au STOP de chaque rappel ;
- pour « Diable », toute une bande de chats ;
- si l'horloge disparaît, la page continue seule au dernier tempo ; l'écran ne se met pas en veille.

L'écran de fin suit l'ordre du set de `data/morceaux.js` : il vient après le dernier morceau marqué `album` et après les rappels. Garde-fou : il ne vient tout seul qu'une fois « Stop ! » reconnu à son tempo, et un morceau d'avant reconnu ensuite (la balance, un nouveau set) l'annule ; une banque mal reconnue en plein set ne peut donc pas le déclencher. Les mots du panneau sont dans la liste `MOTS_DE_FIN`, en tête du script, à modifier librement (on peut y remettre « ENCORE ? » pour appeler le rappel).

**La barre de commande** (touche `I`), pour reprendre la main si le MIDI fait des siennes : une façade de boîte à rythmes, avec un pas par morceau, un par scène, puis la façade, la rotation automatique et la fin ; la diode s'allume sur ce qui est choisi, et une diode court au rythme, comme sur un séquenceur. À gauche, les infos : le morceau, le tempo, l'horloge (MIDI, à l'arrêt ou interne), la scène. Un morceau choisi dans la barre joue tout de suite, comme au START de sa banque ; une scène, la façade ou la fin s'affichent aussitôt, jusqu'au prochain START ou STOP de la machine (la fin demandée à la main reste au STOP). La barre se voit aussi au vidéoprojecteur : elle se replie seule au bout de 15 secondes sans y toucher.

**Les touches utiles en concert** : `I` la barre, `9` l'écran de fin (une deuxième fois pour revenir à ce qu'il y avait avant), `0` la façade (avant le premier morceau : l'accueil), `1` à `7` une scène (`7` le jeu du morceau), `←` `→` le morceau ; `G` coupe les glitchs, `E` les apparitions et le ciel étoilé, `K` le chat, `L` le titre du morceau, `S` les phrases ; `Entrée` lance une phrase tout de suite. Les chiffres marchent sans Maj, sur un clavier français comme sur un clavier anglais ; une touche tenue ne se répète pas (sauf le tempo, `+` et `−`, ou les deux touches à droite du `0`).

**La pochette en trame** est dessinée sans lire un seul pixel de l'image (la photo, passée en gris, multipliée par une grille de points, mise au seuil, puis colorée), ce qui permet aussi de la charger depuis Bandcamp. Elle prend `assets/pochette-album.jpg` : la scène marche donc sans connexion. Si le fichier manquait, elle prendrait la pochette sur Bandcamp, et sans l'une ni l'autre, la scène serait simplement sautée.

**Le MIDI** : sans rien brancher, la page tourne seule au tempo du morceau (la séquence de démarrage dure alors 16 mesures après la fermeture de l'écran d'accueil ; une machine ou une interface MIDI branchée, elle attend le START ; le port virtuel « Midi Through », que Linux ajoute toujours, ne compte pas comme une machine). Avec une horloge MIDI (la TR-6S en USB, ou une interface USB-MIDI sur une sortie du Kenton, comme la Roland UM-ONE mk2, sélecteur sur TAB sous Ubuntu), le bouton « Brancher le MIDI » de l'écran d'accueil la synchronise ; Chrome ne demande la permission qu'une fois. Le MIDI dans le navigateur demande une page servie en `https` ou en local : GitHub Pages convient.

### La projection sans internet

La projection s'installe comme une application : elle garde une copie d'elle-même et s'ouvre ensuite sans connexion. La fiche technique ne demande donc pas de wifi. À faire une fois, avec une connexion, sur l'ordinateur de projection (le Dell sous Ubuntu, ou un Mac) :

1. Installer Google Chrome : sur Ubuntu, le paquet `.deb` téléchargé sur le site de Google, plutôt que le Chromium de la logithèque : cette version (un « snap ») n'a pas accès au MIDI, et aucun réglage ne le lui donne.
2. Ouvrir https://drjohnmusiqueoptimiste.fr/projection.html, puis cliquer sur le bouton « Installer » à droite de la barre d'adresse (ou, selon la version de Chrome, menu ⋮ → « Caster, enregistrer et partager » → « Installer… »). L'application « Dr. John — projection » apparaît dans le menu des applications. Si elle avait été installée depuis l'ancienne adresse (github.io), la désinstaller d'abord : elle garderait sa vieille copie sans jamais se mettre à jour.
3. Brancher la TR-6S en USB (ou l'UM-ONE mk2, sélecteur sur TAB, sur une sortie MIDI du Kenton), ouvrir l'application, cliquer sur « Brancher le MIDI » et autoriser.

Ensuite, la répétition, wifi coupé : ouvrir l'application depuis le menu, lancer la TR-6S ; la page doit s'ouvrir, recevoir l'horloge et reconnaître le morceau. L'application se met à jour toute seule quand elle a une connexion : l'ouvrir une fois chez soi avant le concert suffit pour qu'elle ait la dernière version.

Comment ça marche : `sw.js` (un « service worker ») garde une copie de la projection et de ce qu'il lui faut ; à chaque ouverture, il demande d'abord la dernière version au site et, s'il n'a pas de réponse en deux secondes et demie, il sert la copie. Il ne s'occupe que de la projection, jamais du site. **Si la projection a un jour besoin d'un nouveau fichier, l'ajouter à la liste `FICHIERS` de `sw.js`.** Sur Ubuntu, Futura n'existe pas : la projection prend Jost, sa cousine libre, rangée dans `assets/`.

Pour de nouveaux morceaux : `python3 outils/extraire-patterns.py "../Atelier" data/morceaux.js`. Le script reprend le tempo de l'Atelier, sauf quand le pattern de départ de la TR-6S en a un autre, car c'est lui que la page reconnaît au START : « Tigre » démarre à 164 (liste `DEPART` du script). Les TB-03 de « Vibrations » ne sont pas dans l'Atelier : depuis « Vibrations 2 » (raga Bhairav), le script les lit dans les sauvegardes des machines, à côté de l'Atelier (liste `SAUVEGARDES` du script), et note qu'elles enchaînent leurs patterns en 1+8 (`chaine`) ; la projection les suit alors mesure par mesure, dans le surf comme dans les pas et le soleil.
