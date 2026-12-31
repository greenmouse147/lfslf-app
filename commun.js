'use strict';
/* Partagé par le site et l'appli. */
const NIV = ['Avec les exemples', 'Sans les exemples', 'Sans la règle'];

/* Comme sur lfslf.org, le chapitre 5 renvoie à une leçon du chapitre 8, juste avant son bilan. */
const RENVOI = { avant: '5-6-1', vers: '8-3-1', titre: 'Le subjonctif dans les propositions subordonnées relatives', note: 'Voir le chapitre 8' };

/* Page « L'association Richelieu » : texte du Club, repris de lfslf.org. */
const externe = (url, nom) => `<a href="${url}" target="_blank" rel="noopener">${nom}</a>`;
const RESEAUX = [['https://richelieurope.eu/', 'Site du Richelieu International Europe'], ['https://www.facebook.com/richelieurope/', 'Facebook'], ['https://www.youtube.com/channel/UCBnv2ptzeSUU2tDnp9eWl0g', 'YouTube']];
const ASSOCIATION = `<div class="asso">
<p>Le Richelieu International Europe est un club service d’expression française, qui maintient des liens fraternels avec le Richelieu International créé au Canada en 1944.</p>
<p>Sa mission est de promouvoir et de défendre la langue française à l’échelle internationale, nationale et locale, et d’être au service de la jeunesse par des actions de type culturel, éducatif, social et humanitaire.</p>
<p>Intergénérationnel, mixte, il a pour devise «&nbsp;Paix et Fraternité&nbsp;».</p>
<h2>Voici quelques exemples d’actions réalisées par le Club Richelieu</h2>
<ul><li>Concours de poésie, de rédaction, d’orthographe, de mots croisés…</li><li>Concours d’éloquence</li><li>Championnat de langue française</li><li>Prix Littéraire Richelieu de la francophonie</li><li>Conférences</li><li>Actions humanitaires : collectes de matériel médical, scolaire et expéditions vers l’Afrique, l’Asie…</li></ul>
<h2>Restez en contact</h2>
<ul>${RESEAUX.map(([u, n]) => `<li>${externe(u, n)}</li>`).join('')}<li><a href="mailto:richelieu.val@orange.fr">richelieu.val@orange.fr</a></li></ul></div>`;

/* Texte des fichiers JSON : tout est échappé, puis seules quelques balises connues sont rétablies.
   « lien » : ce que devient un renvoi au glossaire, $1 étant le nom de l'entrée. */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
/* Espaces insécables de la typographie française : un guillemet ou un « : » ne se retrouve jamais seul en bout de ligne. */
const insecable = s => String(s).replace(/« /g, '«\u00a0').replace(/ (?=[»:;!?])/g, '\u00a0');
const riche = (s, lien = '<a href="#glossaire" data-def="$1">') => esc(insecable(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
  .replace(/&#60;(\/?(?:p|ul|li|i|b|u|sup|em|strong|br))&#62;/g, '<$1>')
  .replace(/&#60;a href=&#34;#\/g\/(\w+)&#34;&#62;(.*?)&#60;\/a&#62;/g, lien + '$2</a>');
const pareil = s => s.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/\s*([?!;:\/])\s*/g, '$1').trim().toLowerCase();
/* Un point ou une virgule ajoutés par habitude en fin de réponse ne comptent pas comme une faute. */
const juste = (v, rep) => rep.some(r => pareil(r) === pareil(v) || pareil(r) === pareil(v.replace(/[.,\s]+$/, '')));
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’]/g, "'").toLowerCase();
const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;

/* Relit ce qui est gardé dans le navigateur ; une partie abîmée repart à zéro au lieu de bloquer la page. */
const relire = (cle, defaut) => {
  let v = null;
  try { v = JSON.parse(localStorage.getItem(cle)); } catch (e) {}
  const s = { ...defaut, ...v };
  for (const k in defaut) if (defaut[k] && (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k]) || s[k] === defaut[k])) s[k] = {};
  return s;
};

