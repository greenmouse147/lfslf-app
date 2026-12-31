'use strict';
{
const $ = s => document.querySelector(s), accueil = $('#accueil'), page = $('#page');
let L = [], chap = 1;

/* Ce que le visiteur a fait, gardé dans son navigateur : scores, erreurs à revoir, réponses en cours. */
let S;
const relis = () => { S = relire('lfslf-site', { score: {}, err: {}, brouillon: {}, vu: null }); if (typeof S.vu !== 'string') S.vu = null; };
relis();
const garde = () => { try { localStorage.setItem('lfslf-site', JSON.stringify(S)); } catch (e) {} };


/* « Mes erreurs » : une phrase ratée entre dans la liste, une phrase réussie en sort. */
const marque = (items, rates) => { items.forEach(it => { if (rates.has(it)) S.err[it.ref] = 1; else delete S.err[it.ref]; }); garde(); compte(); };

/* Exercice d'essai de l'accueil : visible sans attendre le fichier des leçons. */
const essai = () => $('#essai').replaceChildren(cahier({ feuille: feuille([
  { p: [['Il avait des souliers (noir) ', '.'], [['noirs']]] },
  { p: [['Elle aime les vêtements couleur (olive) ', '.'], [['olive']]] },
  { p: [['Elle a noué des rubans (jaune) ', ' à son chapeau.'], [['jaunes']]] }],
  { id: 'essai', consigne: 'Accorder, si besoin est, le mot entre parenthèses', encore: essai, suite: () => '<a class="btn" href="#lecon-1-1-3-1">Voir la règle</a>' }) }));
essai();

/* ---------- Sommaire et recherche ---------- */
const cle = (l, n) => `${l.id}-${n}`;
const lien = l => `#lecon-${cle(l, Math.max(1, l.niveaux.findIndex((x, i) => S.score[cle(l, i + 1)] == null) + 1))}`;
const note = (l, n) => { const s = S.score[cle(l, n)], t = total(l.niveaux[n - 1]); return s == null ? null : { bon: Math.round(s * t), t }; };
const cases = l => marques(l.niveaux.map((x, i) => note(l, i + 1)));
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
      (on ? `<div class="pan"><p class="legende">${LEGENDE}</p>${ls.map(l => { const v = l.id === RENVOI.avant ? ligne({ ...L.find(x => x.id === RENVOI.vers), titre: RENVOI.titre }, RENVOI.note).replace('"lig"', '"lig renvoi"') : '', h = l.groupe !== g ? `<h3>${esc(l.groupe || (l.bilan ? 'Pour finir' : 'Leçon'))}</h3>` : ''; g = l.groupe; return v + h + ligne(l); }).join('')}</div>` : '');
  }).join('');
  box.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => {
    chap = chap === i + 1 && innerWidth < 900 ? 0 : i + 1; sommaire();
    const n = $(`#chap-${i + 1}`); n.focus({ preventScroll: true }); if (n.getBoundingClientRect().top < 60) n.scrollIntoView();
  }));
}
$('#q').addEventListener('input', () => { if (L.length) sommaire(); });

