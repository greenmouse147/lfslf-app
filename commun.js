'use strict';
/* Partagé par le site et l'appli. */
const NIV = ['Avec les exemples', 'Sans les exemples', 'Sans la règle'];

/* Texte des fichiers JSON : tout est échappé, puis seules quelques balises connues sont rétablies.
   « lien » : ce que devient un renvoi au glossaire, $1 étant le nom de l'entrée. */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const riche = (s, lien = '<a href="#glossaire" data-def="$1">') => esc(String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
  .replace(/&#60;(\/?(?:p|ul|li|i|b|u|sup|em|strong|br))&#62;/g, '<$1>')
  .replace(/&#60;a href=&#34;#\/g\/(\w+)&#34;&#62;(.*?)&#60;\/a&#62;/g, lien + '$2</a>');
const pareil = s => s.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/\s*([?!;:\/])\s*/g, '$1').trim().toLowerCase();
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'").toLowerCase();
