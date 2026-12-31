# Le français, sans les fautes

Nouvelle version de [lfslf.org](https://lfslf.org/), entièrement statique : 96 leçons, 268 exercices corrigés et un glossaire.

| Dossier | Contenu | Adresse sur GitHub Pages |
|---|---|---|
| racine | Site web, téléphone et ordinateur | https://greenmouse147.github.io/lfslf-app/ |
| `app/` | Appli installable (PWA), utilisable hors connexion | https://greenmouse147.github.io/lfslf-app/app/ |
| `old/` | Ancienne présentation du site et de l'appli, gardée pour comparer | https://greenmouse147.github.io/lfslf-app/old/ |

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

`cahier.css` contient le style commun au site et à l'appli (couleurs, polices, cahier ouvert, correction qui s'écrit), et `commun.js` le code commun (exercice, « Mes erreurs », glossaire). `old/` a ses propres copies du style et du code, mais lit les mêmes textes et les mêmes scores. Les polices sont dans `polices/` (licence libre OFL), les photos de l'équipe dans `photos/`. L'icône est le logo du Club, repris de lfslf.org.

## À demander au Club

- **Raccourcir les intitulés longs ?** Ils sont repris de lfslf.org. Versions courtes à proposer :
  - chap. 2 : « L'accord du verbe avec « l'un l'autre », « l'un et l'autre »… »
  - chap. 3 : « La concordance des temps avec « que » à l'indicatif »
  - chap. 4 : « L'accord du participe passé avec « avoir » », et de même avec « être »
  - chap. 5 : « La concordance des temps au subjonctif » ; « Le subjonctif dans les indépendantes et principales », « dans les conjonctives introduites par « que » », « dans les circonstancielles », « dans les subordonnées relatives »
  - chap. 7 : « L'interrogative indépendante ou principale », « La subordonnée interrogative indirecte »
  - chap. 8 : « Le mode dans la subordonnée relative »
  - chap. 9 : « même, déterminant ou adverbe », « quelque / quel… que », « Les sens de « tel » », « Les emplois de « tout » »
- **Valider les 35 titres** ajoutés après « Règle 1, 2, 3… » (« Règle 1 : Cas général », « Règle 1 : Le gérondif »…) et les textes d'accueil, qui ne sont pas de l'auteure. À revoir en fin de développement, avec un comparatif avant / après.
- **« claires-voies »** dans le bilan du chapitre 1 : le singulier semble plus naturel.
- **Mention légale** : la loi du 11 mars 1957 est aujourd'hui intégrée au Code de la propriété intellectuelle (article L122-4). L'actualiser ?
- **Logo et photos** : confirmer l'accord du Club et des personnes photographiées.
- **Tutoyer ou vouvoyer ?** Les boutons et messages tutoient le visiteur (« Lis la règle »), les textes du Club le vouvoient.
- **Accents sur les majuscules du glossaire** : « COMPLETIVE », « INDEFINI », « REFLECHI »… Les écrire « COMPLÉTIVE », « INDÉFINI », « RÉFLÉCHI » ?
- **Classement du glossaire** : « SENS CONJONCTIF » et « SENS DISJONCTIF » sont rangés à C et D. Écrire « CONJONCTIF (sens) » et « DISJONCTIF (sens) » ?
- **« (neuf ) »** dans la leçon 1, niveau 1, phrase 2 : une espace en trop avant la parenthèse.
- **Les mots du professeur** en haut de la copie : « Très bien ! », « Bien. Relis tes erreurs. », « Assez bien. Relis tes erreurs. », « Relis la règle, puis recommence. », « Reprends les leçons du chapitre. »
- **Ancienne ou nouvelle présentation** : laquelle garder, ou les deux ?

## Prochaine étape : réunir les scores du site et de l'appli

Aujourd'hui chacun garde sa progression : `lfslf-site` pour le site, `lfslf-1` pour l'appli. Les deux sont à la même adresse, donc un même navigateur peut lire les deux.

1. **Un format commun**, `lfslf-2`, avec les identifiants courts (`1-1-1-2`) : meilleur score en pourcentage, phrases à revoir, réponses en cours, dernière leçon.
2. **Une reprise unique** des deux anciens formats : le meilleur score l'emporte, les listes d'erreurs s'additionnent, un exercice fait sans note connue reste « fait ». Les anciennes clés ne sont pas effacées, elles servent de sauvegarde.
3. **Un seul code** de lecture et d'écriture, dans `commun.js`, qui relit les données quand l'autre version est ouverte dans un second onglet.
4. **Des tests** : reprise de chaque format, des deux ensemble, de données abîmées ; score fait sur le site visible dans l'appli, et inversement.
5. **En option, un code à copier** pour passer sa progression d'un appareil à l'autre.

Limite : sur iPhone, une appli installée sur l'écran d'accueil a son propre stockage, séparé de Safari. Là, seul le point 5 permet le transfert.
