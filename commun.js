'use strict';
/* Partagé par le site et l'appli. */
const NIV = ['Avec les exemples', 'Sans les exemples', 'Sans la règle'];

/* Comme sur lfslf.org, le chapitre 5 renvoie à une leçon du chapitre 8, juste avant son bilan. */
const RENVOI = { avant: '5-6-1', vers: '8-3-1', titre: 'Le subjonctif dans les propositions subordonnées relatives', note: 'Voir le chapitre 8' };

/* Page « L'association Richelieu » : texte du Club, repris de lfslf.org. */
const externe = (url, nom) => `<a href="${url}" target="_blank" rel="noopener">${nom}</a>`;
const RESEAUX = [['https://richelieurope.eu/', 'Site du Richelieu International Europe'], ['https://www.facebook.com/richelieurope/', 'Facebook'], ['https://www.youtube.com/channel/UCBnv2ptzeSUU2tDnp9eWl0g', 'YouTube']];
const ASSOCIATION = `<div class="asso">
<p>Le Richelieu International Europe est un club service d’expression française, qui maintient des liens fraternels avec le Richelieu International créé au Canada en 1944.</p>
<p>Sa mission est de promouvoir et de défendre la langue française à l’échelle internationale, nationale et locale, et d’être au service de la jeunesse par des actions de type culturel, éducatif, social et humanitaire.</p>
<p>Intergénérationnel, mixte, il a pour devise «&nbsp;Paix et Fraternité&nbsp;».</p>
<h2>Voici quelques exemples d’actions réalisées par le Club Richelieu</h2>
<ul><li>Concours de poésie, de rédaction, d’orthographe, de mots croisés…</li><li>Concours d’éloquence</li><li>Championnat de langue française</li><li>Prix Littéraire Richelieu de la francophonie</li><li>Conférences</li><li>Actions humanitaires : collectes de matériel médical, scolaire et expéditions vers l’Afrique, l’Asie…</li></ul>
<h2>Restez en contact</h2>
<ul>${RESEAUX.map(([u, n]) => `<li>${externe(u, n)}</li>`).join('')}<li><a href="mailto:richelieu.val@orange.fr">richelieu.val@orange.fr</a></li></ul></div>`;

/* Texte des fichiers JSON : tout est échappé, puis seules quelques balises connues sont rétablies.
   « lien » : ce que devient un renvoi au glossaire, $1 étant le nom de l'entrée. */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const riche = (s, lien = '<a href="#glossaire" data-def="$1">') => esc(String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
  .replace(/&#60;(\/?(?:p|ul|li|i|b|u|sup|em|strong|br))&#62;/g, '<$1>')
  .replace(/&#60;a href=&#34;#\/g\/(\w+)&#34;&#62;(.*?)&#60;\/a&#62;/g, lien + '$2</a>');
const pareil = s => s.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/\s*([?!;:\/])\s*/g, '$1').trim().toLowerCase();
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'").toLowerCase();
