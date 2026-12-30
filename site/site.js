'use strict';
{
const $ = s => document.querySelector(s), accueil = $('#accueil'), page = $('#page');
const NIV = ['Avec les exemples', 'Sans les exemples', 'Sans la règle'];
let L = [], G = [], chap = 1, dernier = null;

/* Ce que le visiteur a fait, gardé dans son navigateur : scores, erreurs à revoir, réponses en cours. */
let S = { score: {}, err: {}, brouillon: {}, vu: null };
try { Object.assign(S, JSON.parse(localStorage.getItem('lfslf-site') || '{}')); } catch (e) {}
const garde = () => { try { localStorage.setItem('lfslf-site', JSON.stringify(S)); } catch (e) {} };

/* Texte des fichiers : tout est échappé, puis seules quelques balises connues sont rétablies. */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const riche = s => esc(String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
  .replace(/&#60;(\/?(?:p|ul|li|i|b|u|sup|em|strong|br))&#62;/g, '<$1>')
  .replace(/&#60;a href=&#34;#\/g\/(\w+)&#34;&#62;(.*?)&#60;\/a&#62;/g, '<a href="#glossaire" data-def="$1">$2</a>');
const pareil = s => s.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/\s*([?!;:\/])\s*/g, '$1').trim().toLowerCase();
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'").toLowerCase();
const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;

/* ---------- La feuille d'exercice ---------- */
function feuille(items, o) {
  const el = document.createElement('div'), champs = [];
  el.className = 'ex';
  el.innerHTML = `<div class="feuille"><p class="consigne">${riche(o.consigne)}</p><div class="lignes">` + items.map((it, i) => `<div class="ph">${o.bilan ? '' : `<b>${i + 1}</b>`}` +
    it.p[0].map((s, k) => riche(s) + (k < it.p[1].length ? `<input id="${o.id}-${i}-${k}" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="${o.bilan ? '' : `Phrase ${i + 1}, `}réponse ${k + 1}">` : '')).join('') + '</div>').join('') +
    `</div></div><div class="accents" role="group" aria-label="Insérer un caractère">${[...'éèêàâçùûîïôœÉÀ'].map(c => `<button type="button">${c}</button>`).join('')}</div><div class="outils"><p class="mot" role="status"></p><button type="button" class="btn">Corriger</button></div>`;
  const bas = el.querySelector('.outils'), mot = el.querySelector('.mot'), sauve = o.brouillon && (S.brouillon[o.id] || []);
  el.querySelectorAll('.ph').forEach((d, i) => d.querySelectorAll('input').forEach((f, k) => {
    const rep = items[i].p[1][k], n = champs.length;
    f.style.width = Math.max(4.5, Math.min(22, Math.max(...rep.map(r => r.length)) * .72 + 2.5)) + 'em';
    if (sauve && sauve[n]) f.value = sauve[n];
    champs.push({ f, rep, it: items[i] });
  }));
  champs.forEach(({ f }, n) => {
    f.enterKeyHint = n < champs.length - 1 ? 'next' : 'done';
    f.addEventListener('focus', () => { dernier = f; });
    f.addEventListener('input', () => { if (o.brouillon) { S.brouillon[o.id] = champs.map(c => c.f.value); garde(); } });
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
    let bon = 0; const rate = new Set();
    champs.forEach(({ f, rep, it }) => {
      const v = f.value.trim(), ok = rep.some(r => pareil(r) === pareil(v)), s = document.createElement('span');
      if (ok) bon++; else rate.add(it);
      s.innerHTML = ok ? `<span class="bon">${esc(v)}</span>` : `<s class="faux">${esc(v || 'vide')}</s> <span class="rep">${esc(rep.join(' ou '))}</span>`;
      f.replaceWith(s);
    });
    const t = champs.length;
    el.querySelector('.feuille').insertAdjacentHTML('beforeend', `<span class="note" aria-hidden="true">${bon}/${t}</span>`);
    el.querySelector('.accents').remove();
    items.forEach(it => { if (it.ref) { if (rate.has(it)) S.err[it.ref] = 1; else delete S.err[it.ref]; } });
    if (o.brouillon) { delete S.brouillon[o.id]; S.score[o.id] = Math.max(S.score[o.id] || 0, bon / t); }
    garde(); compte();
    bas.innerHTML = `<p class="mot" role="status" tabindex="-1"><b>${bon} sur ${t}.</b> ${bon === t ? 'Sans faute.' : o.fin || 'Les bonnes réponses sont en rouge.'}</p>` + (o.suite ? o.suite() : '') + `<button type="button" class="btn vide">Recommencer</button>`;
    bas.querySelector('button').addEventListener('click', () => o.encore ? o.encore() : route());
    if (el.getBoundingClientRect().top < 70) el.scrollIntoView({ block: 'start' });
    bas.querySelector('.mot').focus({ preventScroll: true });
  });
  return el;
}

/* Exercice d'essai de l'accueil : visible sans attendre le fichier des leçons. */
const essai = () => $('#essai').replaceChildren(feuille([
  { p: [['Il y a envers eux une indifférence ou une rancœur (profond) ', '.'], [['profonde']]] },
  { p: [['Il a acheté des livres et un cahier (neuf) ', '.'], [['neufs']]] },
  { p: [['Ces fleurs sentent (bon) ', '.'], [['bon']]] }],
  { id: 'essai', consigne: 'Accorde, si besoin est, le mot entre parenthèses.', encore: () => essai(), suite: () => '<a class="btn" href="#lecon-1-1-1-1">Voir la règle</a>' }));
essai();

/* ---------- Sommaire et recherche ---------- */
const cle = (l, n) => `${l.id}-${n}`;
const lien = l => `#lecon-${cle(l, Math.max(1, l.niveaux.findIndex((x, i) => S.score[cle(l, i + 1)] == null) + 1))}`;
const cases = l => `<span class="fait" role="img" aria-label="${l.niveaux.filter((x, i) => S.score[cle(l, i + 1)] != null).length} sur ${l.niveaux.length} faits">${l.niveaux.map((x, i) => { const s = S.score[cle(l, i + 1)]; return `<i>${s == null ? '' : s === 1 ? '✓' : '·'}</i>`; }).join('')}</span>`;
const ligne = (l, sous) => `<a class="lig" href="${lien(l)}"><span>${esc(l.titre)}${sous ? `<small>${esc(sous)}</small>` : ''}</span>${cases(l)}</a>`;
const chapitres = () => [...new Set(L.map(l => l.chapitre))];
function sommaire() {
  const q = plat($('#q').value).split(/\s+/).filter(Boolean), box = $('#som');
  if (q.length) {
    box.className = '';
    const r = L.map(l => { const t = plat(`${l.chapitre} ${l.groupe} ${l.titre}`); return [l, q.every(m => t.includes(m)) ? 0 : q.every(m => l.txt.includes(m)) ? 1 : 2]; }).filter(x => x[1] < 2).sort((a, b) => a[1] - b[1]);
    box.innerHTML = r.length ? `<p role="status">${pl(r.length, 'leçon')}</p>` + r.map(([l]) => ligne(l, l.groupe || l.chapitre)).join('') : '<p role="status">Aucune leçon ne contient ces mots. Essaie avec un seul mot, comme « accord ».</p>';
    return;
  }
  box.className = 'som';
  box.innerHTML = chapitres().map((c, i) => {
    const ls = L.filter(l => l.chapitre === c), t = ls.reduce((a, l) => a + l.niveaux.length, 0), f = ls.reduce((a, l) => a + l.niveaux.filter((x, k) => S.score[cle(l, k + 1)] != null).length, 0), on = chap === i + 1;
    let g = null;
    return `<button type="button" id="chap-${i + 1}" aria-expanded="${on}"><b>${i + 1}</b><span>${esc(c)}</span><small>${f ? `${f} / ${t}` : pl(t, 'exercice')}</small></button>` +
      (on ? `<div class="pan">${ls.map(l => { const h = l.groupe !== g ? `<h3>${esc(l.groupe || (l.bilan ? 'Pour finir' : 'Leçon'))}</h3>` : ''; g = l.groupe; return (l.groupe || h ? h : '') + ligne(l); }).join('')}</div>` : '');
  }).join('');
  box.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
    chap = chap === i + 1 && innerWidth < 900 ? 0 : i + 1; sommaire();
    const n = $(`#chap-${i + 1}`); n.focus({ preventScroll: true }); if (n.getBoundingClientRect().top < 60) n.scrollIntoView();
  }));
}
$('#q').addEventListener('input', () => { if (L.length) sommaire(); });

