'use strict';
{
const $ = s => document.querySelector(s), accueil = $('#accueil'), page = $('#page');
let L = [], G = [], chap = 1;

/* Ce que le visiteur a fait, gardé dans son navigateur : scores, erreurs à revoir, réponses en cours. */
let S = { score: {}, err: {}, brouillon: {}, vu: null };
try { Object.assign(S, JSON.parse(localStorage.getItem('lfslf-site') || '{}')); } catch (e) {}
const garde = () => { try { localStorage.setItem('lfslf-site', JSON.stringify(S)); } catch (e) {} };


/* « Mes erreurs » : une phrase ratée entre dans la liste, une phrase réussie en sort. */
const marque = (items, rates) => { items.forEach(it => { if (rates.has(it)) S.err[it.ref] = 1; else delete S.err[it.ref]; }); garde(); compte(); };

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
    const r = cherche(L, q, l => `${l.chapitre} ${l.groupe} ${l.titre}`);
    box.innerHTML = r.length ? `<p role="status">${pl(r.length, 'leçon')}</p>` + r.map(l => ligne(l, l.groupe || l.chapitre)).join('') : '<p role="status">Aucune leçon ne contient ces mots. Essaie avec un seul mot, comme « accord ».</p>';
    return;
  }
  box.className = 'som';
  box.innerHTML = chapitres().map((c, i) => {
    const ls = L.filter(l => l.chapitre === c), t = ls.reduce((a, l) => a + l.niveaux.length, 0), f = ls.reduce((a, l) => a + l.niveaux.filter((x, k) => S.score[cle(l, k + 1)] != null).length, 0), on = chap === i + 1;
    let g = null;
    return `<button type="button" id="chap-${i + 1}" aria-expanded="${on}"><b>${i + 1}</b><span>${esc(c)}</span><small>${f ? `${f} / ${t}` : pl(t, 'exercice')}</small></button>` +
      (on ? `<div class="pan">${ls.map(l => { const v = l.id === RENVOI.avant ? ligne({ ...L.find(x => x.id === RENVOI.vers), titre: RENVOI.titre }, RENVOI.note).replace('"lig"', '"lig renvoi"') : '', h = l.groupe !== g ? `<h3>${esc(l.groupe || (l.bilan ? 'Pour finir' : 'Leçon'))}</h3>` : ''; g = l.groupe; return v + h + ligne(l); }).join('')}</div>` : '');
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
    `<nav class="voisins" aria-label="Leçons du chapitre"><h2>Dans ce chapitre</h2>${vois.map((x, k) => (x.groupe && x.groupe !== vois[k - 1]?.groupe ? `<h3>${esc(x.groupe)}</h3>` : '') + `<a href="${x === l ? '#lecon-' + cle(l, n) : lien(x)}" ${x === l ? 'aria-current="page"' : ''}>${esc(x.titre)}</a>`).join('')}</nav></div>`;
  const i = L.indexOf(l), sv = n < l.niveaux.length ? [cle(l, n + 1), 'Exercice suivant'] : L[i + 1] ? [cle(L[i + 1], 1), 'Leçon suivante'] : null;
  const items = ex.phrases.map((p, k) => ({ p, ref: `${cle(l, n)}-${k}` })), k = cle(l, n);
  page.querySelector('.duo').append(feuille(items, {
    id: k, consigne: ex.consigne, bilan: l.bilan, refaire: true, valeurs: S.brouillon[k], saisie: v => { S.brouillon[k] = v; garde(); },
    corrige: ({ bon, t, rates }) => { delete S.brouillon[k]; S.score[k] = Math.max(S.score[k] || 0, bon / t); if (l.bilan) garde(); else marque(items, rates); },
    encore: () => { lecon(id, n); scrollTo(0, 0); },
    fin: () => l.bilan ? '' : 'Les phrases ratées t’attendent dans « Mes erreurs ».', suite: () => sv ? `<a class="btn" href="#lecon-${sv[0]}">${sv[1]}</a>` : '' }));
}
function erreurs() {
  document.title = 'Mes erreurs – Le français, sans les fautes';
  const its = Object.keys(S.err).map(ref => { const m = ref.match(/^(\d+-\d+-\d+)-(\d)-(\d+)$/), l = m && L.find(x => x.id === m[1]), p = l && l.niveaux[m[2] - 1]?.phrases[m[3]]; return p && { ref, p, l, n: +m[2] }; }).filter(Boolean);
  page.innerHTML = `<h1>Mes erreurs</h1><p style="margin-top:14px;max-width:60ch">${its.length ? `${pl(its.length, 'phrase')} à reprendre. Une phrase réussie quitte la liste.` : 'Rien à reprendre pour le moment. Les phrases ratées dans une leçon viendront se ranger ici.'}</p>${its.length ? '' : '<a class="btn" href="#lecons">Choisir une leçon</a>'}`;
  const par = new Map(); its.forEach(x => { const k = cle(x.l, x.n); par.has(k) ? par.get(k).push(x) : par.set(k, [x]); });
  [...par].forEach(([k, xs]) => {
    const l = xs[0].l, d = document.createElement('section');
    d.style.marginTop = '36px';
    d.innerHTML = `<h2 style="font-size:23px;margin-bottom:14px"><a href="#lecon-${k}">${esc(l.titre)}</a>${l.groupe ? `<small>${esc(l.groupe)}</small>` : ''}</h2>`;
    d.append(feuille(xs, { id: 'err-' + k, consigne: l.niveaux[xs[0].n - 1].consigne, encore: erreurs, corrige: ({ rates }) => marque(xs, rates), fin: () => 'Les phrases encore ratées restent dans la liste.' }));
    page.append(d);
  });
}
function glossaire() {
  document.title = 'Glossaire – Le français, sans les fautes';
  page.innerHTML = `<h1>Glossaire</h1><div class="glo">${G.map(g => `<div>${riche(g.texte)}</div>`).join('')}</div>`;
}
function association() {
  document.title = 'L’association Richelieu – Le français, sans les fautes';
  page.innerHTML = `<h1>L’association Richelieu</h1><div class="club"><img src="../app/icon-512.png" width="512" height="512" alt="Logo du Richelieu International Europe">${ASSOCIATION}</div>`;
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
  const h = location.hash.slice(1), m = h.match(/^lecon-(\d+-\d+-\d+)-(\d)$/), int = m || h === 'erreurs' || h === 'glossaire' || h === 'association';
  if (def.open) def.close();
  if (int && !L.length) return;
  accueil.hidden = !!int; page.hidden = !int;
  document.querySelectorAll('.top nav a').forEach(a => a.toggleAttribute('aria-current', a.hash === '#' + (m ? 'lecons' : h)));
  if (m) lecon(m[1], +m[2]); else if (h === 'erreurs') erreurs(); else if (h === 'glossaire') glossaire(); else if (h === 'association') association();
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
  Promise.all([lit('../lecons.json'), lit('../glossaire.json')]).then(([a, b]) => {
    L = a; G = b; L.forEach(l => { l.txt = texteRegle(l); });
    sommaire(); if (/^(lecon-|erreurs|glossaire|association)/.test(location.hash.slice(1))) route();
  }).catch(() => { $('#som').innerHTML = '<p role="alert">Les leçons n’ont pas pu être chargées. Vérifie ta connexion, puis recharge la page.</p>'; });
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S }));
if (hot?.ready) hot.ready(depart); else depart(hot?.data);
}
