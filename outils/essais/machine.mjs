// Une fausse TR-6S, et le déroulé d'un concert, sur un temps virtuel.
export const hasardDe = graine => () => { graine |= 0; graine = graine + 0x6D2B79F5 | 0; let t = Math.imul(graine ^ graine >>> 15, 1 | graine); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Une fausse TR-6S, sur le même temps virtuel. arret : envoie-t-elle son horloge à l'arrêt ? gigue : l'irrégularité de ses impulsions, en ms
// (écart type) ; retard(t) : le temps que la page met à traiter un message (elle dessine) ; ppq 24.
export class TR6S {
  constructor(page, { id = 'TR-6S', bpm = 125, arret = true, gigue = 0.3, retard = null, graine = 7, derive = 1 } = {}) { Object.assign(this, { page, id, bpm, arret, gigue, retard, derive, marche: false, vivante: true, prochain: page.T, n: 0, file: [], hasard: hasardDe(graine), depart: 0, changements: [], envoyes: 0, dernierVrai: page.T, perdre: 0 }); }
  gauss() { return Math.sqrt(-2 * Math.log(1 - this.hasard())) * Math.cos(2 * Math.PI * this.hasard()); }
  periode() { return 60000 / (this.bpm * this.derive * 24); }
  envoyer(octets, t) { const arrive = this.dernierArrive = Math.max(this.dernierArrive || 0, this.bouche > t ? this.bouche : 0, t + (octets[0] === 0xF8 ? Math.abs(this.gigue * this.gauss()) : 0)); this.file.push({ octets, arrive, traite: this.dernierTraite = Math.max(this.dernierTraite || 0, this.retard ? arrive + this.retard(arrive) : arrive) }); }
  // START : FA, puis la première impulsion, qui est le premier temps ; STOP : FC
  start(bpm = this.bpm) { this.bpm = bpm; this.marche = true; this.n = 0; const t = this.page.T + 0.01; this.envoyer([0xFA], t); this.prochain = t + 0.3; this.depart = this.prochain; this.changements = []; }
  stop() { this.marche = false; this.envoyer([0xFC], this.page.T + 0.01); }
  choisir(bpm) { this.bpm = bpm; }                       // à l'arrêt : la banque suivante, et son tempo, tout de suite
  auProchain(bpm, pas = 16) { this.attente = { bpm, pas: pas * 6 }; }   // en jeu : le pattern suivant part à la fin de celui qui joue
  // la vraie position de la machine à l'instant t, en impulsions depuis le START
  vraie(t) { return this.marche ? Math.max(0, this.n - 1 + (t - this.dernierVrai) / this.periode()) : 0; }
  avancerA(t) {      // produit les messages jusqu'à t, puis donne à la page ceux qu'elle a le temps de traiter
    while (this.vivante && this.prochain <= t) {
      if (this.marche || this.arret) {
        if (this.marche && this.attente && this.n % this.attente.pas === 0 && this.n) { this.bpm = this.attente.bpm; this.attente = null; this.changements.push({ n: this.n, t: this.prochain, bpm: this.bpm }); }
        if (this.perdre > 0) this.perdre--; else this.envoyer([0xF8], this.prochain); if (this.marche && this.bd && this.n % 6 === 0 && this.bd[(this.n / 6) % 16] === 'x') this.envoyer([this.canal || 0x99, 36, 100], this.prochain + 0.4); this.dernierVrai = this.prochain; if (this.marche) this.n++; this.envoyes++;
      }
      this.prochain += this.periode();
    }
    if (!this.vivante) this.prochain = Math.max(this.prochain, t);
    this.file.sort((a, b) => a.traite - b.traite || a.arrive - b.arrive);
    while (this.file.length && this.file[0].traite <= t) { const m = this.file.shift(); this.page.aller(Math.max(this.page.T, m.traite)); this.page.message(this.id, m.octets, m.arrive); }
  }
}
// La même, qui parle comme la vraie (mesurée le 24 décembre 2026) : canal 13, notes à la force 80, le temps en CC 2, le pattern en Program Change 31 ms
// avant son premier pas, le kit sur le canal 1. patterns : { '3-01': { bpm: 164, BD: 'x.x.......xx....', … } } ; un pattern absent est vide, au tempo de la banque.
//   m.choisirPattern('3-16'); m.start(); m.enchainer(['3-01', '3-02']); m.fader(0, 64); m.filtre(20); m.couper(0); m.pad(5); m.pad(null);
const NOTES6 = [36, 38, 43, 39, 42, 46], VOIX6 = ['BD', 'SD', 'LT', 'HC', 'CH', 'OH'], FADERS6 = [24, 29, 48, 60, 63, 82];
export const numero6 = nom => { const [b, n] = nom.split('-').map(Number); return 16 * (b - 1) + n - 1; };
export class VraieTR6S extends TR6S {
  constructor(page, { patterns = {}, kits = {}, ch = 12, ...o } = {}) { super(page, o); Object.assign(this, { patterns, kits, ch, nom: '1-01', chaine: null, coupees: new Set(), boucle: null, filtres: new Map(), tirage: hasardDe(11) }); }
  envoyer(octets, t) { const f = octets[0] >= 0xF8, arrive = f ? (this.dernierArrive = Math.max(this.dernierArrive || 0, t + (octets[0] === 0xF8 ? Math.abs(this.gigue * this.gauss()) : 0))) : t; this.file.push({ octets, arrive, traite: arrive + (this.retard ? this.retard(arrive) : 0) }); }      // une fin de note, 12 ms plus tard, ne retarde pas les autres
  get jeu() { return this.patterns[this.nom] || {}; }
  dire(octets, t = this.page.T + 0.01) { this.envoyer(octets, t); }
  annoncer(nom, t) { const k = this.kits[nom] ?? 0, change = k !== this.kit; this.quitte = { kit: this.kit, t }; this.kit = k; const kit = () => change && this.envoyer([0xC0, k], t); if (this.marche) kit(); this.envoyer([0xC0 | this.ch, numero6(nom)], t + 0.3); if (!this.marche) kit(); }
  start(bpm) { this.annonce = -1; super.start(bpm); }
  stop() { super.stop(); if (this.suivant) { this.nom = this.suivant; this.suivant = null; this.bpm = this.jeu.bpm ?? this.bpm; } }      // il était déjà annoncé
  choisirPattern(nom) { if (this.marche) { this.chaine = [nom]; this.k = -1; return; } this.nom = nom; this.chaine = null; this.bpm = this.jeu.bpm ?? this.bpm; this.annoncer(nom, this.page.T + 0.01); }
  enchainer(noms) { this.chaine = noms; this.k = -1; if (!this.marche) { this.k = 0; this.nom = noms[0]; this.bpm = this.jeu.bpm ?? this.bpm; this.annoncer(this.nom, this.page.T + 0.01); } }
  fader(v, x) { this.dire([0xB0 | this.ch, FADERS6[v], x]); } filtre(x) { this.leur.molette = x; this.dire([0xB0 | this.ch, 19, x]); } effet(on) { this.leur.marche = !!on; this.dire([0xB0 | this.ch, 15, on ? 127 : 0]); }
  // le MASTER FX appartient au kit, et la machine le garde quand on en change (manuel, page 9) ; filtreEntendu : −1, que les graves ; 0, ouvert ; 1, que les aigus
  get leur() { const k = this.quitte && this.page.T < this.quitte.t ? this.quitte.kit : this.kit; let f = this.filtres.get(k); if (!f) this.filtres.set(k, f = { molette: 64, marche: true }); return f; }
  get filtreEntendu() { const { molette: x, marche } = this.leur; return !marche ? 0 : x < 62 ? x / 62 - 1 : x > 66 ? (x - 66) / 61 : 0; }
  couper(v, oui = true) { if (oui) this.coupees.add(v); else this.coupees.delete(v); } pad(s) { this.boucle = s; }
  avancerA(t) {
    while (this.vivante && this.prochain <= t) {
      const n = this.n, h = this.prochain;
      if (this.marche || this.arret) {
        if (this.marche && n % 96 === 0 && n && this.suivant) { this.nom = this.suivant; this.suivant = null; this.bpm = this.jeu.bpm ?? this.bpm; }
        if (this.perdre > 0) this.perdre--; else this.envoyer([0xF8], h);
        if (this.marche) {
          if (n % 6 === 0) {
            const s = this.boucle ?? (n / 6) % 16; let d = 1.6 * this.tirage() - 0.5;      // l'accord arrive juste avant l'impulsion, ou juste après
            VOIX6.forEach((v, i) => { const x = (this.jeu[v] || '')[s] || '.'; if (this.coupees.has(i) || x === '.' || (x !== 'x' && this.tirage() > +x / 10)) return; const c = this.jeu[v + '808']; if (c) this.envoyer([0xB0 | this.ch, i ? 102 : 96, c[s]], h + d); this.envoyer([0x90 | this.ch, NOTES6[i], 80], h + (d += 0.9)); this.envoyer([0x80 | this.ch, NOTES6[i], 64], h + d + 12); });
            if (n % 24 === 0) this.envoyer([0xB0 | this.ch, 2, (n / 24) % 4], h + d + 1);
          }
          const reste = (96 - n % 96) * this.periode(); const ici = Math.floor(n / 96); if (this.chaine && !this.suivant && this.annonce !== ici && reste <= 31 + this.periode()) { this.annonce = ici; this.k = (this.k + 1) % this.chaine.length; const nom = this.chaine[this.k]; if (nom !== this.nom) { this.suivant = nom; this.annoncer(nom, h + Math.max(0.1, reste - 31)); } if (this.chaine.length === 1) this.chaine = null; }
          this.dernierVrai = h; this.n++;
        }
      }
      this.prochain += this.periode();
    }
    if (!this.vivante) this.prochain = Math.max(this.prochain, t);
    this.file.sort((a, b) => a.traite - b.traite || a.arrive - b.arrive);
    while (this.file.length && this.file[0].traite <= t) { const m = this.file.shift(); this.page.aller(Math.max(this.page.T, m.traite)); this.page.message(this.id, m.octets, m.arrive); }
  }
}
// joue sec secondes : les messages et les images, dans l'ordre du temps ; voir(page, t) est appelé après chaque image
export function jouer(page, machines, sec, { ips = 60, voir = null, gigueImage = 0, hasard = Math.random } = {}) {
  const n = Math.max(1, Math.round(sec * ips)), t0 = page.T; const liste = [].concat(machines || []);
  for (let i = 1; i <= n; i++) { const t = t0 + i * 1000 / ips + (gigueImage ? gigueImage * hasard() : 0); for (const m of liste) m.avancerA(t); page.image(t); if (voir) voir(page, t); }
}
