# Dr. John — Musique optimiste

Le site de Dr. John : une page unique, dessinée comme la façade d'une machine (aluminium, sérigraphie, touches de séquenceur, afficheurs à LED), avec la fiche technique en PDF, plus la page de vidéoprojection pour les concerts.

Aucun son sur le site : la musique, c'est sur [Bandcamp](https://drjohnmusique.bandcamp.com/album/musique-optimiste-by-dr-john), le reste sur [Linktree](https://linktr.ee/drjohnmusiqueoptimiste) (Instagram, YouTube, SoundCloud), et sur scène.

## Ce qu'il y a dedans

| Fichier | Rôle |
|---|---|
| `index.html` | le site : disque, concerts, machines, fiche technique, booking |
| `css/site.css` | les styles (jour = dent de scie, nuit = carrée) et la mise en page A4 de la fiche |
| `js/site.js` | afficheurs, touches, diodes, booking, prochain concert |
| `fiche-technique.pdf` | la fiche technique, une page A4, à télécharger depuis le site |
| `outils/fiche-pdf.sh` | régénère `fiche-technique.pdf` à partir de la fiche de `index.html` |
| `projection.html` | la page à envoyer au vidéoprojecteur pendant les concerts |
| `data/morceaux.js` | les patterns des morceaux, utilisés par la projection seulement |
| `assets/pochette-album.jpg` | la pochette de l'album (1200 × 1200) : sur le site, en image de partage et dans la projection |
| `outils/extraire-patterns.py` | régénère `data/morceaux.js` depuis l'Atelier |
| `favicon.svg`, `404.html` | l'icône d'onglet et la page « pattern vide » |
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
3. Le site est publié à https://dr-john-8bits.github.io/dr-john-musique-optimiste/ après une minute ou deux.

Le fichier `.nojekyll` évite que GitHub transforme les fichiers. Pour un nom de domaine à soi, ajouter un fichier `CNAME` contenant le domaine, puis régler le DNS chez le registraire.

## Les choses à mettre à jour

- **Le jour de la sortie de l'album** : dans `index.html`, section `#disque`, supprimer la balise `<img>` de la pochette et retirer les marques de commentaire autour de l'`<iframe>` Bandcamp, déjà prête (album 1279858892). Changer aussi la ligne « Album prochainement disponible ». Tant que l'album n'a pas de piste en ligne, Bandcamp affiche « Sorry, this track or album is not available », d'où le commentaire.
- **La pochette** : `assets/pochette-album.jpg`. Pour la changer, remplacer ce fichier en gardant son nom. S'il venait à manquer, le site et la projection prendraient celle de Bandcamp.
- **Les concerts** : une ligne `<tr data-date="AAAA-MM-JJ">` par date dans `index.html`. Les dates passées s'estompent toutes seules.
- **La fiche technique** : on la modifie dans `index.html` (section `#fiche`), puis on régénère le PDF :

  ```bash
  sh outils/fiche-pdf.sh
  ```

  Le script imprime `index.html?impression=fiche` avec Google Chrome en mode sans fenêtre : la page n'affiche alors que la fiche, en une page A4. Une seule source pour le site et le PDF.
- **Le booking** : l'adresse est assemblée dans `js/site.js` (constante `COURRIEL`), pour ne pas la laisser en clair aux robots. Le PDF, lui, la porte en clair.
- **L'image de partage** (`og:image`) pointe vers la pochette du site, à son adresse GitHub Pages : la changer si le site passe un jour sur un nom de domaine à soi.

Le site ne contient rien qui dépende des morceaux : le schéma des machines tourne seul, sur des motifs fixes. Un nouveau morceau ne demande aucune mise à jour du site. Les textes visibles s'adressent au public : pas de commentaire sur le site lui-même.

## La projection

`projection.html` (aucun lien depuis le site : ouvrir directement l'adresse `…/projection.html`), en plein écran sur l'ordinateur relié au vidéoprojecteur : bouton « Commencer en plein écran » de l'écran d'accueil, ou touche `F`. `H` affiche toutes les touches.

**Les scènes** : le titre qui défile (avec ses glitchs et le chat noir qui lui court après), les pas (le chat bondit de note en note), la pochette en points de trame, le soleil levant (le chat assis devant, des planètes en orbite), les ondes (le chat court après un point laser), le titre du morceau en grand, et la façade entre les morceaux. Derrière, un ciel étoilé qui défile lentement, avec des étoiles filantes sur les cymbales. Soleils, étoiles et planètes surgissent sur les temps. Le numéro et le titre du morceau en cours s'affichent en haut à gauche, sur un panneau à volets comme dans les gares. De temps en temps, au hasard, une phrase surgit comme un autocollant (« EN 2027 ON FAIT LA FÊTE »…) : la liste `PHRASES`, en tête du script de `projection.html`, se modifie librement.

**Le déroulé du concert**, sans rien toucher :

- avant le premier morceau, la séquence de démarrage : sur la façade, un panneau à volets dit « BONSOIR » (« BONJOUR » avant 18 h, à l'heure de l'ordinateur), « HELLO », « SALUT » ; les diodes s'allument une à une ; le chat dort roulé en boule ;
- au START de la TR-6S, le chat se réveille et file ; la page reconnaît le morceau à son tempo (chaque banque de la TR-6S porte le sien) et affiche son titre, ou prend le suivant dans l'ordre du set ; chaque morceau change de couleurs ; les scènes tournent toutes seules, toutes les 16 mesures ;
- au STOP, la façade revient, le chat s'y rendort ; après « Stop ! », dernier morceau de l'album, « ENCORE ? » clignote pour appeler le rappel ; après « Diable », « MERCI ♡ » et une pluie de cœurs ;
- pour « Diable », toute une bande de chats ;
- si l'horloge disparaît, la page continue seule au dernier tempo ; l'écran ne se met pas en veille.

Les temps forts suivent l'ordre du set de `data/morceaux.js` : « ENCORE ? » vient après le dernier morceau marqué `album`, « MERCI ♡ » après le dernier morceau de la liste.

**Les touches utiles en concert** : `G` coupe les glitchs, `E` les apparitions et le ciel étoilé, `K` le chat, `L` le titre du morceau, `S` les phrases ; `Entrée` lance une phrase tout de suite ; `1` à `6` choisissent une scène, `0` la façade.

**La pochette en trame** est dessinée sans lire un seul pixel de l'image (la photo, passée en gris, multipliée par une grille de points, mise au seuil, puis colorée), ce qui permet aussi de la charger depuis Bandcamp. Elle prend `assets/pochette-album.jpg` : la scène marche donc sans connexion. Si le fichier manquait, elle prendrait la pochette sur Bandcamp, et sans l'une ni l'autre, la scène serait simplement sautée.

**Le MIDI** : sans rien brancher, la page tourne seule au tempo du morceau (la séquence de démarrage dure alors 16 mesures après la fermeture de l'écran d'accueil). Avec une horloge MIDI (la TR-6S en USB, ou une interface USB-MIDI sur une sortie du Kenton), le bouton « Brancher le MIDI » de l'écran d'accueil la synchronise ; Chrome ne demande la permission qu'une fois. Le MIDI dans le navigateur demande une page servie en `https` ou en local : GitHub Pages convient.

Pour de nouveaux morceaux : `python3 outils/extraire-patterns.py "../Atelier" data/morceaux.js`.
