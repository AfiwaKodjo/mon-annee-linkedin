# Mon année LinkedIn

Une page qui transforme l'export de statistiques LinkedIn en vidéo de fin d'année.
Tout se passe dans le navigateur : pas de serveur, pas de base de données, rien n'est envoyé.

## Lancer en local

```bash
npm start        # puis ouvrir http://localhost:8000
npm test         # tests du calcul des statistiques
```

Un double-clic sur `index.html` ne marche pas : les modules JavaScript ont besoin d'un serveur local.
Sous Windows, si `python3` n'est pas reconnu : `python -m http.server 8000`, ou l'extension Live Server de VS Code.

## Mettre en ligne avec GitHub Pages

1. Créer un dépôt public `mon-annee-linkedin` et y pousser le contenu de ce dossier.
2. Dans le dépôt : Settings, Pages, Deploy from a branch, `main`, `/ (root)`.
3. La page est à l'adresse `https://<ton-compte>.github.io/mon-annee-linkedin/`.

## Architecture (MVC)

```
index.html            structure de la page
css/style.css         apparence de la page
img/apercu.jpg        image affichée quand le lien est partagé
js/app.js             crée et relie tout, choisit l'écran à montrer
js/models/            MODÈLE : les données, sans toucher à la page
  XlsxReader.js         ouvre le fichier Excel
  LinkedInStats.js      calcule les statistiques
  genre.js              choisit le « genre de l'année »
  dates.js              dates, nombres, année racontée
  WrappedModel.js       état de l'application, prévient quand il change
js/views/             VUE : ce qu'on voit
  WelcomeView.js        accueil : dépôt du fichier et guide
  ShareView.js          panneau de partage
  PlayerView.js         aperçu et barre de progression
  StageView.js          dessine l'animation à un instant donné
  scenes/               une scène de la vidéo = un fichier
  scenes/teaser.js      bande-annonce mystère de l'accueil
  Pen.js                outils de dessin (texte, formes)
  palettes.js           couleurs de la vidéo
js/controllers/       CONTRÔLEUR : relie les actions au modèle et aux vues
  WelcomeController.js  fichier déposé, envoi du lien
  PlayerController.js   lecture automatique en boucle
  ExportController.js   prépare la vidéo, partage l'image
js/services/          fabrication de la vidéo, musique, partage, appareil
js/vendor/            mp4-muxer (licence MIT), assemble le fichier .mp4
tests/                tests du modèle
```

Deux écrans : `welcome` (bande-annonce sans chiffres) tant que la personne n'a rien déposé, puis `story`.

Quand quelqu'un dépose son fichier : `WelcomeView` le reçoit → `WelcomeController` le donne au modèle →
`WrappedModel` calcule et émet `change` → `app.js` change d'écran et `ExportController` prépare la vidéo.

## Où modifier quoi

| Je veux... | Fichier |
| --- | --- |
| changer les couleurs de la vidéo | `js/views/palettes.js` |
| changer les couleurs de la page | haut de `css/style.css` |
| ajouter une scène | un fichier dans `js/views/scenes/`, puis `scenes/index.js` |
| changer l'ordre des scènes | `js/views/scenes/index.js` |
| ajouter un genre | `js/models/genre.js` |
| changer la bande-annonce de l'accueil | `js/views/scenes/teaser.js` |
| réparer la lecture si LinkedIn change son fichier | `js/models/LinkedInStats.js` |

## Limites connues

- LinkedIn ne donne pas le titre des posts : ils sont nommés d'après les hashtags de leur lien.
- LinkedIn liste 50 posts au maximum : au-delà, le nombre de posts affiché est un minimum.
- LinkedIn ne propose l'export que sur son site pour ordinateur ; le fichier peut ensuite être choisi depuis un téléphone.
- La vidéo est fabriquée avec WebCodecs (Chrome, Edge, Safari et Firefox récents). Sur les appareils qui ne savent pas encoder le son, elle est sans musique.

Polices Unbounded et Onest, sous licence SIL Open Font License.
