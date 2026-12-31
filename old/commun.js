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
const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;

/* Recherche : les leçons dont le titre contient tous les mots, puis celles dont la règle les contient. */
const texteRegle = l => plat(l.niveaux[0].regle.replace(/<[^>]+>/g, ' '));
const cherche = (lecons, mots, titre) => lecons.map(l => { const t = plat(titre(l)); return [l, mots.every(m => t.includes(m)) ? 0 : mots.every(m => l.txt.includes(m)) ? 1 : 2]; })
  .filter(x => x[1] < 2).sort((a, b) => a[1] - b[1]).map(x => x[0]);

/* ---------- La feuille d'exercice ----------
   items : [{ p: phrase, ref: nom de la phrase dans « Mes erreurs » }]
   o.valeurs, o.saisie(valeurs) : réponses en cours, à retrouver et à garder
   o.corrige({ bon, t, rates }) : enregistre le résultat ; o.fin(bon, t) : phrase affichée s'il y a des fautes
   o.suite() : lien vers la suite ; o.encore() : recommencer, mis en avant sous la moyenne si o.refaire */
let dernier = null;
function feuille(items, o) {
  const el = document.createElement('div'), champs = [], texte = s => riche(s, o.lien);
  /* Le champ et la ponctuation qui le suit restent sur la même ligne. */
  const phrase = (it, i) => it.p[0].map((s, k) => {
    const point = k ? s.match(/^\s*[.,;:!?…)»]+/)?.[0] || '' : '', reste = texte(s.slice(point.length));
    return (k ? `${it.p[0][k - 1].endsWith(')') ? ' ' : ''}<span class="colle"><input id="${o.id}-${i}-${k - 1}" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="${o.bilan ? '' : `Phrase ${i + 1}, `}réponse ${k}">${esc(point)}</span>` : '') + reste;
  }).join('');
  el.className = 'ex';
  el.innerHTML = `<div class="feuille"><p class="consigne">${texte(o.consigne)}</p><div class="lignes">${items.map((it, i) => `<div class="ph">${o.bilan ? '' : `<b>${i + 1}</b>`}${phrase(it, i)}</div>`).join('')}</div></div>
    <div class="accents" role="group" aria-label="Insérer un caractère">${[...'éèêàâçùûîïôœÉÀ'].map(c => `<button type="button">${c}</button>`).join('')}</div><div class="outils"><p class="mot" role="status"></p><button type="button" class="btn">Corriger</button></div>`;
  const bas = el.querySelector('.outils'), mot = el.querySelector('.mot');
  el.querySelectorAll('.ph').forEach((d, i) => d.querySelectorAll('input').forEach((f, k) => {
    const rep = items[i].p[1][k], n = champs.length;
    f.style.width = Math.max(4.5, Math.min(22, Math.max(...rep.map(r => r.length)) * .72 + 2.5)) + 'em';
    if (o.valeurs?.[n]) f.value = o.valeurs[n];
    champs.push({ f, rep, it: items[i] });
  }));
  champs.forEach(({ f }, n) => {
    f.enterKeyHint = n < champs.length - 1 ? 'next' : 'done';
    f.addEventListener('focus', () => { dernier = f; });
    f.addEventListener('input', () => { o.saisie?.(champs.map(c => c.f.value)); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (champs[n + 1] ? champs[n + 1].f : bas.querySelector('button')).focus(); } });
  });
  el.querySelectorAll('.accents button').forEach(b => {
    b.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', () => { const f = dernier && el.contains(dernier) ? dernier : champs[0].f; f.focus(); f.setRangeText(b.textContent, f.selectionStart, f.selectionEnd, 'end'); f.dispatchEvent(new Event('input')); });
  });
  let sur = false;
  bas.querySelector('button').addEventListener('click', () => {
    const vides = champs.filter(c => !c.f.value.trim());
    if (vides.length && !sur) { sur = true; mot.textContent = `Il reste ${pl(vides.length, 'réponse')} à remplir. Clique encore sur Corriger pour voir la correction quand même.`; vides[0].f.focus(); return; }
    let bon = 0; const rates = new Set();
    champs.forEach(({ f, rep, it }) => {
      const v = f.value.trim(), ok = rep.some(r => pareil(r) === pareil(v)), s = document.createElement('span');
      if (ok) bon++; else rates.add(it);
      s.innerHTML = ok ? `<span class="bon">${esc(v)}</span>` : `<s class="faux">${esc(v || 'vide')}</s> <span class="rep">${esc(rep.join(' ou '))}</span>`;
      if ((ok ? v : v + rep.join(' ou ')).length > 16) f.parentElement.classList.remove('colle');
      f.replaceWith(s);
    });
    const t = champs.length;
    el.querySelector('.feuille').insertAdjacentHTML('beforeend', `<span class="note" aria-hidden="true">${bon}/${t}</span>`);
    el.querySelector('.accents').remove();
    o.corrige?.({ bon, t, rates });
    const refaire = o.refaire && bon < t / 2, suite = o.suite?.() || '', encore = `<button type="button" class="btn${refaire || !suite ? '' : ' vide'}">Recommencer</button>`;
    bas.innerHTML = `<p class="mot" role="status" tabindex="-1"><b>${bon} sur ${t}.</b> ${bon === t ? 'Sans faute.' : o.fin?.(bon, t) || 'Les bonnes réponses sont en rouge.'}</p>` + (refaire ? encore + suite.replace('class="btn"', 'class="btn vide"') : suite + encore);
    bas.querySelector('button').addEventListener('click', o.encore);
    if (el.getBoundingClientRect().top < 70) el.scrollIntoView({ block: 'start' });
    bas.querySelector('.mot').focus({ preventScroll: true });
  });
  return el;
}