/* Recherche : les titres où un mot commence comme demandé, puis ceux qui le contiennent, puis les règles. */
const texteRegle = l => plat(l.niveaux[0].regle.replace(/<[^>]+>/g, ' '));
const cherche = (lecons, mots, titre) => lecons.map(l => { const t = plat(titre(l)); return [l, mots.every(m => (' ' + t.replace(/[^a-z0-9]+/g, ' ')).includes(' ' + m)) ? 0 : mots.every(m => t.includes(m)) ? 1 : mots.every(m => l.txt.includes(m)) ? 2 : 3]; })
  .filter(x => x[1] < 3).sort((a, b) => a[1] - b[1]).map(x => x[0]);

/* Nombre de réponses d'un niveau, et note obtenue : null (pas fait), { t } (fait, note inconnue) ou { bon, t }. */
const total = niveau => niveau.phrases.reduce((a, p) => a + p[1].length, 0);
const meilleur = m => !m ? '' : m.bon == null ? 'fait' : `meilleur : ${m.bon}/${m.t}`;
const marques = ms => `<span class="fait" role="img" aria-label="${ms.filter(Boolean).length} sur ${ms.length} faits${ms.some(Boolean) ? ` : ${ms.map(m => !m ? 'pas fait' : m.bon == null ? 'fait' : `${m.bon} sur ${m.t}`).join(', ')}` : ''}">${ms.map(m => `<i>${!m ? '' : m.bon == null ? '·' : m.bon === m.t ? '✓' : `${m.bon}/${m.t}`}</i>`).join('')}</span>`;
const LEGENDE = 'Les trois cases : avec les exemples, sans les exemples, sans la règle.';

/* Retour du navigateur : on retrouve la page à la hauteur où on l'avait quittée. */
history.scrollRestoration = 'manual';
let parLien = false;
const hauteurs = {};
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]');
  if (a && !a.dataset.def) { hauteurs[location.hash] = scrollY; parLien = true; setTimeout(() => { parLien = false; }, 300); }
}, true);
const placer = haut => { const y = parLien ? null : hauteurs[location.hash]; parLien = false; y == null ? haut() : scrollTo(0, y); };
/* Clavier et lecteurs d'écran : après un changement d'écran, on repart du titre. */
const viser = e => { if (e) { e.tabIndex = -1; e.focus({ preventScroll: true }); } };

/* ---------- Petite fenêtre : définitions du glossaire et règle ---------- */
let definitions = [], pile = [];
const boite = document.createElement('dialog');
boite.id = 'def';
boite.innerHTML = '<div></div><button type="button" class="btn vide">Fermer</button>';
document.body.append(boite);
const montre = () => { const [html, nom] = pile.at(-1); boite.firstElementChild.innerHTML = html; boite.setAttribute('aria-label', nom); boite.lastElementChild.textContent = pile.length > 1 ? 'Retour' : 'Fermer'; boite.scrollTop = 0; };
function fenetre(html, nom) {
  if (!boite.open) pile = [];
  if (pile.at(-1)?.[0] !== html) pile.push([html, nom]);
  montre();
  if (!boite.open) boite.showModal(); else boite.lastElementChild.focus();
}
boite.lastElementChild.addEventListener('click', () => { pile.pop(); if (pile.length) montre(); else boite.close(); });
boite.addEventListener('click', e => { const r = boite.getBoundingClientRect(); if (e.target === boite && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) boite.close(); });
document.addEventListener('click', e => {
  const a = e.target.closest('[data-def]'), g = a && definitions.find(x => x.id === a.dataset.def);
  if (g) { e.preventDefault(); fenetre(`<p>${riche(g.texte)}</p>`, 'Définition'); }
});

function glossaireVue(choisi) {
  const el = document.createElement('div');
  el.innerHTML = `<input type="search" class="cherche" placeholder="Chercher un mot" aria-label="Chercher un mot du glossaire"><p class="vide-glo" role="status"></p><div class="glo">${definitions.map(g => `<div id="g-${esc(g.id)}"${g.id === choisi ? ' class="hit"' : ''}>${riche(g.texte)}</div>`).join('')}</div>`;
  el.firstChild.addEventListener('input', e => {
    const mots = plat(e.target.value).split(/\s+/).filter(Boolean); let n = 0;
    el.querySelectorAll('.glo > div').forEach(d => { const t = plat(d.textContent); d.hidden = !mots.every(m => t.includes(m)); if (!d.hidden) n++; });
    el.children[1].textContent = n ? '' : 'Aucune définition ne contient ces mots.';
  });
  return el;
}

