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
  const COURRIEL = ['contact', 'drjohnmusiqueoptimiste.fr'].join('@');
  $$('[data-courriel]').forEach(a => {
    a.href = 'mailto:' + COURRIEL + (a.dataset.sujet ? '?subject=' + encodeURIComponent(a.dataset.sujet) : '');
    if (a.dataset.courriel === 'texte') a.textContent = COURRIEL;
  });
  const copier = $('#copier');
  if (copier) {
    copier.addEventListener('click', async () => {
      const etiquette = $('span', copier);
      try { await navigator.clipboard.writeText(COURRIEL); }
      catch (e) {      // le navigateur refuse : l'adresse est sélectionnée, et copiée à l'ancienne ; à défaut, elle reste prête à copier
        getSelection().selectAllChildren($('.courriel'));
        if (!document.execCommand('copy')) return;
      }
      copier.classList.add('allumee');
      etiquette.textContent = 'Copié';
      volee(copier);
      setTimeout(() => { copier.classList.remove('allumee'); etiquette.textContent = 'Copier'; }, 1800);
    });
  }

  /* ---------- les concerts : les dates passées s'estompent ---------- */
  const maintenant = new Date();
  $$('.dates tr[data-date]').forEach(tr => {
    if (new Date(tr.dataset.date + 'T23:59:59') < maintenant) tr.classList.add('passe');
  });

  /* ---------- le menu : la diode de la section en cours ---------- */
  const liens = $$('.clavier-nav a'), sections = $$('main section[id]');
  if ('IntersectionObserver' in window && sections.length) {
    // La section qui passe au milieu de l'écran ; tout en bas de la page, la dernière, même quand elle est trop courte
    // pour monter jusqu'au milieu (le booking, sur un grand écran).
    let auMilieu = null, enBas = false;
    const toutEnBas = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    const allumer = () => {
      enBas = toutEnBas();
      const s = enBas ? sections[sections.length - 1] : auMilieu;
      if (!s) return;
      const lien = liens.find(a => a.getAttribute('href') === '#' + s.id);
      liens.forEach(a => a.classList.toggle('ici', a === lien));
      chatSurTouche(lien);   // le chat du menu suit la diode
    };
    const io = new IntersectionObserver(entrees => {
      for (const en of entrees) if (en.isIntersecting) auMilieu = en.target;
      allumer();
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => io.observe(s));
    addEventListener('scroll', () => { if (toutEnBas() !== enBas) allumer(); }, { passive: true });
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
  // Elle suit le thème de l'appareil (clair = dent de scie, sombre = carrée). L'interrupteur la change pour la visite
  // en cours : le choix est gardé le temps de l'onglet (sessionStorage), et oublié s'il revient au thème de l'appareil.
  const appareilSombre = matchMedia('(prefers-color-scheme: dark)');
  function choixDeLaVisite() {
    try { return sessionStorage.getItem('drjohn-onde'); } catch (e) { return null; /* navigation privée */ }
  }
  function poserOnde(carre, memoriser) {
    racine.dataset.onde = carre ? 'carre' : 'scie';
    $$('.inter').forEach(b => b.setAttribute('aria-pressed', String(carre)));
    $$('.mode-onde').forEach(s => { s.textContent = 'Waveform : ' + (carre ? 'carrée' : 'dent de scie'); });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = carre ? '#1a1a1c' : '#cfccc4';
    if (memoriser) {
      try {
        if (carre === appareilSombre.matches) sessionStorage.removeItem('drjohn-onde');
        else sessionStorage.setItem('drjohn-onde', carre ? 'carre' : 'scie');
      } catch (e) { /* navigation privée */ }
    }
  }
  function changerDeMode(carre, memoriser) {
    poserOnde(carre, memoriser);
    if (!document.hidden) { vhs(); sauter(); glitch(); }   // la machine change de mode : la bande VHS passe, le chat saute, le nom glitche
  }
  $$('.inter').forEach(b => b.addEventListener('click', () => changerDeMode(racine.dataset.onde !== 'carre', true)));
  poserOnde(racine.dataset.onde === 'carre', false);
  // L'appareil passe en clair ou en sombre (le soir, par exemple) : la machine suit, sauf si on a choisi avec l'interrupteur.
  if (appareilSombre.addEventListener) appareilSombre.addEventListener('change', e => {
    if (choixDeLaVisite() || racine.classList.contains('impression-fiche')) return;
    if (e.matches !== (racine.dataset.onde === 'carre')) changerDeMode(e.matches, false);
  });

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
  const chat = $('.tete .chat');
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
  let brouillage = null;   // un seul à la fois : sinon le second prendrait les lettres brouillées pour les vraies
  function brouiller() {
    const sur = $('.surtitre'), lettres = $$('.surtitre span');
    if (!sur || !lettres.length || calme()) return Promise.resolve();
    if (brouillage) return brouillage;
    const vraies = lettres.map(s => s.textContent);
    sur.style.height = sur.offsetHeight + 'px';   // la ligne ne bouge pas pendant que les lettres défilent
    lettres.forEach(s => { s.style.width = s.getBoundingClientRect().width + 'px'; s.style.textAlign = 'center'; });
    const t0 = performance.now();
    return brouillage = new Promise(fini => {
      const pas = () => {
        const t = performance.now() - t0;
        let reste = false;
        lettres.forEach((s, i) => {
          if (t < 160 + i * 30) { s.textContent = parmi(BROUILLE); reste = true; } else s.textContent = vraies[i];
        });
        if (reste) { setTimeout(pas, 50); return; }
        lettres.forEach(s => { s.style.width = ''; s.style.textAlign = ''; });
        sur.style.height = '';
        brouillage = null;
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

  // La bande de la cassette VHS qui déraille, du haut vers le bas, une seule fois ; au plus une par seconde,
  // même si on bascule l'interrupteur très vite.
  let derniereVhs = -1000;
  function vhs() {
    if (calme() || performance.now() - derniereVhs < 1000) return;
    derniereVhs = performance.now();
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
    // les cœurs sont posés sur l'écran (position fixe) : ceux qui s'envolent au-delà du bord n'élargissent pas la page
    const r = el.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2;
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

  // Le chat du menu : il se pose sur la touche de la section où l'on est, et bondit de l'une à l'autre quand on défile.
  const menu = $('.clavier-nav');
  const chatMenu = menu && chat ? chat.cloneNode(true) : null;
  let toucheDuChat = null;
  if (chatMenu) { chatMenu.classList.add('chat-touche'); menu.append(chatMenu); }
  function surLaTouche(lien) {   // debout sur la touche (le ::after du lien), au milieu
    const m = menu.getBoundingClientRect(), l = lien.getBoundingClientRect();
    const h = parseFloat(getComputedStyle(lien, '::after').height) * 0.92, w = h * 75 / 106;
    return { x: l.left - m.left + l.width / 2 - w * 0.57, y: l.bottom - m.top - h - 2, w, h };
  }
  function poserChatMenu(p) {
    Object.assign(chatMenu.style, { width: p.w + 'px', height: p.h + 'px', translate: `${p.x}px ${p.y}px` });
  }
  function chatSurTouche(lien) {
    if (!chatMenu || !lien || lien === toucheDuChat) return;
    const b = surLaTouche(lien);
    // Il part de là où on le voit, même en plein bond : après un clic dans le menu, les sections défilent vite.
    const cs = toucheDuChat && !calme() ? getComputedStyle(chatMenu) : null;
    const depart = cs && cs.translate !== 'none' ? cs.translate : null;
    const envol = cs && cs.transform !== 'none' ? cs.transform : 'scale(1.08, .9)';
    chatMenu.getAnimations().forEach(x => x.cancel());
    poserChatMenu(b);
    chatMenu.classList.add('pose');
    toucheDuChat = lien;
    if (!depart) return;
    const duree = 380 + Math.min(260, Math.abs(b.x - parseFloat(depart)) * 0.5);
    chatMenu.animate([{ translate: depart }, { translate: `${b.x}px ${b.y}px` }], { duration: duree, easing: 'ease-in-out' });
    chatMenu.animate([
      { transform: envol, easing: 'cubic-bezier(.3, .7, .6, 1)' },
      { transform: `translateY(${-b.h * 0.45}px) scale(.95, 1.06)`, offset: 0.45, easing: 'cubic-bezier(.5, 0, .8, .4)' },
      { transform: 'scale(1.1, .88)', offset: 0.88 },
      { transform: 'none' },
    ], { duration: duree });
  }
  const recaler = () => { if (toucheDuChat) poserChatMenu(surLaTouche(toucheDuChat)); };
  addEventListener('resize', recaler);
  if (document.fonts) document.fonts.ready.then(recaler);

  // Le chat du schéma : il saute de pas en pas sur le séquenceur de la TR-6S, sur la lumière, à chaque temps (120 BPM) ;
  // au bout de la mesure, il revient d'un grand bond au premier pas. Il part en même temps que la lumière.
  const seq = $('.schema .sequenceur[data-couleurs="808"]'), schema = $('.schema');
  if (seq && schema && chat) {
    const x0 = +seq.dataset.x, l = +seq.dataset.l, e = +seq.dataset.e, y0 = +seq.dataset.y;
    const s = 20 / 106, X = k => x0 + k * (l + e) + l / 2 - 12 * s, Y = y0 - 0.8;   // les pattes avant sur la diode
    const corps = svgEl('g', { class: 'chat chat-pas' }), saut = svgEl('g'), dessin = svgEl('g', { transform: `scale(${s})` });
    dessin.innerHTML = chat.innerHTML;
    saut.append(dessin); corps.append(saut); schema.append(corps);
    corps.style.transform = `translate(${X(0)}px, ${Y}px)`;
    const pas = [], bonds = [];
    [[0, 9], [4, 9], [8, 9], [12, 16]].forEach(([k, haut], i) => {
      const b = i / 4;   // il se pose sur le temps, quand la lumière arrive, et repart 200 ms plus tard
      pas.push({ offset: b, transform: `translate(${X(k)}px, ${Y}px)` }, { offset: b + 0.1, transform: `translate(${X(k)}px, ${Y}px)` });
      bonds.push(
        { offset: b, transform: 'scale(1.12, .86)' },
        { offset: b + 0.03, transform: 'none' },
        { offset: b + 0.08, transform: 'scale(1.08, .9)' },
        { offset: b + 0.1, transform: 'scale(.95, 1.06)', easing: 'cubic-bezier(.3, .7, .6, 1)' },
        { offset: b + 0.175, transform: `translateY(${-haut}px)`, easing: 'cubic-bezier(.5, 0, .8, .4)' });
    });
    pas.push({ offset: 1, transform: `translate(${X(0)}px, ${Y}px)` });
    bonds.push({ offset: 1, transform: 'scale(1.12, .86)' });
    let enMarche = [];
    const lancerChat = () => {
      enMarche.forEach(a => a.cancel()); enMarche = [];
      if (calme()) return;   // le mouvement réduit, même en cours de visite : le chat attend sur le premier pas
      enMarche = [corps.animate(pas, { duration: 2000, iterations: Infinity }), saut.animate(bonds, { duration: 2000, iterations: Infinity })];
      // calé sur la lumière du premier pas (une animation CSS, qui repart quand le mouvement revient)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const lumiere = seq.querySelector('.curseur'), a = lumiere && lumiere.getAnimations ? lumiere.getAnimations()[0] : null;
        if (a && a.startTime !== null) enMarche.forEach(x => { x.startTime = a.startTime; });
      }));
    };
    lancerChat();
    const mouvementReduit = matchMedia('(prefers-reduced-motion: reduce)');
    if (mouvementReduit.addEventListener) mouvementReduit.addEventListener('change', lancerChat);
  }

  // À côté du nom de chaque machine, une rangée de petits carrés pâles (huit pour la console, comme ses huit voies).
  // De temps en temps, une rangée glitche : quelques carrés passent en magenta, cyan ou jaune et se décalent, un instant.
  const rangees = $$('.schema .pixels');
  rangees.forEach(g => {
    const n = +g.dataset.n || 4, cote = 4, ecart = 2.5, large = n * cote + (n - 1) * ecart;
    const x0 = +g.dataset.x - (g.dataset.ancre === 'fin' ? large : 0), y0 = +g.dataset.y - cote / 2;
    for (let k = 0; k < n; k++) g.append(svgEl('rect', { x: x0 + k * (cote + ecart), y: y0, width: cote, height: cote, rx: 0.6 }));
    g.setAttribute('aria-hidden', 'true');
  });
  let schemaVisible = false;
  if (schema && 'IntersectionObserver' in window) new IntersectionObserver(([en]) => { schemaVisible = en.isIntersecting; }).observe(schema);
  function glitchCarres() {
    setTimeout(glitchCarres, hasard(1800, 4200));   // une rangée à la fois, jamais plus de deux éclairs par glitch
    if (!rangees.length || !schemaVisible || document.hidden || calme()) return;
    const carres = [...parmi(rangees).children];
    const repos = { fill: getComputedStyle(carres[0]).fill, opacity: getComputedStyle(carres[0]).opacity, transform: 'none' };
    carres.forEach(c => {
      if (Math.random() < 0.4) return;   // pas tous à la fois
      const d = hasard(1, 2.5) * parmi([-1, 1]);
      c.animate([
        { fill: parmi(GLITCH), opacity: 1, transform: `translateX(${d.toFixed(1)}px)`, easing: 'steps(1, end)' },
        { fill: parmi(GLITCH), opacity: 0.9, transform: `translateX(${(-d / 2).toFixed(1)}px)`, easing: 'steps(1, end)', offset: 0.5 },
        repos,
      ], { duration: hasard(180, 300) });
    });
  }
  setTimeout(glitchCarres, 2500);

  // Les dates des concerts en panneau à volets : en arrivant aux concerts, les chiffres défilent comme sur un tableau
  // de gare, puis se figent, de gauche à droite. Pendant ce temps, les lecteurs d'écran lisent la vraie date.
  const dates = $('.dates'), quand = $$('.dates .quand');
  function volets(td, retard) {
    const texte = td.textContent, vrai = document.createElement('span'), vue = document.createElement('span');
    vrai.className = 'invisible';
    vrai.textContent = texte;
    vue.setAttribute('aria-hidden', 'true');
    const chiffres = [];
    for (const ch of texte) {
      const c = document.createElement('span');
      c.textContent = ch;
      if (/\d/.test(ch)) { c.className = 'volet'; chiffres.push([c, ch]); }
      vue.append(c);
    }
    td.replaceChildren(vrai, vue);
    let restent = chiffres.length;
    chiffres.forEach(([c, ch], i) => {
      const fin = performance.now() + retard + 420 + i * 75;
      const tourne = () => {
        if (performance.now() >= fin) {
          c.textContent = ch;
          c.classList.remove('tourne');
          if (--restent === 0) td.textContent = texte;   // la date redevient un simple texte
          return;
        }
        c.textContent = String(Math.floor(Math.random() * 10));
        c.classList.add('tourne');
        c.animate([{ transform: 'rotateX(75deg)', opacity: 0.5 }, { transform: 'none', opacity: 1 }], { duration: 65 });
        setTimeout(tourne, 70);
      };
      setTimeout(tourne, retard);
    });
  }
  if (dates && quand.length && 'IntersectionObserver' in window && !calme()) {
    const io3 = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io3.disconnect();
      if (calme()) return;   // le mouvement a été réduit entre-temps : les dates restent telles quelles
      quand.forEach((td, j) => volets(td, j * 140));
    }, { threshold: 0.35 });
    io3.observe(dates);
  }

  // Le secret « miaou » : on tape « miaou » au clavier, ou on touche trois fois de suite le chat du haut.
  // Les yeux de tous les chats deviennent des cœurs, DR.JOHN glitche, la bande VHS passe et il pleut des cœurs,
  // comme sur l'écran de fin de la projection. Sans animation, seuls les yeux des chats changent.
  let miaouJusqua = 0;
  function miaou() {
    const t = performance.now();
    if (t < miaouJusqua) return;
    miaouJusqua = t + 4200;
    racine.classList.add('miaou');
    setTimeout(() => racine.classList.remove('miaou'), 4200);
    if (calme()) return;
    sauter(); vhs(); brouiller(); glitch();
    setTimeout(glitch, 1100); setTimeout(glitch, 2200);   // trois glitchs, à plus d'une seconde d'écart
    pluieDeCoeurs();
  }
  function coeurDePluie(classe) {
    const c = svgEl('svg', { viewBox: '0 0 24 24', class: 'coeur-vol coeur-pluie' + (classe ? ' ' + classe : ''), 'aria-hidden': 'true' });
    document.body.append(c);
    return c;
  }
  function pluieDeCoeurs() {
    const L = innerWidth, H = innerHeight, couleurs = [...ROSES, ...GLITCH];
    // une averse qui tombe en se balançant
    const n = Math.round(Math.min(44, 14 + L / 32));
    for (let k = 0; k < n; k++) {
      const c = coeurDePluie();
      c.append(svgEl('path', { d: COEUR }));
      c.style.fill = parmi(couleurs);
      c.style.left = hasard(0, L).toFixed(0) + 'px';
      c.style.top = '-24px';
      const taille = hasard(0.5, 1.3).toFixed(2), large = hasard(12, 34), ph = hasard(0, 6.3), sens = parmi([-1, 1]);
      const images = [];
      for (let i = 0; i <= 6; i++) {
        const a = ph + i * 1.25;
        images.push({ transform: `translate(${(Math.sin(a) * large).toFixed(1)}px, ${((H + 70) * i / 6).toFixed(0)}px) rotate(${(Math.sin(a) * 28 * sens).toFixed(0)}deg) scale(${taille})` });
      }
      c.animate(images, { duration: hasard(2000, 3400), delay: hasard(0, 1300), fill: 'backwards' }).onfinish = () => c.remove();
    }
    // et trois grands cœurs qui montent en battant ; deux se dédoublent en magenta et en cyan
    for (let k = 0; k < 3; k++) {
      const c = coeurDePluie('grand');
      if (k < 2) GLITCH.slice(0, 2).forEach((g, i) => {
        const p = svgEl('path', { d: COEUR, transform: `translate(${i ? -1.2 : 1.2} 0)` });
        p.style.fill = g;
        p.style.opacity = 0.6;
        c.append(p);
      });
      const p = svgEl('path', { d: COEUR });
      p.style.fill = parmi(['#ff4f8b', 'var(--pas-1)', 'var(--lilas)']);
      c.append(p);
      c.style.left = (L * (0.18 + k * 0.32) + hasard(-30, 30)).toFixed(0) + 'px';
      c.style.top = (H + 40) + 'px';
      const monte = H * hasard(0.55, 0.75);
      c.animate([
        { transform: 'none', opacity: 0 },
        { transform: `translateY(${-monte * 0.25}px) scale(1.08)`, opacity: 1, offset: 0.2 },
        { transform: `translateY(${-monte * 0.5}px)`, opacity: 1, offset: 0.45 },
        { transform: `translateY(${-monte * 0.75}px) scale(1.08)`, opacity: 0.7, offset: 0.7 },
        { transform: `translateY(${-monte}px)`, opacity: 0 },
      ], { duration: hasard(2600, 3200), delay: 250 + k * 380, fill: 'backwards' }).onfinish = () => c.remove();
    }
  }
  let frappe = '';
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    frappe = (frappe + e.key.toLowerCase()).slice(-5);
    if (frappe === 'miaou') { frappe = ''; miaou(); }
  });
  // Chaque toucher le fait plier sur ses pattes, sur place (il reste sous le doigt) ; au troisième, c'est le secret.
  let touches = [];
  if (chat) chat.addEventListener('click', () => {
    const t = performance.now();
    touches = touches.filter(x => t - x < 1600).concat(t);
    if (touches.length >= 3) { touches = []; miaou(); return; }
    if (!calme()) chat.animate([
      { transform: 'none' }, { transform: 'scale(1.1, .86)', offset: 0.35 }, { transform: 'scale(.97, 1.03)', offset: 0.7 }, { transform: 'none' },
    ], { duration: 280, easing: 'ease-out' });
  });
})();
