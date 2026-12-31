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
    label: l.titre, single: !l.groupe, bilan: l.bilan, niveaux: l.niveaux
  }));
};
const byId = id => LESSONS.find(l => l.id === id);
const levels = l => l.niveaux.length;
/* ---------- Progression (sur ce téléphone) ---------- */
let state = { done: {}, last: null };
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
function setBar(title, back) {
  bar.replaceChildren(
    back ? h('a', { class: 'back', href: back, 'aria-label': 'Retour' }, '‹') : null || '',
    h('b', {}, title));
  document.title = title + ' – Sans les fautes';
}
const total = (l, n) => l.niveaux[n - 1].phrases.reduce((a, p) => a + p[1].length, 0);
const row = l => {
  const d = doneCount(l), t = levels(l), k = n => `${l.id}/${n}`;
  return h('a', { class: 'lig', href: `#/l/${l.id}/${Math.min(d + 1, t)}` }, h('span', {}, l.label),
    h('span', { class: 'fait', role: 'img', 'aria-label': `${d} sur ${t} faits` }, Array.from({ length: t }, (_, i) =>
      h('i', {}, !state.done[k(i + 1)] ? '' : state.best?.[k(i + 1)] === total(l, i + 1) ? '✓' : '·'))));
};

let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (LESSONS.length && (!location.hash || location.hash === '#/')) route(); });
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;

function home() {
  setBar('Le français, sans les fautes');
  const [a, t] = ratio(LESSONS), last = state.last && byId(state.last.id);
  const list = h('div', { class: 'list' });
  const draw = q => {
    const words = plat(q).split(/\s+/).filter(Boolean);
    if (!words.length) return list.replaceChildren(...CHAPS.map((ct, ci) => {
      const [x, y] = ratio(LESSONS.filter(l => l.ci === ci));
      return h('a', { class: 'chap', href: `#/c/${ci}` }, h('b', {}, ci + 1), h('span', {}, ct), h('small', {}, x ? `${x} / ${y}` : `${y} exercices`));
    }));
    const hits = LESSONS.filter(l => { const s = plat(`${l.chap} ${l.group} ${l.label}`); return words.every(w => s.includes(w)); });
    list.replaceChildren(...(hits.length ? hits.map(l => {
      const r = row(l); r.firstChild.append(h('small', {}, l.single ? l.chap : l.group)); return r;
    }) : [h('p', { class: 'empty' }, 'Aucune leçon ne correspond. Essaie « participe » ou « subjonctif ».')]));
  };
  draw('');
  view.replaceChildren(
    last ? h('a', { class: 'resume', href: `#/l/${last.id}/${state.last.n}` }, h('span', {}, h('small', {}, 'Reprendre'), h('b', {}, last.label),
      h('i', {}, (last.single ? last.chap : last.group) + (last.bilan ? '' : ` · ${NIV[state.last.n - 1]}`)))) : '',
    h('input', { type: 'search', class: 'cherche', placeholder: 'Chercher une règle', 'aria-label': 'Chercher une règle', oninput: e => draw(e.target.value) }),
    list,
    a ? h('p', { class: 'total' }, `${a} exercice${a > 1 ? 's' : ''} fait${a > 1 ? 's' : ''} sur ${t}`) : '',
    installEvt && !standalone() ? h('button', { class: 'btn vide', onclick: async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; home(); } }, "Installer l'application") : '',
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
const texte = s => riche(s, '<a href="#/g/$1">');
const rule = (x, n) => !x.regle ? '' : h('details', { class: 'regle', open: n === 1 ? '' : null }, h('summary', {}, 'La règle'), html('div', {}, texte(x.regle)));

function lesson(id, n) {
  const l = byId(id); if (!l) return location.replace('#/');
  n = Math.min(Math.max(n || 1, 1), levels(l));
  setBar(l.group, `#/c/${l.ci}`);
  state.last = { id, n }; save();
  const ex = l.niveaux[n - 1], fields = [];
  const cards = ex.phrases.map(([seg, rep], i) => {
    const code = seg.map((s, k) => texte(s) + (k < rep.length ? '<input>' : '')).join('');
    const p = html('div', { class: 'ph' }, (l.bilan ? '' : `<b>${i + 1}</b>`) + code);
    p.querySelectorAll('input').forEach((f, k) => {
      const ok = rep[k];
      for (const [a, v] of Object.entries({ type: 'text', autocomplete: 'off', autocorrect: 'off', autocapitalize: 'none', spellcheck: 'false', 'aria-label': `${l.bilan ? '' : `Phrase ${i + 1}, `}réponse ${k + 1}` })) f.setAttribute(a, v);
      f.style.width = Math.max(4.5, Math.min(22, Math.max(...ok.map(o => o.length)) * .72 + 2.5)) + 'em';
      fields.push({ f, ok });
    });
    return p;
  });
  fields.forEach(({ f }, i) => {
    f.enterKeyHint = i < fields.length - 1 ? 'next' : 'done';
    f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); fields[i + 1] ? fields[i + 1].f.focus() : f.blur(); } });
  });
  const foot = h('div', { class: 'outils' }, h('p', { class: 'mot', role: 'status' })), mot = foot.firstChild;
  const sheet = h('div', { class: 'feuille' }, html('p', { class: 'consigne' }, texte(ex.consigne)), h('div', { class: 'lignes' }, cards));
  let sure = false;
  const correct = () => {
    const blank = fields.filter(x => !x.f.value.trim()).length;
    if (blank && !sure) {
      sure = true;
      mot.textContent = `${blank} réponse${blank > 1 ? 's' : ''} vide${blank > 1 ? 's' : ''}. Appuie encore sur Corriger pour valider quand même.`;
      return;
    }
    let good = 0;
    fields.forEach(({ f, ok }) => {
      const v = f.value.trim(), right = ok.some(o => pareil(o) === pareil(v));
      if (right) good++;
      f.replaceWith(right ? h('span', { class: 'bon' }, v) : h('span', {}, h('s', { class: 'faux' }, v || 'vide'), ' ', h('span', { class: 'rep' }, ok.join(' ou '))));
    });
    const k = `${id}/${n}`, t = fields.length;
    state.done[k] = 1; state.best = state.best || {}; state.best[k] = Math.max(state.best[k] || 0, good); save();
    sheet.append(h('span', { class: 'note', 'aria-hidden': 'true' }, `${good}/${t}`));
    mot.replaceChildren(h('b', {}, `${good} sur ${t}.`), ' ', good === t ? 'Sans faute.' : good >= t / 2 ? 'Relis les réponses barrées.' : 'Relis la règle, puis recommence.');
    const i = LESSONS.indexOf(l), nx = n < levels(l) ? [l, n + 1] : LESSONS[i + 1] ? [LESSONS[i + 1], 1] : null;
    foot.replaceChildren(mot,
      nx ? h('a', { class: 'btn', href: `#/l/${nx[0].id}/${nx[1]}` }, nx[0] === l ? 'Exercice suivant' : 'Leçon suivante') : '',
      h('button', { class: 'btn vide', onclick: () => { lesson(id, n); scrollTo(0, 0); } }, 'Recommencer'));
    const done = document.querySelector(`.niv a:nth-child(${n})`);
    if (done && !done.querySelector('small')) done.append(h('small', {}, 'fait'));
    sheet.scrollIntoView({ block: 'start' });
  };
  foot.append(h('button', { class: 'btn', onclick: correct }, 'Corriger'));
  view.replaceChildren(
    h('h1', {}, l.bilan ? `Bilan : ${l.chap}` : l.label),
    l.bilan ? '' : h('div', { class: 'niv' }, NIV.map((t, i) => h('a', { href: `#/l/${id}/${i + 1}`, 'aria-current': i + 1 === n ? 'step' : null }, t, state.done[`${id}/${i + 1}`] ? h('small', {}, 'fait') : null))),
    rule(ex, n), sheet, foot);
}