/* ---------- La feuille d'exercice ----------
   items : [{ p: phrase, ref: nom de la phrase dans « Mes erreurs » }]
   o.valeurs, o.saisie(valeurs) : réponses en cours, à retrouver et à garder
   o.corrige({ bon, t, rates }) : enregistre le résultat ; o.fin(bon, t) : phrase affichée s'il y a des fautes
   o.regle : règle à rouvrir par-dessus l'exercice ; o.suite() : lien vers la suite
   o.encore() : recommencer, mis en avant sous la moyenne si o.refaire ; o.sansFaute : son nom après un sans-faute */
const COCHE = '<svg class="coche" viewBox="0 0 20 20" aria-hidden="true"><path pathLength="1" d="M3 11l5 6L18 3"/></svg>';
const sr = s => `<span class="sr">${s}</span>`;
const observation = (bon, t, bilan) => bon === t ? 'Très bien !' : bon >= t * .7 ? 'Bien. Relis tes erreurs.' : bon >= t / 2 ? 'Assez bien. Relis tes erreurs.' : bilan ? 'Reprends les leçons du chapitre.' : 'Relis la règle, puis recommence.';
let dernier = null;
function feuille(items, o) {
  const el = document.createElement('div'), champs = [], texte = s => riche(s, o.lien);
  /* Le champ et la ponctuation qui le suit restent sur la même ligne. */
  const phrase = (it, i) => it.p[0].map((s, k) => {
    const point = k ? s.match(/^\s*[.,;:!?…)»]+/)?.[0] || '' : '', reste = texte(s.slice(point.length));
    return (k ? `${it.p[0][k - 1].endsWith(')') ? ' ' : ''}<span class="colle"><input id="${o.id}-${i}-${k - 1}" type="text" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="${o.bilan ? '' : `Phrase ${i + 1}, `}réponse ${k}">${esc(point.replace(/^\s+(?=[.,])/, '').replace(/^\s/, '\u00a0'))}</span>` : '') + reste;
  }).join('');
  el.className = 'ex folio droite';
  el.innerHTML = `<div class="copie"><div><small>Note</small></div><div><small>Observations</small></div></div>
    <p class="consigne${o.consigne.length > 90 ? ' longue' : ''}">${texte(o.consigne)}</p>
    <div class="lignes">${items.map((it, i) => `<div class="ph">${o.bilan ? '' : `<b>${i + 1}</b>`}${phrase(it, i)}</div>`).join('')}</div>
    <div class="outils"><p class="mot" role="status"></p><div class="accents" role="group" aria-label="Insérer un caractère">${[...'éèêàâçùûîïôœÉÀ'].map(c => `<button type="button">${c}</button>`).join('')}</div>
    ${o.regle ? '<button type="button" class="btn vide voir">Voir la règle</button>' : ''}<button type="button" class="btn corriger">Corriger</button></div>`;
  const bas = el.querySelector('.outils'), mot = el.querySelector('.mot'), corriger = el.querySelector('.corriger'), voir = el.querySelector('.voir');
  voir?.addEventListener('click', () => fenetre(o.regle, 'La règle'));
  /* La barre du bas flotte au-dessus des phrases : on remonte la page si elle cache le champ. */
  const degage = f => { const trop = f.getBoundingClientRect().bottom + 8 - bas.getBoundingClientRect().top; if (trop > 0) scrollBy(0, trop); };
  let sur = false;
  el.querySelectorAll('.ph').forEach((d, i) => d.querySelectorAll('input').forEach((f, k) => {
    const rep = items[i].p[1][k], n = champs.length;
    f.style.width = Math.max(4.5, Math.min(22, Math.max(...rep.map(r => r.length)) * .72 + 2.5)) + 'em';
    if (o.valeurs?.[n]) f.value = o.valeurs[n];
    champs.push({ f, rep, it: items[i], ph: d });
  }));
  champs.forEach(({ f }, n) => {
    f.enterKeyHint = n < champs.length - 1 ? 'next' : 'done';
    f.addEventListener('focus', () => { dernier = f; degage(f); });
    f.addEventListener('input', () => { f.classList.remove('oubli'); if (sur) { sur = false; mot.textContent = ''; } o.saisie?.(champs.map(c => c.f.value)); });
    f.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); (champs[n + 1] ? champs[n + 1].f : corriger).focus(); } });
  });
  el.querySelectorAll('.accents button').forEach(b => {
    b.addEventListener('mousedown', e => e.preventDefault());
    b.addEventListener('click', () => { const f = dernier && el.contains(dernier) ? dernier : champs[0].f; f.focus(); f.setRangeText(b.textContent, f.selectionStart, f.selectionEnd, 'end'); f.dispatchEvent(new Event('input')); });
  });
  corriger.addEventListener('click', e => {
    /* Second clic d'un double clic : il sauterait l'avertissement. */
    if (e.detail > 1) return;
    const vides = champs.filter(c => !c.f.value.trim());
    if (vides.length && !sur) {
      sur = true;
      mot.textContent = `Il reste ${pl(vides.length, 'réponse')} à remplir. Appuie encore sur Corriger pour voir la correction quand même.`;
      vides.forEach(c => c.f.classList.add('oubli'));
      vides[0].f.focus({ preventScroll: true }); vides[0].f.scrollIntoView({ block: 'center' }); degage(vides[0].f);
      return;
    }
    let bon = 0; const rates = new Set(), t = champs.length;
    champs.forEach(({ f, rep, it }, n) => {
      const v = f.value.trim(), ok = juste(v, rep), s = document.createElement('span');
      if (ok) bon++; else rates.add(it);
      s.style.setProperty('--d', n);
      s.innerHTML = ok ? `<span class="bon">${esc(v)}</span>${o.bilan ? COCHE : ''}${sr(' (juste)')}`
        : `${sr(v ? 'Faux : ' : 'Sans réponse')}${v ? `<s class="faux">${esc(v)}</s>` : '<span class="blanc"></span>'}${sr(', réponse : ')} <span class="rep">${esc(rep.join(' ou '))}</span>`;
      if ((ok ? v : v + rep.join(' ou ')).length > 16) f.parentElement.classList.remove('colle');
      f.replaceWith(s);
    });
    /* Coche dans la marge quand toute la phrase est juste. */
    champs.forEach(({ it, ph }, n) => { const b = ph.querySelector(':scope > b'); if (b && !rates.has(it)) { b.style.setProperty('--d', n); b.innerHTML = sr(b.textContent) + COCHE; } });
    el.style.setProperty('--pas', Math.min(.17, 1.9 / t) + 's');
    const [note, obs] = el.querySelectorAll('.copie > div');
    note.insertAdjacentHTML('beforeend', `<span class="note${t > 10 ? ' serree' : ''}" aria-hidden="true">${bon}/${t}</span><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" d="M78 8C48-2 6 6 5 31c0 24 38 29 62 24 27-6 34-28 18-42C76 6 62 4 50 6"/></svg>`);
    obs.insertAdjacentHTML('beforeend', `<span class="obs">${observation(bon, t, o.bilan)}</span>`);
    el.querySelector('.copie').style.setProperty('--d', t + 1);
    el.classList.add('corrige');
    /* L'animation ne se joue qu'une fois ; un clic l'abrège. */
    const abrege = () => el.classList.add('vite');
    el.addEventListener('click', abrege, { once: true }); setTimeout(abrege, 4000);
    el.querySelector('.accents').remove();
    o.corrige?.({ bon, t, rates });
    const refaire = o.refaire && bon < t / 2, suite = o.suite?.() || '', encore = `<button type="button" class="btn encore${refaire || !suite ? '' : ' vide'}">${bon === t && o.sansFaute || 'Recommencer'}</button>`;
    bas.innerHTML = `<p class="mot" role="status" tabindex="-1"><b>${bon} sur ${t}.</b> ${bon === t ? 'Sans faute.' : insecable(o.fin?.(bon, t) || '')}</p>` + (refaire ? encore + suite.replace('class="btn"', 'class="btn vide"') : encore + suite);
    if (voir && bon < t) bas.querySelector('.encore').before(voir);
    bas.querySelector('.encore').addEventListener('click', e => { e.stopPropagation(); if (e.detail < 2) o.encore(); });
    const haut = el.getBoundingClientRect().top; if (haut < 0 || haut > innerHeight / 2) el.scrollIntoView({ block: 'start' });
    bas.querySelector('.mot').focus({ preventScroll: true });
  });
  return el;
}

