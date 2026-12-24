// Éprouve la projection sans la TR-6S : la vraie page, une fausse machine, un temps virtuel. Deux à trois minutes, et rien ne s'ouvre.
//   node outils/essais/tout.mjs                     la page du projet
//   node outils/essais/tout.mjs autre/page.html     une autre version, pour comparer
//   A_LA_FOIS=2 node outils/essais/tout.mjs         deux essais à la fois seulement : plus long, mais l'ordinateur chauffe moins
import { spawn } from 'node:child_process'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { PROJET } from './page.mjs';
const page = path.resolve(process.argv[2] || PROJET + '/projection.html'), N = +process.env.A_LA_FOIS || Math.max(2, Math.min(6, os.cpus().length >> 1)), tous = Array.from({ length: N }, (_, k) => k);
const lancer = (fichier, ...options) => new Promise(fini => {      // un autre Node ; sa dernière ligne est son compte rendu
  const p = spawn(process.execPath, [fileURLToPath(new URL(fichier, import.meta.url)), page, ...options]); let texte = '';
  for (const s of [p.stdout, p.stderr]) s.on('data', d => { texte += d; });
  p.on('close', () => { try { fini(JSON.parse(texte.trim().split('\n').pop())); } catch { fini({ panne: texte.slice(-1500) }); } });
});
const somme = (l, k) => l.reduce((s, x) => s + (x[k] || 0), 0); let rates = 0;
const dire = l => { for (const x of l) { rates++; console.log('  ✗ ' + x); } };

const jour = await Promise.all(tous.map(k => lancer('morceaux.mjs', `${k}/${N}`)));
console.log(`${somme(jour, 'bons')} morceaux reconnus et dessinés sur ${somme(jour, 'total')}`); dire(jour.flatMap(x => (x.panne ? ['en panne : ' + x.panne] : x.rates)));

const s = await Promise.all(tous.map(k => lancer('situations.mjs', `${k}/${N}`)));
console.log(`${somme(s, 'bons')} situations réussies sur ${somme(s, 'total')}`); dire(s.flatMap(x => (x.panne ? ['en panne : ' + x.panne] : x.rates)));

const g = await Promise.all(tous.map(k => lancer('gestes.mjs', `${k}/${N}`)));
console.log(`${somme(g, 'bons')} gestes sur la TR-6S réussis sur ${somme(g, 'total')}`); dire(g.flatMap(x => (x.panne ? ['en panne : ' + x.panne] : x.rates)));

const graine = Date.now() % 1e6, exemples = f => `${f.quoi}, ${f.n} fois · ${f.ex.map(e => `${e.vu} (DEPUIS=${e.depuis}) après ${e.journal}`).join(' | ')}`, c = await Promise.all(tous.map(k => lancer('hasard.mjs', String(graine + k), '25', k < N / 2 ? '' : 'dessin')));
console.log(`${somme(c, 'concerts')} concerts au hasard : ${somme(c, 'departs')} départs, ${somme(c, 'changements')} changements sans STOP, ${Math.round(somme(c, 'heures'))} heures de musique`);
dire(c.flatMap(x => (x.panne ? ['en panne : ' + x.panne] : x.fautes.map(exemples))));

const d = await Promise.all(tous.map(k => lancer('gestes-hasard.mjs', String(graine + k), '25', k < N / 2 ? '' : 'dessin')));
console.log(`${somme(d, 'gestes')} gestes au hasard, dans ${somme(d, 'morceaux')} morceaux`); dire(d.flatMap(x => (x.panne ? ['en panne : ' + x.panne] : x.fautes.map(exemples))));
console.log(rates ? `${rates} défaut${rates > 1 ? 's' : ''}` : 'Aucun défaut'); process.exitCode = rates ? 1 : 0;
