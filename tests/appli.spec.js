const { test, expect } = require('@playwright/test');
const lecons = require('../lecons.json'), glossaire = require('../glossaire.json');

test('le site et l\'appli affichent les mêmes 96 leçons, sous les mêmes titres', async ({ page }) => {
  const chapitres = [...new Set(lecons.map(l => l.chapitre))], site = [], appli = [];
  await page.goto('./#lecons');
  for (let i = 1; i <= chapitres.length; i++) {
    const b = page.locator(`#chap-${i}`);
    if (await b.getAttribute('aria-expanded') !== 'true') await b.click();
    site.push(...await page.locator('.pan .lig > span:first-child').allTextContents());
  }
  await page.goto('app/');
  await expect(page.locator('.chap')).toHaveCount(chapitres.length);
  for (let i = 0; i < chapitres.length; i++) {
    await page.goto(`app/#/c/${i}`);
    await expect(page.locator('#bar b')).toHaveText(chapitres[i]);
    appli.push(...await page.locator('.row > span:first-child').allTextContents());
  }
  expect(site).toEqual(lecons.map(l => l.titre));
  expect(appli).toEqual(site);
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
  await expect(page.locator('.row').first().locator('.on')).toHaveCount(2);
  await page.goto('./#lecons');
  await expect(page.locator('.pan .lig').first().locator('.fait')).toHaveAttribute('aria-label', '1 sur 3 faits');
});

test('un renvoi au glossaire ouvre la bonne définition dans l\'appli', async ({ page }) => {
  const l = lecons.find(x => x.niveaux[0].regle.includes('#/g/')), id = l.niveaux[0].regle.match(/#\/g\/(\w+)/)[1];
  await page.goto(`app/#/l/${l.appli}/1`);
  await page.locator('.rule a').first().click();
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
    for (let i = 0; i < rep.length; i++) await page.locator('.content input').nth(i).fill(rep[i]);
    await page.locator('.after .go').click();
    await expect(page.locator('.score b')).toHaveText(`${rep.length} / ${rep.length}`);
    await page.goto('app/#/g');
    await expect(page.locator('.glo > div')).toHaveCount(glossaire.length);
  });
});
