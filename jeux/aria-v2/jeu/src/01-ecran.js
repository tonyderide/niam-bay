'use strict';
// ───────── Ecran : canvas, mise à l'échelle, tampons hors écran ─────────
// Écran logique : hauteur fixe 390, largeur selon le rapport de l'appareil (844 sur un téléphone 19,5:9).
const Ecran = {
  H: 390, L: 844,
  RS: 1,            // pixels réels par unité logique
  ZM: +(U.params.zm || 1.45),          // zoom du plan de jeu (tour 3 : 1,25 → 1,45, les personnages sont plus grands)
  SOL: +(U.params.sol || 292),         // ordonnée écran (logique) où se pose le sol de référence (75 % de la hauteur) : tout ce qui est dessous appartient aux boutons
  SOL_FOND: 262,    // ordonnée de sol pour laquelle les fonds de décor (plans, `anime`, `entre`) ont été peints : Decors.fond les décale de SOL − SOL_FOND
  PT: 1,            // points logiques par point réel de l'appareil (390 / hauteur réelle, jamais sous 1) : plancher des textes de l'ATH = 11 × PT
  plafond: 2,       // plafond de devicePixelRatio ; abaissé tout seul si l'appareil peine (voir Jeu.boucle)
  cv: null, c: null,
  ecouteurs: [],
  init() {
    this.cv = document.getElementById('c'); this.c = this.cv.getContext('2d', { alpha: false });
    addEventListener('resize', () => this.taille());
    this.taille();
  },
  taille() {
    const lw = innerWidth || 844, lh = innerHeight || 390;
    const dpr = Math.min(this.plafond, window.devicePixelRatio || 1);
    const rs = lh * dpr / this.H;
    this.L = U.params.L ? +U.params.L : U.borne(lw / lh * this.H, 480, 1100);      // ?L=844 : largeur logique forcée (essais sans fenêtre)
    const pw = Math.round(this.L * rs), ph = Math.round(this.H * rs);
    const change = Math.abs(rs - this.RS) > 1e-3 || this.cv.width !== pw;
    this.RS = rs; this.cv.width = pw; this.cv.height = ph;
    this.portrait = lh > lw; this.PT = Math.max(1, Math.min(1.3, this.H / lh));
    if (change) for (const f of this.ecouteurs) f();
  },
  surTaille(f) { this.ecouteurs.push(f); },
  // tampon hors écran en unités logiques ; k = facteur de finesse (1 = pleine définition, zoom non compris)
  tampon(l, h, k) {
    k = (k || 1) * this.RS;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(l * k)); cv.height = Math.max(1, Math.ceil(h * k));
    const c = cv.getContext('2d'); c.scale(k, k);
    return { cv, c, l, h, k };
  },
  // point écran (événement) → unités logiques
  logique(e) { const k = this.H / (innerHeight || 390); return [e.clientX * k, e.clientY * k]; }
};
