'use strict';
const $ = s => document.querySelector(s);
const view = $('#view'), bar = $('#bar');

/* ---------- Leçons ---------- */
let LESSONS = [], CHAPS = [], GLO = [];
/* id : ancien identifiant de l'appli (champ « appli »), c'est lui qui sert de clé aux scores enregistrés. */
const prepare = ls => {
  CHAPS = [...new Set(ls.map(l => l.chapitre))];
  LESSONS = ls.map(l => ({
    id: l.appli, num: l.id, ci: CHAPS.indexOf(l.chapitre), gi: l.id.split('-')[1] - 1, chap: l.chapitre, group: l.groupe || l.titre,
    label: l.titre, single: !l.groupe, bilan: l.bilan, niveaux: l.niveaux, txt: texteRegle(l)
  }));
};
const byId = id => LESSONS.find(l => l.id === id);
const levels = l => l.niveaux.length;
/* ---------- Progression (sur ce téléphone) ---------- */
/* done et best : exercices faits et meilleur nombre de bonnes réponses ; err : phrases à revoir ; brouillon : réponses en cours. */
let state = { done: {}, best: {}, err: {}, brouillon: {}, last: null };
try { state = Object.assign(state, JSON.parse(localStorage.getItem('lfslf-1') || '{}')); } catch (e) {}
const save = () => { try { localStorage.setItem('lfslf-1', JSON.stringify(state)); } catch (e) {} };
const doneCount = l => { let c = 0; for (let n = 1; n <= levels(l); n++) if (state.done[`${l.id}/${n}`]) c++; return c; };
const ratio = ls => { const t = ls.reduce((a, l) => a + levels(l), 0); return [ls.reduce((a, l) => a + doneCount(l), 0), t]; };

/* ---------- Petits utilitaires ---------- */
function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]);
    else if (attrs[k] != null && attrs[k] !== false) e.setAttribute(k, attrs[k]);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false));
  return e;
}

/* ---------- Écrans ---------- */
/* tag : 'b' quand l'écran a déjà son propre titre h1 */
function setBar(title, back, tag = 'h1') {
  bar.replaceChildren(
    back ? h('a', { class: 'back', href: back, 'aria-label': 'Retour' }, '‹') : null || '',
    h(tag, {}, title));
  document.title = title + ' – Sans les fautes';
}
const total = (l, n) => l.niveaux[n - 1].phrases.reduce((a, p) => a + p[1].length, 0);
const row = l => {
  const d = doneCount(l), t = levels(l), k = n => `${l.id}/${n}`;
  return h('a', { class: 'lig', href: `#/l/${l.id}/${Math.min(d + 1, t)}` }, h('span', {}, l.label),
    h('span', { class: 'fait', role: 'img', 'aria-label': `${d} sur ${t} faits` }, Array.from({ length: t }, (_, i) =>
      h('i', {}, !state.done[k(i + 1)] ? '' : state.best[k(i + 1)] === total(l, i + 1) ? '✓' : '·'))));
};

