const { test, expect } = require('@playwright/test');
const lecons = require('../lecons.json'), glossaire = require('../glossaire.json');
/* À l'écran, les espaces avant « : ; ! ? » sont insécables. */
const net = s => s.replace(/\u00a0/g, ' ');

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
    await expect(page.locator('#bar h1')).toHaveText(chapitres[i]);
    appli.push(...await page.locator('.lig:not(.renvoi) > span:first-child').allTextContents());
  }
  expect(site.map(net)).toEqual(lecons.map(l => net(l.titre)));
  expect(appli).toEqual(site);
});

for (const largeur of [360, 720, 1360]) test(`accueils à ${largeur} px : aucun fichier manquant, rien ne dépasse, photos affichées`, async ({ page }) => {
  const manque = [];
  page.on('response', r => { if (r.status() >= 400) manque.push(r.url()); });
  await page.setViewportSize({ width: largeur, height: 800 });
  for (const url of ['./', 'app/', 'app/#/g', './#association', 'app/#/a', 'app/#/e']) {
    await page.goto(url);
    await page.locator('#som button:visible, .chap, .glo > div, .asso, #view p:not(:empty)').first().waitFor();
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
  await expect(page.locator('.lig').first().locator('.fait')).toHaveAttribute('aria-label', /^2 sur 3 faits/);
  await page.goto('./#lecons');
  await expect(page.locator('.pan .lig').first().locator('.fait')).toHaveAttribute('aria-label', /^1 sur 3 faits/);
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

test('appli : les réponses en cours survivent au glossaire et au rechargement', async ({ page }) => {
  await page.goto('app/#/l/formes/accord_pp_avoir/7/1');
  await page.locator('.ph input').first().fill('pesé');
  await page.locator('.regle a').first().click();
  await page.locator('dialog .btn').click();
  await page.locator('.back').click();
  await page.goBack();
  await expect(page.locator('.ph input').first()).toHaveValue('pesé');
  await page.reload();
  await expect(page.locator('.ph input').first()).toHaveValue('pesé');
});

for (const v of [
  { nom: 'site', lecon: './#lecon-1-1-1-3', erreurs: './#erreurs', racine: '#page' },
  { nom: 'appli', lecon: 'app/#/l/accords_grammaticaux/adj_nom/1/3', erreurs: 'app/#/e', racine: '#view' },
]) test(`${v.nom} : après un zéro, recommencer est mis en avant et les phrases vont dans « Mes erreurs »`, async ({ page }) => {
  const phrases = lecons[0].niveaux[2].phrases, champs = page.locator(`${v.racine} .ph input`), corriger = page.locator(`${v.racine} .corriger`);
  await page.goto(v.lecon);
  await expect(page.locator('.regle summary')).toHaveText('Revoir la règle');
  await expect(champs).toHaveCount(phrases.flatMap(p => p[1]).length);
  for (const c of await champs.all()) await c.fill('zzz');
  await corriger.click();
  await expect(page.locator(`${v.racine} .mot`)).toBeFocused();
  await expect(page.locator(`${v.racine} .outils .btn:not(.vide)`)).toHaveText('Recommencer');
  await expect(page.locator(`${v.racine} .obs`)).toHaveText('Relis la règle, puis recommence.');
  await page.goto(v.erreurs);
  await expect(page.locator(`${v.racine} .ph`)).toHaveCount(phrases.length);
  await expect(page.locator(`${v.racine} h2 small`)).toHaveText(lecons[0].groupe);
  const rep = phrases.flatMap(p => p[1].map(r => r[0]));
  for (let i = 0; i < rep.length; i++) await champs.nth(i).fill(rep[i]);
  await corriger.click();
  await expect(page.locator(`${v.racine} .note`)).toHaveText(`${rep.length}/${rep.length}`);
  await page.getByRole('button', { name: 'Ranger ces phrases' }).click();
  await expect(page.locator(v.racine)).toContainText('Rien à reprendre');
  await page.reload();
  await expect(page.locator(v.racine)).toContainText('Rien à reprendre');
});

test('la recherche trouve un mot de la règle, le chapitre affiche ses sous-titres', async ({ page }) => {
  await page.goto('app/');
  await page.locator('.cherche').fill('faucon');
  await expect(page.locator('.lig')).toHaveCount(1);
  await page.goto('./');
  await page.locator('#som button').first().waitFor();
  await page.locator('#q').fill('faucon');
  await expect(page.locator('#som .lig')).toHaveCount(1);
  await page.goto('./#lecon-4-3-1-1');
  await expect(page.locator('.chapitre h3')).toHaveText([...new Set(lecons.filter(l => l.id.startsWith('4-') && l.groupe).map(l => l.groupe))]);
});

test('le cadre de saisie ne déborde pas sur les mots voisins', async ({ page }) => {
  for (const url of ['./#lecon-2-1-1-1', 'app/#/l/pronom_adj_indef/pronom_indef_sing/1/1']) {
    await page.goto(url);
    const champ = page.locator('main:not([hidden]) .ph input').last();
    await champ.focus();
    expect(await champ.evaluate(e => { const c = getComputedStyle(e); return parseFloat(c.outlineWidth) + parseFloat(c.outlineOffset); })).toBeLessThanOrEqual(0);
  }
});

test('un renvoi au glossaire ouvre la bonne définition dans l\'appli', async ({ page }) => {
  const l = lecons.find(x => x.niveaux[0].regle.includes('#/g/')), id = l.niveaux[0].regle.match(/#\/g\/(\w+)/)[1];
  await page.goto(`app/#/l/${l.appli}/1`);
  await page.locator('.regle a').first().click();
  await expect(page.locator('dialog')).toContainText(net(glossaire.find(g => g.id === id).texte.replace(/<[^>]+>/g, '')).slice(0, 12));
  await page.goto(`app/#/g/${id}`);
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
    await page.locator('.corriger').click();
    await expect(page.locator('.note')).toHaveText(`${rep.length}/${rep.length}`);
    expect(await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').length; })).toBe(2);
    await page.goto('app/#/g');
    await expect(page.locator('.glo > div')).toHaveCount(glossaire.length);
  });
});

for (const [nom, a, b, racine] of [['site', './#lecon-1-1-3-2', './#erreurs', '#page'], ['appli', 'app/#/l/' + lecons.find(l => l.id === '1-1-3').appli + '/2', 'app/#/e', '#view']]) {
  test(`${nom} : cases vides signalées, règle par-dessus l'exercice, correction lisible sans la couleur`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 700 });
    await page.goto(a);
    const champs = page.locator(`${racine} .ph input`), corriger = page.locator(`${racine} .corriger`);
    await champs.first().fill('zzz');
    await expect(corriger).toBeInViewport();
    await page.locator(`${racine} .voir`).click();
    await expect(page.locator('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(champs.first()).toHaveValue('zzz');
    await corriger.click();
    const n = await champs.count();
    await expect(page.locator(`${racine} .oubli`)).toHaveCount(n - 1);
    await expect(page.locator(`${racine} .mot`)).toBeInViewport();
    /* Une saisie annule la demande : il faut de nouveau deux appuis. */
    await champs.nth(1).fill('zzz');
    await corriger.click();
    await expect(page.locator(`${racine} .oubli`)).toHaveCount(n - 2);
    await corriger.click();
    await expect(page.locator(`${racine} .ph`).first()).toContainText('Faux');
    await expect(page.locator(`${racine} .ph`).last()).toContainText('Sans réponse');
    /* Sous la moyenne, trois boutons : aucun texte ne doit déborder de son cadre. */
    for (const width of [320, 360, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await expect(page.locator(`${racine} .outils .btn`)).toHaveCount(3);
      expect(await page.locator(`${racine} .outils .btn`).evaluateAll(bs => bs.filter(b => b.scrollWidth > b.clientWidth || b.offsetHeight > 50).map(b => b.textContent))).toEqual([]);
    }
  });

  test(`${nom} : les réponses en cours de « Mes erreurs » sont gardées`, async ({ page }) => {
    await page.goto(a);
    const champs = page.locator(`${racine} .ph input`), corriger = page.locator(`${racine} .corriger`);
    await champs.first().fill('zzz');
    await corriger.click(); await corriger.click();
    await page.goto(b);
    await champs.nth(2).fill('noirs');
    await page.reload();
    await expect(champs.nth(2)).toHaveValue('noirs');
  });
}

test('site : le bouton Retour ramène à la même hauteur, un lien direct n\'affiche pas l\'accueil', async ({ page }) => {
  await page.goto('./#chapitre-4');
  const lien = page.locator('.pan .lig').last();
  await lien.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => scrollY);
  await lien.click();
  await expect(page.locator('#page h1')).toBeFocused();
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(y, -1);
  await page.route('**/lecons.json', r => r.abort());
  await page.goto('about:blank');
  await page.goto('./#lecon-1-1-1-1');
  await expect(page.locator('#accueil')).toBeHidden();
  await expect(page.locator('#page')).toContainText('n’ont pas pu être chargées');
});

for (const largeur of [375, 1360]) test(`site : l'accueil ne saute pas pendant le chargement (${largeur} px)`, async ({ page }) => {
  await page.setViewportSize({ width: largeur, height: 800 });
  await page.addInitScript(() => { window.cls = 0; new PerformanceObserver(l => l.getEntries().forEach(e => { window.cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await page.goto('./');
  await page.locator('#som button').first().waitFor();
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.cls)).toBeLessThan(.1);
});

test('le glossaire se filtre dans les deux versions', async ({ page }) => {
  for (const url of ['./#glossaire', 'app/#/g']) {
    await page.goto(url);
    await page.locator('main:not([hidden]) .cherche[aria-label*="glossaire"]').fill('verbe');
    const n = await page.locator('.glo > div:visible').count();
    expect(n).toBeGreaterThan(0); expect(n).toBeLessThan(glossaire.length);
  }
});

test('l\'ancienne présentation (old/) s\'ouvre et corrige encore, site et appli', async ({ page }) => {
  const manque = [], l = lecons[0], rep = l.niveaux[0].phrases.flatMap(p => p[1].map(r => r[0]));
  page.on('response', r => { if (r.status() >= 400) manque.push(r.url()); });
  page.on('pageerror', e => manque.push(e.message));
  for (const [url, racine] of [['old/#lecon-1-1-1-1', '#page'], [`old/app/#/l/${l.appli}/1`, '#view']]) {
    await page.goto(url);
    for (let i = 0; i < rep.length; i++) await page.locator(`${racine} .ph input`).nth(i).fill(rep[i]);
    await page.locator(`${racine} .outils .btn`).first().click();
    await expect(page.locator(`${racine} .note`)).toHaveText(`${rep.length}/${rep.length}`);
  }
  expect(manque).toEqual([]);
});

const VUES = [['site', './', '#lecon-1-1-1-', 'lfslf-site', '#page', '#go'], ['appli', 'app/', '#/l/accords_grammaticaux/adj_nom/1/', 'lfslf-1', '#view', '.resume']];
const remplir = async (page, racine, n) => {
  const rep = lecons[0].niveaux[n - 1].phrases.flatMap(p => p[1].map(r => r[0])), champs = page.locator(`${racine} .ph input`);
  await expect(champs).toHaveCount(rep.length);
  for (let i = 0; i < rep.length; i++) await champs.nth(i).fill(rep[i]);
};
for (const [nom, base, lecon, cle, racine, reprendre] of VUES) {
  test(`${nom} : un double clic n'efface pas la correction et ne saute pas l'avertissement`, async ({ page }) => {
    await page.goto(base + lecon + '1');
    await page.locator(`${racine} .corriger`).dblclick();
    await expect(page.locator(`${racine} .oubli`)).toHaveCount(3);
    await remplir(page, racine, 1);
    await page.locator(`${racine} .corriger`).dblclick();
    await expect(page.locator(`${racine} .note`)).toHaveText('3/3');
    await page.goto(base);
    await expect(page.locator(reprendre)).toHaveAttribute('href', lecon + '2');
  });

  for (const [width, height] of [[390, 700], [1280, 720]]) test(`${nom} : au clavier, la barre du bas ne cache jamais le champ (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(base + lecon + '2');
    const champs = page.locator(`${racine} .ph input`);
    await champs.first().focus();
    for (let i = 0; i < await champs.count(); i++) {
      expect(await page.evaluate(r => document.querySelector(`${r} .outils`).getBoundingClientRect().top - document.activeElement.getBoundingClientRect().bottom, racine)).toBeGreaterThanOrEqual(0);
      await page.keyboard.press('Enter');
    }
  });

  test(`${nom} : sauvegarde abîmée, deux onglets, recherche « leur »`, async ({ page, context }) => {
    await page.addInitScript(k => { if (!sessionStorage.x) { sessionStorage.x = 1; localStorage.setItem(k, '{"err":null,"score":null,"done":[],"best":3,"brouillon":null,"vu":7,"last":4}'); } }, cle);
    await page.goto(base + lecon + '1');
    await remplir(page, racine, 1);
    const autre = await context.newPage();
    await autre.goto(base + lecon + '2');
    await remplir(autre, racine, 2);
    await page.locator(`${racine} .corriger`).click();
    await autre.locator(`${racine} .corriger`).click();
    await autre.goto(base);
    await autre.locator('.cherche').fill('leur');
    await expect(autre.locator('.lig').first()).toContainText('leur / leurs');
    const s = await autre.evaluate(k => JSON.parse(localStorage.getItem(k)), cle);
    expect(Object.keys(s.score || s.done)).toHaveLength(2);
  });
}

test('site : le retour au chapitre montre ses leçons, le menu du téléphone tient sur une ligne', async ({ page }) => {
  await page.setViewportSize({ width: 1360, height: 800 });
  await page.goto('./#chapitre-8');
  await expect(page.locator('.pan .lig').first()).toBeInViewport();
  await page.evaluate(() => { const err = {}; for (let i = 0; i < 10; i++) { err[`1-1-1-2-${i}`] = 1; err[`1-1-1-3-${i}`] = 1; } localStorage.setItem('lfslf-site', JSON.stringify({ err })); });
  for (const width of [360, 375, 768, 830]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('about:blank');
    await page.goto('./');
    await expect(page.locator('#nb')).toHaveText(/\d+/);
    expect(await page.locator('.top nav a').evaluateAll(as => new Set(as.map(a => Math.round(a.getBoundingClientRect().top))).size)).toBe(1);
  }
});
