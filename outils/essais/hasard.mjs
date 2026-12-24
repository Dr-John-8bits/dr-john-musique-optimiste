// Des concerts au hasard, avec un musicien qui se trompe et un câble qui bouge, et ce qui doit toujours être vrai.
//   node hasard.mjs page.html graine [secondes] [dessin]        dessin : les images aussi, plus lent
//   DEPUIS=… node hasard.mjs page.html 1                        rejoue un concert raté, pas à pas (depuis : dans le compte rendu)
import { ouvrir, TR6S, jouer, PROJET } from './page.mjs';
const source = process.argv[2] || PROJET + '/projection.html', g0 = +process.argv[3] || 1, DUREE = (+process.argv[4] || 14) * 1000, dessin = process.argv[5] === 'dessin'; const SEUL = +process.env.DEPUIS || 0; let s = SEUL || g0 * 104729 + 7; const h = () => (s = (s * 48271) % 2147483647) / 2147483647, un = l => l[Math.floor(h() * l.length)];
const T = ['Encore', 'Amour', 'Tigre', 'Stop !', 'Vibrations', 'Rêves', 'Diable'], B = [67, 122, 165, 126, 125, 118, 150], TIGRE = [164, 166, 168, 170, 168, 171, 174, 178];
const fautes = new Map(); let concerts = 0, departs = 0, secondes = 0, changements = 0, eteintes = 0; const t0 = Date.now();
while (SEUL ? !concerts : Date.now() - t0 < DUREE) {
  const depuis = s, graine = Math.floor(h() * 1e6), arret = h() < 0.5, journal = [], p = await ouvrir({ source, midi: 'granted', ports: h() < 0.7 ? ['TR-6S', 'TR-6S CTRL'] : ['TR-6S'], dessin, graine }), m = new TR6S(p, { arret, gigue: un([0.3, 0.3, 1, 2]), derive: 1 + (h() - 0.5) * 0.001, graine });
  concerts++;
  const faute = (quoi, vu) => { const k = quoi; if (!fautes.has(k)) fautes.set(k, { n: 0, ex: [] }); const f = fautes.get(k); f.n++; if (SEUL) console.log('  !!! ' + quoi + ' : ' + vu); if (f.ex.length < 2) f.ex.push({ vu: String(vu), graine, arret, t: (p.T / 1000).toFixed(1), depuis, journal: journal.slice(-9).join(' ; ') }); };
  let vuAvant = '', nj = 0; const etat = () => `${p.ecran} | ${p.titre} | entracte ${p.S.entracte} forcage ${p.S.forcage} detecter ${p.S.detecter} | arretA ${Math.round(p.S.arretA / 1000)} plusLong ${Math.round(p.S.plusLong)} | joués ${[...p.S.joues]} stopJoue ${p.S.stopJoue} | avantNote ${p.S.avantNote ? 'de ' + Math.round(p.S.avantNote.de) + ' joués ' + p.S.avantNote.joues : '-'}`;
  const joue = (sec, voir) => { secondes += sec; if (!SEUL) return jouer(p, m, sec, { ips: dessin ? 8 : 20, voir });
    const pas = dessin ? 0.125 : 0.05; for (let r = sec; r > 1e-6;) { const d = Math.min(r, sec > 1 ? Math.max(pas, 0.25) : sec); jouer(p, m, d, { ips: dessin ? 8 : 20, voir }); r -= d; const e = etat(); while (nj < journal.length) console.log('            ' + journal[nj++]); if (e !== vuAvant) { console.log((p.T / 1000).toFixed(1).padStart(7), 'pos', p.S.pos.toFixed(1), 'phase', phase().toFixed(2), 'bpm', p.S.bpm.toFixed(2), '/', m.bpm, '|', e); vuAvant = e; } } };
  const phase = () => ((p.S.pos % 16) - ((m.vraie(p.T) / 6 + 35 / m.periode() / 6) % 16) + 24) % 16 - 8;
  let connu = -1, joue1 = false; const scenes = p.ev('SCENES');
  joue(h() * 5);
  // la balance, parfois
  const n = 3 + Math.floor(h() * 9); let ordre = 0;
  for (let k = 0; k < n; k++) {
    // la pause : des touches, parfois
    const pause = un([0.3, 1, 3, 8, 20, 45, 90]) * (0.7 + 0.6 * h()); let reste = pause;
    while (reste > 0) { const d = Math.min(reste, un([0.2, 1, 5, 20])); joue(d); reste -= d; if (h() < 0.25) { const t = un(['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', '0', '9', 'g', 'c', 'i', 'k', 'e', 's', 'l']); p.touche(t, /\d/.test(t) ? 'Digit' + t : t); journal.push('touche ' + t); if (t === 'ArrowLeft' && p.ecran === 'accueil') { connu = -1; } } }
    if (h() < 0.06) { const l = un([330, 700, 1300]); journal.push('longue pause ' + l + ' s'); jouer(p, m, l, { ips: 1 }); secondes += l; if (!['facade', 'fin', 'carte', 'accueil', ...scenes].includes(p.ecran)) faute('après une longue pause', p.ecran); }
    let i = h() < 0.65 ? (ordre++) % 7 : Math.floor(h() * 7);
    m.choisir(i === 2 && h() < 0.3 ? 164 : B[i]); joue(h() * 1.5);
    if (h() < 0.12) { journal.push('faux départ'); m.start(); joue(0.1 + h() * 2); m.stop(); joue(0.2 + h() * 2); }
    const etrangle = h() < 0.15; if (etrangle) m.bouche = p.T + h() * 700;
    m.start(); departs++; journal.push(`START ${T[i]} (${p.ecran})`);
    joue(B[i] < 90 ? 4 : 2.6);
    if (p.titre !== T[i]) faute('le titre au bout du départ', p.titre + ' au lieu de ' + T[i] + ' à ' + p.S.bpm.toFixed(1));
    joue(B[i] < 90 ? 6 : 8);
    if (p.S.depart) joue(4);      // depuis une carte, le chat va d'abord au bon monde
    if (p.S.depart) faute('le départ finit', JSON.stringify([p.S.depart.de, p.S.pos]));
    if (!scenes.includes(p.ecran)) faute('une scène après le titre', p.ecran);
    let force = false, coupe = false; const mesures = Math.floor(4 + h() * h() * 90); let secours = false;
    for (let b = 0; b < mesures; b++) {
      const x = h(), sec = 240 / m.bpm;
      // un autre morceau, sans STOP entre les deux : son pattern, ou SHIFT + START sur lui ; et parfois SHIFT + START dans la foulée, ou un retour en arrière
      if (h() < 0.03 && !secours && !m.attente) {
        const j = un([0, 1, 2, 3, 5, 6].filter(j => j !== i && !(i === 4 && j === 3))), direct = h() < 0.3, d = h() * 3.4, encore = h() < 0.5, avant = m.bpm;
        journal.push(`sans STOP, ${T[i]} à ${avant} → ${T[j]}${direct ? ' (SHIFT + START)' : ''}`); joue(4 * 60 / m.bpm * 3);
        if (direct) { joue(h() * 2); m.start(B[j]); } else { m.auProchain(B[j]); let k = 0; while (m.bpm !== B[j] && k++ < 400) joue(0.05); }
        if (encore) { joue(d * 240 / m.bpm); m.start(); journal.push('SHIFT + START ' + d.toFixed(1) + ' mesures après'); }
        i = j; joue(3.4 * 240 / m.bpm); changements++;
        if (p.titre !== T[i]) faute('le titre après un changement sans STOP', p.titre + ' au lieu de ' + T[i] + ' à ' + p.S.bpm.toFixed(1));
        continue;
      }
      if (i === 2 && b % 1 === 0 && h() < 0.7) m.auProchain(TIGRE[b % 8]);
      else if (x < 0.02 && i !== 4) { m.auProchain(125); secours = true; journal.push('secours 125'); }
      else if (secours && x < 0.5) { m.auProchain(i === 2 ? 164 : B[i]); secours = false; }
      else if (x < 0.05) { const t = un(['1', '2', '3', '4', '5', '6', '7', '7', '0', '9', 'ArrowRight', 'ArrowLeft', 't', '+', '-', 'a', 'n', 'n', 'Enter', 'v', 'r', 'PageDown']); p.touche(t, /\d/.test(t) ? 'Digit' + t : t); journal.push('en jeu ' + t); if (/[0-79AP]/.test(t[0])) force = true; if (t === 'n') p.touche('n'); if (t === 'v') p.touche('r'); if (t === 'r') p.touche('v'); if (t === 'a') p.touche('a'); }
      else if (x < 0.06) { journal.push('SHIFT + START'); m.start(); }
      else if (x < 0.07) { m.perdre = 1 + Math.floor(h() * 6); }
      else if (x < 0.08) { m.bouche = p.T + 50 + h() * 1200; }
      else if (x < 0.085) { journal.push('câble'); coupe = true; p.debrancher('TR-6S'); joue(0.3 + h() * 5); p.entrees.get('TR-6S').state = 'connected'; p.acces.onstatechange && p.acces.onstatechange(); }
      joue(sec);
    }
    m.auProchain(i === 2 ? 164 : B[i]); joue(240 / m.bpm + 3.2);
    if (p.titre !== T[i]) faute('le titre pendant le morceau', p.titre + ' au lieu de ' + T[i]);
    if (Math.abs(phase()) > 0.35) faute('sur le temps à la fin du morceau', phase().toFixed(2) + ' à ' + p.S.bpm.toFixed(1) + ' au lieu de ' + m.bpm);
    if (p.S.source !== 'midi') faute('la machine mène', p.S.source);
    if (Math.abs(p.S.bpm - m.bpm) > 1) faute('le tempo', p.S.bpm.toFixed(1) + ' au lieu de ' + m.bpm);
    if (!force && !scenes.includes(p.ecran)) faute('une scène à la fin du morceau', p.ecran);
    if (h() < 0.07) {      // la machine s'éteint, sans STOP ; la page continue, ou ← la ramène ; puis on la rallume
      const l = un([2, 30, 240, 1300]), usb = h() < 0.7, ids = [...p.entrees.keys()], gauche = h() < 0.4, libre = scenes.includes(p.ecran); journal.push(`éteinte ${l} s${usb ? '' : ' (interface)'}${gauche ? ', ←' : ''}`); eteintes++;
      m.vivante = false; m.marche = false; if (usb) for (const id of ids) p.debrancher(id, false);
      jouer(p, m, l, { ips: l > 60 ? 2 : 15 }); secondes += l;
      if (libre && !force && (l < 1200 ? !scenes.includes(p.ecran) : !['accueil', 'fin'].includes(p.ecran))) faute('machine éteinte ' + (l < 1200 ? 'un moment' : 'plus de vingt minutes'), p.ecran);
      if (gauche && libre && !force && l < 1200) { const n = p.S.joues.size; p.touche('ArrowLeft'); joue(1); if (p.ecran !== 'facade') faute('éteinte, puis ←', p.ecran); if (p.S.joues.size !== n) faute('éteinte, puis ← : le set', p.S.joues.size + ' au lieu de ' + n); if (h() < 0.5) { p.touche('ArrowLeft'); joue(1); if (p.ecran !== 'accueil') faute('éteinte, puis ← ←', p.ecran); journal.push('←'); } }
      if (usb) for (const id of ids) p.brancher(id); m.vivante = true; m.prochain = p.T + 1; m.attente = null; joue(1);
      continue;
    }
    const note = p.S.avantNote, court = note && (p.S.pos - note.de) * (m.bpm < 90 ? 2 : 1) < 140;      // un faux départ : on revient à ce qu'on voyait, la carte des rappels peut-être
    const due = scenes.includes(p.ecran) && p.ev('S.morceauConnu && S.pcActif') && (p.S.pos - (note ? note.de : 0)) * (m.bpm < 90 ? 2 : 1) > 140;
    m.stop(); joue(0.3); journal.push('STOP');
    if (p.ev('apresStop()')) {      // la dernière image du morceau, ou le noir de « Diable » ; et parfois on repart avant la fin
      if (p.ecran !== (p.titre === 'Diable' ? 'noir' : 'jeu') && !(p.ecran === 'fin' && p.S.forcage === 'fin')) faute('la dernière image', p.titre + ', ' + p.ecran);      // la fin demandée à la main reste là
      if (h() < 0.3) continue; joue(dessin ? 6.5 : 5.4);      // à huit images par seconde, les pauses de la page durent un peu plus
    } else if (due) faute('pas de dernière image', p.titre + ', ' + p.ecran);
    if (!['facade', 'fin', 'carte'].includes(p.ecran)) faute('après le STOP', p.ecran);
    if (p.ev('S.stopJoue') && p.ecran !== 'fin' && !(court && p.ecran === 'carte' && p.S.forcage === 'carte')) faute('la fin après le STOP', p.ecran);
    if (p.S.pal < 0 || p.S.pal > 2) faute('les couleurs', p.S.pal);
  }
  if (p.erreurs.length) faute('erreur dans la page', p.erreurs[0]);
}
console.log(JSON.stringify({ concerts, departs, changements, eteintes, heures: +(secondes / 3600).toFixed(2), fautes: [...fautes].map(([k, v]) => ({ quoi: k, ...v })) }));