/* ---------- Le cahier ----------
   Double page (règle à gauche, exercice à droite), une seule page quand la place manque.
   o.titre, o.groupe, o.regle (html), o.n : page de gauche ; o.onglets : [{ href, note }] ; o.chap : html de la liste du chapitre */
function cahier(o) {
  const el = document.createElement('div');
  el.className = 'cahier';
  el.innerHTML = (o.onglets ? `<nav class="niv" aria-label="Niveau">${o.onglets.map((t, i) => `<a href="${t.href}"${i + 1 === o.n ? ' aria-current="step"' : ''}>${NIV[i]}<small>${meilleur(t.note)}</small></a>`).join('')}</nav>` : '') +
    `<div class="pages${o.titre ? '' : ' une'}">${o.titre ? `<section class="folio gauche"><h1 class="titre"><span>${esc(o.titre)}</span></h1>${o.groupe ? `<p class="groupe">${esc(o.groupe)}</p>` : ''}<button type="button" class="btn vide aller">Aller à l’exercice</button>` +
    (o.regle ? `<details class="regle"${o.n < 3 ? ' open' : ''}><summary>${o.n < 3 ? 'La règle' : 'Revoir la règle'}</summary>${o.regle}</details>` : '') + `</section>${o.chap ? `<nav class="chapitre" aria-label="Leçons du chapitre">${o.chap}</nav>` : ''}` : ''}</div>`;
  el.querySelector('.pages').append(o.feuille);
  el.querySelector('.aller')?.addEventListener('click', () => { o.feuille.scrollIntoView(); viser(o.feuille.querySelector('.consigne')); });
  return el;
}

