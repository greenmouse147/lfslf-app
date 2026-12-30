# Le français, sans les fautes : version mobile

Appli web installable (PWA), entièrement statique, pour tester la version téléphone de [lfslf.org](https://lfslf.org/).

**Les exercices fournis sont des exemples écrits pour les tests.** Les textes de lfslf.org appartiennent au Club Richelieu Valenciennes-Hainaut et ne sont pas repris ici. Les leçons sans contenu s'affichent « à venir ».

## Publier

Settings > Pages > Deploy from a branch > `main`, dossier `/ (root)`.

## Tester en local

    python -m http.server 8000

Puis ouvrir http://localhost:8000/

## Ajouter une leçon

Tout se passe dans `contenu.js`. La clé suit `menu.js` (dossier/sous-dossier/numéro) :

    "confusions/part1/4": {
      regle: ["Texte de la règle. *Exemple, masqué au niveau 2.*"],
      consigne: "Complète avec « et » ou « est ».",
      niveaux: [["Il {est} tard."], ["…"], ["…"]]
    }

`{réponse}` crée un champ, `{a|b}` accepte deux réponses. Les accents comptent, pas les majuscules.
