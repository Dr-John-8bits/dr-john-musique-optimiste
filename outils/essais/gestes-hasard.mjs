// Des gestes au hasard, sur la fausse TR-6S qui parle comme la vraie (VraieTR6S) : patterns, chaînes, faders, filtre, step loops, voix coupées, câble qui
// bouge, morceaux enchaînés. Pendant ce temps, rien ne casse ; ensuite tout est remis en place, et l'image doit jouer comme si de rien n'était.
//   node gestes-hasard.mjs page.html graine [secondes] [dessin]        dessin : les images aussi, plus lent
//   DEPUIS=… node gestes-hasard.mjs page.html 1                        rejoue un concert raté, geste par geste (depuis : dans le compte rendu)
import { ouvrir, jouer, PROJET } from './page.mjs'; import { VraieTR6S } from './machine.mjs'; import { PATTERNS, KITS } from './patterns.mjs';
const source = process.argv[2] || PROJET + '/projection.html', g0 = +process.argv[3] || 1, DUREE = (+process.argv[4] || 14) * 1000, dessin = process.argv[5] === 'dessin', SEUL = +process.env.DEPUIS || 0; let s = SEUL || g0 * 104729 + 7;
const h = () => (s = (s * 48271) % 2147483647) / 2147483647, un = l => l[Math.floor(h() * l.length)], T = ['Encore', 'Amour', 'Tigre', 'Stop !', 'Vibrations', 'Rêves', 'Diable'], VOIX = ['BD', 'SD', 'LT', 'HC', 'CH', 'OH'];
const noms = b => Object.keys(PATTERNS).filter(n => +n[0] === b), fautes = new Map(); let concerts = 0, morceaux = 0, gestes = 0, secondes = 0; const t0 = Date.now();
while (SEUL ? !concerts : Date.now() - t0 < DUREE) {
  const depuis = s, usb = h() < 0.75, id = usb ? 'TR-6S' : 'UM-ONE', graine = Math.floor(h() * 1e6), p = await ouvrir({ source, midi: 'granted', ports: usb ? ['TR-6S', 'TR-6S CTRL'] : ['UM-ONE'], dessin, graine }), m = new VraieTR6S(p, { id, patterns: PATTERNS, kits: KITS, arret: !usb || h() < 0.8, gigue: un([0.3, 0.3, 1]), derive: 1 + (h() - 0.5) * 0.001, graine }), t6 = p.ev('TR6'), o = p.ev('o6'), journal = []; concerts++;
  const faute = (quoi, vu) => { if (!fautes.has(quoi)) fautes.set(quoi, { n: 0, ex: [] }); const f = fautes.get(quoi); f.n++; if (SEUL) console.log('  !!! ' + quoi + ' : ' + vu); if (f.ex.length < 2) f.ex.push({ vu: String(vu), t: (p.T / 1000).toFixed(1), depuis, journal: journal.slice(-9).join(' ; ') }); };
  const dire = x => { gestes++; journal.push(x); if (SEUL) console.log(`${(p.T / 1000).toFixed(1).padStart(7)}  ${m.marche ? 'mes ' + (m.n / 96).toFixed(2) + ' ' + m.nom : 'arrêt'}  ${x}   | ${p.ecran} ${p.titre} gel ${p.S.gel ? p.S.gel.quoi || 'oui' : 'non'} vide ${t6.vide} caisse ${t6.caisse} boucle ${t6.boucle ? t6.boucle.n : '-'} pos ${p.S.pos.toFixed(1)}`); };
  let sansPad = 0, mene = false, coupe = false; const ips = dessin ? 12 : 30, joue = (sec, voir = null, f = ips) => { secondes += sec; jouer(p, m, sec, { ips: f, voir: () => {      // à chaque image
    if (!Number.isFinite(p.S.pos + p.S.temps + t6.son + t6.lumiere + t6.aigus + p.S.kick)) faute('un nombre qui n\'en est pas un', [p.S.pos, p.S.temps, t6.son, t6.lumiere, t6.aigus, p.S.kick]);
    if (m.boucle !== null || !m.marche || !mene) sansPad = m.n; else if (t6.boucle && m.n - sansPad > 200) { faute('un step loop que personne ne joue', t6.boucle.n + ' fois, ' + m.nom + ', coupées ' + [...m.coupees].map(v => VOIX[v])); sansPad = 1e9; }
    if (voir) voir(p); } }); };
  const mesures = (n, voir, f) => { const fin = 96 * (Math.floor(Math.max(0, m.n - 1) / 96) + n) + 1; let k = 0; while (m.n < fin && k++ < 9e3) joue(1 / (f || ips), voir, f); };
  const phase = () => { const d = p.S.pos - m.vraie(p.T) / 6 - 35 / m.periode() / 6; return d - 16 * Math.round(d / 16); }, glisse = (f, de, a, sec) => { const n = Math.max(1, Math.round(sec * 12)); for (let k = 0; k <= n; k++) { f(Math.round(de + (a - de) * k / n)); joue(sec / n); } };
  const faders = [110, 110, 110, 110, 110, 110]; let molette = 64; const fader = (v, x) => { faders[v] = x; m.fader(v, x); };
  joue(1 + h() * 3);
  for (let k = 0, n = 2 + Math.floor(h() * 4); k < n; k++) {
    let b = 1 + Math.floor(h() * 7), force = false, change = 0; morceaux++; journal.length = 0; m.choisirPattern(un(noms(b))); joue(h() * 1.5);
    if (h() < 0.2) { for (let v = 0; v < 6; v++) fader(v, 0); dire('les faders à zéro'); }
    if (h() < 0.3) { m.effet(h() < 0.8); m.filtre(molette = 0); dire('le filtre fermé'); }
    m.start(); mene = true; dire(`START ${m.nom}`); joue(0.4); if (p.titre !== T[b - 1]) faute('le titre au START', p.titre + ' au lieu de ' + T[b - 1]);
    for (let g = 0, N = 3 + Math.floor(h() * 14); g < N; g++) {
      const x = h();
      if (x < 0.2) { m.choisirPattern(un(noms(b))); dire('pattern ' + m.chaine[0]); }
      else if (x < 0.34) { const l = noms(b), q = Array.from({ length: 2 + Math.floor(h() * 7) }, () => un(l)); m.enchainer(q); dire('chaîne ' + q.join(' ')); }
      else if (x < 0.46) { const v = Math.floor(h() * 6), a = un([0, 0, 30, 70, 127]), d = h() * 3; dire(`fader ${VOIX[v]} ${faders[v]} → ${a} en ${d.toFixed(1)} s`); const de = faders[v]; glisse(y => fader(v, y), de, a, d); }
      else if (x < 0.5) { const a = un([0, 110]); for (let v = 0; v < 6; v++) fader(v, a); dire('tous les faders à ' + a); }
      else if (x < 0.62) { const a = un([0, 0, 20, 64, 64, 90, 127]), d = h() * 4, de = molette; if (h() < 0.7) m.effet(true); dire(`filtre ${de} → ${a} en ${d.toFixed(1)} s`); glisse(y => m.filtre(molette = y), de, a, d); }
      else if (x < 0.74) { const v = Math.floor(h() * 6), oui = !m.coupees.has(v); m.couper(v, oui); dire((oui ? 'coupe ' : 'rend ') + VOIX[v]); }
      else if (x < 0.78) { for (let v = 0; v < 6; v++) m.couper(v); dire('coupe tout'); joue(h() * 4); m.coupees.clear(); dire('rend tout'); }
      else if (x < 0.9) { for (let r = 1 + Math.floor(h() * 3); r > 0; r--) { m.pad(Math.floor(h() * 16)); dire('step loop, pas ' + m.boucle); joue(0.1 + h() * 3); } m.pad(null); dire('step loop lâché'); }
      else if (x < 0.93) { m.start(); change = m.n; dire('SHIFT + START'); }
      else if (x < 0.96) { p.debrancher(id); coupe = true; dire('câble'); joue(0.2 + h() * 3); p.entrees.get(id).state = 'connected'; p.acces.onstatechange && p.acces.onstatechange({ port: p.entrees.get(id) }); dire('câble remis'); }
      else if (x < 0.98) { b = 1 + Math.floor(h() * 7); m.choisirPattern(un(noms(b))); dire('sans STOP, ' + m.chaine[0]); }
      else { const t = un(['7', '7', '2', 'ArrowRight', 'a', '9', '0']); p.touche(t, /\d/.test(t) ? 'Digit' + t : t); force = true; dire('touche ' + t); }
      joue(h() * h() * 5);
    }
    // tout est remis en place : quatre mesures plus tard, l'image joue comme si de rien n'était
    m.pad(null); m.coupees.clear(); for (let v = 0; v < 6; v++) fader(v, 110); m.choisirPattern(`${b}-01`); dire('tout remis en place'); mesures(5);
    if (!coupe && Math.abs(t6.lumiere - 1 - Math.min(0, m.filtreEntendu)) + Math.abs(t6.aigus - Math.max(0, m.filtreEntendu)) > 0.02) faute('le filtre : l\'image n\'est pas comme la machine', `${m.nom}, kit ${m.kit} : ${m.filtreEntendu.toFixed(2)}, à l'écran ${t6.lumiere.toFixed(2)} et ${t6.aigus.toFixed(2)}`); m.effet(true); m.filtre(molette = 64); joue(1);
    if (p.titre !== T[b - 1]) faute('le titre, tout remis en place', p.titre + ' au lieu de ' + T[b - 1]);
    if (Math.abs(phase()) > 0.6) faute('sur le temps, tout remis en place', phase().toFixed(2));
    if ((t6.numero !== 1 || t6.banque !== b) && !(coupe && t6.pattern === null)) faute('le pattern, tout remis en place', t6.banque + '-' + t6.numero + ' au lieu de ' + m.nom);
    const reste = Object.entries({ gel: p.ecran === 'jeu' && p.S.gel && (p.S.gel.quoi || 'oui'), vide: t6.vide, 'sans grosse caisse': !t6.caisse, 'step loop': !!t6.boucle, retard: p.ev('retardVue') > 0.01, 'filtre fermé': t6.lumiere < 0.99 || t6.aigus > 0.01, silence: t6.son < 0.97, 'une voix crue coupée': o.absente.some((x, v) => x && m.jeu[VOIX[v]]) }).filter(x => x[1]).map(([k, v]) => (v === true ? k : k + ' ' + v));
    if (reste.length) faute('tout remis en place, il reste : ' + reste.join(', '), `${p.ecran}, ${m.nom}`);
    // la grosse caisse : l'image bat à chacun de ses coups, et pas ailleurs
    const vus = new Set(); let avant = p.S.kick, de = Math.floor(m.n / 6); mesures(3, q => { if (q.S.kick > avant + 0.05) vus.add(Math.floor(q.S.pos + 0.2) - Math.round((q.S.pos - m.vraie(q.T) / 6) / 16) * 16); avant = q.S.kick; }, 60);
    const a = Math.floor(m.n / 6), faux = [], il = []; for (let q = de + 2; q < a - 2; q++) { const joueLa = PATTERNS[m.nom].BD[q % 16] === 'x', vu = vus.has(q); if (joueLa && !vu && !vus.has(q - 1) && !vus.has(q + 1)) il.push(q % 16); if (vu && !joueLa && PATTERNS[m.nom].BD[(q + 1) % 16] !== 'x' && PATTERNS[m.nom].BD[(q + 15) % 16] !== 'x') faux.push(q % 16); }
    if (il.length || faux.length) faute('la grosse caisse, tout remis en place', `${m.nom} : sans battement ${il}, en trop ${faux}`);
    // et les scènes tournent
    if (h() < 0.4 && !force && p.S.auto) { const vues = new Set(); mesures(46, q => vues.add(q.ecran), dessin ? 6 : 8); if (vues.size < 2) faute('la même scène pendant 46 mesures', [...vues] + ' ' + m.nom); }
    if (h() < 0.6) { const a = un([0, 127]); glisse(y => m.filtre(molette = y), 64, a, h() * 3); joue(h() * 6); dire('le filtre à ' + a + ' pour finir'); }
    m.stop(); mene = false; dire('STOP'); joue(0.3); if (!['facade', 'fin', 'carte'].includes(p.ecran) && !p.ev('apresStop()')) faute('après le STOP', p.ecran); if (h() < 0.6) { joue(6); if (!['facade', 'fin', 'carte'].includes(p.ecran)) faute('six secondes après le STOP', p.ecran); }
    m.filtre(molette = 64); joue(h() * 3);
  }
  if (p.erreurs.length) faute('erreur dans la page', p.erreurs[0]);
}
console.log(JSON.stringify({ concerts, morceaux, gestes, heures: +(secondes / 3600).toFixed(2), fautes: [...fautes].map(([k, v]) => ({ quoi: k, ...v })) }));