/* ---------- Pages ---------- */
function compte() { const n = Object.keys(S.err).length; $('#nb').textContent = n || ''; }
function lecon(id, n) {
  const l = L.find(x => x.id === id), ex = l && l.niveaux[n - 1];
  if (!ex) { location.hash = 'lecons'; return; }
  const c = +id.split('-')[0], vois = L.filter(x => x.chapitre === l.chapitre), rg = l.niveaux[Math.min(n, 2) - 1].regle;
  chap = c; S.vu = cle(l, n); garde();
  document.title = `${l.titre} – Le français, sans les fautes`;
  page.innerHTML = `<p class="fil"><a href="#lecons">Leçons</a> › ${esc(l.chapitre)}${l.groupe ? ' › ' + esc(l.groupe) : ''}</p><h1>${esc(l.bilan ? `Bilan : ${l.chapitre.toLowerCase()}` : l.titre)}</h1>` +
    (l.bilan ? '' : `<nav class="niv" aria-label="Niveau">${NIV.map((t, i) => { const s = S.score[cle(l, i + 1)]; return `<a href="#lecon-${id}-${i + 1}" ${i + 1 === n ? 'aria-current="step"' : ''}>${t}${s == null ? '' : `<small>meilleur : ${Math.round(s * 100)} %</small>`}</a>`; }).join('')}</nav>`) +
    `<div class="duo ${l.bilan ? 'seul' : ''}">${l.bilan ? '' : `<details class="regle" ${n < 3 ? 'open' : ''}><summary>${n < 3 ? 'La règle' : 'Revoir la règle'}</summary>${riche(rg)}</details>`}` +
    `<nav class="voisins" aria-label="Leçons du chapitre"><h2>Dans ce chapitre</h2>${vois.map(x => `<a href="${x === l ? '#lecon-' + cle(l, n) : lien(x)}" ${x === l ? 'aria-current="page"' : ''}>${esc(x.titre)}</a>`).join('')}</nav></div>`;
  const i = L.indexOf(l), sv = n < l.niveaux.length ? [cle(l, n + 1), 'Exercice suivant'] : L[i + 1] ? [cle(L[i + 1], 1), 'Leçon suivante'] : null;
  page.querySelector('.duo').append(feuille(ex.phrases.map((p, k) => ({ p, ref: l.bilan ? null : `${cle(l, n)}-${k}` })), {
    id: cle(l, n), consigne: ex.consigne, bilan: l.bilan, brouillon: true, encore: () => { lecon(id, n); scrollTo(0, 0); },
    fin: l.bilan ? '' : 'Les phrases ratées t’attendent dans « Mes erreurs ».', suite: () => sv ? `<a class="btn" href="#lecon-${sv[0]}">${sv[1]}</a>` : '' }));
}
function erreurs() {
  document.title = 'Mes erreurs – Le français, sans les fautes';
  const its = Object.keys(S.err).map(ref => { const m = ref.match(/^(\d+-\d+-\d+)-(\d)-(\d+)$/), l = m && L.find(x => x.id === m[1]), p = l && l.niveaux[m[2] - 1]?.phrases[m[3]]; return p && { ref, p, l, n: +m[2] }; }).filter(Boolean);
  page.innerHTML = `<h1>Mes erreurs</h1><p style="margin-top:14px;max-width:60ch">${its.length ? `${pl(its.length, 'phrase')} à reprendre. Une phrase réussie quitte la liste.` : 'Rien à reprendre pour le moment. Les phrases ratées dans une leçon viendront se ranger ici.'}</p>${its.length ? '' : '<a class="btn" href="#lecons">Choisir une leçon</a>'}`;
  const par = new Map(); its.forEach(x => { const k = cle(x.l, x.n); par.has(k) ? par.get(k).push(x) : par.set(k, [x]); });
  [...par].forEach(([k, xs]) => {
    const l = xs[0].l, d = document.createElement('section');
    d.style.marginTop = '36px';
    d.innerHTML = `<h2 style="font-size:23px;margin-bottom:14px"><a href="#lecon-${k}">${esc(l.titre)}</a></h2>`;
    d.append(feuille(xs, { id: 'err-' + k, consigne: l.niveaux[xs[0].n - 1].consigne, encore: erreurs, fin: 'Les phrases encore ratées restent dans la liste.' }));
    page.append(d);
  });
}
function glossaire() {
  document.title = 'Glossaire – Le français, sans les fautes';
  page.innerHTML = `<h1>Glossaire</h1><div class="glo">${G.map(g => `<div>${riche(g.texte)}</div>`).join('')}</div>`;
}
const def = $('#def');
document.addEventListener('click', e => {
  const a = e.target.closest('[data-def]'); if (!a) return;
  const g = G.find(x => x.id === a.dataset.def); if (!g) return;
  e.preventDefault(); def.firstElementChild.innerHTML = `<p>${riche(g.texte)}</p>`; if (!def.open) def.showModal();
});
$('#ferme').addEventListener('click', () => def.close());
def.addEventListener('click', e => { if (e.target === def) def.close(); });