/* ---------- Pages ---------- */
function compte() { const n = Object.keys(S.err).length; $('#nb').textContent = n || ''; }
const SITE = 'Le français, sans les fautes';
function lecon(id, n) {
  const l = L.find(x => x.id === id), ex = l && l.niveaux[n - 1];
  if (!ex) { location.replace('#lecons'); return; }
  const c = +id.split('-')[0], vois = L.filter(x => x.chapitre === l.chapitre), k = cle(l, n), titre = l.bilan ? `Bilan : ${l.chapitre.toLowerCase()}` : l.titre;
  const regle = l.bilan ? '' : riche(l.niveaux[Math.min(n, 2) - 1].regle);
  chap = c; S.vu = k; garde();
  document.title = `${titre} – ${SITE}`;
  const i = L.indexOf(l), sv = n < l.niveaux.length ? [cle(l, n + 1), 'Exercice suivant'] : L[i + 1] ? [cle(L[i + 1], 1), 'Leçon suivante'] : null;
  const items = ex.phrases.map((p, j) => ({ p, ref: `${k}-${j}` }));
  const vue = cahier({
    titre, groupe: l.groupe, n, regle, onglets: l.bilan ? null : NIV.map((x, j) => ({ href: `#lecon-${cle(l, j + 1)}`, note: note(l, j + 1) })),
    chap: `<h2>Dans ce chapitre</h2>${vois.map((x, j) => (x.groupe && x.groupe !== vois[j - 1]?.groupe ? `<h3>${esc(x.groupe)}</h3>` : '') + `<a href="${x === l ? '#lecon-' + k : lien(x)}" ${x === l ? 'aria-current="page"' : ''}><span>${esc(x.titre)}</span>${cases(x)}</a>`).join('')}`,
    feuille: feuille(items, {
      id: k, consigne: ex.consigne, bilan: l.bilan, refaire: true, regle, valeurs: S.brouillon[k], saisie: v => { S.brouillon[k] = v; garde(); },
      corrige: ({ bon, t, rates }) => {
        delete S.brouillon[k]; S.score[k] = Math.max(S.score[k] || 0, bon / t);
        if (sv && bon >= t / 2) S.vu = sv[0];
        if (l.bilan) garde(); else { marque(items, rates); vue.querySelectorAll('.niv small')[n - 1].textContent = meilleur(note(l, n)); }
        vue.querySelector('.chapitre [aria-current] .fait').outerHTML = cases(l);
      },
      encore: () => { lecon(id, n); const x = page.querySelector('.ex'); x.scrollIntoView(); viser(x.querySelector('.consigne')); },
      fin: () => l.bilan ? `Ces fautes ne vont pas dans « Mes erreurs ». Revois les <a href="#chapitre-${c}">leçons du chapitre</a>.` : 'Les phrases ratées t’attendent dans « Mes erreurs ».', suite: () => sv ? `<a class="btn" href="#lecon-${sv[0]}">${sv[1]}</a>` : ''
    })
  });
  page.innerHTML = `<p class="fil"><a href="#lecons">Leçons</a> › <a href="#chapitre-${c}">${esc(l.chapitre)}</a></p>`;
  page.append(vue);
}
/* Les phrases à revoir, regroupées par exercice. */
const rates = () => {
  const par = new Map();
  Object.keys(S.err).forEach(ref => {
    const m = ref.match(/^(\d+-\d+-\d+)-(\d)-(\d+)$/), l = m && L.find(x => x.id === m[1]), n = m && +m[2], p = l?.niveaux[n - 1]?.phrases[m[3]];
    if (!p) return;
    const k = cle(l, n);
    if (!par.has(k)) par.set(k, { cle: k, titre: l.titre, groupe: l.groupe, href: '#lecon-' + k, consigne: l.niveaux[n - 1].consigne, regle: riche(l.niveaux[Math.min(n, 2) - 1].regle), items: [] });
    par.get(k).items.push({ p, ref });
  });
  return [...par.values()];
};
function erreurs() {
  document.title = `Mes erreurs – ${SITE}`;
  page.innerHTML = '<h1>Mes erreurs</h1>';
  page.append(erreursVue({
    groupes: rates, lire: ref => S.brouillon['err:' + ref], corrige: marque,
    ecrire: (ref, v) => { if (v) S.brouillon['err:' + ref] = v; else delete S.brouillon['err:' + ref]; garde(); }
  }));
  if (!rates().length) page.insertAdjacentHTML('beforeend', '<a class="btn" href="#lecons">Choisir une leçon</a>');
}
function glossaire() {
  document.title = `Glossaire – ${SITE}`;
  page.innerHTML = '<h1>Glossaire</h1>';
  page.append(glossaireVue());
}
function association() {
  document.title = `L’association Richelieu – ${SITE}`;
  page.innerHTML = `<h1>L’association Richelieu</h1><div class="club"><img src="app/icon-512.png" width="512" height="512" alt="Logo du Richelieu International Europe">${ASSOCIATION}</div>`;
}

const PAGES = new Map(Object.entries({ erreurs, glossaire, association }));
function route(e) {
  const h = location.hash.slice(1), m = h.match(/^lecon-(\d+-\d+-\d+)-(\d)$/), c = h.match(/^chapitre-(\d+)$/), int = m || PAGES.get(h);
  if (boite.open) boite.close();
  if (int && !L.length) return;
  document.documentElement.classList.remove('interne');
  accueil.hidden = !!int; page.hidden = !int;
  page.classList.toggle('couverture', !!m || h === 'erreurs');
  document.querySelectorAll('.top nav a').forEach(a => { if (a.hash === '#' + (m || c ? 'lecons' : h)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (c) chap = +c[1];
  if (m) lecon(m[1], +m[2]); else if (int) int();
  else {
    document.title = SITE;
    if (L.length) sommaire();
    const v = S.vu && L.find(l => S.vu.startsWith(l.id + '-'));
    if (v) { $('#go').href = '#lecon-' + S.vu; $('#go').textContent = 'Reprendre : ' + v.titre; }
  }
  placer(() => { const cible = c ? $(innerWidth < 900 ? `#chap-${c[1]}` : '#som') : h === 'lecons' ? $('#lecons') : null; if (cible) cible.scrollIntoView(); else scrollTo(0, 0); });
  if (e) viser(int ? page.querySelector('h1') : c || h === 'lecons' ? $('#lecons h2') : accueil.querySelector('h1'));
}
addEventListener('hashchange', route);
/* Un autre onglet vient d'enregistrer : on repart de ses scores au lieu de les écraser. */
addEventListener('storage', e => { if (e.key === 'lfslf-site') { relis(); compte(); } });

const depart = d => {
  if (d && d.S) S = d.S;
  compte(); route();
  const lit = f => fetch(f).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  Promise.all([lit('lecons.json'), lit('glossaire.json')]).then(([a, b]) => {
    L = a; definitions = b;
    L.forEach(l => { l.txt = texteRegle(l); for (const x of ['chapitre', 'groupe', 'titre']) l[x] = insecable(l[x]); });
    route();
  }).catch(() => { $('#som').innerHTML = page.innerHTML = '<p role="alert">Les leçons n’ont pas pu être chargées. Vérifie ta connexion, puis recharge la page.</p>'; });
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S }));
if (hot?.ready) hot.ready(depart); else depart(hot?.data);
}
