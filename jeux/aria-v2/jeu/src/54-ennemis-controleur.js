'use strict';
// ───────── Boss de la mission 1 — « Le Contrôleur » : machine de maintenance pendue à un rail, trois phases ─────────
// Phase 1 (100–60 %) : glisse sur son rail ; salve de 5 tickets tranchants (orange, 0,62 s) ; poinçon vertical (rouge, cercle au sol 0,9 s),
//                      puis coincé 1,5 s, trappe dorsale ouverte : point faible blanc (dégâts ×2 ; ×1,5 en phase 3).
// Phase 2 (60–30 %) : plus vif ; ajoute le balayage de pince (5 boules bleues, renvoyables : en renvoyer une l'étourdit 3 s) et une double salve.
// Phase 3 (30–0 %)  : rail arraché, il tombe et charge au sol (bande rouge 0,6 s), s'encastre 1,3 s. Aucun motif nouveau : la plus courte.
// Hors point faible, la coque est blindée (50 % des dégâts). Entre deux phases : 2 s de pause, il est intouchable.
// Repère local : origine au bas de la coque, x vers l'avant, y vers le bas. e.y = bas de la coque (volant).
const Controleur = {
  COQUE: [-34, -36, -20, -46, 10, -47, 24, -42, 20, -27, 15, -9, 10, -3, -16, -2, -32, -12, -38, -24],
  COQUE_C: [-20, -46, 10, -47, 24, -42, 12, -38, -16, -37, -34, -36],
  COQUE_O: [-38, -24, -32, -12, -16, -2, 10, -3, 15, -9, 8, -12, -14, -11, -30, -19],
  ECAILLE1: [-28, -40, -47, -53, -33, -31], ECAILLE2: [-35, -29, -55, -33, -37, -19], ECAILLE3: [-33, -16, -48, -13, -30, -9],
  BANDE: [-15, -31, 3, -32, 3, -24.5, -15, -23.5],
  MASQUE: [19, -41, 30, -39, 42, -26, 37, -14, 24, -15, 17, -27],
  MASQUE_O: [17, -27, 24, -15, 37, -14, 39, -19, 27, -20, 21, -28],
  OEIL: [24, -34.5, 38.4, -25.6, 37.4, -22.4, 24, -29.6],
  CROCS: [25, -15, 26.5, -9.5, 28.5, -14.6, 30, -14.6, 31.5, -9, 33.5, -14.4, 34.5, -14.2, 35.7, -10, 36.9, -14],
  MACHOIRE: [0, -1, 19, -3, 21, 1, 13, 5, 2, 4],                         // origine : la charnière
  DENTS: [4, -1.4, 5.5, -6, 7, -1.6, 9, -1.8, 10.5, -6.6, 12, -2, 14, -2.2, 15.5, -7, 17, -2.6],
  TRAPPE: [0, -1.2, 14, -2, 14, 2.2, 0, 2.8],                            // origine : la charnière
  CHARIOT: [-19, -3, -13, -10, 13, -10, 19, -3, 14, 7, -14, 7],          // origine : sur le rail
  CHARIOT_C: [-13, -10, 13, -10, 19, -3, -19, -3],
  LAME: [0, -1.7, 9, -5.4, 18, -1, 10, -1.7, 0, 1.5],                    // origine : le poignet
  B: { sx: 0, sy: 0, ex: 0, ey: 0, wx: 0, wy: 0, gx: 0, gy: 0, a2: 0 },
  X: 0, Y: 0,
  RAIL: 136,             // hauteur du rail au-dessus du sol : y écran 95 (160 au tour 2 : y écran 60, dans l'ATH) ; sa membrure haute est à y écran 81, le haut du chariot à 77
  PEND: 64,              // longueur de la suspension (84 au tour 2) : la coque garde sa hauteur au-dessus du héros
  BORD_D: 130,           // aucune zone rouge (poinçon, charge) à moins de 130 unités du bord droit : jamais sous SURCHARGE ni SAUT
  SEQ1: ['tickets', 'survol'], SEQ2: ['pince', 'survol', 'tickets', 'survol'],
  TICKET: { vitesse: 300, degats: 8, couleur: '#ff8a2a', rayon: 4.2, portee: 640, eclat: 1.1,
    dessineTir(c, q) {
      c.save(); c.translate(q.x, q.y); c.rotate(q.vie * 17);
      c.fillStyle = '#1a1024'; c.fillRect(-6.4, -3.6, 12.8, 7.2); c.fillStyle = q.col; c.fillRect(-5.2, -2.5, 10.4, 5); c.fillStyle = '#fff6e0'; c.fillRect(-3.4, -1, 6.8, 2);
      c.fillStyle = '#1a1024'; c.fillRect(3, -2.5, 1.2, 1.6);
      c.restore();
      Lumiere.halo(q.x, q.y, 17, q.col, .9);
      const v = Math.hypot(q.vx, q.vy) || 1; Lumiere.rayon(q.x - q.vx / v * 15, q.y - q.vy / v * 15, q.x, q.y, 3.4, q.col, .5, false);
    } },
  ORBE: { vitesse: 185, degats: 12, couleur: '#5aa8ff', rayon: 6, portee: 820, eclat: 1.2 },

  // point de la coque (repère de la coque inclinée) → repère de base, dans K.X / K.Y
  rot(e, lx, ly) {
    const m = e.m, a = m.incl || 0, ca = Math.cos(a), sa = Math.sin(a), px = m.pvx, py = m.pvy;
    this.X = px + (lx - px) * ca - (ly - py) * sa; this.Y = py + (lx - px) * sa + (ly - py) * ca + (m.oy || 0);
  },
  // point de la coque → monde, dans EN.px / EN.py
  monde(e, lx, ly) { this.rot(e, lx, ly); EN.px = e.x + e.face * e.echelle * this.X; EN.py = e.y + e.echelle * this.Y; },
  // repères recalculés à chaque image : pivot, gueule (m.bx, m.by), pince proche (m.gx, m.gy)
  reperes(e) {
    const m = e.m;
    if (m.phase === 3) { m.pvx = 0; m.pvy = -4; m.oy = -7 - Math.abs(Math.sin((m.ph || 0) * U.TAU)) * 2.6 * U.borne(Math.abs(e.vx) / 200, 0, 1) - (m.cabre || 0) * 5; } else { m.pvx = -4; m.pvy = -46; m.oy = 0; }
    this.monde(e, 33, -10); m.bx = EN.px; m.by = EN.py;
    this.bras(e, 0); m.gx = e.x + e.face * e.echelle * this.B.gx; m.gy = e.y + e.echelle * this.B.gy;
  },
  // bras à pince k (0 = proche, 1 = lointain) : épaule, coude, poignet, centre de la pince, dans K.B (repère de base)
  bras(e, k) {
    const m = e.m, B = this.B, p = m.pince || 0;
    this.rot(e, 15 - k * 9, -7); B.sx = this.X; B.sy = this.Y;
    if (m.phase === 3) {             // au sol : les pinces servent de pattes avant
      const w = U.borne(Math.abs(e.vx) / 200, 0, 1), ph = (m.ph || 0) * U.TAU + k * U.PI, gr = e.etat === 'cvise' ? 1 : 0, o = EN._ik2;
      const fx = 38 - k * 13 + (gr ? Math.sin(e.t * 30 + k * 2) * 5 : Math.cos(ph) * 9 * w);
      const fy = -Math.max(0, -Math.sin(ph)) * 7 * w - (gr ? Math.max(0, Math.cos(e.t * 30 + k * 2)) * 3 : 0);
      Dessin.ik(B.sx, B.sy, fx - 7, fy - 9, 17, 20, 1, o);
      B.ex = o.jx; B.ey = o.jy; B.wx = o.ex; B.wy = o.ey; B.a2 = Math.atan2(fy - B.wy, fx - B.wx) - .5; B.gx = fx; B.gy = fy;
    } else {
      let la = e.face > 0 ? m.ang : U.PI - m.ang; la = U.borne(U.ecartAngle(0, la), -.3, 1.6) + (m.balai || 0) * .7;
      const osc = (1 - p) * Math.sin(e.t * 1.9 + k * 1.7) * .09;       // au repos les pinces pendent et se balancent, l'une après l'autre
      const a1 = U.mix(1.95, la + .6, p) + m.incl + k * .14 + osc, a2 = U.mix(-.35, la - .12, p) + m.incl + k * .1 + osc * 1.6;
      B.ex = B.sx + Math.cos(a1) * 17; B.ey = B.sy + Math.sin(a1) * 17; B.wx = B.ex + Math.cos(a2) * 20; B.wy = B.ey + Math.sin(a2) * 20; B.a2 = a2;
      B.gx = B.wx + Math.cos(a2) * 12; B.gy = B.wy + Math.sin(a2) * 12;
    }
  },
  dessineBras(c, e, k, haut, bas, lame) {
    const E = EN, B = this.B, ouv = e.m.phase === 3 ? .45 : (e.m.ouv || 0);
    this.bras(e, k);
    E.seg(c, B.sx, B.sy, B.ex, B.ey, 7.4, 5, haut); E.seg(c, B.ex, B.ey, B.wx, B.wy, 5, 3.6, bas);
    E.rect(c, B.ex - 2.6, B.ey - 2.6, 5.2, 5.2, E.C.nuit);
    c.save(); c.translate(B.wx, B.wy); c.rotate(B.a2);
    c.save(); c.rotate(-.1 - ouv * .6); E.f(c, this.LAME, lame); c.restore();
    c.save(); c.scale(1, -1); c.rotate(-.1 - ouv * .6); E.f(c, this.LAME, lame); c.restore();
    E.rect(c, -2.4, -2.4, 4.8, 4.8, E.C.nuit);
    c.restore();
  },
  dessine(c, e) {
    const D = Dessin, E = EN, C = E.C, m = e.m, s = e.echelle, et = e.etat, sol3 = m.phase === 3, o = E._ik;
    this.reperes(e);
    const fl = e.eclair > 0;                 // impact : seuls le dos et le masque blanchissent (la silhouette et les annonces restent lisibles)
    const tr = (et === 'parme' ? .4 + e.tEtat * 1.5 : et === 'agonie' ? 2.4 : et === 'transition' ? 1.5 : et === 'coince' || et === 'encastre' || et === 'etourdi' ? .6 : et === 'cvise' ? 1 : 0) + (m.choc || 0) * 1.6;
    const jx = tr ? (U.rv() - .5) * tr : 0, jy = tr ? (U.rv() - .5) * tr : 0;
    c.save(); c.translate(e.x, e.y); c.scale(s * e.face, s);
    if (!sol3) {
      // chariot sur le rail et bras de suspension
      const ry = (m.rail - e.y) / s; this.rot(e, -4, -44); const ax = this.X, ay = this.Y;
      D.ik(0, ry + 5, ax, ay, 23, 23, -1, o);
      E.seg(c, 0, ry + 5, o.jx, o.jy, 7.5, 5.6, C.acier); E.seg(c, o.jx, o.jy, ax, ay, 5.6, 7, C.acierM);
      E.seg(c, 4, ry + 7, (o.jx + ax) / 2 + 2, (o.jy + ay) / 2, 1.6, 1.6, C.plaque);
      E.rect(c, o.jx - 3.4, o.jy - 3.4, 6.8, 6.8, C.nuit);
      c.save(); c.translate(0, ry);
      c.fillStyle = D.T(C.nuit); c.beginPath(); c.arc(-11, -5, 4.6, 0, U.TAU); c.arc(11, -5, 4.6, 0, U.TAU); c.fill();
      E.f(c, this.CHARIOT, C.acierM); E.f(c, this.CHARIOT_C, C.plaque); E.rect(c, -9, 1, 18, 2.6, C.ocre);
      if (!D.eclair) { c.fillStyle = ((e.t * 5) | 0) % 2 ? C.signal : C.nuit; c.fillRect(-16.5, -1.4, 3.4, 3); }
      c.restore();
    }
    this.dessineBras(c, e, 1, '#1b1926', '#1b1926', '#7d767a');
    // coque (inclinée autour de son attache)
    c.save(); c.translate(m.pvx + jx, m.pvy + m.oy + jy); c.rotate(m.incl); c.translate(-m.pvx, -m.pvy);
    if (sol3) {                               // moignon du bras arraché, câble qui traîne
      E.seg(c, -4, -44, -14, -61, 7, 5, C.acier); E.rect(c, -17, -64.5, 6, 5, C.nuit);
      c.strokeStyle = D.T(C.nuit); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, -61); c.quadraticCurveTo(-34, -66 + Math.sin(e.t * 5) * 4, -52, -38 + Math.sin(e.t * 3.3) * 5); c.stroke();
    }
    // poinçon : fourreau, tige, collier, pointe
    const ext = m.ext || 0;
    if (!sol3) {
      E.rect(c, -6.5, -8, 13, 9, C.nuit);
      if (ext > 12) { E.rect(c, -2.8, 0, 5.6, ext - 11, C.plaque); E.rect(c, .6, 0, 2.2, ext - 11, C.acierC); }
      E.rect(c, -5.4, ext - 13, 10.8, 4.4, C.ocre);
      c.beginPath(); c.moveTo(-5, ext - 9); c.lineTo(5, ext - 9); c.lineTo(0, ext + 4); c.closePath(); c.fillStyle = D.T(et === 'parme' ? U.teinte(C.os, C.rouge, Math.min(1, e.tEtat * 1.4)) : C.os); c.fill();
    }
    // écailles dorsales : elles se hérissent à l'annonce d'une attaque, retombent quand il est coincé, vibrent dans la vitesse
    const hr = m.herisse || 0, fr = Math.sin(e.t * 23) * .05 * Math.min(1, Math.abs(e.vx) / 260) + (m.choc || 0) * .12;
    c.save(); c.translate(-30.5, -35.5); c.rotate(hr * .3 + fr); c.scale(1 + hr * .22, 1 + hr * .22); c.translate(30.5, 35.5); E.f(c, this.ECAILLE1, C.acierC); c.restore();
    c.save(); c.translate(-36, -24); c.rotate(hr * .1 - fr); c.scale(1 + hr * .26, 1 + hr * .26); c.translate(36, 24); E.f(c, this.ECAILLE2, C.acier); c.restore();
    c.save(); c.translate(-31.5, -12.5); c.rotate(-hr * .26 + fr); c.scale(1 + hr * .22, 1 + hr * .22); c.translate(31.5, 12.5); E.f(c, this.ECAILLE3, C.nuit); c.restore();
    E.f(c, this.COQUE, fl ? C.acierC : C.acierM); E.f(c, this.COQUE_C, fl ? '#ffffff' : C.plaque); E.f(c, this.COQUE_O, C.acier);
    E.f(c, this.BANDE, C.ocre);
    if (!D.eclair) {
      c.fillStyle = C.nuit; for (let i = 0; i < 4; i++) { const x = -13.4 + i * 4.6; c.beginPath(); c.moveTo(x, -23.7); c.lineTo(x + 2.2, -23.8); c.lineTo(x + 4.4, -31.6); c.lineTo(x + 2.2, -31.5); c.closePath(); c.fill(); }
      c.fillRect(-27, -20, 9, 1.5); c.fillRect(-27, -16.8, 9, 1.5); c.fillRect(-25, -13.6, 7, 1.5);
      c.fillStyle = C.signal; c.fillRect(-36.4, -27, 1.8, 5);
    }
    // gueule : lueur du distributeur, mâchoire à dents
    const g = m.gueule || 0;
    if (g > .04 && !D.eclair) { c.globalAlpha = Math.min(1, g * 1.2); c.fillStyle = C.chaud; c.beginPath(); c.moveTo(15, -13); c.lineTo(36, -14); c.lineTo(35, -9 + g * 8); c.lineTo(16, -8 + g * 6); c.closePath(); c.fill(); c.globalAlpha = 1; }
    c.save(); c.translate(15, -9); c.rotate(g * .55); E.f(c, this.DENTS, C.os); E.f(c, this.MACHOIRE, C.acierC); E.rect(c, 2, 1.6, 12, 1.4, C.nuit); c.restore();
    // masque d'os, fente et trois ocelles
    E.f(c, this.CROCS, C.os); E.f(c, this.MASQUE, fl ? '#ffffff' : C.os); E.f(c, this.MASQUE_O, C.osO);
    if (!D.eclair) {
      const al = et === 'tickets' || et === 'parme' || et === 'pince' || et === 'cvise';
      c.fillStyle = et === 'etourdi' || et === 'encastre' || et === 'coince' ? (((e.t * 9) | 0) % 2 ? C.signal : '#5a2018') : al ? '#ffb23a' : C.signal;
      c.beginPath(); const p = this.OEIL; c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill();
      c.fillStyle = C.signal; c.fillRect(27.4, -22.6, 1.7, 1.7); c.fillRect(30.4, -21.2, 1.7, 1.7); c.fillRect(33.4, -19.8, 1.7, 1.7);
    }
    // trappe dorsale : le cœur (point faible blanc)
    const tp = m.trappe || 0;
    if (tp > .05) {
      E.rect(c, -18, -45.5, 14, 5.5, C.nuit);
      if (!D.eclair) { c.fillStyle = ((e.t * 12) | 0) % 2 ? '#ffffff' : C.chaud; c.beginPath(); c.arc(-11, -43.4, 2.2 + tp * 2.6, 0, U.TAU); c.fill(); }
    }
    c.save(); c.translate(-18, -45.2); c.rotate(-tp * 1.25); E.f(c, this.TRAPPE, C.acierC); c.restore();
    c.restore();
    this.dessineBras(c, e, 0, C.acierM, C.acierC, C.os);
    // boule en formation entre les pinces
    if ((m.orbe || 0) > .02 && !D.eclair) {
      this.bras(e, 0); const B = this.B, r = 1.5 + m.orbe * 5;
      c.fillStyle = '#5aa8ff'; c.beginPath(); c.arc(B.gx, B.gy, r, 0, U.TAU); c.fill(); c.fillStyle = '#eaf4ff'; c.beginPath(); c.arc(B.gx, B.gy, r * .5, 0, U.TAU); c.fill();
    }
    c.restore(); D.eclair = false;
  },
  // le rail (derrière tout) : poutre, suspentes, feux ; arraché en phase 3
  rail(c, e) {
    const m = e.m, C = EN.C, y = m.rail, x0 = Monde.cam.x - 30, x1 = x0 + Monde.largeurVue() + 60, L = Lumiere;
    c.fillStyle = C.nuit;
    let a = x1, b = x1;
    if (m.casse) { a = m.xc - 78; b = m.xc + 78; }
    // poutre en treillis : membrure haute, montants et diagonales (rien ne monte dans l'ATH)
    c.fillRect(x0, y - 9.6, a - x0, 2); c.fillRect(b, y - 9.6, x1 - b, 2);
    c.strokeStyle = C.nuit; c.lineWidth = 1.5; c.beginPath();
    for (let x = Math.floor(x0 / 44) * 44; x < x1; x += 44) { if (x + 44 > a && x < b) continue; c.moveTo(x, y - 8.4); c.lineTo(x + 22, y - 2); c.lineTo(x + 44, y - 8.4); }
    c.stroke();
    for (let x = Math.floor(x0 / 132) * 132; x < x1; x += 132) { if (x > a && x < b) continue; c.fillRect(x - 2, y - 9.6, 4, 9); c.fillRect(x - 7, y - 6, 14, 6); }
    c.fillStyle = C.acier; c.fillRect(x0, y - 3, a - x0, 6.4); c.fillRect(b, y - 3, x1 - b, 6.4);
    c.fillStyle = C.plaque; c.fillRect(x0, y - 3, a - x0, 1.3); c.fillRect(b, y - 3, x1 - b, 1.3);
    c.fillStyle = C.nuit; c.fillRect(x0, y + 2.2, a - x0, 1.2); c.fillRect(b, y + 2.2, x1 - b, 1.2);
    if (m.casse) {                            // les deux bouts arrachés pendent et crépitent
      const t = Math.min(1, m.casse), ya = y + 22 * t, yb = y + 30 * t;
      EN.seg(c, a, y, a + 44, ya, 6.4, 5, C.acier); EN.seg(c, b, y, b - 44, yb, 6.4, 5, C.acier);
      if (((e.t * 14) | 0) % 3 === 0) { L.halo(a + 44, ya, 10, '#bfe4ff', .8); L.halo(b - 44, yb, 8, '#bfe4ff', .6); }
    }
    c.fillStyle = C.signal;
    for (let x = Math.floor(x0 / 132) * 132; x < x1; x += 132) { c.fillRect(x - 1.3, y + 4.4, 2.6, 2.2); L.halo(x, y + 5.4, 7, '#ff5a36', .55); }
  },
  // effets d'une frappe au sol
  frappe(x, y, force) {
    Monde.secousse(.5 * force); Monde.gel(.06); Sons.joue('explosion');
    Particules.gerbe(x, y, 12, 0, 1.6); Particules.anneau(x, y - 2, 72 * force, '#ffd0a0', .36);
    EN.etincelles(x, y, -U.PI / 2, 18, '#ffd9a0', 1.3); EN.epave(x, y - 4, 4, 2.6, '#37344a'); EN.fumee(x, y - 6, 4, 9);
  },
  vaA(e, x, vmax, gain, dt) { e.vx = U.vers(e.vx, U.borne((x - e.x) * gain, -vmax, vmax), 8, dt); },
  // change d'état
  va(e, etat) { e.etat = etat; e.tEtat = 0; },
  transition(e) {
    const m = e.m;
    if (m.z) { m.z.on = false; m.z = null; }
    e.intouchable = true; e.vx = 0; m.vers = m.phase + 1; this.va(e, 'transition'); m.c = 0; m.n = 0;
    Monde.ralenti(.45, .5); Monde.secousse(.4); Sons.joue('explosionGrosse');
    EN.boum(e.x - e.face * 22, e.y - 30, .9, 0); EN.boum(e.x + e.face * 12, e.y - 16, .7, .22); EN.epave(e.x, e.y - 24, 6, 3.4, '#514e69');
    Particules.texte(e.x, e.y - 70, m.vers === 2 ? 'BLINDAGE FENDU' : 'RAIL ARRACHÉ', '#ffd0a0', 12);
    Interface.dit('ARIA', m.vers === 2 ? 'Il accélère. Ses boules bleues, renvoie-les.' : 'Le rail cède. Écarte-toi, il tombe.', 2.6);
  }
};

