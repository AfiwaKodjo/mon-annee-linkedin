# Mon année LinkedIn

**[Découvrir mon année](https://afiwakodjo.github.io/mon-annee-linkedin/)**

![Aperçu de la page](img/apercu.jpg)

Dépose l'export de tes statistiques LinkedIn et récupère une vidéo de 35 secondes : tes vues, ton top 5, ton meilleur mois, ton hashtag favori.

Tes données ne quittent pas ton appareil : pas de serveur, pas de compte. Le navigateur garde tes chiffres pour ta prochaine visite, et « Changer de fichier » les efface.

Imaginé et mis en ligne par [Afiwa Kodjo](https://www.linkedin.com/in/afiwa-kodjo).

## Lancer en local

```bash
npm start    # puis ouvrir http://localhost:8000
npm test
```

Il faut Python 3 et Node.js. Sous Windows, si `python3` n'est pas reconnu : `python -m http.server 8000`.

## Architecture

JavaScript sans framework, organisé en MVC :

- `js/models/` : lit le fichier Excel, calcule les statistiques, garde l'état
- `js/views/` : l'accueil, le partage et l'animation (une scène = un fichier dans `scenes/`)
- `js/controllers/` : relie les actions de la personne au modèle et aux vues
- `js/services/` : fabrique la vidéo et la musique, gère le partage
- `js/app.js` : relie le tout

Quand on dépose un fichier : `WelcomeView` → `WelcomeController` → `WrappedModel`, qui calcule et émet `change`. L'écran change et `ExportController` prépare la vidéo.

Un fichier refusé donne une `ImportError` avec un code ; le texte affiché est dans `js/views/importMessages.js`.

## Limites

- LinkedIn ne donne pas le titre des posts : le top 5 affiche les mots de leur lien.
- Il liste 50 posts au maximum.
- Il faut un navigateur récent. Sur certains appareils, la vidéo sort sans musique.

## Crédits

[mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT), polices Unbounded et Onest (SIL Open Font License).
