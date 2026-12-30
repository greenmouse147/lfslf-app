# Le français, sans les fautes : version mobile

Appli web installable (PWA), entièrement statique, pour tester la version téléphone de [lfslf.org](https://lfslf.org/).

Les 96 leçons (268 exercices) et le glossaire viennent de lfslf.org. L'appli corrige elle-même, sans serveur.

**Droits :** © Club Richelieu Valenciennes-Hainaut, textes de Thérèse Locqueneux, publiés ici avec l'accord du Club. Toute reproduction sans son consentement est interdite.

## Publier

Settings > Pages > Deploy from a branch > `main`, dossier `/ (root)`.

## Tester en local

    python -m http.server 8000

Puis ouvrir http://localhost:8000/

## Corriger le contenu

Tout est dans `contenu.js`. Une phrase s'écrit `[["Il a acheté des livres (neuf) ", "."], [["neufs"]]]` : les morceaux de texte, puis les réponses admises pour chaque champ. Les accents comptent, pas les majuscules.

## Démo du site (branche `site-web`)

Le dossier `site/` contient une nouvelle version du site web, pour téléphone et ordinateur : HTML, CSS et JavaScript sans dépendance à installer. Les textes sont dans `site/lecons.json` et `site/glossaire.json`. Pour la voir en local : `python -m http.server 8000`, puis http://localhost:8000/site/
