# Le français, sans les fautes

Nouvelle version de [lfslf.org](https://lfslf.org/), entièrement statique : 96 leçons, 268 exercices corrigés et un glossaire.

| Dossier | Contenu | Adresse sur GitHub Pages |
|---|---|---|
| racine | Site web, téléphone et ordinateur | https://greenmouse147.github.io/lfslf-app/ |
| `app/` | Appli installable (PWA), utilisable hors connexion | https://greenmouse147.github.io/lfslf-app/app/ |

**Droits :** © Club Richelieu Valenciennes-Hainaut, textes de Thérèse Locqueneux, publiés ici avec l'accord du Club. Toute reproduction sans son consentement est interdite.

## Publier

Settings > Pages > Deploy from a branch > `main`, dossier `/ (root)`.

## Tester en local

    python -m http.server 8000

Puis ouvrir http://localhost:8000/ (site) ou http://localhost:8000/app/ (appli).

## Corriger le contenu

Les textes existent en deux exemplaires, à modifier ensemble : `lecons.json` et `glossaire.json` pour le site, `app/contenu.js` pour l'appli. Une phrase s'écrit `[["Il a acheté des livres (neuf) ", "."], [["neufs"]]]` : les morceaux de texte, puis les réponses admises pour chaque champ. Les accents comptent, pas les majuscules.
