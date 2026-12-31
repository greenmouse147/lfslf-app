'use strict';
const $ = s => document.querySelector(s);
const view = $('#view'), bar = $('#bar');

/* ---------- Leçons ---------- */
let LESSONS = [], CHAPS = [];
/* id : ancien identifiant de l'appli (champ « appli »), c'est lui qui sert de clé aux scores enregistrés. */
const prepare = ls => {
  ls.forEach(l => { for (const x of ['chapitre', 'groupe', 'titre']) l[x] = insecable(l[x]); });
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
let state;
const relis = () => { state = relire('lfslf-1', { done: {}, best: {}, err: {}, brouillon: {}, last: null }); };
relis();
/* Un autre onglet vient d'enregistrer : on repart de ses scores au lieu de les écraser. */
addEventListener('storage', e => { if (e.key === 'lfslf-1') relis(); });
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
function setBar(title, back, tag = 'h1', onglet = title) {
  bar.replaceChildren(
    back ? h('a', { class: 'back', href: back, 'aria-label': 'Retour' }, '‹') : null || '',
    h(tag, {}, title));
  document.title = onglet + ' – Sans les fautes';
}
const note = (l, n) => { const k = `${l.id}/${n}`; return !state.done[k] ? null : { bon: state.best[k], t: total(l.niveaux[n - 1]) }; };
const row = l => {
  const a = h('a', { class: 'lig', href: `#/l/${l.id}/${Math.max(1, l.niveaux.findIndex((x, i) => !state.done[`${l.id}/${i + 1}`]) + 1)}` }, h('span', {}, l.label));
  a.insertAdjacentHTML('beforeend', marques(l.niveaux.map((x, i) => note(l, i + 1))));
  return a;
};

let installEvt = null, demande = '';
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (LESSONS.length && (!location.hash || location.hash === '#/')) route(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;

function home() {
  setBar('Le français, sans les fautes');
  const [a, t] = ratio(LESSONS), last = state.last && byId(state.last.id), first = LESSONS[0], nerr = Object.keys(state.err).length;
  const list = h('div', { class: 'list' });
  const draw = q => {
    demande = q;
    const words = plat(q).split(/\s+/).filter(Boolean);
    if (!words.length) return list.replaceChildren(...CHAPS.map((ct, ci) => {
      const [x, y] = ratio(LESSONS.filter(l => l.ci === ci));
      return h('a', { class: 'chap', href: `#/c/${ci}` }, h('b', {}, ci + 1), h('span', {}, ct), h('small', {}, x ? `${x} / ${y}` : `${y} exercices`));
    }));
    const hits = cherche(LESSONS, words, l => `${l.chap} ${l.group} ${l.label}`);
    list.replaceChildren(...(hits.length ? hits.map(l => {
      const r = row(l); r.firstChild.append(h('small', {}, l.single ? l.chap : l.group)); return r;
    }) : [h('p', { class: 'empty', role: 'status' }, 'Aucune leçon ne correspond. Essaie « participe » ou « subjonctif ».')]));
  };
  draw(demande);
  view.replaceChildren(
    last ? h('a', { class: 'resume', href: `#/l/${last.id}/${state.last.n}` }, h('span', {}, h('small', {}, 'Reprendre'), h('b', {}, last.label),
      h('i', {}, (last.single ? last.chap : last.group) + (last.bilan ? '' : ` · ${NIV[state.last.n - 1]}`)))) :
      h('a', { class: 'resume', href: `#/l/${first.id}/1` }, h('span', {}, h('small', {}, 'Pour commencer'), h('b', {}, first.label), h('i', {}, 'Lis la règle, puis complète trois phrases.'))),
    nerr ? h('a', { class: 'btn vide', href: '#/e' }, `Mes erreurs : ${pl(nerr, 'phrase')} à revoir`) : '',
    h('input', { type: 'search', class: 'cherche', placeholder: 'Chercher une règle', 'aria-label': 'Chercher une règle', value: demande, oninput: e => draw(e.target.value) }),
    list,
    a ? h('p', { class: 'total' }, `${a} exercice${a > 1 ? 's' : ''} fait${a > 1 ? 's' : ''} sur ${t}`) : '',
    installEvt && !standalone() ? h('button', { class: 'btn vide', onclick: async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; home(); } }, "Installer l'application") : '',
    nerr ? '' : h('a', { class: 'btn vide', href: '#/e' }, 'Mes erreurs'),
    h('a', { class: 'btn vide', href: '#/g' }, 'Glossaire'),
    h('a', { class: 'btn vide', href: '#/a' }, 'L’association Richelieu'),
    h('footer', {}, '© Club Richelieu Valenciennes-Hainaut. Textes : Thérèse Locqueneux. Reproduction interdite sans le consentement du Club. ', h('a', { href: '../' }, 'Voir le site'), ' · ', h('a', { href: '../old/app/' }, 'Ancienne présentation')));
}

const renvoi = () => {
  const r = row({ ...LESSONS.find(l => l.num === RENVOI.vers), label: RENVOI.titre });
  r.classList.add('renvoi'); r.firstChild.append(h('small', {}, RENVOI.note)); return r;
};

function chapter(ci) {
  const c = CHAPS[ci]; if (!c) return location.replace('#/');
  setBar(c, '#/');
  const all = LESSONS.filter(l => l.ci === ci);
  view.replaceChildren(h('p', { class: 'legende' }, LEGENDE), ...[...new Set(all.map(l => l.gi))].map(gi => {
    const ls = all.filter(l => l.gi === gi);
    return ls[0].single ? h('div', { class: 'list solo' }, ls[0].num === RENVOI.avant ? renvoi() : null, row(ls[0])) : h('section', {}, h('h2', {}, ls[0].group), h('div', { class: 'list' }, ls.map(row)));
  }));
}

/* ---------- Exercice ---------- */
const LIEN = '<a href="#/g/$1" data-def="$1">', texte = s => riche(s, LIEN);
/* Une phrase ratée entre dans « Mes erreurs », une phrase réussie en sort. */
const mark = (items, rates) => { items.forEach(it => { if (rates.has(it)) state.err[it.ref] = 1; else delete state.err[it.ref]; }); save(); };

function lesson(id, n) {
  const l = byId(id); if (!l) return location.replace('#/');
  n = Math.min(Math.max(Math.floor(n) || 1, 1), levels(l));
  const k = `${id}/${n}`, ex = l.niveaux[n - 1], items = ex.phrases.map((p, i) => ({ p, ref: `${k}/${i}` })), titre = l.bilan ? `Bilan : ${l.chap.toLowerCase()}` : l.label;
  setBar(l.chap, `#/c/${l.ci}`, 'b', titre);
  state.last = { id, n }; save();
  const i = LESSONS.indexOf(l), nx = n < levels(l) ? [l, n + 1] : LESSONS[i + 1] ? [LESSONS[i + 1], 1] : null;
  const regle = l.bilan ? '' : texte(l.niveaux[Math.min(n, 2) - 1].regle);
  const vue = cahier({
    titre, groupe: l.single ? '' : l.group, n, regle, onglets: l.bilan ? null : NIV.map((x, j) => ({ href: `#/l/${id}/${j + 1}`, note: note(l, j + 1) })),
    feuille: feuille(items, {
      id: 'ex', consigne: ex.consigne, bilan: l.bilan, lien: LIEN, refaire: true, regle,
      valeurs: state.brouillon[k], saisie: v => { state.brouillon[k] = v; save(); },
      corrige: ({ bon, rates }) => {
        delete state.brouillon[k]; state.done[k] = 1; state.best[k] = Math.max(state.best[k] || 0, bon);
        if (nx && bon >= items.reduce((a, it) => a + it.p[1].length, 0) / 2) state.last = { id: nx[0].id, n: nx[1] };
        save();
        if (!l.bilan) { mark(items, rates); vue.querySelectorAll('.niv small')[n - 1].textContent = meilleur(note(l, n)); }
      },
      fin: () => l.bilan ? `Ces fautes ne vont pas dans « Mes erreurs ». Revois les <a href="#/c/${l.ci}">leçons du chapitre</a>.` : 'Les phrases ratées t’attendent dans « Mes erreurs ».',
      suite: () => nx ? `<a class="btn" href="#/l/${nx[0].id}/${nx[1]}">${nx[0] === l ? 'Exercice suivant' : 'Leçon suivante'}</a>` : '',
      encore: () => { lesson(id, n); const x = view.querySelector('.ex'); x.scrollIntoView(); viser(x.querySelector('.consigne')); }
    })
  });
  view.replaceChildren(vue);
}

/* Les phrases à revoir, regroupées par exercice. */
const missed = () => {
  const par = new Map();
  Object.keys(state.err).forEach(ref => {
    const [, id, n, i] = ref.match(/^(.+)\/(\d+)\/(\d+)$/) || [], l = byId(id), p = l?.niveaux[n - 1]?.phrases[i], k = `${id}/${n}`;
    if (!p) return;
    if (!par.has(k)) par.set(k, { cle: k, titre: l.label, groupe: l.single ? '' : l.group, href: `#/l/${k}`, consigne: l.niveaux[n - 1].consigne, regle: texte(l.niveaux[Math.min(n, 2) - 1].regle), items: [] });
    par.get(k).items.push({ p, ref });
  });
  return [...par.values()];
};
function errors() {
  setBar('Mes erreurs', '#/');
  view.replaceChildren(erreursVue({
    groupes: missed, lien: LIEN, lire: ref => state.brouillon['err:' + ref], corrige: mark,
    ecrire: (ref, v) => { if (v) state.brouillon['err:' + ref] = v; else delete state.brouillon['err:' + ref]; save(); }
  }));
}

function glossary(id) {
  setBar('Glossaire', '#/');
  view.replaceChildren(glossaireVue(id));
}

function association() {
  setBar('L’association Richelieu', '#/');
  view.replaceChildren(h('img', { class: 'logo', src: 'icon-512.png', width: 512, height: 512, alt: 'Logo du Richelieu International Europe' }), h('div'));
  view.lastChild.innerHTML = ASSOCIATION;
}

function route(e) {
  const p = location.hash.replace(/^#\/?/, '').split('/');
  if (boite.open) boite.close();
  document.body.className = p[0] === 'l' || p[0] === 'e' ? 'couverture' : '';
  if (p[0] === 'c') chapter(+p[1]);
  else if (p[0] === 'l') lesson(p.slice(1, 4).join('/'), +p[4]);
  else if (p[0] === 'g') glossary(p[1]);
  else if (p[0] === 'a') association();
  else if (p[0] === 'e') errors();
  else home();
  placer(() => { const g = p[0] === 'g' && p[1] && document.getElementById('g-' + p[1]); if (g) g.scrollIntoView({ block: 'center' }); else scrollTo(0, 0); });
  if (e) viser(document.querySelector('h1'));
}
const lit = f => fetch(f).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
Promise.all([lit('../lecons.json'), lit('../glossaire.json')]).then(([a, b]) => {
  prepare(a); definitions = b;
  addEventListener('hashchange', route);
  route();
}).catch(() => {
  setBar('Le français, sans les fautes');
  view.replaceChildren(h('p', { class: 'empty', role: 'alert' }, 'Les leçons n’ont pas pu être chargées. Vérifie ta connexion, puis relance l’appli.'));
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
