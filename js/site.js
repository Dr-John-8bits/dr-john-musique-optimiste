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
        volee(copier);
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
  $$('.inter').forEach(b => b.addEventListener('click', () => {
    poserOnde(racine.dataset.onde !== 'carre', true);
    vhs(); sauter(); glitch();   // la machine change de mode : la bande VHS passe, le chat saute, le nom glitche
  }));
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

  /* ---------- la fête : ce qui vient de la projection ---------- */
  // Le soleil, la nuit, le chat, les glitchs, les autocollants et les cœurs. Rien ne bouge si l'appareil demande
  // moins d'animations, et les glitchs restent courts et rares : jamais plus de trois éclairs par seconde.
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const parmi = t => t[Math.floor(Math.random() * t.length)];
  const hasard = (a, b) => a + Math.random() * (b - a);
  const GLITCH = ['#ff2bd6', '#00e5ff', '#ffe600'];   // magenta, cyan, jaune, comme dans la projection
  const nuit = () => racine.dataset.onde === 'carre';
  const tete = $('.tete');
  let teteVisible = true;
  if (tete && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { teteVisible = en.isIntersecting; }).observe(tete);
  }

  // Le ciel de nuit : des étoiles placées une fois pour toutes (en % du ciel, depuis l'horizon), plus rares derrière le nom.
  const etoiles = $('.etoiles');
  if (etoiles) {
    for (let k = 0; k < 80; k++) {
      const x = hasard(1, 99), y = hasard(3, 62);
      if (Math.abs(x - 50) < 26 && y < 24 && Math.random() < 0.85) continue;
      const e = document.createElement('i');
      if (k % 9 === 0) e.className = 'grande';
      e.style.left = x.toFixed(2) + '%';
      e.style.bottom = y.toFixed(2) + '%';
      e.style.setProperty('--t', hasard(1.6, 4.2).toFixed(2) + 's');
      e.style.setProperty('--d', (-hasard(0, 4)).toFixed(2) + 's');
      etoiles.append(e);
    }
  }
  // Et de temps en temps, une étoile filante.
  const ciel = $('.ciel');
  function filante() {
    setTimeout(filante, hasard(5000, 12000));
    if (!ciel || !nuit() || !teteVisible || document.hidden || calme()) return;
    const f = document.createElement('i');
    f.className = 'filante';
    f.style.left = hasard(6, 60).toFixed(1) + '%';
    f.style.bottom = hasard(24, 46).toFixed(1) + '%';
    ciel.append(f);
    const dx = hasard(180, 300);
    f.animate([
      { translate: '0 0', opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { translate: `${dx}px ${dx * 0.32}px`, opacity: 0 },
    ], { duration: hasard(700, 1000), easing: 'cubic-bezier(.3, .1, .6, 1)' }).onfinish = () => f.remove();
  }
  if (ciel) setTimeout(filante, 2500);

  // Le chat saute quand on bascule l'onde.
  const chat = $('.chat');
  function sauter() {
    if (!chat || calme()) return;
    chat.animate([
      { transform: 'none' },
      { transform: 'scale(1.08, .88)', offset: 0.18 },
      { transform: 'translateY(-55%) scale(.94, 1.06)', offset: 0.5 },
      { transform: 'scale(1.1, .86)', offset: 0.82 },
      { transform: 'none' },
    ], { duration: 560, easing: 'ease-in-out' });
  }

  // À l'ouverture, les lettres de « Musique optimiste by » défilent puis se posent, de gauche à droite,
  // comme les phrases de la projection.
  const BROUILLE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*'];
  function brouiller() {
    const sur = $('.surtitre'), lettres = $$('.surtitre span');
    if (!sur || !lettres.length || calme()) return Promise.resolve();
    const vraies = lettres.map(s => s.textContent);
    sur.style.height = sur.offsetHeight + 'px';   // la ligne ne bouge pas pendant que les lettres défilent
    lettres.forEach(s => { s.style.width = s.getBoundingClientRect().width + 'px'; s.style.textAlign = 'center'; });
    const t0 = performance.now();
    return new Promise(fini => {
      const pas = () => {
        const t = performance.now() - t0;
        let reste = false;
        lettres.forEach((s, i) => {
          if (t < 160 + i * 30) { s.textContent = parmi(BROUILLE); reste = true; } else s.textContent = vraies[i];
        });
        if (reste) { setTimeout(pas, 50); return; }
        lettres.forEach(s => { s.style.width = ''; s.style.textAlign = ''; });
        sur.style.height = '';
        fini();
      };
      pas();
    });
  }

  // DR.JOHN se dédouble en magenta et en cyan, avec une bande qui glisse, le temps d'un clin d'œil (380 ms).
  const nom = $('.nom');
  let dernierGlitch = -1e9;
  function glitch() {
    // au plus un glitch par seconde, même si on bascule l'interrupteur très vite
    if (!nom || calme() || performance.now() - dernierGlitch < 1000) return;
    dernierGlitch = performance.now();
    const texte = nom.innerHTML;   // le nom seul, avant d'y ajouter les calques
    const calque = (couleur, z) => {
      const c = document.createElement('span');
      c.className = 'calque';
      c.setAttribute('aria-hidden', 'true');
      c.innerHTML = texte;
      c.style.color = couleur;
      c.style.zIndex = z;
      nom.append(c);
      return c;
    };
    const magenta = calque(GLITCH[0], -1), cyan = calque(GLITCH[1], -1), bande = calque('', 1);
    const saccade = (el, images) => el.animate(images.map(i => ({ easing: 'steps(1, end)', ...i })), { duration: 380 });
    saccade(nom, [{ transform: 'translateX(.012em)' }, { transform: 'translateX(-.025em)' }, { transform: 'none' }, { transform: 'translateX(.02em)' }, { transform: 'none' }]);
    saccade(magenta, [{ transform: 'translateX(-.05em)' }, { transform: 'translateX(-.03em)' }, { transform: 'translateX(.035em)' }, { transform: 'translateX(-.02em)' }, { opacity: 0 }]);
    saccade(cyan, [{ transform: 'translateX(.05em)' }, { transform: 'translateX(.04em)' }, { transform: 'translateX(-.03em)' }, { transform: 'translateX(.02em)' }, { opacity: 0 }]);
    saccade(bande, [
      { opacity: 0 },
      { opacity: 1, transform: 'translateX(.09em)', clipPath: 'inset(30% 0 53% 0)' },
      { opacity: 0 },
      { opacity: 1, transform: 'translateX(-.07em)', clipPath: 'inset(62% 0 26% 0)' },
      { opacity: 0 },
    ]).onfinish = () => [magenta, cyan, bande].forEach(c => c.remove());
  }
  function glitchDeTempsEnTemps() {
    setTimeout(glitchDeTempsEnTemps, hasard(11000, 24000));
    if (teteVisible && !document.hidden) glitch();
  }
  brouiller().then(() => {
    setTimeout(glitch, 120);
    setTimeout(glitchDeTempsEnTemps, hasard(11000, 24000));
  });

  // La bande de la cassette VHS qui déraille, du haut vers le bas, une seule fois.
  function vhs() {
    if (calme()) return;
    const v = document.createElement('div');
    v.className = 'vhs';
    v.setAttribute('aria-hidden', 'true');
    v.innerHTML = '<i></i><i></i><i></i>';
    document.body.append(v);
    v.animate([{ transform: 'translateY(-30vh)' }, { transform: 'translateY(110vh)' }],
      { duration: 620, easing: 'cubic-bezier(.45, .05, .75, .5)' }).onfinish = () => v.remove();
  }

  // Les autocollants se collent, avec un rebond, quand ils arrivent à l'écran.
  const autocollants = $$('.autocollant');
  if ('IntersectionObserver' in window && !calme()) {
    const io2 = new IntersectionObserver(entrees => entrees.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('colle'); io2.unobserve(en.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    autocollants.forEach(a => io2.observe(a));
    // tout en bas de la page, ceux qui n'ont pas pu monter assez haut dans l'écran se collent aussi
    addEventListener('scroll', function fond() {
      if (innerHeight + scrollY < document.documentElement.scrollHeight - 4) return;
      autocollants.forEach(a => a.classList.add('colle'));
      removeEventListener('scroll', fond);
    }, { passive: true });
  } else autocollants.forEach(a => a.classList.add('colle'));

  // Une volée de cœurs, comme à la fin de la projection, quand on copie l'adresse du booking.
  const COEUR = 'M12 21C12 21 3 15.5 3 9.5 3 6.5 5.2 4.5 7.8 4.5 9.8 4.5 11.2 5.7 12 7.2 12.8 5.7 14.2 4.5 16.2 4.5 18.8 4.5 21 6.5 21 9.5 21 15.5 12 21 12 21Z';
  const ROSES = ['var(--pas-1)', 'var(--pas-2)', 'var(--pas-3)', 'var(--lilas)', '#ff4f8b'];
  function volee(el) {
    if (calme()) return;
    const r = el.getBoundingClientRect(), x0 = r.left + scrollX + r.width / 2, y0 = r.top + scrollY + r.height / 2;
    for (let k = 0; k < 14; k++) {
      const c = svgEl('svg', { viewBox: '0 0 24 24', class: 'coeur-vol', 'aria-hidden': 'true' });
      c.append(svgEl('path', { d: COEUR }));
      c.style.left = x0 + 'px';
      c.style.top = y0 + 'px';
      c.style.fill = parmi(ROSES);
      document.body.append(c);
      const taille = hasard(0.6, 1.4), a = hasard(-2.25, -0.9), d = hasard(60, 150);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      c.animate([
        { transform: `scale(${taille * 0.3})`, opacity: 1 },
        { transform: `translate(${x}px, ${y}px) scale(${taille}) rotate(${hasard(-30, 30)}deg)`, opacity: 1, offset: 0.7 },
        { transform: `translate(${x * 1.15}px, ${y * 1.15 - 24}px) scale(${taille}) rotate(${hasard(-30, 30)}deg)`, opacity: 0 },
      ], { duration: hasard(900, 1500), easing: 'cubic-bezier(.15, .7, .3, 1)' }).onfinish = () => c.remove();
    }
  }
})();
