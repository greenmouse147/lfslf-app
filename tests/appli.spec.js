const { test, expect } = require('@playwright/test');
const lecons = require('../lecons.json'), glossaire = require('../glossaire.json');

test('le site et l\'appli affichent les mêmes 96 leçons, sous les mêmes titres', async ({ page }) => {
  const chapitres = [...new Set(lecons.map(l => l.chapitre))], site = [], appli = [];
  await page.goto('./#lecons');
  for (let i = 1; i <= chapitres.length; i++) {
    const b = page.locator(`#chap-${i}`);
    if (await b.getAttribute('aria-expanded') !== 'true') await b.click();
    site.push(...await page.locator('.pan .lig:not(.renvoi) > span:first-child').allTextContents());
  }
  await page.goto('app/');
  await expect(page.locator('.chap')).toHaveCount(chapitres.length);
  for (let i = 0; i < chapitres.length; i++) {
    await page.goto(`app/#/c/${i}`);
    await expect(page.locator('#bar b')).toHaveText(chapitres[i]);
    appli.push(...await page.locator('.lig:not(.renvoi) > span:first-child').allTextContents());
  }
  expect(site).toEqual(lecons.map(l => l.titre));
  expect(appli).toEqual(site);
});

for (const largeur of [360, 720, 1360]) test(`accueils à ${largeur} px : aucun fichier manquant, rien ne dépasse, photos affichées`, async ({ page }) => {
  const manque = [];
  page.on('response', r => { if (r.status() >= 400) manque.push(r.url()); });
  await page.setViewportSize({ width: largeur, height: 800 });
  for (const url of ['./', 'app/', 'app/#/g', './#association', 'app/#/a']) {
    await page.goto(url);
    await page.locator('#som button:visible, .chap, .glo > div, .asso').first().waitFor();
    for (const img of await page.locator('.equipe img:visible').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate(e => e.naturalWidth)).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => [...document.querySelectorAll('body *')].filter(e => {
      const r = e.getBoundingClientRect();
      return r.width && r.height && (r.right > innerWidth + 1 || r.left < -1);
    }).map(e => e.outerHTML.slice(0, 80)))).toEqual([]);
  }
  expect(manque).toEqual([]);
});

test('les anciens scores de l\'appli et du site sont conservés', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('lfslf-1', JSON.stringify({ done: { 'accords_grammaticaux/adj_nom/1/1': 1, 'accords_grammaticaux/adj_nom/1/2': 1 }, last: { id: 'accords_grammaticaux/adj_nom/1', n: 2 } }));
    localStorage.setItem('lfslf-site', JSON.stringify({ score: { '1-1-1-1': 1 }, vu: '1-1-1-1' }));
  });
  await page.goto('app/');
  await expect(page.locator('.resume')).toContainText('Cas général');
  await expect(page.locator('.total')).toHaveText('2 exercices faits sur 268');
  await page.goto('app/#/c/0');
  await expect(page.locator('.lig').first().locator('.fait')).toHaveAttribute('aria-label', '2 sur 3 faits');
  await page.goto('./#lecons');
  await expect(page.locator('.pan .lig').first().locator('.fait')).toHaveAttribute('aria-label', '1 sur 3 faits');
});

test('association, réseaux et renvoi du chapitre 5 au chapitre 8, dans les deux versions', async ({ page }) => {
  for (const url of ['./#association', 'app/#/a']) {
    await page.goto(url);
    const asso = page.locator('.asso');
    await expect(asso).toContainText('Paix et Fraternité');
    for (const lien of ['richelieurope.eu', 'facebook.com/richelieurope', 'youtube.com/channel', 'mailto:'])
      await expect(asso.locator(`a[href*="${lien}"]`)).toHaveCount(1);
  }
  await page.goto('app/#/c/4');
  await page.locator('.renvoi').click();
  await expect(page.locator('h1')).toHaveText("L'indicatif / Le subjonctif");
  await page.goto('./#lecons');
  await page.locator('#chap-5').click();
  await page.locator('.renvoi').click();
  await expect(page.locator('#page h1')).toHaveText("L'indicatif / Le subjonctif");
});

test('un renvoi au glossaire ouvre la bonne définition dans l\'appli', async ({ page }) => {
  const l = lecons.find(x => x.niveaux[0].regle.includes('#/g/')), id = l.niveaux[0].regle.match(/#\/g\/(\w+)/)[1];
  await page.goto(`app/#/l/${l.appli}/1`);
  await page.locator('.regle a').first().click();
  await expect(page.locator('.glo .hit')).toHaveAttribute('id', 'g-' + id);
  await expect(page.locator('.glo > div')).toHaveCount(glossaire.length);
});

test.describe('hors connexion', () => {
  test.use({ serviceWorkers: 'allow' });
  test('l\'appli se recharge, une leçon se corrige, le glossaire s\'ouvre, l\'ancien cache est effacé', async ({ page, context }) => {
    await page.goto('app/manifest.json');
    await page.evaluate(() => caches.open('lfslf-app-1'));
    await page.goto('app/');
    await page.evaluate(() => navigator.serviceWorker.ready);
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    expect(await page.evaluate(() => caches.keys())).toEqual(['lfslf-app-2']);
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('.chap').first()).toBeVisible();
    const l = lecons[0], rep = l.niveaux[0].phrases.flatMap(p => p[1].map(r => r[0]));
    await page.goto(`app/#/l/${l.appli}/1`);
    for (let i = 0; i < rep.length; i++) await page.locator('.ph input').nth(i).fill(rep[i]);
    await page.locator('.outils .btn').click();
    await expect(page.locator('.note')).toHaveText(`${rep.length}/${rep.length}`);
    expect(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').length; })).toBe(2);
    await page.goto('app/#/g');
    await expect(page.locator('.glo > div')).toHaveCount(glossaire.length);
  });
});