/* ---------- Mes erreurs ----------
   groupes() : [{ cle, titre, groupe, href, consigne, items }] ; lire(ref), ecrire(ref, valeurs) : réponses en cours ; corrige(items, rates) */
function erreursVue({ groupes, lien, lire, ecrire, corrige }) {
  const el = document.createElement('div'), compteur = document.createElement('p');
  const compter = () => { const n = groupes().reduce((a, g) => a + g.items.length, 0); compteur.textContent = n ? `${pl(n, 'phrase')} à reprendre. Une phrase réussie quitte la liste.` : 'Rien à reprendre pour le moment. Les phrases ratées dans une leçon viendront se ranger ici.'; };
  const section = g => {
    const s = document.createElement('section');
    s.innerHTML = `<h2><a href="${g.href}">${esc(g.titre)}</a>${g.groupe ? `<small>${esc(g.groupe)}</small>` : ''}</h2>`;
    const reparti = v => { let k = 0; return g.items.map(it => [it, it.p[1].map(() => v[k++])]); };
    s.append(cahier({ feuille: feuille(g.items, {
      id: 'err-' + g.cle, consigne: g.consigne, lien, sansFaute: 'Ranger ces phrases', regle: g.regle,
      valeurs: g.items.flatMap(it => { const v = lire(it.ref) || []; return it.p[1].map((x, k) => v[k] || ''); }),
      saisie: v => reparti(v).forEach(([it, x]) => ecrire(it.ref, x)),
      corrige: ({ rates }) => { g.items.forEach(it => ecrire(it.ref, null)); corrige(g.items, rates); },
      fin: () => 'Les phrases encore ratées restent dans la liste.',
      encore: () => { const reste = groupes().find(x => x.cle === g.cle); compter(); if (reste) { const n = section(reste); s.replaceWith(n); viser(n.querySelector('.consigne')); } else { s.remove(); viser(compteur); } }
    }) }));
    return s;
  };
  compter();
  el.append(compteur, ...groupes().map(section));
  return el;
}
