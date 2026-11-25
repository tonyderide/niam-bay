'use strict';
// ───────── Moto : dessin d'une moto électrique de service et de son pilote, règle « Signal » (aplats anguleux, deux tons,
// aucun contour, un seul accent lumineux). Le moteur n'a pas de véhicule : c'est la mission (76) qui conduit ; ici, rien que le dessin.
// Moto.dessine(c, x, y, palette, s) — (x, y) = point du sol entre les deux roues ; la machine regarde toujours vers la droite.
// s (objet d'état réutilisé, voir Moto.etat()) : t (s), roue (angle), tang (tangage, rad ; négatif = roue avant levée),
//   glisse 0…1 (dérapage couché), comp 0…1 (suspension écrasée), tire 0…1 (bras armé levé), visee (angle monde), recul 0…1, vent 0…1.
const Moto = {
  PAL: {
    solal: { enc: '#0f1020', enc2: '#1c1d33', os: '#ece5d6', os2: '#9d97a3', sig: '#ff4a2b', sig2: '#a52a22', loin: '#2a2a45',
      car: '#14162b', car2: '#2d3157', pan: '#5d5f8a', pan2: '#3d3f66', roue: '#090a15', jante: '#474b78', phare: '#fff2d0', feu: '#ff3a2b', cape: true },
    brigade: { enc: '#2b2839', enc2: '#3e3b52', os: '#4a4760', os2: '#34324a', sig: '#ff5a36', sig2: '#7d2a1c', loin: '#1b1926',
      car: '#211f2e', car2: '#454260', pan: '#514e69', pan2: '#37344a', roue: '#0b0a12', jante: '#514e69', phare: '#ffd9a0', feu: '#ff5a36', cape: false, or: '#b8842b' }
  },
  etat() { return { t: 0, roue: 0, tang: 0, glisse: 0, comp: 0, tire: 0, visee: 0, recul: 0, vent: 1 }; },
  // formes fixes (repère local : x vers l'avant, y vers le bas, origine au sol entre les roues)
  CAISSE: [-34, -27.5, -20, -24, -9, -28, 3, -26, 12, -33.5, 23, -32.5, 31.5, -26, 27, -20, 18, -16.5, 8, -11, -9, -11, -15, -17, -24, -21],
  CAISSE2: [-34, -27.5, -20, -24, -9, -28, 3, -26, 12, -33.5, 23, -32.5, 22, -30, 12.5, -30.6, 3.4, -23.4, -9, -25.4, -20, -21.6],
  PAN: [-6, -22.5, 9, -25.5, 17.5, -19, 9, -13, -5, -13], PAN2: [-5.6, -17, 14.6, -16.6, 9, -13, -5, -13],
  PHARE: [27.6, -28.6, 31.8, -26.2, 29.6, -22.8, 26.8, -24], FEU: [-34, -28, -29, -27.2, -29.6, -25, -34, -25.6],
  BULLE: [20, -32.4, 25.5, -38.5, 27.6, -37.6, 24.6, -31.8],
  GARDE: [14, -21, 22, -24.5, 32, -20.5, 31, -18.6, 22, -21.8, 15, -19],
  TORSE: [-9, -27, -6.5, -40, 2.5, -49.5, 11, -48.5, 13.5, -43, 6.5, -33, 1.5, -26], TORSE2: [2.5, -49.5, 11, -48.5, 13.5, -43, 7.6, -41.4],
  CAPUCHE: [6, -50, 8.2, -58.6, 14, -61.4, 19.6, -58.2, 21.2, -52, 17.2, -48, 11, -47.4], CAPUCHE2: [8.2, -58.6, 14, -61.4, 19.6, -58.2, 14.2, -57.2],
  MASQUE: [15.4, -57.2, 20, -56.6, 21.2, -51.4, 17.6, -48.6, 14.8, -51], MASQUE2: [14.8, -51, 21.2, -51.4, 17.6, -48.6],
  FENTE: [16.2, -55.4, 20.7, -55.1, 20.8, -53.7, 16.4, -53.9],
  CASQUE: [5.6, -50, 6.6, -58.4, 13, -62.4, 20.2, -59.4, 22.4, -53, 19.2, -47.8, 10, -47], CASQUE2: [6.6, -58.4, 13, -62.4, 20.2, -59.4, 13.4, -58],
  VISIERE: [13.6, -56.8, 21.6, -56.2, 22, -53.6, 14.2, -53.8],
  EPAULE: [2.4, -50.6, 11.4, -49.8, 12.6, -45.4, 4, -44.8],
  BOTTE: [-.6, -15, 6, -15.4, 8.6, -10.6, -.6, -10.6],

  // membre anguleux : quadrilatère effilé de (x0, y0) à (x1, y1)
  seg(c, x0, y0, x1, y1, e0, e1, col) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    c.beginPath(); c.moveTo(x0 + nx * e0, y0 + ny * e0); c.lineTo(x1 + nx * e1, y1 + ny * e1); c.lineTo(x1 - nx * e1, y1 - ny * e1); c.lineTo(x0 - nx * e0, y0 - ny * e0); c.closePath();
    c.fillStyle = Dessin.T(col); c.fill();
  },
  plein(c, pts, col) { Dessin.poly(c, pts); c.fillStyle = Dessin.T(col); c.fill(); },
  roue(c, x, y, r, a, p) {
    const D = Dessin;
    c.fillStyle = D.T(p.roue); c.beginPath(); c.arc(x, y, r, 0, U.TAU); c.fill();
    c.fillStyle = D.T(p.car2); c.beginPath(); c.arc(x, y, r - 2.6, 0, U.TAU); c.fill();
    c.fillStyle = D.T(p.car); c.beginPath(); c.arc(x, y, r - 3.7, 0, U.TAU); c.fill();
    // trois branches pleines qui tournent : la rotation se lit même à pleine vitesse
    c.fillStyle = D.T(p.jante);
    for (let i = 0; i < 3; i++) { const b = a + i * 2.0944, cx = Math.cos(b), sy = Math.sin(b); c.beginPath(); c.moveTo(x + cx * 1.2 - sy * 1.3, y + sy * 1.2 + cx * 1.3); c.lineTo(x + cx * (r - 3.2) - sy * .5, y + sy * (r - 3.2) + cx * .5); c.lineTo(x + cx * (r - 3.2) + sy * .5, y + sy * (r - 3.2) - cx * .5); c.lineTo(x + cx * 1.2 + sy * 1.3, y + sy * 1.2 - cx * 1.3); c.closePath(); c.fill(); }
    c.fillStyle = D.T(p.pan2); c.beginPath(); c.arc(x, y, 1.9, 0, U.TAU); c.fill();
  },
  dessine(c, x, y, p, s) {
    const D = Dessin, g = s.glisse, k = s.comp * 2.6, t = s.t;
    c.save(); c.translate(x, y);
    if (g > 0) c.transform(1, 0, -.46 * g, 1 - .36 * g, 0, 0);            // dérapage : la machine se couche
    c.translate(-22, -10); c.rotate(s.tang); c.translate(22, 10);         // tangage autour de la roue arrière
    // bras lointain, posé sur le guidon
    this.seg(c, 9, -46 + k, 17, -39 + k, 2.1, 1.8, p.loin); this.seg(c, 17, -39 + k, 23.5, -34.6 + k, 1.8, 1.5, p.loin);
    this.roue(c, -22, -10, 10, s.roue, p); this.roue(c, 24, -10, 10, s.roue, p);
    // bras oscillant et fourche (restent accrochés aux moyeux quand la caisse s'écrase)
    this.seg(c, -22, -10, -5, -15 + k, 1.7, 2.2, p.car2); this.seg(c, 24, -10, 20.4, -27 + k, 1.3, 1.6, p.car2);
    this.plein(c, this.GARDE, p.car);
    c.translate(0, k);
    // caisse : coin sombre, arête éclairée, bloc batterie clair
    this.plein(c, this.CAISSE, p.car); this.plein(c, this.CAISSE2, p.car2);
    this.plein(c, this.PAN, p.pan); this.plein(c, this.PAN2, p.pan2);
    this.seg(c, -5, -19.6, 13.6, -21.8, .7, .7, p.sig);
    this.plein(c, this.BULLE, p.car2); this.plein(c, this.PHARE, p.phare); this.plein(c, this.FEU, p.feu);
    // cape (Solal) : derrière le buste, tendue par la vitesse, doublure vermillon visible dessous
    if (p.cape) {
      const a = (1.6 + g * 3) * (.5 + .5 * s.vent), w1 = Math.sin(t * 11) * a, w2 = Math.sin(t * 11 - 1.2) * a * 1.6, w3 = Math.sin(t * 11 - 2.5) * a * 2.4, m = g * 5;
      c.fillStyle = D.T(p.sig2); c.beginPath(); c.moveTo(-1, -35); c.lineTo(-8.4, -35.4 + w1 - m); c.lineTo(-19.3, -38 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-21, -34 + w2 - m * 1.6); c.lineTo(-9.2, -31.6 + w1 - m); c.lineTo(-2, -31.6); c.closePath(); c.fill();
      c.fillStyle = D.T(p.sig); c.beginPath(); c.moveTo(-21, -34 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-30.2, -41.6 + w3 - m * 2); c.lineTo(-21.3, -32.8 + w2 - m * 1.6); c.closePath(); c.fill();
      c.fillStyle = D.T(p.enc); c.beginPath(); c.moveTo(9, -49.6); c.lineTo(-5, -51 + w1 - m); c.lineTo(-16.8, -49 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-19.3, -38 + w2 - m * 1.6); c.lineTo(-8.4, -35.4 + w1 - m); c.lineTo(-1, -35); c.closePath(); c.fill();
      c.fillStyle = D.T(p.enc2); c.beginPath(); c.moveTo(9, -49.6); c.lineTo(-5, -51 + w1 - m); c.lineTo(-16.8, -49 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-16.8, -46.6 + w2 - m * 1.6); c.lineTo(-5, -48.4 + w1 - m); c.closePath(); c.fill();
    }
    // jambe proche : cuisse le long de la selle, tibia vers le repose-pied
    this.seg(c, -4.5, -27.5, 11, -24.6, 4.1, 3.2, p.os); this.seg(c, -4.5, -25.6, 11, -22.6, 2, 1.4, p.os2);
    this.seg(c, 3.4, -27.2, 5.4, -22.6, 1.1, 1.1, p.sig);
    this.seg(c, 11, -24.4, 3.4, -14, 3, 2.3, p.os); this.seg(c, 9.6, -23.6, 2.2, -13.6, 1.3, 1, p.os2);
    this.plein(c, this.BOTTE, p.enc); this.seg(c, -.6, -10.6, 8.6, -10.6, .7, .7, p.sig);
    // buste et tête
    this.plein(c, this.TORSE, p.enc); this.plein(c, this.TORSE2, p.enc2);
    this.seg(c, -8.6, -29.6, 2.4, -28.4, .9, .9, p.sig);
    if (p.cape) { this.plein(c, this.CAPUCHE, p.enc); this.plein(c, this.CAPUCHE2, p.enc2); this.plein(c, this.MASQUE, p.os); this.plein(c, this.MASQUE2, p.os2); this.plein(c, this.FENTE, p.sig); }
    else { this.plein(c, this.EPAULE, p.or); this.plein(c, this.CASQUE, p.enc2); this.plein(c, this.CASQUE2, p.os); this.plein(c, this.VISIERE, p.sig); }
    // bras proche : sur le guidon, ou tendu vers la cible avec l'arme (angle monde, corrigé du tangage)
    const u = s.tire, a = s.visee - s.tang, lon = 13.5 - s.recul * 2.4;
    const hx = U.mix(22.6, 7 + Math.cos(a) * lon, u), hy = U.mix(-34.4, -45.6 + Math.sin(a) * lon, u);
    const cx = U.mix(13.4, 7 + Math.cos(a) * lon * .5 + Math.sin(a) * 1.6, u), cy = U.mix(-38, -45.6 + Math.sin(a) * lon * .5 - Math.cos(a) * 1.6 + 1.6, u);
    this.seg(c, 7, -45.8, cx, cy, 2.5, 2.1, p.enc2); this.seg(c, cx, cy, hx, hy, 2.1, 1.7, p.os);
    if (u > .3) { const ca = Math.cos(a), sa = Math.sin(a); this.seg(c, hx - ca * 2, hy - sa * 2, hx + ca * 10.5, hy + sa * 10.5, 1.7, 1.2, p.enc); this.seg(c, hx + ca * 2, hy + sa * 2 - .2, hx + ca * 9.5, hy + sa * 9.5 - .2, .5, .4, p.pan2); }
    c.fillStyle = D.T(p.sig); c.beginPath(); c.arc(hx, hy, 1.9, 0, U.TAU); c.fill();
    c.restore();
  },
  // point du repère local de la machine → monde (mêmes tangage, écrasement et dérapage que le dessin ; tableau réutilisé)
  _b: [0, 0],
  point(x, y, s, lx, ly) {
    const dx = lx + 22, dy = ly + s.comp * 2.6 + 10, c = Math.cos(s.tang), n = Math.sin(s.tang), rx = dx * c - dy * n - 22, ry = dx * n + dy * c - 10, g = s.glisse;
    this._b[0] = x + rx - .46 * g * ry; this._b[1] = y + (1 - .36 * g) * ry; return this._b;
  },
  // sortie du canon et fente du masque, en coordonnées monde
  bouche(x, y, s) { const a = s.visee - s.tang; return this.point(x, y, s, 7 + Math.cos(a) * 24, -45.6 + Math.sin(a) * 24); },
  fente(x, y, s) { return this.point(x, y, s, 18.6, -54.5); }
};