let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (LESSONS.length && (!location.hash || location.hash === '#/')) route(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;

function home() {
  setBar('Le français, sans les fautes');
  const [a, t] = ratio(LESSONS), last = state.last && byId(state.last.id), first = LESSONS[0], nerr = Object.keys(state.err).length;
  const list = h('div', { class: 'list' });
  const draw = q => {
    const words = plat(q).split(/\s+/).filter(Boolean);
    if (!words.length) return list.replaceChildren(...CHAPS.map((ct, ci) => {
      const [x, y] = ratio(LESSONS.filter(l => l.ci === ci));
      return h('a', { class: 'chap', href: `#/c/${ci}` }, h('b', {}, ci + 1), h('span', {}, ct), h('small', {}, x ? `${x} / ${y}` : `${y} exercices`));
    }));
    const hits = cherche(LESSONS, words, l => `${l.chap} ${l.group} ${l.label}`);
    list.replaceChildren(...(hits.length ? hits.map(l => {
      const r = row(l); r.firstChild.append(h('small', {}, l.single ? l.chap : l.group)); return r;
    }) : [h('p', { class: 'empty' }, 'Aucune leçon ne correspond. Essaie « participe » ou « subjonctif ».')]));
  };
  draw('');
  view.replaceChildren(
    last ? h('a', { class: 'resume', href: `#/l/${last.id}/${state.last.n}` }, h('span', {}, h('small', {}, 'Reprendre'), h('b', {}, last.label),
      h('i', {}, (last.single ? last.chap : last.group) + (last.bilan ? '' : ` · ${NIV[state.last.n - 1]}`)))) :
      h('a', { class: 'resume', href: `#/l/${first.id}/1` }, h('span', {}, h('small', {}, 'Pour commencer'), h('b', {}, first.label), h('i', {}, 'Lis la règle, puis complète trois phrases.'))),
    h('input', { type: 'search', class: 'cherche', placeholder: 'Chercher une règle', 'aria-label': 'Chercher une règle', oninput: e => draw(e.target.value) }),
    list,
    a ? h('p', { class: 'total' }, `${a} exercice${a > 1 ? 's' : ''} fait${a > 1 ? 's' : ''} sur ${t}`) : '',
    installEvt && !standalone() ? h('button', { class: 'btn vide', onclick: async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; home(); } }, "Installer l'application") : '',
    h('a', { class: 'btn vide', href: '#/e' }, nerr ? `Mes erreurs : ${pl(nerr, 'phrase')} à revoir` : 'Mes erreurs'),
    h('a', { class: 'btn vide', href: '#/g' }, 'Glossaire'),
    h('a', { class: 'btn vide', href: '#/a' }, 'L’association Richelieu'),
    h('footer', {}, '© Club Richelieu Valenciennes-Hainaut. Textes : Thérèse Locqueneux. Reproduction interdite sans le consentement du Club. ', h('a', { href: '../' }, 'Voir le site')));
}

const renvoi = () => {
  const r = row({ ...LESSONS.find(l => l.num === RENVOI.vers), label: RENVOI.titre });
  r.classList.add('renvoi'); r.firstChild.append(h('small', {}, RENVOI.note)); return r;
};

function chapter(ci) {
  const c = CHAPS[ci]; if (!c) return location.replace('#/');
  setBar(c, '#/');
  const all = LESSONS.filter(l => l.ci === ci);
  view.replaceChildren(...[...new Set(all.map(l => l.gi))].map(gi => {
    const ls = all.filter(l => l.gi === gi);
    return ls[0].single ? h('div', { class: 'list solo' }, ls[0].num === RENVOI.avant ? renvoi() : null, row(ls[0])) : h('section', {}, h('h2', {}, ls[0].group), h('div', { class: 'list' }, ls.map(row)));
  }));
}

/* ---------- Exercice ---------- */
const html = (tag, attrs, code) => { const e = h(tag, attrs); e.innerHTML = code; return e; };   // code : passé par texte(), ou écrit dans commun.js
const LIEN = '<a href="#/g/$1">', texte = s => riche(s, LIEN);
/* Une phrase ratée entre dans « Mes erreurs », une phrase réussie en sort. */
const mark = (items, rates) => items.forEach(it => { if (rates.has(it)) state.err[it.ref] = 1; else delete state.err[it.ref]; });
const best = (l, n) => {
  const k = `${l.id}/${n}`;
  return !state.done[k] ? '' : state.best[k] == null ? 'fait' : `meilleur : ${Math.round(state.best[k] / total(l, n) * 100)} %`;
};