function route() {
  const h = location.hash.slice(1), m = h.match(/^lecon-(\d+-\d+-\d+)-(\d)$/), int = m || h === 'erreurs' || h === 'glossaire';
  if (def.open) def.close();
  if (int && !L.length) return;
  accueil.hidden = !!int; page.hidden = !int;
  document.querySelectorAll('.top nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (m ? 'lecons' : h)));
  if (m) lecon(m[1], +m[2]); else if (h === 'erreurs') erreurs(); else if (h === 'glossaire') glossaire();
  else {
    document.title = 'Le français, sans les fautes';
    if (L.length) sommaire();
    const v = S.vu && L.find(l => S.vu.startsWith(l.id + '-'));
    if (v) { $('#go').href = '#lecon-' + S.vu; $('#go').textContent = 'Reprendre : ' + v.titre; }
    if (h === 'lecons') { $('#lecons').scrollIntoView(); return; }
  }
  scrollTo(0, 0);
}
addEventListener('hashchange', route);

const depart = d => {
  if (d && d.S) S = d.S;
  compte(); route();
  const lit = f => fetch(f).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  Promise.all([lit('lecons.json'), lit('glossaire.json')]).then(([a, b]) => {
    L = a; G = b; L.forEach(l => { l.txt = plat(l.niveaux[0].regle.replace(/<[^>]+>/g, ' ')); });
    sommaire(); if (/^(lecon-|erreurs|glossaire)/.test(location.hash.slice(1))) route();
  }).catch(() => { $('#som').innerHTML = '<p role="alert">Les leçons n’ont pas pu être chargées. Vérifie ta connexion, puis recharge la page.</p>'; });
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S }));
if (hot?.ready) hot.ready(depart); else depart(hot?.data);
}