Ennemis.def('controleur', {
  nom: 'Le Contrôleur', famille: 'BOSS', pv: 1400, vol: true, boite: { l: 64, h: 46 }, masse: 60, score: 2000, ferraille: 12, special: 10, explose: 2, rayonDessin: 112, entree: .9, phases: [.6, .3],
  init(e) {
    e.echelle *= 1.2; e.boite.l *= 1.2; e.boite.h *= 1.2; e.demiL = e.boite.l / 2;
    const m = e.m, sol = EN.sol(e.x, e.y), s = e.echelle, K = Controleur;
    m.phase = 1; m.sol = sol; m.rail = sol - K.RAIL; m.cible = e.x; m.i = 0; m.cote = 1; m.attente = .5;
    m.ext = 0; m.leve = 0; m.incl = 0; m.gueule = 0; m.pince = 0; m.ouv = 0; m.orbe = 0; m.trappe = 0; m.feu = 0; m.ang = U.PI / 2; m.balai = 0; m.ph = 0;
    m.casse = 0; m.xc = 0; m.tg = 0; m.n = 0; m.c = 0; m.z = null; m.agonie = 0; m.tx2 = 0; m.aide = 0; m.vers = 1; m.dir = -1; m.xFin = 0; m.zx = 0; m.porte = false; m.suite = false; m.blinde = 0; m.dur = .5; m.vy = 0; m.choc = 0;
    m.herisse = 0; m.flot = 0; m.cabre = 0;
    m.pvx = -4; m.pvy = -46; m.oy = 0; m.bx = e.x; m.by = e.y; m.gx = e.x; m.gy = e.y;
    if (!EN.enPlanche) e.x = Monde.cam.x + Monde.largeurVue() + 90;
    e.y = m.rail + K.PEND * s; e.etat = 'entree'; e.face = -1;
    if (m.phase0 >= 2) { e.pv = Math.round(e.pvMax * (m.phase0 >= 3 ? .3 : .6)) + (m.phase0 >= 3 ? 1 : 0); m.phase = 2; }      // essais : ?phase=2|3
  },
  ia(e, dt, o) {
    const K = Controleur, m = e.m, J = Joueur, s = e.echelle, P2 = m.phase === 2;
    e.tEtat += dt; m.tx2 -= dt; m.tg -= dt; m.blinde -= dt; e.vy = 0;
    let gueule = 0, pince = 0, ouv = 0, trappe = 0, leve = 0, incl = U.borne(-e.vx * e.face * .0011, -.28, .28), et = e.etat, herisse = 0, flot = 0, cabre = 0;
    const G = EN.gauche() + 70, Dr = EN.droite() - 70, ZD = Monde.cam.x + Monde.largeurVue() - K.BORD_D - 46 * s;      // ZD : centre le plus à droite d'un cercle de poinçon

    if (et === 'agonie') {                                   // mort : la machine se disloque avant d'exploser
      m.agonie -= dt; e.vx = U.pousse(e.vx, 0, 900 * dt); trappe = 1; gueule = 1; ouv = 1; incl = -.22 + Math.sin(e.t * 34) * .08;      // il se cabre, gueule ouverte
      if (m.tg <= 0) {
        m.tg = .12; e.eclair = .05; Monde.secousse(.16); const bx = e.x + (U.rv() - .5) * 84 * s, by = e.y - 4 - U.rv() * 50 * s;
        EN.boum(bx, by, .75 + U.rv() * .7, 0); EN.fumee(bx, by, 2, 11); EN.etincelles(bx, by, U.rv() * U.TAU, 7, '#ffd9a0', 1.3); EN.epave(bx, by, 1, 3.4, '#514e69');
      }
      if (m.agonie <= 0) { e.intouchable = false; Ennemis.tue(e, -e.face); return; }
    } else if (et === 'transition') {
      K.vaA(e, U.borne(e.x, G, Math.min(Dr, ZD - 8 * s)), 160, 4, dt); gueule = e.tEtat < 1.3 ? 1 : 0; incl = Math.sin(e.t * 27) * .09 * Math.max(0, 1 - e.tEtat / 1.8);
      if (m.ext > 0) m.ext = Math.max(0, m.ext - 300 * dt);
      if (m.tg <= 0) { m.tg = .09; EN.etincelles(e.x - e.face * 20 * s, e.y - 34 * s, U.rv() * U.TAU, 3, '#ffd9a0', .9); if (U.rv() < .4) EN.fumee(e.x - e.face * 18, e.y - 40, 1, 8); }
      if (m.vers === 3) {
        if (m.n === 0 && e.tEtat > .2) { m.n = 1; m.xc = e.x; m.casse = .01; Particules.explosion(e.x, m.rail, 1.1); Monde.secousse(.3); Sons.joue('explosion'); }
        if (m.casse > 0) m.casse = Math.min(1, m.casse + dt * 1.6);
        if (m.n === 1) incl += Math.sin(e.t * 5.5) * .16;
        if (m.n === 1 && e.tEtat > 1.1) { m.n = 2; m.z = EN.zone(e.x, m.sol, 54 * s, .9, 0); Sons.joue('alerte'); }       // (transition : il s'est recentré sous ZD, voir plus haut)
        if (e.tEtat >= 2) {                                    // le bras lâche : chute
          m.phase = 3; m.z = null; K.va(e, 'chute'); m.vy = 0; m.ext = 0;
          Particules.explosion(e.x, m.rail + 10, 1.3); EN.epave(e.x, m.rail + 6, 7, 3.6, '#37344a'); Monde.secousse(.3); Sons.joue('explosion');
        }
      } else if (e.tEtat >= 2) { m.phase = 2; m.i = 0; e.intouchable = false; K.va(e, 'glisse'); m.attente = .35; }
    } else if (et === 'chute') {
      m.vy += 1900 * dt; e.y += m.vy * dt; incl = .25; ouv = 1; e.intouchable = true;
      if (e.y >= m.sol) {
        e.y = m.sol; m.vy = 0; e.intouchable = false; K.frappe(e.x, m.sol, 1.3); Particules.explosion(e.x - e.face * 24, m.sol - 30, .9);
        if (J.vivant && Math.abs(J.x - e.x) < 50 * s && J.y > m.sol - 52) J.touche(30, Math.sign(J.x - e.x) || 1, true, null);
        K.va(e, 'releve'); m.dur = .8;
      }
    } else if (et === 'releve') {
      e.vx = U.pousse(e.vx, 0, 1400 * dt); incl = U.mix(.26, .06, Math.min(1, e.tEtat / m.dur)); m.feu = 1;
      if (e.tEtat >= m.dur) { o.regarde(e); K.va(e, 'cvise'); m.c = 0; }
    } else if (et === 'cvise') {                             // annonce de la charge : bande rouge, griffes qui raclent
      e.vx = U.pousse(e.vx, 0, 1400 * dt); gueule = 1; incl = -.2 * Math.min(1, e.tEtat / .45); cabre = 1; herisse = 1; e.alerte = 1;       // il se cabre sur ses pinces, écailles dressées
      if (m.c === 0) {
        m.c = 1; o.regarde(e); let dir = e.face;
        if (dir > 0 ? Dr - e.x < 120 : e.x - G < 120) { dir = -dir; e.face = dir; }
        m.dir = dir; m.xFin = dir > 0 ? Dr : G;
        m.z = EN.bande(e.x, m.xFin + (dir > 0 ? 0 : -30), m.sol, .6, dir); Sons.joue('alerte');
      }
      if (m.tg <= 0) { m.tg = .06; EN.etincelles(e.x + e.face * 36 * s, m.sol - 1, e.face > 0 ? U.PI * 1.15 : -.15 * U.PI, 2, '#ffc070', .8); }
      if (e.tEtat >= .6) { K.va(e, 'ccharge'); m.z = null; m.porte = false; Sons.joue('tirEnnemi'); }
    } else if (et === 'ccharge') {
      e.vx = m.dir * 800; gueule = 1; incl = .14; herisse = .6; e.alerte = 1; m.ph += dt * 7;
      if (!m.porte && Math.abs(J.x - (e.x + m.dir * 22)) < 38 * s && J.y > m.sol - 46 * s && J.touche(30, m.dir, true, null)) m.porte = true;
      if (m.tg <= 0) { m.tg = .035; Particules.gerbe(e.x - m.dir * 24, m.sol, 2, -m.dir, 1); EN.etincelles(e.x - m.dir * 30, m.sol - 2, m.dir > 0 ? U.PI * 1.1 : -.1 * U.PI, 2, '#ffc070', .9); }
      if ((e.x - m.xFin) * m.dir >= 0 || e.tEtat > 1.2) {
        e.vx = 0; e.x = U.borne(e.x, G, Dr); K.va(e, 'encastre'); Monde.secousse(.45); Monde.gel(.05); Sons.joue('explosion');
        EN.etincelles(e.x + m.dir * 40, m.sol - 10, m.dir > 0 ? U.PI : 0, 20, '#ffd9a0', 1.3); Particules.gerbe(e.x + m.dir * 34, m.sol, 10, -m.dir, 1.5); EN.fumee(e.x + m.dir * 30, m.sol - 12, 4, 10);
      }
    } else if (et === 'encastre') {
      e.vx = 0; trappe = 1; incl = .3 + Math.sin(e.t * 13) * .02 * Math.max(0, 1 - e.tEtat); herisse = -.7;
      if (m.tg <= 0) { m.tg = .2; EN.fumee(e.x - e.face * 12, e.y - 52, 1, 6, '#3a3148'); }
      if (e.tEtat >= 1.2) { K.va(e, 'releve'); m.dur = .35; }
    } else if (et === 'entree') {
      K.vaA(e, U.borne(m.cible, G, Dr), 300, 3, dt);
      if (Math.abs(e.x - U.borne(m.cible, G, Dr)) < 14 || e.tEtat > 2.4) { K.va(e, 'glisse'); m.attente = .7; }
    } else if (et === 'glisse') {
      o.regarde(e); let cx = J.x + m.cote * 150;
      if (cx < G || cx > Dr) { m.cote = -m.cote; cx = J.x + m.cote * 150; }
      K.vaA(e, U.borne(cx, G, Dr), P2 ? 330 : 250, 3.2, dt); m.attente -= dt; flot = 1;
      const cl = (e.t * .46) % 1; gueule = cl < .05 || (cl > .1 && cl < .15) ? .55 : 0; ouv = .16 + .16 * Math.sin(e.t * 3.1); incl += Math.sin(e.t * 1.6) * .03;       // au repos : il flotte, claque deux fois des mâchoires, fait jouer ses pinces
      if (m.ext > 0) m.ext = Math.max(0, m.ext - 300 * dt);
      if (m.attente <= 0 && o.peutAttaquer(e) && Math.abs(e.vx) < 130) {
        const seq = P2 ? K.SEQ2 : K.SEQ1, a = seq[m.i++ % seq.length];
        K.va(e, a); m.n = 0; m.c = 0; m.balai = 0; Sons.joue('alerte');
      }
    } else if (et === 'tickets') {                           // gueule ouverte, éventail de 5 traits orange, figé à 0,42 s
      e.vx = U.pousse(e.vx, 0, 900 * dt); gueule = 1; e.alerte = 1; herisse = 1; incl += .1 * Math.min(1, e.tEtat / .4);       // il baisse le museau et se hérisse
      if (e.tEtat < .42) { o.regarde(e); m.ang = Math.atan2((J.y - 28) - m.by, J.x - m.bx); }
      if (e.tEtat >= .62) {
        for (let i = -2; i <= 2; i++) EN.tire(m.bx, m.by, m.ang + i * .2, K.TICKET);
        m.choc = 1; m.incl -= .22; m.n = P2 ? 1 : 0; m.c = .4; K.va(e, 'crache');       // recul : le museau saute
      }
    } else if (et === 'crache') {
      e.vx = U.pousse(e.vx, 0, 900 * dt); gueule = m.n > 0 || e.tEtat < .22 ? 1 : 0;
      if (m.n > 0) { m.c -= dt; e.alerte = 1; if (m.c <= 0) { m.n = 0; for (let i = 0; i < 4; i++) EN.tire(m.bx, m.by, m.ang + (i - 1.5) * .2, K.TICKET); m.choc = 1; m.incl -= .18; } }
      if (e.tEtat > (P2 ? .95 : .55)) { K.va(e, 'glisse'); m.attente = P2 ? .65 : 1; if (U.r() < .5) m.cote = -m.cote; }
    } else if (et === 'survol') {                            // vient se placer au-dessus du joueur
      o.regarde(e); K.vaA(e, U.borne(J.x, G - 44, Math.min(Dr + 44, ZD)), P2 ? 520 : 430, 7, dt);
      if (e.tEtat >= (P2 ? .45 : .6) && J.x > ZD) { K.va(e, 'tickets'); m.n = 0; m.c = 0; Sons.joue('alerte'); }      // héros acculé à droite : pas de cercle sous les boutons, il crache
      else if (e.tEtat >= (P2 ? .45 : .6)) {
        m.zx = U.borne(e.x + e.vx * .06, G - 44, Math.min(Dr + 44, ZD)); m.z = EN.zone(m.zx, m.sol, 46 * s, P2 ? .75 : .9, 0); K.va(e, 'parme'); Sons.joue('alerte');
      }
    } else if (et === 'parme') {                             // annonce : cercle rouge au sol, le poinçon se rétracte et rougit
      e.vx = (m.zx - e.x) * 9; leve = 1; e.alerte = 1; incl = 0; herisse = 1;
      if (e.tEtat >= (P2 ? .75 : .9)) { e.vx = 0; e.x = m.zx; m.z = null; K.va(e, 'frappe'); Sons.joue('tirEnnemi'); }
    } else if (et === 'frappe') {
      e.vx = 0; incl = 0; const plein = (m.sol - e.y) / s + 5;
      m.ext = Math.min(plein, m.ext + 1700 * dt);
      if (m.ext >= plein) {
        K.frappe(e.x, m.sol, 1);
        if (J.vivant && Math.abs(J.x - e.x) < 42 * s && J.y > e.y - 8) J.touche(30, Math.sign(J.x - e.x) || 1, true, null);
        K.va(e, 'coince');
        if (!m.aide) { m.aide = 1; Interface.dit('ARIA', 'Il est coincé. Son cœur est à nu : tire.', 2.4); }
      }
    } else if (et === 'coince') {                            // poinçon planté dans le toit : 1,5 s d'ouverture
      e.vx = 0; trappe = 1; herisse = -.7; ouv = .5 + .5 * Math.sin(e.t * 17); leve = -1.5 + .3 * Math.abs(Math.sin(e.t * 10)); incl = Math.sin(e.t * 10) * .035;       // il tire sur son poinçon, les pinces battent dans le vide m.ext = (m.sol - e.y) / s + 5;
      if (m.tg <= 0) { m.tg = .17; EN.etincelles(e.x, m.sol - 1, -U.PI / 2, 3, '#ffd9a0', .8); EN.fumee(e.x - e.face * 11 * s, e.y - 50 * s, 1, 5, '#3a3148'); }
      if (e.tEtat >= 1.5) { K.va(e, 'glisse'); m.attente = P2 ? .5 : .85; if (U.r() < .5) m.cote = -m.cote; Particules.gerbe(e.x, m.sol, 5, 0, 1); }
    } else if (et === 'pince') {                             // annonce bleue : pinces écartées, la boule grossit, trois traits bleus
      e.vx = U.pousse(e.vx, 0, 900 * dt); pince = 1; ouv = 1; e.alerte = 1; herisse = .7; m.orbe = Math.min(1, e.tEtat / .75);
      if (e.tEtat < .5) { o.regarde(e); m.ang = Math.atan2((J.y - 28) - m.gy, J.x - m.gx); }
      if (e.tEtat >= .75) { K.va(e, 'balaie'); m.n = 5; m.c = 0; }
    } else if (et === 'balaie') {
      e.vx = U.pousse(e.vx, 0, 900 * dt); pince = m.n > 0 || e.tEtat < .7 ? 1 : 0; ouv = m.n > 0 ? 1 : 0; m.c -= dt;
      if (m.n > 0) { m.balai = U.vers(m.balai, (5 - m.n) / 4 - .5, 20, dt); m.orbe = .5; e.alerte = 1; } else m.orbe = 0;
      if (m.c <= 0 && m.n > 0) { const i = 5 - m.n; EN.tire(m.gx, m.gy, m.ang + (i - 2) * .19 * e.face, K.ORBE); m.n--; m.c = .11; }
      if (e.tEtat > 1.2) { K.va(e, 'glisse'); m.attente = .6; m.balai = 0; }
    } else if (et === 'etourdi') {                           // une boule renvoyée l'a touché : 3 s inerte, cœur ouvert
      e.vx = U.pousse(e.vx, 0, 500 * dt); trappe = 1; pince = .45; ouv = 1; m.orbe = 0; incl = .12 + Math.sin(e.t * 3) * .1; leve = -.5; herisse = -.7; gueule = .5 + .3 * Math.sin(e.t * 4.3);       // il pend, gueule molle
      if (m.tg <= 0) { m.tg = .12; EN.etincelles(e.x + (U.rv() - .5) * 50, e.y - 20 - U.rv() * 26, U.rv() * U.TAU, 3, '#bfe4ff', .8); }
      if (e.tEtat >= 3) { K.va(e, 'glisse'); m.attente = .5; }
    }

    // étincelles du chariot quand il file sur le rail
    if (m.phase < 3 && Math.abs(e.vx) > 170 && m.tg <= 0) { m.tg = .05; EN.etincelles(e.x, m.rail - 2, e.vx > 0 ? U.PI * .85 : U.PI * .15, 2, '#bfe4ff', .7); }
    if (m.phase === 3 && e.etat !== 'chute' && U.rv() < dt * 14) { const q = Particules.emet(Particules.FEU, e.x - e.face * 34 * s, e.y - 30 * s, -e.face * 30, -40, .35, 9 + U.rv() * 7, '#ff8a2a'); q.retard = 0; if (U.rv() < .4) EN.fumee(e.x - e.face * 36 * s, e.y - 40 * s, 1, 8); }
    m.gueule = U.vers(m.gueule, gueule, 14, dt); m.pince = U.vers(m.pince, pince, 9, dt); m.ouv = U.vers(m.ouv, ouv, 12, dt);
    m.trappe = U.vers(m.trappe, trappe, 12, dt); m.leve = U.vers(m.leve, leve, 9, dt); m.incl = U.vers(m.incl, incl, 7, dt);
    m.choc = U.vers(m.choc || 0, 0, 9, dt); m.herisse = U.vers(m.herisse, herisse, 11, dt); m.flot = U.vers(m.flot, flot, 4, dt); m.cabre = U.vers(m.cabre, cabre, 9, dt);
    if (m.phase < 3) e.y = m.rail + (K.PEND - m.leve * 9 + Math.sin(e.t * 2.2) * 1.8 * m.flot) * s;
    K.reperes(e);
  },
  // blindage (50 %), point faible (×2), paliers de phase, boule renvoyée, agonie
  pare(e, degats, dir, q) {
    const K = Controleur, m = e.m, et = e.etat;
    if (et === 'agonie' || et === 'transition' || et === 'chute') return true;
    if (q && q.renvoye && m.phase === 2 && et !== 'etourdi') {
      K.va(e, 'etourdi'); if (m.z) { m.z.on = false; m.z = null; } if (m.ext > 0) m.ext = 0;
      Particules.texte(e.x, e.y - 74, 'ÉTOURDI', '#bfe4ff', 13); Particules.anneau(e.x, e.y - 24, 70, '#5aa8ff', .4); Monde.secousse(.35); Monde.gel(.08);
    }
    const faible = e.etat === 'coince' || e.etat === 'etourdi' || e.etat === 'encastre', k = faible ? (m.phase === 3 ? 1.5 : 2) : .5; m.kAff = k;
    const seuil = m.phase === 1 ? .6 * e.pvMax : m.phase === 2 ? .3 * e.pvMax : 0, apres = e.pv - degats * k;
    if (apres > seuil) {                                     // pas de mot d'état sur le coup qui fait basculer la phase : « BLINDAGE FENDU » s'écrit seul
      if (faible) { if (m.tx2 <= 0) { m.tx2 = .3; Particules.texte(e.x, e.y - 78, 'POINT FAIBLE', '#ffd66a', 13); } m.blinde = Math.max(m.blinde, 1.5); }
      else if (m.blinde <= 0) { m.blinde = 2.5; m.tx2 = Math.max(m.tx2, .9); Particules.texte(e.x, e.y - 56, 'BLINDÉ', '#ffb24a', 13); }
    }
    if (apres <= seuil) {
      if (m.phase < 3) { e.pv = seuil + degats; m.suite = true; return false; }
      e.pv = 1; e.intouchable = true; K.va(e, 'agonie'); m.agonie = 1.5; m.tg = 0; if (m.z) { m.z.on = false; m.z = null; }
      Monde.ralenti(.35, .6); Monde.secousse(.5); Sons.joue('explosionGrosse'); Particules.anneau(e.x, e.y - 24, 90, '#ffd0a0', .4);
      return true;
    }
    e.pv = apres + degats; return false;
  },
  surCoup(e) { const m = e.m; m.choc = Math.max(m.choc || 0, .5); if (m.phase < 3 && e.etat !== 'coince' && e.etat !== 'parme' && e.etat !== 'frappe') m.incl -= .035 * (m.kAff || 1); if (m.suite) { m.suite = false; Controleur.transition(e); } },
  surMort(e) {
    const y = e.y - 24, f = e.face;
    EN.epave(e.x, y, 14, 5.4, '#37344a'); EN.epave(e.x, y, 6, 4.4, '#74718e'); EN.epave(e.x, y, 4, 3.6, '#c08a2c'); EN.epave(e.x + f * 26, y, 5, 4.6, '#d4cdc2');
    EN.boum(e.x - f * 30, y - 10, 1.3, .12); EN.boum(e.x + f * 34, y + 6, 1.5, .28); EN.boum(e.x - f * 8, y - 30, 1.1, .46); EN.boum(e.x + f * 10, y + 4, 1.9, .68); EN.boum(e.x - f * 44, y + 8, .9, .9);
    EN.fumee(e.x, y, 8, 16); Monde.secousse(.6);
  },
  dessine(c, e) { Controleur.dessine(c, e); },
  lumiere(e, L) {
    if (e.mort) return;
    const K = Controleur, m = e.m, s = e.echelle, et = e.etat;
    K.monde(e, 31, -28); const ox = EN.px, oy = EN.py, al = et === 'tickets' || et === 'parme' || et === 'pince' || et === 'cvise';
    L.halo(ox, oy, (al ? 15 : 11) * s, al ? '#ff8a2a' : '#ff5a36', .7);
    if (!EN.enPlanche && m.phase === 3) Decors.refletLumiere(ox, e.y - 4, 30, '#ff5a36', .6);
    if (m.gueule > .1) L.halo(m.bx, m.by, 13 * m.gueule * s, '#ff8a2a', .6 * m.gueule);
    if (et === 'tickets') { const f = e.tEtat / .62; for (let i = -2; i <= 2; i++) EN.annonce(L, m.bx, m.by, m.ang + i * .2, f * (i ? .75 : 1), '#ff8a2a', 380); }
    else if (et === 'crache' && m.n > 0) { for (let i = 0; i < 4; i++) EN.annonce(L, m.bx, m.by, m.ang + (i - 1.5) * .2, .7, '#ff8a2a', 380); }
    else if (et === 'pince') { const f = e.tEtat / .75; for (let i = -1; i <= 1; i++) EN.annonce(L, m.gx, m.gy, m.ang + i * .38, f * .8, '#5aa8ff', 330); }
    else if (et === 'parme' || et === 'frappe') { K.monde(e, 0, (m.ext || 0) + 2); L.halo(EN.px, EN.py, 20 * s, '#ff2a3c', .9); L.rayon(EN.px, EN.py, EN.px, m.sol, 2.2, '#ff2a3c', .35 + .5 * Math.min(1, e.tEtat), false); }
    if (m.orbe > .02) L.halo(m.gx, m.gy, (10 + 22 * m.orbe) * s, '#5aa8ff', .95);
    if (m.trappe > .3 && ((e.t * 12) | 0) % 2) { K.monde(e, -11, -44); L.halo(EN.px, EN.py, 26 * s, '#ffffff', .9); }
    if (m.phase < 3) { if (((e.t * 5) | 0) % 2) L.halo(e.x - e.face * 15 * s, m.rail, 9, '#ff5a36', .6); }
    else {
      K.monde(e, -36, -26); L.halo(EN.px, EN.py, 26 * s, '#ff8a2a', .7);
      if (et === 'ccharge') L.rayon(e.x - m.dir * 30, e.y - 30, e.x - m.dir * 120, e.y - 30, 12, '#ff5a36', .4, false);
    }
  }
});

// Crochets : le rail se peint derrière les ennemis ; un boss ne se laisse pas étourdir par les armes (son propre étourdissement est un état).
(function () {
  const rendu = Ennemis.rendu, maj = Ennemis.maj;
  Ennemis.rendu = function (c) { for (const e of this.actifs) if (e.def.id === 'controleur' && !e.mort && e.m.phase < 3 + (e.m.casse > 0 ? 1 : 0)) Controleur.rail(c, e); rendu.call(this, c); };
  Ennemis.maj = function (dt) { for (const e of this.actifs) if (e.def.id === 'controleur') e.sonne = 0; maj.call(this, dt); };
})();