function lesson(id, n) {
  const l = byId(id); if (!l) return location.replace('#/');
  n = Math.min(Math.max(n || 1, 1), levels(l));
  setBar(l.group, `#/c/${l.ci}`, 'b');
  state.last = { id, n }; save();
  const k = `${id}/${n}`, ex = l.niveaux[n - 1], items = ex.phrases.map((p, i) => ({ p, ref: `${k}/${i}` }));
  const i = LESSONS.indexOf(l), nx = n < levels(l) ? [l, n + 1] : LESSONS[i + 1] ? [LESSONS[i + 1], 1] : null;
  const tabs = l.bilan ? '' : h('div', { class: 'niv' }, NIV.map((t, j) => h('a', { href: `#/l/${id}/${j + 1}`, 'aria-current': j + 1 === n ? 'step' : null }, t, h('small', {}, best(l, j + 1)))));
  view.replaceChildren(
    h('h1', {}, l.bilan ? `Bilan : ${l.chap}` : l.label), tabs,
    l.bilan ? '' : h('details', { class: 'regle', open: n < 3 ? '' : null }, h('summary', {}, n < 3 ? 'La règle' : 'Revoir la règle'), html('div', {}, texte(l.niveaux[Math.min(n, 2) - 1].regle))),
    feuille(items, {
      id: 'ex', consigne: ex.consigne, bilan: l.bilan, lien: LIEN, refaire: true,
      valeurs: state.brouillon[k], saisie: v => { state.brouillon[k] = v; save(); },
      corrige: ({ bon, rates }) => {
        delete state.brouillon[k]; state.done[k] = 1; state.best[k] = Math.max(state.best[k] || 0, bon);
        if (!l.bilan) mark(items, rates);
        save();
        if (tabs) tabs.children[n - 1].querySelector('small').textContent = best(l, n);
      },
      fin: (bon, t) => bon >= t / 2 ? 'Relis les réponses barrées.' : l.bilan ? 'Reprends les leçons du chapitre, puis recommence.' : 'Relis la règle, puis recommence.',
      suite: () => nx ? `<a class="btn" href="#/l/${nx[0].id}/${nx[1]}">${nx[0] === l ? 'Exercice suivant' : 'Leçon suivante'}</a>` : '',
      encore: () => { lesson(id, n); scrollTo(0, 0); }
    }));
}

function errors() {
  setBar('Mes erreurs', '#/');
  const par = new Map();
  Object.keys(state.err).forEach(ref => {
    const [, id, n, i] = ref.match(/^(.+)\/(\d+)\/(\d+)$/) || [], l = byId(id), p = l?.niveaux[n - 1]?.phrases[i], k = `${id}/${n}`;
    if (p) par.set(k, [...(par.get(k) || []), { ref, p, l, n }]);
  });
  const nb = [...par.values()].flat().length;
  view.replaceChildren(
    h('p', {}, nb ? `${pl(nb, 'phrase')} à reprendre. Une phrase réussie quitte la liste.` : 'Rien à reprendre pour le moment. Les phrases ratées dans une leçon viendront se ranger ici.'),
    ...[...par].map(([k, xs]) => h('section', {},
      h('h2', {}, h('a', { href: `#/l/${k}` }, xs[0].l.label), xs[0].l.single ? '' : h('small', {}, xs[0].l.group)),
      feuille(xs, {
        id: 'err-' + k, consigne: xs[0].l.niveaux[xs[0].n - 1].consigne, lien: LIEN, encore: errors,
        corrige: ({ rates }) => { mark(xs, rates); save(); }, fin: () => 'Les phrases encore ratées restent dans la liste.'
      }))));
}

function glossary(id) {
  setBar('Glossaire', '#/');
  bar.querySelector('.back').addEventListener('click', e => { if (id && history.length > 1) { e.preventDefault(); history.back(); } });
  view.replaceChildren(h('div', { class: 'glo' }, GLO.map(g => html('div', { id: 'g-' + g.id, class: g.id === id ? 'hit' : null }, texte(g.texte)))));
  if (id) document.getElementById('g-' + id)?.scrollIntoView({ block: 'center' });
}

function association() {
  setBar('L’association Richelieu', '#/');
  view.replaceChildren(h('img', { class: 'logo', src: '../../app/icon-512.png', width: 512, height: 512, alt: 'Logo du Richelieu International Europe' }), html('div', {}, ASSOCIATION));
}

function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/');
  scrollTo(0, 0);
  if (p[0] === 'c') chapter(+p[1]);
  else if (p[0] === 'l') lesson(p.slice(1, 4).join('/'), +p[4]);
  else if (p[0] === 'g') glossary(p[1]);
  else if (p[0] === 'a') association();
  else if (p[0] === 'e') errors();
  else home();
}
const lit = f => fetch(f).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
Promise.all([lit('../../lecons.json'), lit('../../glossaire.json')]).then(([a, b]) => {
  prepare(a); GLO = b;
  addEventListener('hashchange', route);
  route();
}).catch(() => {
  setBar('Le français, sans les fautes');
  view.replaceChildren(h('p', { class: 'empty', role: 'alert' }, 'Les leçons n’ont pas pu être chargées. Vérifie ta connexion, puis relance l’appli.'));
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
