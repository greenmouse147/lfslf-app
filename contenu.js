/* Contenu de démonstration, écrit pour les tests (ce ne sont pas les textes de lfslf.org).
   Clé : dossier/sous-dossier/numéro, comme dans menu.js.
   regle    : paragraphes ; ce qui est entre *étoiles* est un exemple, masqué au niveau 2.
   consigne : texte de l'exercice.
   niveaux  : 3 listes de phrases (1 seule pour un bilan). {réponse} = champ à remplir, {a|b} = deux réponses admises. */
const CONTENU = {
"accords_grammaticaux/adj_nom/1": {
  regle: ["L'adjectif prend le genre et le nombre du nom qu'il qualifie. *Une valise légère, des valises légères.*",
          "S'il qualifie des noms de genres différents, il se met au masculin pluriel. *Un pull et une écharpe verts.*"],
  consigne: "Accorde l'adjectif entre parenthèses.",
  niveaux: [
    ["En juin, les nuits sont (court) {courtes}.","Elle porte deux sacs (lourd) {lourds}.","Il a mis une chemise et un pantalon (gris) {gris}."],
    ["Ces pommes sont trop (mûr) {mûres}.","J'ai trouvé une (vieux) {vieille} carte postale.","Le train et la gare étaient (bondé) {bondés}.","Nous cherchons des solutions (simple) {simples}.","Sa réponse était (franc) {franche}."],
    ["Les rues (étroit) {étroites} mènent au port.","Une (long) {longue} file attend dehors.","La table et le banc sont (neuf) {neufs}.","Ce sont des histoires (drôle) {drôles}.","La peinture est encore (frais) {fraîche|fraiche}."]]},
"accords_grammaticaux/verbe_sujet/1": {
  regle: ["Le verbe s'accorde avec son sujet, même quand celui-ci est placé après lui. *Au loin brillent les lumières du port.*",
          "Plusieurs sujets au singulier demandent un verbe au pluriel. *Le chat et le chien dorment.*"],
  consigne: "Conjugue le verbe au présent de l'indicatif.",
  niveaux: [
    ["Mon frère et ma sœur (arriver) {arrivent} demain.","Sur le mur (grimper) {grimpe} un lierre.","Les voisins (partir) {partent} tôt."],
    ["Dans ce tiroir (dormir) {dorment} de vieilles photos.","Le vent et la pluie (ralentir) {ralentissent} les cyclistes.","Le bruit des voitures me (réveiller) {réveille}.","Que (vouloir) {veulent} tes amis ?","Je les (voir) {vois} chaque semaine."],
    ["Le chef des pompiers (donner) {donne} l'alerte.","Ici (vivre) {vivent} trois familles.","Paul et Inès (finir) {finissent} le gâteau.","Il nous (attendre) {attend} devant le cinéma.","Voici les livres que (lire) {lit} ma mère."]]},
"accords_grammaticaux/bilan1/1": {
  consigne: "Accorde les adjectifs et conjugue les verbes au présent.",
  niveaux: [["Au marché, les étals (coloré) {colorés} (attirer) {attirent} les passants.","Une odeur de brioches (chaud) {chaudes} (flotter) {flotte} dans l'air.","Le boulanger et sa fille (servir) {servent} des clients (pressé) {pressés}.","Plus loin (jouer) {jouent} deux musiciens."]]},
"indicatif/conjugaison/1": {
  regle: ["1er groupe : e, es, e, ons, ez, ent. *Je parle, nous parlons.*",
          "2e groupe : is, is, it, issons, issez, issent. *Je choisis, nous choisissons.*",
          "3e groupe : souvent s, s, t, ons, ez, ent, avec un radical qui peut changer. *Je viens, nous venons.*"],
  consigne: "Conjugue le verbe au présent de l'indicatif.",
  niveaux: [
    ["chanter : nous {chantons}","réussir : elles {réussissent}","venir : tu {viens}"],
    ["manger : nous {mangeons}","grandir : il {grandit}","prendre : ils {prennent}","dire : vous {dites}","envoyer : j'{envoie}"],
    ["placer : nous {plaçons}","faire : vous {faites}","pouvoir : je {peux|puis}","bâtir : vous {bâtissez}","craindre : il {craint}"]]},
"formes/accord_pp_avoir/1": {
  regle: ["Avec « avoir », le participe passé ne s'accorde pas avec le sujet. *Elles ont chanté.*",
          "Il s'accorde avec le complément d'objet direct si celui-ci est placé avant le verbe. *Les fleurs que j'ai cueillies.*"],
  consigne: "Écris le participe passé du verbe entre parenthèses.",
  niveaux: [
    ["Nous avons (visiter) {visité} deux musées.","La lettre que tu as (écrire) {écrite} est arrivée.","Ces clés, je les ai (perdre) {perdues} hier."],
    ["Elles ont (finir) {fini} leurs devoirs.","Les photos qu'il a (prendre) {prises} sont floues.","Quelle route avez-vous (suivre) {suivie} ?","Ma tante a (vendre) {vendu} sa maison.","Tes chaussures, je les ai (ranger) {rangées}."],
    ["Les films que nous avons (voir) {vus} étaient longs.","Ils ont (ouvrir) {ouvert} les fenêtres.","La tarte que j'ai (faire) {faite} est au four.","Combien de pages as-tu (lire) {lues} ?","Elle a (recevoir) {reçu} une bonne nouvelle."]]},
"confusions/part1/1": {
  regle: ["« a » est le verbe avoir : on peut le remplacer par « avait ». *Il a faim : il avait faim.*",
          "« à » est une préposition : ce remplacement est impossible. *Je vais à Lille.*"],
  consigne: "Complète avec « a » ou « à ».",
  niveaux: [
    ["Elle {a} deux chats.","Nous partons {à} midi.","Il {a} oublié son sac {à} la gare."],
    ["Mon oncle {a} une machine {à} coudre.","On {a} sonné {à} la porte.","C'est {à} toi de jouer.","Léa {a} raison.","Il y {a} du monde {à} la plage."],
    ["Qui {a} pris ma tasse {à} café ?","Il reste une page {à} lire.","Le médecin {a} dit de revenir {à} jeun.","{À} quelle heure {a}-t-elle appelé ?","Cela n'{a} aucun sens."]]},
"confusions/part1/2": {
  regle: ["« ce » désigne quelque chose ou accompagne un nom. *Ce livre ; ce n'est rien.*",
          "« se » précède un verbe et renvoie au sujet : on peut dire « me » en passant à « je ». *Il se lave : je me lave.*"],
  consigne: "Complète avec « ce » ou « se ».",
  niveaux: [
    ["{Ce} matin, il pleut.","Elle {se} lève tôt.","{Ce} sont mes voisins."],
    ["Il {se} demande {ce} qui {se} passe.","Range {ce} dossier.","Les enfants {se} cachent.","{Ce} n'est pas grave.","Ils {se} sont trompés."],
    ["Dis-moi {ce} que tu veux.","Le soleil {se} couche.","{Ce} chien {se} perd souvent.","Est-{ce} vrai ?","On {se} retrouve devant {ce} café."]]},
"confusions/part2/1": {
  regle: ["« ou » marque un choix : on peut dire « ou bien ». *Thé ou café ?*",
          "« où » indique un lieu ou un moment. *La ville où je vis ; le jour où il est parti.*"],
  consigne: "Complète avec « ou » ou « où ».",
  niveaux: [
    ["Tu préfères lundi {ou} mardi ?","{Où} as-tu garé la voiture ?","Voici la rue {où} j'ai grandi."],
    ["Je ne sais pas {où} il habite.","Tôt {ou} tard, il reviendra.","Le jour {où} elle est née, il neigeait.","Prends le bus {ou} le métro.","D'{où} viens-tu ?"],
    ["Est-ce vrai {ou} faux ?","Là {où} tu vas, il fait froid.","Au moment {où} je sors, il pleut.","On mange ici {ou} dehors ?","Montre-moi par {où} passer."]]}
};
