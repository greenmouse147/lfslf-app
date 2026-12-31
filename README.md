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

Tous les textes sont dans `lecons.json` et `glossaire.json`, lus à la fois par le site et par l'appli : une correction se fait à un seul endroit. Ne pas changer `id` ni `appli`, ils servent à retrouver les scores des visiteurs. Une phrase s'écrit `[["Il a acheté des livres (neuf) ", "."], [["neufs"]]]` : les morceaux de texte, puis les réponses admises pour chaque champ. Les accents comptent, pas les majuscules.

## Tests

    npm install
    npx playwright install chromium
    npm test

Un navigateur piloté fait les 268 exercices dans les deux versions, vérifie que rien ne dépasse de l'écran et que l'appli marche hors connexion. Le site lui-même n'a besoin de rien installer.

## Style et images

`cahier.css` contient le style commun au site et à l'appli (couleurs, polices, feuille d'exercice). Les polices sont dans `polices/` (licence libre OFL), les photos de l'équipe dans `photos/`. L'icône est le logo du Club, repris de lfslf.org.
