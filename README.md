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
- **La pochette** : en attendant, elle est chargée depuis Bandcamp. Pour ne plus en dépendre, déposer le fichier sous `assets/pochette-album.jpg`.
- **Les concerts** : une ligne `<tr data-date="AAAA-MM-JJ">` par date dans `index.html`. Les dates passées s'estompent toutes seules.
- **La fiche technique** : on la modifie dans `index.html` (section `#fiche`), puis on régénère le PDF :

  ```bash
  sh outils/fiche-pdf.sh
  ```

  Le script imprime `index.html?impression=fiche` avec Google Chrome en mode sans fenêtre : la page n'affiche alors que la fiche, en une page A4. Une seule source pour le site et le PDF.
- **Le booking** : l'adresse est assemblée dans `js/site.js` (constante `COURRIEL`), pour ne pas la laisser en clair aux robots. Le PDF, lui, la porte en clair.
- **L'image de partage** (`og:image`) pointe vers la pochette sur Bandcamp ; la remplacer par une adresse absolue du site une fois en ligne si besoin.

Le site ne contient rien qui dépende des morceaux : le schéma des machines tourne seul, sur des motifs fixes. Un nouveau morceau ne demande aucune mise à jour du site. Les textes visibles s'adressent au public : pas de commentaire sur le site lui-même.

## La projection

`projection.html` (aucun lien depuis le site : ouvrir directement l'adresse `…/projection.html`), en plein écran (touche `F`) sur l'ordinateur relié au vidéoprojecteur. `H` affiche toutes les touches. Six scènes : le titre qui défile (avec ses glitchs et le chat noir qui lui court après), les pas (le chat bondit de note en note), le soleil (le chat assis devant), les ondes, le titre du morceau, et la façade entre les morceaux. Soleils, étoiles et planètes surgissent sur les temps. Le numéro et le titre du morceau en cours s'affichent en haut à gauche, et se brouillent quand on change de morceau. De temps en temps, au hasard, une phrase surgit comme un autocollant (« EN 2027 ON FAIT LA FÊTE »…) : la liste `PHRASES`, en tête du script de `projection.html`, se modifie librement. En concert, `G` coupe les glitchs, `E` les apparitions, `K` le chat, `L` le titre du morceau, `S` les phrases ; `Entrée` lance une phrase tout de suite. Sans rien brancher, elle tourne seule au tempo du morceau. Avec une horloge MIDI (la TR-6S en USB, ou une interface USB-MIDI sur le Kenton), le bouton « Brancher le MIDI » de l'écran d'accueil la synchronise ; Chrome ne demande la permission qu'une fois. En concert, rien à toucher : les scènes tournent toutes seules ; au STOP de la TR-6S, la façade s'affiche en attendant le morceau suivant ; au START, la page reconnaît le morceau à son tempo (chaque banque de la TR-6S porte le sien) et affiche son titre, ou prend le suivant dans l'ordre du set ; si l'horloge disparaît, elle continue seule au dernier tempo ; l'écran ne se met pas en veille. Le MIDI dans le navigateur demande une page servie en `https` ou en local : GitHub Pages convient. Pour de nouveaux morceaux : `python3 outils/extraire-patterns.py "../Atelier" data/morceaux.js`.
