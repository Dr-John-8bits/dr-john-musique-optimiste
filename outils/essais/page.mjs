// La vraie page projection.html, tournée dans Node, sans navigateur : temps virtuel, faux canevas (qui refuse les NaN et les rayons
// négatifs), fausses entrées MIDI. Rien n'est dessiné, mais tout le code des dessins tourne. Un concert de dix minutes se joue en une seconde.
//   import { ouvrir, TR6S, jouer } from './page.mjs';
//   const p = await ouvrir({ midi: 'granted', ports: ['TR-6S'] }), m = new TR6S(p, { bpm: 122 }); m.start(); jouer(p, m, 10); console.log(p.titre, p.ecran);
import fs from 'node:fs'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url'; import { TR6S, jouer, hasardDe } from './machine.mjs';
export { TR6S, jouer };
export const PROJET = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '');
const SET = fileURLToPath(new URL('./set.js', import.meta.url)), lire = f => fs.readFileSync(f, 'utf8');

export async function ouvrir({ source = PROJET + '/projection.html', donnees = SET, search = '', midi = 'prompt', ports = [], graine = 1, date = Date.UTC(2026, 11, 22, 19, 0), l = 1280, h = 720, dessin = true, aide = false, attendre = true } = {}) {
  let T = 1000, nT = 0; const minuteries = new Map(), erreurs = [], ecouteurs = {}, journal = [];
  const noter = (quoi) => { if (erreurs.length < 40) { const e = new Error(quoi); erreurs.push(quoi + ' @ ' + (e.stack.split('\n').filter(x => x.includes('projection')).slice(0, 4).map(x => x.trim().replace(/^at /, '').replace(/\(?projection\.html:/, ':').replace(/\)$/, '')).join(' < '))); } };
  const verif = (nom, a) => { for (let i = 0; i < a.length; i++) if (typeof a[i] === 'number' && !Number.isFinite(a[i])) { noter(nom + '(' + a.map(x => typeof x === 'number' ? +x.toFixed?.(3) : typeof x).join(', ') + ')'); return; } };
  const traceurs = ['moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'closePath'];
  class Path2D { constructor() { } addPath() { } }
  class Toile2D {
    constructor(cv) { this.canvas = cv; this.font = '10px x'; this.pile = 0; this.texte = null; }
    get taillePx() { const m = /([\d.]+)px/.exec(this.font); return m ? +m[1] : 10; }
    save() { this.pile++; if (this.pile > 400) { noter('save sans restore'); this.pile = 0; } }
    restore() { this.pile = Math.max(0, this.pile - 1); }
    beginPath() { } fill() { } stroke() { } clip() { } setLineDash(a) { verif('setLineDash', a); } getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; }
    fillText(c, x, y, ...r) { verif('fillText', [x, y, ...r]); this.texte = [c, x, y]; }
    strokeText(c, x, y) { verif('strokeText', [x, y]); }
    measureText(c) { const t = this.taillePx, n = [...String(c)].length; if (!Number.isFinite(t)) noter('police ' + this.font); return { width: n * 0.62 * t, actualBoundingBoxAscent: 0.72 * t, actualBoundingBoxDescent: 0.02 * t, actualBoundingBoxLeft: 0, actualBoundingBoxRight: n * 0.6 * t }; }
    createLinearGradient(...a) { verif('createLinearGradient', a); return this.degrade(); }
    createRadialGradient(...a) { verif('createRadialGradient', a); if (a[2] < 0 || a[5] < 0) noter('createRadialGradient, rayon négatif ' + a); return this.degrade(); }
    degrade() { return { addColorStop: (o, c) => { if (!(o >= 0 && o <= 1)) noter('addColorStop ' + o); if (typeof c !== 'string' || c.includes('NaN') || c.includes('undefined')) noter('couleur ' + c); } }; }
    createPattern() { return { setTransform() { } }; }
    createImageData(w, hh) { return { data: new Uint8ClampedArray(w * hh * 4), width: w, height: hh }; } putImageData() { }
    getImageData(x, y, w, hh) {      // une lettre bidon : un pavé, troué pour les lettres qui le sont
      const d = new Uint8ClampedArray(w * hh * 4), [c, x0, y0] = this.texte || ['X', 5, hh - 5], t = this.taillePx, a = Math.round(x0 + 0.04 * t), b = Math.round(x0 + 0.56 * t), haut = Math.round(y0 - 0.72 * t), bas = Math.round(y0);
      const troue = /[ABDOPQR0689ÔÖ]/.test(c); for (let j = Math.max(1, haut); j < Math.min(hh - 1, bas); j++) for (let i = Math.max(1, a); i < Math.min(w - 1, b); i++) if (!(troue && i > a + 0.16 * t && i < b - 0.16 * t && j > haut + 0.2 * t && j < bas - 0.2 * t)) d[4 * (j * w + i) + 3] = 255;
      return { data: d, width: w, height: hh };
    }
  }
  for (const n of [...traceurs, 'fillRect', 'strokeRect', 'clearRect', 'translate', 'scale', 'rotate', 'transform', 'setTransform']) { Toile2D.prototype[n] = function (...a) { verif(n, a); }; if (traceurs.includes(n)) Path2D.prototype[n] = function (...a) { verif('Path2D.' + n, a); }; }
  for (const [n, k] of [['arc', 2], ['ellipse', 2], ['arcTo', 4]]) { const f = function (...a) { verif(n, a); if (a[k] < 0 || (n === 'ellipse' && a[3] < 0)) noter(n + ', rayon négatif (' + a.map(x => +(+x).toFixed(2)) + ')'); }; Toile2D.prototype[n] = f; Path2D.prototype[n] = f; }
  Toile2D.prototype.drawImage = function (im, ...a) { verif('drawImage', a); if (im && im.width === 0) noter('drawImage, image vide'); };
  for (const n of ['fillStyle', 'strokeStyle', 'shadowColor']) Object.defineProperty(Toile2D.prototype, n, { get() { return this['_' + n]; }, set(v) { if (typeof v === 'string' ? /NaN|undefined/.test(v) : v == null) noter(n + ' = ' + v); this['_' + n] = v; } });
  for (const n of ['lineWidth', 'globalAlpha', 'shadowBlur']) Object.defineProperty(Toile2D.prototype, n, { get() { return this['_' + n] ?? 1; }, set(v) { if (!Number.isFinite(v)) noter(n + ' = ' + v); this['_' + n] = v; } });
  class El {
    constructor(tag, id) { this.tag = tag; this.id = id; this.style = {}; this.dataset = {}; this.enfants = []; this._c = new Set(); this.on = {}; this.textContent = ''; const c = this._c; this.classList = { add: (...x) => x.forEach(v => c.add(v)), remove: (...x) => x.forEach(v => c.delete(v)), contains: v => c.has(v), toggle: (v, o) => { const m = o === undefined ? !c.has(v) : o; m ? c.add(v) : c.delete(v); return m; } }; if (tag === 'canvas') { this.width = 300; this.height = 150; } }
    set className(v) { this._c.clear(); v.split(/\s+/).filter(Boolean).forEach(x => this._c.add(x)); } get className() { return [...this._c].join(' '); }
    getContext() { return this.ctx || (this.ctx = new Toile2D(this)); } append(...e) { this.enfants.push(...e); } appendChild(e) { this.enfants.push(e); return e; } remove() { }
    addEventListener(n, f) { (this.on[n] || (this.on[n] = [])).push(f); } removeEventListener() { } setAttribute(n, v) { this[n] = v; } getAttribute(n) { return this[n]; } querySelector(s) { return this['q' + s] || (this['q' + s] = new El(s)); } querySelectorAll() { return []; }
    matches() { return false; } closest() { return null; } focus() { } click() { (this.on.click || []).forEach(f => f({ target: this, preventDefault() { } })); } requestFullscreen() { return Promise.resolve(); } getBoundingClientRect() { return { x: 0, y: 0, width: l, height: h }; }
  }
  const ids = {}, document = { getElementById: id => ids[id] || (ids[id] = new El(id === 'c' ? 'canvas' : 'div', id)), createElement: t => new El(t), querySelector: s => ids['?' + s] || (ids['?' + s] = new El('x', s)), querySelectorAll: () => [], fonts: { load: () => Promise.resolve([]), ready: Promise.resolve(), check: () => true, addEventListener() { } }, addEventListener: (n, f) => (ecouteurs['doc:' + n] || (ecouteurs['doc:' + n] = [])).push(f), visibilityState: 'visible', hidden: false, fullscreenElement: null, body: new El('body'), documentElement: new El('html'), title: '' };
  // les entrées MIDI : une Map vivante, comme dans le navigateur
  const entrees = new Map(), acces = { inputs: entrees, outputs: new Map(), onstatechange: null, sysexEnabled: false };
  const brancher = (nom, id = nom) => { const e = { id, name: nom, manufacturer: 'Roland', state: 'connected', connection: 'open', type: 'input', onmidimessage: null, on: [], addEventListener(n, f) { if (n === 'midimessage') this.on.push(f); }, open() { return Promise.resolve(this); } }; entrees.set(id, e); acces.onstatechange && acces.onstatechange({ port: e }); return e; };
  const debrancher = (id, garder = true) => { const e = entrees.get(id); if (!e) return; e.state = 'disconnected'; e.connection = 'pending'; if (!garder) entrees.delete(id); acces.onstatechange && acces.onstatechange({ port: e }); };
  for (const p of ports) brancher(p);
  const permission = { state: midi === 'granted' ? 'granted' : 'prompt', onchange: null, addEventListener() { } };
  const stock = new Map(), localStorage = { getItem: k => stock.has(k) ? stock.get(k) : null, setItem: (k, v) => { stock.set(k, String(v)); }, removeItem: k => stock.delete(k) };
  const navigator = { userAgent: 'sim', language: 'fr', permissions: { query: async () => permission }, wakeLock: { request: async () => ({ addEventListener() { }, release() { }, released: false }) } };
  if (midi !== 'absent') navigator.requestMIDIAccess = async () => { if (midi === 'refuse') throw new Error('refusé'); return acces; };
  const suivants = [];
  class DateV extends Date { constructor(...a) { if (a.length) super(...a); else super(date + T); } static now() { return date + T; } }
  const rnd = hasardDe(graine), Maths = {}; for (const k of Object.getOwnPropertyNames(Math)) Maths[k] = Math[k]; Maths.random = rnd;
  const g = {
    document, navigator, localStorage, Path2D, console: { log() { }, info() { }, warn: (...a) => journal.push('warn ' + a.join(' ')), error: (...a) => erreurs.push('console.error ' + a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 4).join(' < ') : String(x)).join(' ')) }, URLSearchParams, URL,
    location: { search, protocol: 'http:', hostname: 'localhost', href: 'http://localhost/projection.html' + search, origin: 'http://localhost', reload() { } }, performance: { now: () => T, timeOrigin: date }, Date: DateV, Math: Maths, innerWidth: l, innerHeight: h, devicePixelRatio: 1,
    requestAnimationFrame: f => { suivants.push(f); return suivants.length; }, cancelAnimationFrame() { }, setTimeout: (f, d = 0) => { minuteries.set(++nT, { a: T + Math.max(0, d), f }); return nT; }, clearTimeout: i => { minuteries.delete(i); }, setInterval: (f, d) => { minuteries.set(++nT, { a: T + d, f, d }); return nT; }, clearInterval: i => { minuteries.delete(i); },
    addEventListener: (n, f) => (ecouteurs[n] || (ecouteurs[n] = [])).push(f), removeEventListener() { }, matchMedia: () => ({ matches: false, addEventListener() { }, addListener() { } }), queueMicrotask, structuredClone, screen: { width: l, height: h },
    Image: class { constructor() { this.width = this.height = 1200; } set src(v) { this._s = v; minuteries.set(++nT, { a: T + 30, f: () => this.onload && this.onload() }); } get src() { return this._s || ''; } get complete() { return true; } },
    KeyboardEvent: class { constructor(t, o) { Object.assign(this, { type: t }, o); } },
  };
  g.window = g.self = g.globalThis = g; const ctx = vm.createContext(g);
  vm.runInContext(lire(donnees), ctx, { filename: 'morceaux.js' });
  const html = lire(source), a = html.lastIndexOf('<script>') + 8, b = html.lastIndexOf('</script>'), ligne0 = html.slice(0, a).split('\n').length - 1; let js = html.slice(a, b);
  const fin = js.lastIndexOf('})();'); if (fin < 0) throw new Error('fin du script introuvable');
  js = js.slice(0, fin) + '\n  window.__eval = c => eval(c); window.__S = S;\n' + js.slice(fin);
  vm.runInContext(js, ctx, { filename: 'projection.html', lineOffset: ligne0 });
  const page = {
    get T() { return T; }, S: g.__S, ev: g.__eval, erreurs, journal, ids, entrees, acces, brancher, debrancher, permission, document, stock, g,
    // avance jusqu'à l'instant t, minuteries comprises, sans dessiner
    aller(t) { for (; ;) { let m = null, k = 0; for (const [i, x] of minuteries) if (x.a <= t && (!m || x.a < m.a)) { m = x; k = i; } if (!m) break; T = Math.max(T, m.a); if (m.d) m.a += m.d; else minuteries.delete(k); m.f(); } T = Math.max(T, t); },
    // une image à l'instant t ; horodatage : celui que donne le navigateur (le début de l'image)
    image(t = T + 16.667, horodatage = t) { this.aller(t); const f = suivants.splice(0); for (const x of f) x(horodatage); },
    avancer(sec, ips = 60) { const n = Math.max(1, Math.round(sec * ips)), t0 = T; for (let i = 1; i <= n; i++) this.image(t0 + i * 1000 / ips); },
    message(id, octets, horodatage = T) { const e = entrees.get(id); if (!e || e.state !== 'connected') return; const m = { data: Uint8Array.from(octets), timeStamp: horodatage, target: e, currentTarget: e }; if (e.onmidimessage) e.onmidimessage(m); e.on.forEach(f => f(m)); },
    touche(key, code = '', o = {}) { for (const f of ecouteurs.keydown || []) f({ key, code, repeat: false, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, target: document.body, preventDefault() { }, stopPropagation() { }, ...o }); },
    evenement(n, o = {}) { for (const f of ecouteurs[n] || []) f({ type: n, preventDefault() { }, target: document.body, ...o }); },
    get ecran() { return g.__eval('ecranVisible()'); }, get titre() { return g.__eval('S.morceauConnu ? M[S.morceau].titre : null'); },
  };
  if (!dessin) g.__eval('for (const k of Object.keys(DESSIN)) DESSIN[k] = () => {}');
  if (attendre) for (let i = 0; i < 6; i++) await new Promise(r => setImmediate(r));
  if (!aide) document.getElementById('aide').classList.remove('vu');
  return page;
}
