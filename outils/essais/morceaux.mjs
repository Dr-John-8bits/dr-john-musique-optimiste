// Les morceaux du jour, ceux de data/morceaux.js : chacun est reconnu à son tempo, toutes ses scènes se dessinent, et le STOP le finit.   node morceaux.mjs page.html [k/n]
import { ouvrir, TR6S, jouer, PROJET } from './page.mjs';
const source = process.argv[2] || PROJET + '/projection.html', donnees = PROJET + '/data/morceaux.js', [LOT, SUR] = (process.argv[3] || '0/1').split('/').map(Number), rates = []; let total = 0;
const M = (await ouvrir({ source, donnees, dessin: false })).ev('M');
for (let i = LOT; i < M.length; i += SUR) {
  const { titre, bpm } = M[i], jumeau = M.some((x, j) => j !== i && Math.abs(x.bpm - bpm) < 0.5), fautes = [];
  const p = await ouvrir({ source, donnees, midi: 'granted', ports: ['TR-6S'] }), m = new TR6S(p, { bpm }), vues = new Set(), mesures = n => jouer(p, m, n * 240 / bpm, { ips: 12, voir: () => vues.add(p.ecran) });
  total++; jouer(p, m, 1); m.start(); mesures(8); if (p.titre !== titre && !jumeau) fautes.push(`à ${bpm}, la page met ${p.titre}`);
  mesures(130); const manque = p.ev('SCENES').filter(x => !vues.has(x)); if (manque.length > 3) fautes.push('des scènes jamais vues : ' + manque);
  m.stop(); jouer(p, m, 2, { ips: 30 }); if (!['facade', 'fin'].includes(p.ecran)) fautes.push('après le STOP : ' + p.ecran);
  fautes.push(...p.erreurs.slice(0, 2)); if (fautes.length) rates.push(`${titre} : ${fautes.join(' ; ')}`);
}
console.log(JSON.stringify({ bons: total - rates.length, total, rates }));
