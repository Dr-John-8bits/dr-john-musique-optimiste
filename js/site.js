/* Dr. John, musique optimiste — la façade : afficheurs, touches, diodes.
   Rien ne fait de bruit : le son, c'est sur Bandcamp et sur scène. */
(() => {
  'use strict';
  const racine = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (nom, attrs = {}) => {
    const e = document.createElementNS(NS, nom);
    for (const [a, v] of Object.entries(attrs)) e.setAttribute(a, v);
    return e;
  };

  /* ---------- le booking ---------- */
  // L'adresse est assemblée ici pour ne pas la laisser en clair aux robots qui ramassent les courriels.
  const COURRIEL = ['john.berckaede', 'gmail.com'].join('@');
  $$('[data-courriel]').forEach(a => {
    a.href = 'mailto:' + COURRIEL + (a.dataset.sujet ? '?subject=' + encodeURIComponent(a.dataset.sujet) : '');
    if (a.dataset.courriel === 'texte') a.textContent = COURRIEL;
  });
  const copier = $('#copier');
  if (copier) {
    copier.addEventListener('click', async () => {
      const etiquette = $('span', copier);
      try {
        await navigator.clipboard.writeText(COURRIEL);
        copier.classList.add('allumee');
        etiquette.textContent = 'Copié';
        setTimeout(() => { copier.classList.remove('allumee'); etiquette.textContent = 'Copier'; }, 1800);
      } catch (e) {
        location.href = 'mailto:' + COURRIEL;
      }
    });
  }

  /* ---------- les concerts : les dates passées s'estompent ---------- */
  const maintenant = new Date();
  $$('.dates tr[data-date]').forEach(tr => {
    if (new Date(tr.dataset.date + 'T23:59:59') < maintenant) tr.classList.add('passe');
  });

  /* ---------- le menu : la diode de la section en cours ---------- */
  const liens = $$('.clavier-nav a');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entrees => {
      for (const en of entrees) {
        if (en.isIntersecting) liens.forEach(a => a.classList.toggle('ici', a.getAttribute('href') === '#' + en.target.id));
      }
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  }

  /* ---------- le surtitre, calé sur le dessin des lettres de DR.JOHN ---------- */
  // Les lettres ne remplissent pas leur boîte : le D et le N ont une marge autour de leur dessin, le M et le Y aussi.
  // On mesure ces marges dans la police affichée, et on décale le surtitre pour que le M commence sous le jambage
  // du D et que le Y finisse au bout du N, quelle que soit la taille de l'écran.
  function calerSurtitre() {
    const nom = $('.nom'), sur = $('.surtitre');
    if (!nom || !sur) return;
    const ctx = document.createElement('canvas').getContext('2d');
    const mesurer = (el, lettre) => {
      const cs = getComputedStyle(el);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText(lettre);
      return { gauche: -m.actualBoundingBoxLeft, droite: m.width - m.actualBoundingBoxRight };
    };
    const d = mesurer(nom, 'D'), n = mesurer(nom, 'N'), m = mesurer(sur, 'M'), y = mesurer(sur, 'Y');
    sur.style.marginLeft = (d.gauche - m.gauche).toFixed(2) + 'px';
    sur.style.marginRight = (n.droite - y.droite).toFixed(2) + 'px';
  }
  calerSurtitre();
  addEventListener('resize', calerSurtitre);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(calerSurtitre);

  /* ---------- la forme d'onde : le jour ou la nuit ---------- */
  function poserOnde(carre, memoriser) {
    racine.dataset.onde = carre ? 'carre' : 'scie';
    $$('.inter').forEach(b => b.setAttribute('aria-pressed', String(carre)));
    $$('.mode-onde').forEach(s => { s.textContent = 'Waveform : ' + (carre ? 'carrée' : 'dent de scie'); });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = carre ? '#1a1a1c' : '#cfccc4';
    if (memoriser) { try { localStorage.setItem('drjohn-onde', carre ? 'carre' : 'scie'); } catch (e) { /* navigation privée */ } }
  }
  $$('.inter').forEach(b => b.addEventListener('click', () => poserOnde(racine.dataset.onde !== 'carre', true)));
  poserOnde(racine.dataset.onde === 'carre', false);

  /* ---------- les afficheurs à sept segments ---------- */
  const SEGMENTS = {
    a: [2.2, 0.6, 7.6, 1.6], b: [10, 2.2, 1.6, 7.2], c: [10, 10.6, 1.6, 7.2], d: [2.2, 17.8, 7.6, 1.6],
    e: [0.4, 10.6, 1.6, 7.2], f: [0.4, 2.2, 1.6, 7.2], g: [2.2, 9.2, 7.6, 1.6],
  };
  const CARACTERES = {
    0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
    '-': 'g', ' ': '', A: 'abcefg', b: 'cdefg', C: 'adef', d: 'bcdeg', E: 'adefg', F: 'aefg', G: 'acdef',
    H: 'bcefg', L: 'def', P: 'abefg', S: 'acdfg', U: 'bcdef', n: 'ceg', o: 'cdeg', r: 'eg', t: 'defg', y: 'bcdfg',
  };
  // Un chiffre : sept segments, allumés ou non, dans un groupe SVG.
  function chiffre(c, x) {
    const g = svgEl('g', { transform: `translate(${x} 0) skewX(-6)` });
    const allumes = CARACTERES[c] || '';
    for (const [s, [sx, sy, w, h]] of Object.entries(SEGMENTS)) {
      g.append(svgEl('rect', { x: sx, y: sy, width: w, height: h, rx: 0.7, class: allumes.includes(s) ? 'on' : '' }));
    }
    return g;
  }
  // Les afficheurs de la page (fiche technique) : un petit SVG dans un boîtier sombre.
  $$('.afficheur').forEach(el => {
    const texte = el.dataset.texte || '';
    const n = +el.dataset.chiffres || texte.length || 1;
    const svg = svgEl('svg', { viewBox: `0 0 ${n * 15} 20`, 'aria-hidden': 'true' });
    [...texte.padStart(n, ' ')].forEach((c, k) => svg.append(chiffre(c, k * 15 + 1.8)));
    el.append(svg);
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', (el.dataset.nom ? el.dataset.nom + ' : ' : '') + texte);
  });
  // L'afficheur de la TR-6S, dessiné directement dans le schéma.
  $$('.schema .sept').forEach(g => [...(g.dataset.texte || '')].forEach((c, k) => g.append(chiffre(c, k * 15))));

  /* ---------- les mini séquenceurs du schéma ---------- */
  // Seize pas : un motif fixe par machine (rien à mettre à jour quand il y a de nouveaux morceaux),
  // et la lumière qui défile en CSS, au même tempo que l'horloge (une double croche = 125 ms).
  const COULEURS = { creme: ['#e9e6dd'], gris: ['#6d6b66'], 808: ['var(--pas-1)', 'var(--pas-2)', 'var(--pas-3)', 'var(--pas-4)'] };
  $$('.schema .sequenceur').forEach(g => {
    const x0 = +g.dataset.x, y0 = +g.dataset.y, l = +g.dataset.l, e = +g.dataset.e, h = +g.dataset.h || 12;
    const motif = g.dataset.motif || '';
    const palette = COULEURS[g.dataset.couleurs] || COULEURS.creme;
    for (let k = 0; k < 16; k++) {
      const x = x0 + k * (l + e), cx = x + l / 2;
      const touche = svgEl('rect', { class: 'touche-pas', x, y: y0 + 7, width: l, height: h, rx: 1.5 });
      touche.style.setProperty('--c', palette.length > 1 ? palette[Math.floor(k / 4)] : palette[0]);
      const curseur = svgEl('circle', { class: 'curseur', cx, cy: y0 + 2, r: 2.3 });
      curseur.style.animationDelay = (k * 0.125) + 's';
      g.append(touche, svgEl('circle', { class: 'diode' + (motif[k] === 'x' ? ' prog' : ''), cx, cy: y0 + 2, r: 1.9 }), curseur);
    }
    g.setAttribute('aria-hidden', 'true');
  });
})();
