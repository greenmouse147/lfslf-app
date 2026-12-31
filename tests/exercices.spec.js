const { test, expect } = require('@playwright/test');
const lecons = require('../lecons.json');

const VERSIONS = {
  site: { url: './', champs: '#page .ph input', bouton: '#page .corriger', note: '#page .note', adresse: (l, n) => `#lecon-${l.id}-${n}` },
  appli: { url: 'app/', champs: '#view .ph input', bouton: '#view .corriger', note: '#view .note', adresse: (l, n) => `#/l/${l.appli}/${n}` },
};
const chapitres = [...new Set(lecons.map(l => l.chapitre))];

test('le contenu est complet : 96 leçons, 268 exercices', () => {
  expect(lecons.length).toBe(96);
  expect(lecons.reduce((a, l) => a + l.niveaux.length, 0)).toBe(268);
  expect(new Set(lecons.map(l => l.id)).size).toBe(96);
  expect(new Set(lecons.map(l => l.appli)).size).toBe(96);
});

/* Fait tous les exercices reçus dans la page et renvoie la liste des problèmes. */
async function parcours({ exos, v }) {
  const attend = async f => { for (let i = 0; i < 400; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 5)); } return false; };
  const deborde = () => [...document.querySelectorAll('body *')].filter(e => {
    const r = e.getBoundingClientRect();
    return r.width && r.height && (r.right > innerWidth + 1 || r.left < -1);
  }).map(e => `${e.tagName}.${e.className}`).slice(0, 3);
  const pb = [];
  for (const { adresse, titre, rep } of exos) {
    location.hash = adresse;
    if (!await attend(() => document.querySelectorAll(v.champs).length === rep.length && document.querySelector('h1:not([hidden] *)')?.textContent.replace(/\u00a0/g, ' ').includes(titre))) { pb.push(`${adresse} : exercice non affiché`); continue; }
    const champs = [...document.querySelectorAll(v.champs)];
    for (const [a, x] of [['autocorrect', 'off'], ['autocapitalize', 'none'], ['spellcheck', 'false']])
      if (champs.some(f => f.getAttribute(a) !== x)) pb.push(`${adresse} : ${a} actif`);
    let d = deborde(); if (d.length) pb.push(`${adresse} avant correction : ${d}`);
    champs.forEach((f, i) => { f.value = rep[i]; f.dispatchEvent(new Event('input', { bubbles: true })); });
    document.querySelector(v.bouton).click();
    const note = document.querySelector(v.note)?.textContent.replace(/\s/g, '');
    if (note !== `${rep.length}/${rep.length}`) pb.push(`${adresse} : note ${note} au lieu de ${rep.length}/${rep.length}`);
    d = deborde(); if (d.length) pb.push(`${adresse} après correction : ${d}`);
  }
  return pb;
}

for (const [nom, v] of Object.entries(VERSIONS)) for (const largeur of [360, 720, 1360]) chapitres.forEach((c, i) => {
  test(`${nom}, ${largeur} px, chapitre ${i + 1} : score parfait, rien ne dépasse`, async ({ page }) => {
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.setViewportSize({ width: largeur, height: 800 });
    await page.goto(v.url);
    const exos = lecons.filter(l => l.chapitre === c).flatMap(l => l.niveaux.map((x, k) => ({
      adresse: v.adresse(l, k + 1), titre: l.bilan ? 'Bilan' : l.titre.replace(/\u00a0/g, ' '), rep: x.phrases.flatMap(p => p[1].map(r => r[0])),
    })));
    expect(await page.evaluate(parcours, { exos, v: { champs: v.champs, bouton: v.bouton, note: v.note } })).toEqual([]);
    expect(erreurs).toEqual([]);
  });
});

for (const [nom, v] of Object.entries(VERSIONS)) test(`${nom} : majuscules et espaces ignorés, accents exigés, saisie échappée`, async ({ page }) => {
  const l = lecons.find(x => x.niveaux[0].phrases.some(p => /é/.test(p[1][0][0])));
  const rep = l.niveaux[0].phrases.flatMap(p => p[1].map(r => r[0])), k = rep.findIndex(r => /é/.test(r));
  const essai = async (valeurs, attendu) => {
    await page.goto('about:blank');
    await page.goto(v.url + v.adresse(l, 1));
    const champs = page.locator(v.champs);
    await expect(champs).toHaveCount(rep.length);
    for (let i = 0; i < rep.length; i++) await champs.nth(i).fill(valeurs[i]);
    await page.locator(v.bouton).first().click();
    expect((await page.locator(v.note).textContent()).replace(/\s/g, '')).toBe(`${attendu}/${rep.length}`);
  };
  await essai(rep.map(r => `  ${r.toUpperCase()} `), rep.length);
  await essai(rep.map((r, i) => i === k ? r.replace(/é/g, 'e') : r), rep.length - 1);
  await essai(rep.map((r, i) => i === k ? '<img src=x id=intrus>' : r), rep.length - 1);
  await expect(page.locator('#intrus')).toHaveCount(0);
  await essai(rep.map(r => r + '.'), rep.length);
});
