'use strict';
// ───────── Moto : dessin d'une moto électrique de service et de son pilote, règle « Signal » (aplats anguleux, deux tons,
// aucun contour, un seul accent lumineux). Le moteur n'a pas de véhicule : c'est la mission (76) qui conduit ; ici, rien que le dessin.
// Moto.dessine(c, x, y, palette, s) — (x, y) = point du sol entre les deux roues ; la machine regarde toujours vers la droite.
// s (objet d'état réutilisé, voir Moto.etat()) : t (s), roue (angle), tang (tangage, rad ; négatif = roue avant levée),
//   glisse 0…1 (dérapage couché), comp 0…1 (suspension écrasée), tire 0…1 (bras armé levé), visee (angle monde), recul 0…1, vent 0…1.
const Moto = {
  PAL: {
    solal: { enc: '#0f1020', enc2: '#1c1d33', os: '#ece5d6', os2: '#9d97a3', sig: '#ff4a2b', sig2: '#a52a22', loin: '#2a2a45',
      car: '#14162b', car2: '#2d3157', pan: '#5d5f8a', pan2: '#3d3f66', roue: '#090a15', jante: '#474b78', phare: '#fff2d0', feu: '#5cecff', cape: true },
    brigade: { enc: '#2b2839', enc2: '#3e3b52', os: '#4a4760', os2: '#34324a', sig: '#ff5a36', sig2: '#7d2a1c', loin: '#1b1926',
      car: '#211f2e', car2: '#454260', pan: '#514e69', pan2: '#37344a', roue: '#0b0a12', jante: '#514e69', phare: '#ffd9a0', feu: '#ff5a36', cape: false, or: '#b8842b' }
  },
  etat() { return { t: 0, roue: 0, tang: 0, glisse: 0, comp: 0, tire: 0, visee: 0, recul: 0, vent: 1, gaz: 0, pen: 0 }; },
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

  // couleur d'aplat : blanc pendant un flash d'impact (règle du moteur) — ou, pour une grosse machine (Moto.demi), seulement ÉCLAIRCIE :
  // un blindé qui devient un bloc blanc à chaque balle n'est plus un dessin
  demi: false, _clair: {},
  T(col) { if (!this.demi) return Dessin.T(col); return this._clair[col] || (this._clair[col] = U.teinte(col, '#ffe6d0', .5)); },
  // point du pilote (buste, tête) après l'inclinaison s.pen autour de la hanche (tableau réutilisé)
  _q: [0, 0],
  buste(s, px, py) { const a = s.pen || 0, c = Math.cos(a), n = Math.sin(a), dx = px + 2, dy = py + 28; this._q[0] = -2 + dx * c - dy * n; this._q[1] = -28 + dx * n + dy * c; return this._q; },
  // membre anguleux : quadrilatère effilé de (x0, y0) à (x1, y1)
  seg(c, x0, y0, x1, y1, e0, e1, col) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    c.beginPath(); c.moveTo(x0 + nx * e0, y0 + ny * e0); c.lineTo(x1 + nx * e1, y1 + ny * e1); c.lineTo(x1 - nx * e1, y1 - ny * e1); c.lineTo(x0 - nx * e0, y0 - ny * e0); c.closePath();
    c.fillStyle = this.T(col); c.fill();
  },
  plein(c, pts, col) { Dessin.poly(c, pts); c.fillStyle = this.T(col); c.fill(); },
  roue(c, x, y, r, a, p) {
    const D = Dessin;
    c.fillStyle = this.T(p.roue); c.beginPath(); c.arc(x, y, r, 0, U.TAU); c.fill();
    c.fillStyle = this.T(p.car2); c.beginPath(); c.arc(x, y, r - 2.6, 0, U.TAU); c.fill();
    c.fillStyle = this.T(p.car); c.beginPath(); c.arc(x, y, r - 3.7, 0, U.TAU); c.fill();
    // trois branches pleines qui tournent : la rotation se lit même à pleine vitesse
    c.fillStyle = this.T(p.jante);
    for (let i = 0; i < 3; i++) { const b = a + i * 2.0944, cx = Math.cos(b), sy = Math.sin(b); c.beginPath(); c.moveTo(x + cx * 1.2 - sy * 1.3, y + sy * 1.2 + cx * 1.3); c.lineTo(x + cx * (r - 3.2) - sy * .5, y + sy * (r - 3.2) + cx * .5); c.lineTo(x + cx * (r - 3.2) + sy * .5, y + sy * (r - 3.2) - cx * .5); c.lineTo(x + cx * 1.2 + sy * 1.3, y + sy * 1.2 - cx * 1.3); c.closePath(); c.fill(); }
    c.fillStyle = this.T(p.pan2); c.beginPath(); c.arc(x, y, 1.9, 0, U.TAU); c.fill();
  },
  dessine(c, x, y, p, s) {
    const D = Dessin, g = s.glisse, k = s.comp * 2.6, t = s.t;
    c.save(); c.translate(x, y);
    if (g > 0) c.transform(1, 0, -.46 * g, 1 - .36 * g, 0, 0);            // dérapage : la machine se couche
    c.translate(-22, -10); c.rotate(s.tang); c.translate(22, 10);         // tangage autour de la roue arrière
    // bras lointain, posé sur le guidon
    { const q = this.buste(s, 9, -46), ax = q[0], ay = q[1] + k, ex = (ax + 23.5) / 2 + 1.2, ey = (ay + k - 34.6) / 2 + 1.6; this.seg(c, ax, ay, ex, ey, 2.1, 1.8, p.loin); this.seg(c, ex, ey, 23.5, -34.6 + k, 1.8, 1.5, p.loin); }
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
    const pen = s.pen || 0;
    if (p.cape) {
      c.save(); c.translate(-2, -28); c.rotate(pen); c.translate(2, 28);
      const a = (1.6 + g * 3) * (.5 + .5 * s.vent), w1 = Math.sin(t * 11) * a, w2 = Math.sin(t * 11 - 1.2) * a * 1.6, w3 = Math.sin(t * 11 - 2.5) * a * 2.4, m = g * 5;
      c.fillStyle = D.T(p.sig2); c.beginPath(); c.moveTo(-1, -35); c.lineTo(-8.4, -35.4 + w1 - m); c.lineTo(-19.3, -38 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-21, -34 + w2 - m * 1.6); c.lineTo(-9.2, -31.6 + w1 - m); c.lineTo(-2, -31.6); c.closePath(); c.fill();
      c.fillStyle = D.T(p.sig); c.beginPath(); c.moveTo(-21, -34 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-30.2, -41.6 + w3 - m * 2); c.lineTo(-21.3, -32.8 + w2 - m * 1.6); c.closePath(); c.fill();
      c.fillStyle = D.T(p.enc); c.beginPath(); c.moveTo(9, -49.6); c.lineTo(-5, -51 + w1 - m); c.lineTo(-16.8, -49 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-19.3, -38 + w2 - m * 1.6); c.lineTo(-8.4, -35.4 + w1 - m); c.lineTo(-1, -35); c.closePath(); c.fill();
      c.fillStyle = D.T(p.enc2); c.beginPath(); c.moveTo(9, -49.6); c.lineTo(-5, -51 + w1 - m); c.lineTo(-16.8, -49 + w2 - m * 1.6); c.lineTo(-31.1, -44 + w3 - m * 2); c.lineTo(-16.8, -46.6 + w2 - m * 1.6); c.lineTo(-5, -48.4 + w1 - m); c.closePath(); c.fill();
      c.restore();
    }
    // jambe proche : cuisse le long de la selle, tibia vers le repose-pied
    this.seg(c, -4.5, -27.5, 11, -24.6, 4.1, 3.2, p.os); this.seg(c, -4.5, -25.6, 11, -22.6, 2, 1.4, p.os2);
    this.seg(c, 3.4, -27.2, 5.4, -22.6, 1.1, 1.1, p.sig);
    this.seg(c, 11, -24.4, 3.4, -14, 3, 2.3, p.os); this.seg(c, 9.6, -23.6, 2.2, -13.6, 1.3, 1, p.os2);
    this.plein(c, this.BOTTE, p.enc); this.seg(c, -.6, -10.6, 8.6, -10.6, .7, .7, p.sig);
    // buste et tête
    c.save(); c.translate(-2, -28); c.rotate(pen); c.translate(2, 28);
    this.plein(c, this.TORSE, p.enc); this.plein(c, this.TORSE2, p.enc2);
    this.seg(c, -8.6, -29.6, 2.4, -28.4, .9, .9, p.sig);
    if (p.cape) { this.plein(c, this.CAPUCHE, p.enc); this.plein(c, this.CAPUCHE2, p.enc2); this.plein(c, this.MASQUE, p.os); this.plein(c, this.MASQUE2, p.os2); this.plein(c, this.FENTE, p.sig); }
    else { this.plein(c, this.EPAULE, p.or); this.plein(c, this.CASQUE, p.enc2); this.plein(c, this.CASQUE2, p.os); this.plein(c, this.VISIERE, p.sig); }
    c.restore();
    // bras proche : sur le guidon, ou tendu vers la cible avec l'arme (angle monde, corrigé du tangage)
    const u = s.tire, a = s.visee - s.tang, lon = 13.5 - s.recul * 2.4;
    const eq = this.buste(s, 7, -45.8), ex = eq[0], ey = eq[1];
    const hx = U.mix(22.6, ex + Math.cos(a) * lon, u), hy = U.mix(-34.4, ey + .2 + Math.sin(a) * lon, u);
    const cx = U.mix((ex + 22.6) / 2 - 1.4, ex + Math.cos(a) * lon * .5 + Math.sin(a) * 1.6, u), cy = U.mix((ey - 34.4) / 2 + 2.1, ey + .2 + Math.sin(a) * lon * .5 - Math.cos(a) * 1.6 + 1.6, u);
    this.seg(c, ex, ey, cx, cy, 2.5, 2.1, p.enc2); this.seg(c, cx, cy, hx, hy, 2.1, 1.7, p.os);
    if (u > .3) { const ca = Math.cos(a), sa = Math.sin(a); this.seg(c, hx - ca * 2, hy - sa * 2, hx + ca * 10.5, hy + sa * 10.5, 1.7, 1.2, p.enc); this.seg(c, hx + ca * 2, hy + sa * 2 - .2, hx + ca * 9.5, hy + sa * 9.5 - .2, .5, .4, p.pan2); }
    c.fillStyle = D.T(p.sig); c.beginPath(); c.arc(hx, hy, 1.9, 0, U.TAU); c.fill();
    c.restore();
  },
  // ── gerbe d'eau de la roue arrière : éventail d'aplats anguleux qui s'allonge avec la vitesse (k 0…1), posé au sol en (x, y) ──
  gerbe(c, x, y, k, t) {
    if (k <= .05) return;
    const l = 26 + 46 * k, h = 9 + 15 * k, w = Math.sin(t * 31) * 2.2, w2 = Math.sin(t * 23 + 1.7) * 2;
    c.fillStyle = 'rgba(150,190,240,' + (.16 + .14 * k) + ')'; c.beginPath(); c.moveTo(x + 4, y); c.lineTo(x - l * .34, y - h * .8 + w); c.lineTo(x - l * .62, y - h + w2); c.lineTo(x - l, y - h * .46 + w); c.lineTo(x - l * 1.16, y - 1); c.closePath(); c.fill();
    c.fillStyle = 'rgba(214,236,255,' + (.3 + .26 * k) + ')'; c.beginPath(); c.moveTo(x + 2, y); c.lineTo(x - l * .3, y - h * .52 + w2); c.lineTo(x - l * .56, y - h * .62 + w); c.lineTo(x - l * .8, y - h * .2 + w2); c.lineTo(x - l * .7, y - .5); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,' + (.5 * k + .2) + ')'; c.fillRect(x - l * 1.1, y - 1.1, l * 1.1, 1.1);
    for (let i = 0; i < 5; i++) { const u = ((t * (2.6 + i * .37) + i * .23) % 1), px = x - 6 - u * l * 1.3, py = y - Math.sin(u * 3.14) * h * (1 + (i % 3) * .28) - 1; c.fillRect(px, py, 2.4 - u, 1.2); }
  },

  // ───────── Le Fourgon : blindé de la Brigade (boss roulant de la mission 2). Même règle « Signal » : aplats anguleux, deux tons,
  // un seul accent lumineux (la fente du pare-brise) ; la trappe de soute et la calandre ne s'allument que lorsqu'elles sont un point faible.
  // Moto.fourgon(c, x, y, s) — (x, y) = sol, au milieu de la caisse ; roule vers la droite. s : voir Moto.etatFourgon().
  etatFourgon() { return { t: 0, roue: 0, comp: 0, tang: 0, trappe: 0, chauffe: 0, tour: 0, recul: 0, gyro: 0, feu: 0 }; },
  F_CAISSE: [-78, -22, -78, -70, -70, -78, 22, -78, 30, -70, 30, -22], F_CAISSE2: [-78, -70, -70, -78, 22, -78, 30, -70, 24, -66, -72, -66],
  F_BAS: [-80, -22, 80, -22, 84, -13, 70, -9, -74, -9, -80, -14],
  F_CAB: [30, -22, 30, -68, 52, -68, 70, -50, 79, -44, 80, -22], F_CAB2: [30, -68, 52, -68, 70, -50, 79, -44, 77, -41, 67, -46, 50, -63, 30, -63],
  F_VITRE: [53, -62, 67, -48, 67, -45, 50, -59], F_PARE: [80, -34, 90, -31, 91, -11, 80, -9],
  F_TOUR: [-22, -78, -17, -88, -1, -88, 5, -78], F_TOUR2: [-17, -88, -1, -88, 1, -85, -18, -85],
  F_PLAQUE: [-44, -62, 6, -62, 6, -34, -44, -34],
  fourgon(c, x, y, s) {
    const D = Dessin, P = this.PAL.brigade, T = col => this.T(col);
    this.demi = D.eclair; D.eclair = false;
    c.save(); c.translate(x, y); c.rotate(s.tang);
    const k = s.comp * 2.4;
    // roues (trois essieux), bas de caisse
    this.roue(c, -52, -12, 12, s.roue, P); this.roue(c, -24, -12, 12, s.roue + 1, P); this.roue(c, 54, -12, 12, s.roue + 2, P);
    c.translate(0, k);
    this.plein(c, this.F_BAS, '#16141f');
    // caisse blindée et cabine
    this.plein(c, this.F_CAISSE, P.enc); this.plein(c, this.F_CAISSE2, P.enc2);
    this.plein(c, this.F_CAB, '#343147'); this.plein(c, this.F_CAB2, P.os);
    c.fillStyle = T('#1b1926'); c.fillRect(-78, -30, 108, 8); c.fillStyle = T(P.or); c.fillRect(-78, -33, 108, 2.2);
    // plaques rivetées, lettrage
    this.plein(c, this.F_PLAQUE, '#322f44'); c.fillStyle = T('#4d4a66'); c.fillRect(-44, -62, 50, 1.4); c.fillStyle = T('#1b1926'); for (let i = 0; i < 5; i++) c.fillRect(-40 + i * 10.5, -58, 1.4, 1.4);
    c.fillStyle = T('#8d88a8'); c.fillRect(-38, -51, 30, 2.6); c.fillRect(-38, -46, 19, 2.6); c.fillStyle = T(P.sig); c.fillRect(-4, -51, 6, 7.6);
    // trappe de soute (arrière) : elle se lève et découvre le cœur — point faible quand il luit
    { const o = s.trappe; c.fillStyle = T('#0d0b14'); c.fillRect(-74, -64, 22, 34);
      if (o > .02) { c.fillStyle = T(U.teinte('#3a1810', '#ffb060', o)); c.fillRect(-72, -62 + 30 * (1 - o), 18, 30 * o); c.fillStyle = T('#fff0c0'); c.fillRect(-67, -52 + 12 * (1 - o), 8, 12 * o); }
      c.fillStyle = T('#454260'); c.fillRect(-75, -65, 24, 36 * (1 - o) + 3); c.fillStyle = T('#5d5a7c'); c.fillRect(-75, -65, 24, 1.4); c.fillStyle = T('#211f2e'); for (let i = 1; i < 5; i++) if (i * 7 < 36 * (1 - o)) c.fillRect(-75, -65 + i * 7, 24, 1); }
    // pare-brise : la fente (le « signal » du Fourgon), calandre et pare-buffle
    this.plein(c, this.F_VITRE, P.sig);
    { const h = s.chauffe; c.fillStyle = T(U.teinte('#16141f', '#ff7a36', h)); c.fillRect(71, -40, 9, 17); c.fillStyle = T(U.teinte('#2b2839', '#fff0c0', h)); for (let i = 0; i < 4; i++) c.fillRect(72, -38 + i * 4, 7, 1.4); }
    this.plein(c, this.F_PARE, '#514e69'); c.fillStyle = T('#7d7a9c'); c.fillRect(88, -31, 2.4, 20); c.fillStyle = T('#16141f'); c.fillRect(81, -26, 8, 2); c.fillRect(81, -17, 8, 2);
    c.fillStyle = T(P.phare); c.fillRect(77, -21, 4, 4);
    // rampe de gyrophares
    c.fillStyle = T('#16141f'); c.fillRect(34, -72, 20, 4); const g = Math.sin(s.t * (s.gyro > .5 ? 26 : 9)) > 0;
    c.fillStyle = T(s.gyro > .5 ? (g ? '#ff3a2b' : '#7d1a14') : (g ? '#ffb060' : '#7d4a1c')); c.fillRect(35, -75.4, 8, 3.6); c.fillStyle = T(s.gyro > .5 ? (g ? '#7d1a14' : '#ff3a2b') : (g ? '#7d4a1c' : '#ffb060')); c.fillRect(45, -75.4, 8, 3.6);
    // tourelle : coupole anguleuse, canon qui suit la cible
    { const a = s.tour, ca = Math.cos(a), sa = Math.sin(a), bx = -8, by = -86, l = 22 - s.recul * 5; this.seg(c, bx, by, bx + ca * l, by + sa * l, 2.6, 1.9, '#16141f'); this.seg(c, bx + ca * (l - 5), by + sa * (l - 5), bx + ca * l, by + sa * l, 2.9, 2.9, '#514e69'); }
    this.plein(c, this.F_TOUR, '#454260'); this.plein(c, this.F_TOUR2, P.os); c.fillStyle = T(P.sig); c.fillRect(-12, -84, 5, 1.6);
    // avaries : tôles noircies
    if (s.feu > .05) { c.fillStyle = 'rgba(8,6,14,' + (.55 * s.feu) + ')'; D.poly(c, [-30, -78, -8, -66, -20, -50, -40, -58]); c.fill(); D.poly(c, [8, -60, 28, -52, 22, -36, 4, -44]); c.fill(); }
    c.restore(); this.demi = false;
  },
  // bouche du canon de tourelle, cœur de soute et calandre, en coordonnées monde (tableau réutilisé)
  fBouche(x, y, s) { this._b[0] = x - 8 + Math.cos(s.tour) * 22; this._b[1] = y - 86 + Math.sin(s.tour) * 22; return this._b; },
  // point du repère local de la machine → monde (mêmes tangage, écrasement et dérapage que le dessin ; tableau réutilisé)
  _b: [0, 0],
  point(x, y, s, lx, ly) {
    const dx = lx + 22, dy = ly + s.comp * 2.6 + 10, c = Math.cos(s.tang), n = Math.sin(s.tang), rx = dx * c - dy * n - 22, ry = dx * n + dy * c - 10, g = s.glisse;
    this._b[0] = x + rx - .46 * g * ry; this._b[1] = y + (1 - .36 * g) * ry; return this._b;
  },
  // sortie du canon et fente du masque, en coordonnées monde
  bouche(x, y, s) { const a = s.visee - s.tang, q = this.buste(s, 7, -45.6); return this.point(x, y, s, q[0] + Math.cos(a) * 24, q[1] + Math.sin(a) * 24); },
  fente(x, y, s) { const q = this.buste(s, 18.6, -54.5); return this.point(x, y, s, q[0], q[1]); },
  // ── épave : la machine sans pilote, qui tourne sur elle-même (rot) autour de son milieu — pour les morts qui ne sont pas qu'une boule de feu ──
  epave(c, x, y, rot, p, roue, brule) {
    c.save(); c.translate(x, y - 16); c.rotate(rot); c.translate(0, 16);
    this.roue(c, -22, -10, 10, roue, p); this.roue(c, 24, -10, 10, roue * 1.3, p);
    this.seg(c, -22, -10, -5, -15, 1.7, 2.2, p.car2); this.seg(c, 24, -10, 20.4, -27, 1.3, 1.6, p.car2);
    this.plein(c, this.GARDE, p.car); this.plein(c, this.CAISSE, p.car); this.plein(c, this.CAISSE2, p.car2); this.plein(c, this.PAN, brule ? '#3a1810' : p.pan); this.plein(c, this.PAN2, brule ? '#ff8a2a' : p.pan2);
    this.plein(c, this.BULLE, p.car2); this.plein(c, this.FEU, p.feu);
    c.restore();
  }
};
