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
// joue sec secondes : les messages et les images, dans l'ordre du temps ; voir(page, t) est appelé après chaque image
export function jouer(page, machines, sec, { ips = 60, voir = null, gigueImage = 0, hasard = Math.random } = {}) {
  const n = Math.max(1, Math.round(sec * ips)), t0 = page.T; const liste = [].concat(machines || []);
  for (let i = 1; i <= n; i++) { const t = t0 + i * 1000 / ips + (gigueImage ? gigueImage * hasard() : 0); for (const m of liste) m.avancerA(t); page.image(t); if (voir) voir(page, t); }
}