function glossary(id) {
  setBar('Glossaire', '#/');
  bar.querySelector('.back').addEventListener('click', e => { if (id && history.length > 1) { e.preventDefault(); history.back(); } });
  view.replaceChildren(h('div', { class: 'glo' }, GLO.map(g => html('div', { id: 'g-' + g.id, class: g.id === id ? 'hit' : null }, texte(g.texte)))));
  if (id) document.getElementById('g-' + id)?.scrollIntoView({ block: 'center' });
}

function association() {
  setBar('L’association Richelieu', '#/');
  view.replaceChildren(h('img', { class: 'logo', src: 'icon-512.png', width: 512, height: 512, alt: 'Logo du Richelieu International Europe' }), html('div', {}, ASSOCIATION));
}

function route() {
  const p = location.hash.replace(/^#\/?/, '').split('/');
  scrollTo(0, 0);
  if (p[0] === 'c') chapter(+p[1]);
  else if (p[0] === 'l') lesson(p.slice(1, 4).join('/'), +p[4]);
  else if (p[0] === 'g') glossary(p[1]);
  else if (p[0] === 'a') association();
  else home();
}
const lit = f => fetch(f).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
Promise.all([lit('../lecons.json'), lit('../glossaire.json')]).then(([a, b]) => {
  prepare(a); GLO = b;
  addEventListener('hashchange', route);
  route();
}).catch(() => {
  setBar('Le français, sans les fautes');
  view.replaceChildren(h('p', { class: 'empty', role: 'alert' }, 'Les leçons n’ont pas pu être chargées. Vérifie ta connexion, puis relance l’appli.'));
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
