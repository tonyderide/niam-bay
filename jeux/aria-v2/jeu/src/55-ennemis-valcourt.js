'use strict';
// ───────── Capitaine Irène Valcourt et son exosquelette de pompier, la « Sentinelle » — rivale de la mission 3, trois phases, épargnable ─────────
// Langage « Signal » : aplats anguleux, deux tons, pas de contour ; rouge pompier, bandes réfléchissantes, casque chromé ; un seul signal : la visière.
// Phase 1 (100–65 %, dans le hall) : LANCE À EAU (visée orange 0,75 s, jet tendu 1,1 s : il repousse — s'accroupir ou sauter) ;
//                                    CHARGE au pavois (bande rouge 0,65 s, imparable : sauter ou esquiver), puis ESSOUFFLÉE 1,5 s : genoux à nu (dégâts ×2).
// Phase 2 (65–30 %, sur le train)  : la lance vise le toit : NAPPE rasante (sauter) ; MUR DE FLAMMES qui court sur le toit (rouge : sauter), deux de suite.
// Phase 3 (30–0 %, visière fendue) : BOND au centre (cercle rouge 0,9 s) d'où partent deux murs de flammes ; double charge ; tout est plus vif.
// Hors essoufflement la carapace encaisse (70 %) ; pavois levé de face : 30 %. Une caténaire qui la cueille en pleine charge l'étourdit.
// Elle ne meurt pas : à 0 elle met un genou à terre (état « battue », Valcourt.demande = vrai) et la mission ouvre le choix ; puis Valcourt.epargne(e) ou Valcourt.acheve(e).
// Options de création : { acte: 1 } tombe de la verrière et rompt à 65 % (e.m.partie = vrai) ; { acte: 2 } attend sur le toit à 65 % (à 30 % si Valcourt.reprise3).
// Repère local : origine entre les pieds, x vers l'avant, y vers le bas ; elle mesure 99 unités.
const Valcourt = {
  C: { rouge: '#b1352b', rougeC: '#de5a3c', rougeO: '#6e2024', nuit: '#15131f', acier: '#262335', acierM: '#37344a', acierC: '#514e69',
    chrome: '#d6d2e2', chromeO: '#8f8ba6', bande: '#f2dc82', bandeO: '#ad8f44', visiere: '#ff8a2a', eau: '#bfeeff' },
  TORSE: [-13, -34, 8, -37, 16, -27, 14, -9, 8, 0, -9, 0, -14, -11], TORSE_C: [-13, -34, 8, -37, 16, -27, 3, -25, -12, -24], TORSE_O: [-14, -11, -9, 0, 8, 0, 14, -9, 4, -6, -8, -6],
  BANDE1: [-13.4, -21, 15.4, -22.6, 15, -19.4, -13.6, -17.8], BANDE2: [-13.8, -14, 14.6, -15.4, 14.2, -12.4, -13.8, -11],
  BASSIN: [-10, -2, 9, -2, 11, 6, 2, 9, -9, 7],
  CUVE: [-25, -31, -21, -37, -14, -37, -12, -32, -12, -8, -15, -4, -22, -4, -25, -9], CUVE_O: [-18, -37, -14, -37, -12, -32, -12, -8, -15, -4, -18, -4],
  CASQUE: [-8, -1, -9.5, -9, -5, -15.5, 2, -17.5, 8, -14, 10.5, -7, 10.5, 0, 4, 2, -6, 1], CASQUE_O: [-8, -1, -9.5, -9, -6, -13, -3, -6, 1, -1, 4, 2, -6, 1],
  CIMIER: [-7, -14, 1.5, -20.5, 8, -15, 2, -17.5], VISIERE: [.5, -10.6, 10.9, -9, 11.2, -3.4, 2.6, -2.4], MENTON: [3, -3, 10.5, -3, 8, 2.5, 3, 2.5], BAVOLET: [-8, -3, -13.5, 2, -12, 9, -5, 5],
  EPAULE: [-9, -3, -5, -9, 5, -10, 10, -4, 8, 5, -6, 6], EPAULE_C: [-9, -3, -5, -9, 5, -10, 10, -4, 0, -3],
  LANCE: [-9, -3, 22, -2.6, 25, -4.4, 35, -3.8, 35, 3.8, 25, 4.4, 22, 2.6, -9, 3], LANCE_C: [-9, -3, 22, -2.6, 25, -4.4, 35, -3.8, 35, -1.6, -9, -1.2], VEILLEUSE: [6, 3.6, 27, 5.2, 27, 7.4, 6, 6.4],
  PAVOIS: [-6, -24, 7, -26, 12, -5, 7, 17, -5, 19, -9, -2], PAVOIS_C: [-6, -24, 7, -26, 12, -5, 4, -6, -1, -20], CHEVRON: [-4, 2, 3, -5, 9, 1, 9, 5, 3, -1, -4, 6],
  BOTTE: [-8, 0, -7, -8, 4, -9, 14, -3.4, 15, 0], TIBIA: [-3, -2, 6, -1, 7.4, 17, 1, 20],
  SEQ: [['lance', 'charge'], ['nappe', 'flammes', 'charge', 'lance'], ['bond', 'charge', 'nappe', 'flammes']],
  murs: [], demande: false, reprise3: false, phase3: false, hesite: 0,
  passe: null,           // choix fait à la partie précédente ('epargnee' | 'achevee'), posé par la mission : sa première réplique s'en souvient
  _o: { jx: 0, jy: 0, ex: 0, ey: 0 }, X: 0, Y: 0,
  ZB: null,
  MARGE_D: 200,          // elle ne s'arrête jamais à moins de 200 unités du bord droit (la zone du pouce) : son flanc droit reste à gauche de x écran L − 245
  K: .9,                 // part des dégâts qui traverse la carapace hors essoufflement (0,7 au tour 2 : 82 s de duel)
  SEP: 42,               // distance minimale entre ses pieds et ceux du héros : jamais superposés

  va(e, etat) { e.etat = etat; e.tEtat = 0; },
  // réplique en combat : jamais par-dessus une autre voix, pas plus d'une toutes les 6 s
  dit(e, texte, force) { const m = e.m; if (!force && (m.tDit > 0 || Interface.voix || Interface.file.length)) return; Interface.dit('VALCOURT', texte, 1.6 + texte.length * .045); m.tDit = 6; },
  // point du buste (repère de la hanche, incliné) → repère local, dans V.X / V.Y
  rot(e, lx, ly) { const m = e.m, ca = Math.cos(m.incl), sa = Math.sin(m.incl); this.X = lx * ca - ly * sa; this.Y = m.hy + lx * sa + ly * ca; },
  // repères monde recalculés chaque image : bouche de la lance (m.bx, m.by, angle monde m.ba), genou (m.kx, m.ky), visière (m.ox, m.oy)
  reperes(e) {
    const m = e.m, s = e.echelle, f = e.face;
    m.hy = -44 + 15 * m.genou + Math.abs(Math.sin(m.ph * U.TAU)) * 1.6 * m.w + (m.baisse > 0 ? 12 : 0)
      + Math.sin(m.resp) * m.ampR * (1 - Math.min(1, m.w)) + m.ecrase * 9 + m.affaisse * 8;      // elle respire, s'écrase à la réception, s'affaisse quand la machine lâche
    this.rot(e, 5, -29); const a1 = m.vise + .85 + m.genou * .3, a2 = m.vise - .12;
    const kb = m.kick * 5;                                     // recul de la lance : le bras encaisse le jet
    m.cx = this.X + Math.cos(a1) * 13 - Math.cos(m.vise) * kb * .5; m.cy = this.Y + Math.sin(a1) * 13 - Math.sin(m.vise) * kb * .5; m.mx = m.cx + Math.cos(a2) * 13 - Math.cos(m.vise) * kb * .5; m.my = m.cy + Math.sin(a2) * 13 - Math.sin(m.vise) * kb * .5;
    m.bx = e.x + f * s * (m.mx + Math.cos(m.vise) * 35); m.by = e.y + s * (m.my + Math.sin(m.vise) * 35); m.ba = f > 0 ? m.vise : U.PI - m.vise;
    this.rot(e, 9, -51); m.ox = e.x + f * s * this.X; m.oy = e.y + s * this.Y;
    m.kx = e.x + f * s * 9; m.ky = e.y - 24 * s;
  },
  jambe(c, e, k, cuisse, tibia, plaque) {
    const E = EN, C = this.C, m = e.m, o = this._o, g = m.genou, ph = m.ph * U.TAU + k * U.PI, w = m.w;
    let fx = Math.cos(ph) * 14 * w + (k ? -5 : 6), fy = -Math.max(0, Math.sin(ph)) * 8 * w;
    if (g > 0) { fx = U.mix(fx, k ? -15 : 15, g); fy *= 1 - g; }
    if (m.gratte > 0 && k) fx -= 6 + Math.sin(e.t * 26) * 5;
    if (m.air > .02) { fx = U.mix(fx, k ? -15 : 12, m.air); fy = U.mix(fy, k ? -5 : -19, m.air); }       // en l'air : genou proche remonté, jambe lointaine qui traîne
    else if (m.ecrase > .05) fx += (k ? -5 : 5) * m.ecrase;                                              // réception : les appuis s'écartent
    const hx = k ? -3 : 3;
    Dessin.ik(hx, m.hy + 2, fx, fy - 7, 24, 24, -1, o);
    if (k && g > .6) { o.jx = 4; o.jy = -5; o.ex = -17; o.ey = -8; }                     // genou lointain posé au sol
    E.seg(c, hx, m.hy + 2, o.jx, o.jy, 15.5, 11.5, cuisse);
    E.seg(c, o.jx, o.jy, o.ex, o.ey, 10.5, 8.4, tibia);
    c.save(); c.translate(o.jx, o.jy); c.rotate(Math.atan2(o.ey - o.jy, o.ex - o.jx) - U.PI / 2); E.f(c, this.TIBIA, plaque); if (!k) E.rect(c, -1.6, 9, 7.4, 2.4, C.bande); c.restore();
    // genou : vérin à nu, il vire au blanc quand elle est essoufflée
    E.rect(c, o.jx - 4, o.jy - 4, 8, 8, C.nuit);
    if (!k && !Dessin.eclair) { c.fillStyle = m.faible > .3 ? (((e.t * 12) | 0) % 2 ? '#ffffff' : '#ffb060') : C.bandeO; c.fillRect(o.jx - 2.2, o.jy - 2.2, 4.4, 4.4); }
    c.save(); c.translate(o.ex, o.ey + 7); E.f(c, this.BOTTE, k ? C.nuit : C.acier); if (!k) E.rect(c, -6, -1.6, 19, 1.6, C.acierC); c.restore();
  },
  dessine(c, e) {
    const D = Dessin, E = EN, C = this.C, m = e.m, s = e.echelle;
    this.reperes(e);
    const fl = e.eclair > 0;            // impact : seuls le plastron, l'épaule et le casque blanchissent (la silhouette et les annonces restent lisibles)
    const tr = e.etat === 'battue' || e.etat === 'agonie' ? 1.2 : e.etat === 'souffle' ? .5 : 0, jx = tr ? (U.rv() - .5) * tr : 0;
    c.save(); c.translate(e.x + jx, e.y); c.scale(s * e.face, s);
    this.jambe(c, e, 1, '#3d1a22', '#1b1926', '#241a26');
    // bras lointain et pavois : rangé contre la hanche, levé devant pour la charge
    this.rot(e, -1, -29); const sx = this.X, sy = this.Y, gd = m.garde, px = U.mix(sx + 5, sx + 23, gd), py = U.mix(sy + 26, sy + 15, gd);
    E.seg(c, sx, sy, (sx + px) / 2 - 4, (sy + py) / 2 + 3, 8, 6, '#3d1a22'); E.seg(c, (sx + px) / 2 - 4, (sy + py) / 2 + 3, px, py, 6, 5, '#1b1926');
    // cuves dorsales (dans le repère du buste)
    c.save(); c.translate(0, m.hy); c.rotate(m.incl);
    E.f(c, this.CUVE, C.bande); E.f(c, this.CUVE_O, C.bandeO); E.rect(c, -24, -22, 12, 2.2, C.nuit); E.rect(c, -22, -40, 6, 3.4, C.acierC);
    c.restore();
    // tuyau : de la cuve à la lance
    this.rot(e, -18, -5); c.strokeStyle = D.T(C.nuit); c.lineWidth = 2.6; c.beginPath(); c.moveTo(this.X, this.Y); c.quadraticCurveTo(this.X + 6, this.Y + 20 + Math.sin(e.t * 5) * 2, m.mx - 4, m.my + 4); c.stroke();
    this.jambe(c, e, 0, C.rouge, C.acierM, C.rougeC);
    c.save(); c.translate(0, m.hy);
    E.f(c, this.BASSIN, C.acier);
    c.rotate(m.incl);
    E.f(c, this.TORSE, fl ? C.rougeC : C.rouge); E.f(c, this.TORSE_C, fl ? '#ffffff' : C.rougeC); E.f(c, this.TORSE_O, C.rougeO); E.f(c, this.BANDE1, C.bande); E.f(c, this.BANDE2, C.bande);
    E.rect(c, 2, -24.6, 13, 1.2, C.rougeO);
    if (m.faible > .1 && !D.eclair) { c.fillStyle = C.nuit; c.fillRect(-12, -9.5, 8, 1.4); c.fillRect(-12, -6.6, 8, 1.4); }      // évents ouverts
    // tête : casque chromé de pompier, cimier, bavolet, visière
    c.save(); c.translate(1, -38); c.rotate(m.tete); c.scale(1.14, 1.14);
    c.save(); c.rotate(-m.vent * .5); E.f(c, this.BAVOLET, C.nuit); c.restore();
    E.f(c, this.MENTON, C.nuit); E.f(c, this.CASQUE, fl ? '#ffffff' : C.chrome); E.f(c, this.CASQUE_O, C.chromeO); E.f(c, this.CIMIER, C.rouge);
    if (!D.eclair) {
      const fendue = m.phase >= 3, vif = e.etat === 'vise' || e.etat === 'cvise' || e.etat === 'fvise' || e.etat === 'bvise';
      c.fillStyle = e.etat === 'battue' || e.etat === 'souffle' ? (((e.t * 9) | 0) % 2 ? C.visiere : '#6a3018') : fendue && ((e.t * 17) | 0) % 7 === 0 ? '#6a3018' : vif ? '#ffd27a' : C.visiere;
      const p = this.VISIERE; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill();
      if (fendue) { c.strokeStyle = C.nuit; c.lineWidth = .9; c.beginPath(); c.moveTo(5, -9.4); c.lineTo(7.4, -6.6); c.lineTo(6.2, -5.4); c.lineTo(8.8, -3.2); c.stroke(); }
    }
    c.restore();
    c.restore();
    // pavois
    c.save(); c.translate(px, py); c.rotate(U.mix(.5, -.06, gd)); E.f(c, this.PAVOIS, C.rougeO); E.f(c, this.PAVOIS_C, C.rouge); E.f(c, this.CHEVRON, C.bande); E.rect(c, -8.6, -3, 1.6, 20, C.acierC); c.restore();
    // bras proche et lance
    this.rot(e, 5, -29); const ex = this.X, ey = this.Y;
    E.seg(c, ex, ey, m.cx, m.cy, 9, 7, C.rouge); E.seg(c, m.cx, m.cy, m.mx, m.my, 7, 6, C.acierM); E.rect(c, m.cx - 3, m.cy - 3, 6, 6, C.nuit);
    c.save(); c.translate(ex, ey); c.rotate(m.incl); E.f(c, this.EPAULE, C.rouge); E.f(c, this.EPAULE_C, fl ? '#ffffff' : C.rougeC); E.rect(c, -4, 1.4, 11, 2, C.bande); c.restore();
    c.save(); c.translate(m.mx, m.my); c.rotate(m.vise);
    E.f(c, this.VEILLEUSE, C.nuit); E.f(c, this.LANCE, C.acier); E.f(c, this.LANCE_C, C.acierC); E.rect(c, 25, -4.4, 2.2, 8.8, C.chrome); E.rect(c, 32.8, -3.8, 2.2, 7.6, C.chrome); E.rect(c, 2, -3, 3, 6, C.bande);
    E.rect(c, -2.6, -3.4, 5.2, 7.4, C.nuit);
    if (m.feu > .05 && !D.eclair) { c.fillStyle = '#ffd27a'; c.beginPath(); c.moveTo(27, 5); c.lineTo(27 + 7 * m.feu + U.rv() * 3, 6.3); c.lineTo(27, 7.6); c.closePath(); c.fill(); }
    c.restore();
    c.restore(); D.eclair = false;
  },

  // ── murs de flammes : ils courent sur le toit, rouges (imparables), on les saute ──
  mur(x, y, dir, v, xFin) { for (const w of this.murs) if (!w.on) { w.on = true; w.x = x; w.y = y; w.dir = dir; w.v = v; w.xFin = xFin; w.t = 0; return w; } return null; },
  majMurs(dt) {
    const J = Joueur, P = Particules; let vivante = false;
    for (const e of Ennemis.actifs) if (e.def.id === 'valcourt') vivante = true;
    for (const w of this.murs) {
      if (!w.on) continue;
      if (!vivante) { w.on = false; continue; }
      w.t += dt; w.x += w.dir * w.v * dt;
      if (U.rv() < dt * 46) { const q = P.emet(P.FEU, w.x + (U.rv() - .5) * 14, w.y - U.rv() * 34, -w.dir * 40, -70 - U.rv() * 70, .3 + U.rv() * .2, 9 + U.rv() * 8, '#ff7a2a'); q.retard = 0; }
      if (U.rv() < dt * 12) P.emet(P.ETINCELLE, w.x, w.y - 30 - U.rv() * 20, (U.rv() - .5) * 90, -120 - U.rv() * 120, .5, 1, '#ffd27a', 200);
      if (J.vivant && Math.abs(J.x - w.x) < 13 && J.y > w.y - 44 && J.y < w.y + 20) J.touche(18, w.dir, true, null);
      if ((w.x - w.xFin) * w.dir >= 0) { w.on = false; P.vapeur(w.x, w.y - 16, 6, '#ffb060'); }
    }
  },
  // murs et jet d'eau, dans le repère monde, par-dessus les ennemis
  renduMonde(c) {
    const L = Lumiere, t = Jeu.tReel;
    for (const w of this.murs) {
      if (!w.on) continue;
      const a = Math.min(1, w.t * 6);
      for (let k = 0; k < 3; k++) {
        c.fillStyle = k === 0 ? '#ff4a1e' : k === 1 ? '#ffa02a' : '#fff0b8'; const l = 15 - k * 4.6, hh = (50 - k * 13) * a;
        c.beginPath(); c.moveTo(w.x - l, w.y);
        for (let i = 0; i <= 4; i++) { const u = i / 4, fx = w.x - l + u * 2 * l, fl = .62 + .38 * Math.sin(t * 19 + i * 2.3 + k + w.x * .05); c.lineTo(fx - w.dir * 5 * fl, w.y - hh * fl * (.55 + .45 * Math.sin(u * U.PI))); if (i < 4) c.lineTo(fx + l / 4, w.y - hh * .32 * fl); }
        c.lineTo(w.x + l, w.y); c.closePath(); c.fill();
      }
      L.halo(w.x, w.y - 22, 62, '#ff7a2a', .85); L.halo(w.x, w.y - 12, 24, '#ffe0a0', .8); L.halo(w.x - w.dir * 30, w.y + 2, 120, '#ff7a2a', .5, 9); L.halo(w.x, w.y - 30, 110, '#ff6a2a', .22); Decors.refletLumiere(w.x, w.y - 6, 40, '#ff7a2a', .9);
      L.rayon(w.x - 18, w.y - .6, w.x + 18, w.y - .6, 2, '#ff2a3c', .9, false);
    }
    for (const e of Ennemis.actifs) {
      if (e.def.id !== 'valcourt' || e.mort || e.etat !== 'jet') continue;
      const m = e.m, C = this.C;
      c.lineCap = 'round'; c.strokeStyle = 'rgba(143,220,245,.55)'; c.lineWidth = 9; c.beginPath(); c.moveTo(m.bx, m.by); c.lineTo(m.jx, m.jy); if (m.mode) c.lineTo(m.jx2, m.jy); c.stroke();
      c.strokeStyle = C.eau; c.lineWidth = 4.6; c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke();
      L.rayon(m.bx, m.by, m.jx, m.jy, 6, '#8fdcf5', .5, false); if (m.mode) L.rayon(m.jx, m.jy - 2, m.jx2, m.jy - 2, 7, '#8fdcf5', .45, false);
      L.halo(m.bx, m.by, 16, '#bfeeff', .8); L.halo(m.mode ? m.jx2 : m.jx, m.jy, 26, '#bfeeff', .8);
    }
  },
  // ── annonces dessinées (elles remplacent le marquage générique d'EN pour ses zones : la zone reste active pour le robot et pour l'ATH) ──
  // couloir : la charge (hachures rouges qui filent au sol, trait de visée à hauteur de pavois, butée) ou le mur de flammes (dents de feu qui courent)
  couloir(c, e, z, u, cl) {
    const L = Lumiere, R = '#ff2a3c', d = z.dir || 1, x0 = z.x - z.rx, x1 = z.x + z.rx, dep = d > 0 ? x0 : x1, arr = d > 0 ? x1 : x0, y = z.y, feu = e.etat === 'fvise', lon = x1 - x0;
    const pas = 20, dec = (z.t * 190) % pas, front = (z.t * 560) % (lon + 60);
    c.fillStyle = '#ff6a70'; c.globalAlpha = .9 * cl; c.fillRect(x0, y - 1.3, lon, 1.5);
    for (let k = dec; k < lon - 6; k += pas) {
      const x = dep + d * k, vif = Math.abs(k - front) < 34;
      c.globalAlpha = (vif ? .95 : .3 + .5 * u) * cl; c.fillStyle = vif ? '#ffd9cf' : R;
      c.beginPath(); c.moveTo(x, y + 1.6); c.lineTo(x + d * 8, y + 1.6); c.lineTo(x + d * 3.5, y + 7.6); c.lineTo(x - d * 4.5, y + 7.6); c.closePath(); c.fill();      // hachure couchée par la vitesse
      if (feu) {                                               // dent de flamme au-dessus de la ligne : c'est là que le mur passera
        const h = (4 + 7 * u) * (.6 + .4 * Math.sin(z.t * 23 + k * .7));
        c.fillStyle = vif ? '#fff0b8' : '#ff8a2a'; c.beginPath(); c.moveTo(x - 3.4, y - 1.3); c.lineTo(x + 3.4, y - 1.3); c.lineTo(x - d * 2.4, y - 1.3 - h); c.closePath(); c.fill();
      }
    }
    // butée : là où elle s'arrêtera (charge) — équerre et double chevron
    if (!feu) {
      c.globalAlpha = (.55 + .45 * u) * cl; c.fillStyle = '#ff6a70'; c.fillRect(arr - 1.4, y - 30, 2.8, 30); c.fillRect(arr - (d > 0 ? 9 : 0), y - 30, 9, 2.2);
      for (let k = 0; k < 2; k++) { const x = arr - d * (12 + k * 9 + ((z.t * 40) % 9)); c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x + d * 6, y - 14); c.lineTo(x, y - 8); c.lineTo(x + d * 2.4, y - 14); c.closePath(); c.fill(); }
      L.rayon(e.x + d * 26, y - 44, arr, y - 44, 1 + u * 1.2, R, (.2 + .6 * u) * cl, u > .7);         // le trait de visée du pavois
    }
    c.globalAlpha = 1;
    L.rayon(x0, y - .6, x1, y - .6, 2.6, feu ? '#ff5a2a' : R, (.45 + .45 * u) * cl, false); L.halo(dep + d * Math.min(front, lon), y, 26, feu ? '#ffb060' : '#ff6a70', .5 * cl, 9);
  },
  // mire : là où elle va retomber (verrière, bond) — équerres qui se resserrent, chevrons qui convergent, colonne de chute
  mire(c, e, z, u, cl) {
    const L = Lumiere, R = '#ff2a3c', x = z.x, y = z.y, rx = z.rx, ou = rx * (1.3 - .3 * u);
    c.fillStyle = '#ff6a70'; c.globalAlpha = .9 * cl; c.fillRect(x - rx, y - 1.3, rx * 2, 1.5);
    for (let s = -1; s <= 1; s += 2) {
      c.globalAlpha = (.6 + .4 * u) * cl; c.fillStyle = '#ff6a70'; c.fillRect(x + s * ou - 1.3, y - 18, 2.6, 18); c.fillRect(x + s * ou - (s > 0 ? 9 : 0), y - 18, 9, 2.2);
      const dec = (z.t * 60) % 14;
      for (let k = rx - dec; k > 8; k -= 14) {                 // chevrons au sol, vers le centre
        c.globalAlpha = (.3 + .6 * u) * cl * Math.min(1, k / 20); c.fillStyle = R; const px = x + s * k;
        c.beginPath(); c.moveTo(px, y + 1.6); c.lineTo(px - s * 6, y + 4.6); c.lineTo(px, y + 7.6); c.lineTo(px - s * 2.6, y + 4.6); c.closePath(); c.fill();
      }
    }
    // colonne de chute : tirets qui descendent, de plus en plus serrés
    c.fillStyle = '#ff6a70'; const dy = (z.t * 260) % 22;
    for (let k = -220 + dy; k < -6; k += 22) { c.globalAlpha = (.15 + .7 * u) * cl * U.borne((k + 230) / 80, 0, 1); c.fillRect(x - 1, y + k, 2, 10); c.beginPath(); c.moveTo(x - 6, y + k + 10); c.lineTo(x, y + k + 16); c.lineTo(x + 6, y + k + 10); c.lineTo(x, y + k + 12.6); c.closePath(); c.fill(); }
    c.globalAlpha = 1;
    L.rayon(x - rx, y - .6, x + rx, y - .6, 2.6, R, (.45 + .45 * u) * cl, false); L.halo(x, y + 3, rx * .9, R, (.3 + .4 * u) * cl, 8);
    if (u > .3) L.rayon(x, y - 220, x, y, 1.2 + u, R, (u - .3) * .7 * cl, false);
  },
  annonces(c) {
    for (const e of Ennemis.actifs) {
      if (e.def.id !== 'valcourt' || e.mort) continue;
      const z = e.m.z; if (!z || !z.on) continue;
      const u = U.borne(z.t / z.duree, 0, 1), cl = u > .78 && ((z.t * 22) | 0) % 2 ? .55 : 1;
      if (z.bande) this.couloir(c, e, z, u, cl); else this.mire(c, e, z, u, cl);
    }
  },
  // masque (vrai) ou rend (faux) ses zones au marquage générique d'EN, le temps du rendu
  cache(oui) { for (const e of Ennemis.actifs) if (e.def.id === 'valcourt') { const z = e.m.z; if (!z) continue; if (oui) { e.m.zOn = z.on; z.on = false; } else z.on = !!e.m.zOn; } },
  // une caténaire passe à l'abscisse x : en pleine charge elle la prend de plein fouet, sinon elle se baisse
  catenaire(x) {
    for (const e of Ennemis.actifs) {
      if (e.def.id !== 'valcourt' || e.mort || e.intouchable || Math.abs(e.x - x) > 26) continue;
      const m = e.m;
      if (e.etat === 'charge' && m.tCat <= 0) {
        m.tCat = 2; e.vx = 0; this.va(e, 'souffle'); m.dur = 1.9; m.kAff = 1; e.pv = Math.max(e.pv - 45, 2); e.eclair = .1; Ennemis.chiffre(e, 45, null, true);
        Particules.texte(e.x, e.y - 112, 'CATÉNAIRE !', '#bfe4ff', 14); EN.etincelles(e.x, e.y - 90, U.PI, 26, '#bfe4ff', 1.5); Monde.secousse(.5); Monde.gel(.09); Sons.joue('explosion');
        this.dit(e, 'Hgn — ! Bien joué. Ça, c\'était dans le manuel.');
      } else m.baisse = .32;
    }
  },
  // ── issue du combat (appelées par la mission après le choix du joueur) ──
  epargne(e) { const m = e.m; this.va(e, 'epargnee'); m.issue = 1; },
  acheve(e) { const m = e.m; this.va(e, 'agonie'); m.issue = 2; m.tg = 0; Monde.ralenti(.35, .6); Monde.secousse(.5); Sons.joue('explosionGrosse'); },
  transition(e, vers) {
    const m = e.m; e.intouchable = true; e.vx = 0; if (m.z) { m.z.on = false; m.z = null; }
    Monde.ralenti(.45, .5); Monde.secousse(.4); Sons.joue('explosionGrosse'); EN.boum(e.x - e.face * 14, e.y - 62, .8, 0); EN.epave(e.x, e.y - 50, 5, 3.2, '#b1352b');
    if (vers === 'retraite') { this.va(e, 'retraite'); Interface.tais(); this.dit(e, 'Pas ici. Il y a des gens sous cette verrière. Sur le toit du 6 h 12, Kerouane.', true); }
    else if (vers === 'rage') { this.va(e, 'rage'); Valcourt.phase3 = true; Particules.texte(e.x, e.y - 112, 'VISIÈRE FENDUE', '#ffd0a0', 13); Interface.tais(); this.dit(e, 'Tu crois qu\'elle t\'a choisi ? Elle t\'a trié, Solal. Comme moi cette nuit-là.', true); }
    else {
      this.va(e, 'battue'); Particules.anneau(e.x, e.y - 40, 110, '#ffd0a0', .5); Tirs.vide(); for (const w of this.murs) w.on = false; Interface.tais();
      this.dit(e, 'Tu lui as demandé pourquoi c\'est toi qu\'elle a appelé ? Non. Évidemment que non.', true);
    }
  }
};
for (let i = 0; i < 6; i++) Valcourt.murs.push({ on: false, x: 0, y: 0, dir: 1, v: 0, xFin: 0, t: 0 });

Ennemis.def('valcourt', {
  nom: 'Capitaine Valcourt', famille: 'BOSS', pv: 4100, boite: { l: 38, h: 90 }, masse: 80, vitesse: 100, score: 3000, ferraille: 14, special: 12, explose: 2, rayonDessin: 92, entree: .5,
  phases: [.65, .3], insensible: true,
  init(e) {
    const m = e.m, V = Valcourt;
    m.acte = m.acte || 1; m.phase = m.acte === 1 ? 1 : 2; m.i = 0; m.attente = 1; m.tDit = 0; m.tg = 0; m.tCat = 0; m.n = 0; m.z = null; m.dur = 1.5; m.dir = -1; m.xFin = 0; m.porte = false; m.mode = 0; m.issue = 0; m.partie = false; m.suite = null;
    m.vise = .6; m.genou = 0; m.incl = 0; m.garde = 0; m.tete = 0; m.vent = 0; m.feu = 0; m.faible = 0; m.ph = 0; m.w = 0; m.baisse = 0; m.gratte = 0; m.hy = -44; m.kAff = 1; m.aide = 0; m.blinde = 0; m.tx2 = 0; m.tJet = 0; m.verre = false; m.zOn = false;
    m.resp = 0; m.ampR = 1; m.recul = 0; m.air = 0; m.ecrase = 0; m.affaisse = 0; m.kick = 0; m.solAv = true;
    m.jx = 0; m.jy = 0; m.jx2 = 0; m.sol = EN.sol(e.x, e.y - 4); m.cx = m.cy = m.mx = m.my = 0;
    V.demande = false;
    if (m.acte === 1) { if (!EN.enPlanche) { e.x = Math.min(e.x, Monde.cam.x + Monde.largeurVue() - V.MARGE_D); m.sol = EN.sol(e.x, e.y - 4); } e.y = Monde.cam.y - 200; e.vy = 0; e.intouchable = true; e.etat = 'chute'; if (!EN.enPlanche) { m.z = EN.zone(e.x, m.sol, 62, .68, 15); Sons.joue('alerte'); } }      // cercle rouge : là où elle va tomber
    else {
      if (!EN.enPlanche) e.x = Math.min(e.x, Monde.cam.x + Monde.largeurVue() - V.MARGE_D);
      e.pv = Math.round(e.pvMax * .65); e.etat = 'attend';
      if (V.reprise3 || +U.params.phase === 3) { e.pv = Math.round(e.pvMax * .3); m.phase = 3; e.etat = 'garde'; }
    }
    if (+U.params.pvboss) e.pv = +U.params.pvboss;
    V.reperes(e);
  },
  ia(e, dt, o) {
    const V = Valcourt, m = e.m, J = Joueur, et = e.etat, P = Particules, ph = m.phase, vif = ph === 3 ? .78 : ph === 2 ? .9 : 1;
    e.tEtat += dt; m.tDit -= dt; m.tg -= dt; m.tCat -= dt; m.blinde -= dt; m.tx2 -= dt; if (m.baisse > 0) m.baisse -= dt;
    const pf = e.pf, lv = Monde.largeurVue();
    let G = Monde.cam.x + 64, Dr = Monde.cam.x + lv - V.MARGE_D; if (pf) { G = Math.max(G, pf.x + 26); Dr = Math.min(Dr, pf.x + pf.l - 26); }
    if (e.auSol) m.sol = e.y;
    let vise = .62, genou = 0, incl = 0, garde = 0, feu = 0, faible = 0, tete = 0; m.gratte = 0;
    // jamais superposée au héros : hors charge, bond et esquive, on écarte les deux corps (le héros d'abord ; elle, s'il est déjà au bord de l'arène)
    if (J.vivant && et !== 'charge' && et !== 'bond' && et !== 'chute' && et !== 'retraite' && J.etat !== 'esquive' && J.y > e.y - 84 && J.y < e.y + 30) {
      const ex = J.x - e.x, ax = Math.abs(ex);
      const sep = V.SEP + 12 * m.genou;
      if (ax < sep) {
        const sg = ex > 0 ? 1 : ex < 0 ? -1 : e.face, pas = Math.min(sep - ax, 460 * dt), ar = Monde.arene();
        const j0 = ar ? Monde.minX + J.R.margeArene : -1e9, j1 = ar ? Monde.maxX - J.R.margeAreneD : 1e9, nx = U.borne(J.x + sg * pas, Math.min(j0, J.x), Math.max(j1, J.x));
        const reste = pas - Math.abs(nx - J.x); J.x = nx; if (reste > .01 && e.auSol) e.x = U.borne(e.x - sg * reste, G, Dr);
      }
    }
    const dx = J.x - e.x, d = Math.abs(dx), court = ph === 3 ? .3 : 1;       // phase 3 : les pauses entre deux motifs tombent au tiers

    if (et === 'chute') {                                   // acte 1 : elle traverse la verrière
      if (!m.verre && e.y > m.sol - 215) {
        m.verre = true; GareNord.eclat = 1; Monde.secousse(.7); Monde.ralenti(.35, .7); Sons.joue('explosionGrosse');
        for (let i = 0; i < 90; i++) { const q = P.emet(P.DEBRIS, e.x + (U.rv() - .5) * 300, m.sol - 250 + U.rv() * 110, (U.rv() - .5) * 360, -60 + U.rv() * 220, 1.8 + U.rv(), 2.4 + U.rv() * 4.6, U.rv() < .6 ? '#eafaff' : '#ffd2a8', 520); q.vr = (U.rv() - .5) * 30; }
        for (let i = 0; i < 24; i++) P.emet(P.ETINCELLE, e.x + (U.rv() - .5) * 200, m.sol - 230, (U.rv() - .5) * 200, 100 + U.rv() * 260, .9, 1.3, '#fff4dc', 500);
      }
      incl = .2; garde = 1; vise = 1.1;
      if (e.auSol) {
        Monde.secousse(.7); Monde.gel(.1); Sons.joue('explosion'); P.gerbe(e.x, e.y, 14, 0, 1.7); P.anneau(e.x, e.y - 4, 96, '#ffd0a0', .4); EN.fumee(e.x, e.y - 8, 6, 12); EN.epave(e.x, e.y - 4, 6, 2.8, '#5a4c72');
        m.z = null; V.va(e, 'pose');
      }
    } else if (et === 'pose') {                             // elle se relève, parle ; puis le combat
      o.regarde(e); genou = e.tEtat < .9 ? 1 : 0; e.vx = 0;
      if (m.n === 0 && e.tEtat > .5) { m.n = 1; Interface.tais(); V.dit(e, V.passe === 'epargnee' ? 'Kerouane. La dernière fois, tu m\'as laissée debout. Ne compte pas sur moi pour te rendre la politesse.' : V.passe === 'achevee' ? 'Kerouane. La dernière fois, tu ne t\'es pas arrêté. Cette fois, moi non plus.' : 'Kerouane. T\'étais le meilleur de mon détachement. Donne-moi ce que t\'as dans l\'oreille et je te paie un café.', true); Interface.dit('ARIA', 'Elle a neuf points faibles et un seul défaut : elle t\'aime bien. Vise les genoux.', 4.6); }
      if (e.tEtat > 2.6) { e.intouchable = false; m.n = 0; V.va(e, 'garde'); m.attente = 1.2; }
    } else if (et === 'attend') {                           // acte 2 : debout sur le toit, lance au pied
      o.regarde(e); e.vx = 0; e.intouchable = true; vise = 1.25;
      if (d < 400 || e.tEtat > 6) { e.intouchable = false; V.va(e, 'garde'); m.attente = 1.4; Interface.tais(); V.dit(e, 'Dix heures, la Nuit Noire. Des chiffres au feutre, sur des fronts. Ta voix, elle, elle dort très bien.', true); }
    } else if (et === 'garde') {
      o.regarde(e); m.attente -= dt;
      const v = e.def.vitesse * (ph === 3 ? 1.5 : ph === 2 ? 1.2 : 1);
      let dir = d > 250 ? e.face : d < 140 ? -e.face : 0;
      if (dir && ((dir > 0 && e.x > Dr - 6) || (dir < 0 && e.x < G + 6))) dir = 0;
      e.vx = U.pousse(e.vx, dir * v, 600 * dt);
      if (m.attente <= 0 && o.peutAttaquer(e) && e.auSol) {
        const S = V.SEQ[ph - 1], a = S[m.i++ % S.length]; m.n = 0; e.vx = 0; Sons.joue('alerte');
        if (a === 'lance' || a === 'nappe') { m.mode = a === 'nappe' ? 1 : 0; V.va(e, 'vise'); if (!m.mode) V.dit(e, 'Recule. Je le dis gentiment.'); }
        else if (a === 'charge') { V.va(e, 'cvise'); m.c = 0; }
        else if (a === 'flammes') { V.va(e, 'fvise'); m.c = 0; V.dit(e, 'Contre-feu. On brûle un peu pour sauver beaucoup. C\'est le métier.'); }
        else {                                              // bond : vers le joueur, sans sortir de l'arène
          m.zx = U.borne(J.x, G + 40, Dr - 40); m.z = EN.zone(m.zx, m.sol, 58, .9, 20); V.va(e, 'bvise');
        }
      }
    } else if (et === 'vise') {                             // annonce orange : la lance se cale, figée à 0,5 s
      e.vx = U.pousse(e.vx, 0, 900 * dt); e.alerte = 1; if (e.tEtat < .5 * vif) o.regarde(e);
      vise = (m.mode ? .5 : -.02) + (e.tEtat < .22 ? .22 * (1 - e.tEtat / .22) : 0); genou = m.mode ? .25 : .12; incl = e.tEtat < .3 ? .1 : -.07;       // anticipation : elle arme la lance vers le bas, se ramasse, puis se cale
      if (e.tEtat >= .75 * vif) { V.va(e, 'jet'); m.tJet = 0; m.kick = 1.7; Sons.joue('tirLourd'); Monde.secousse(.2); }
    } else if (et === 'jet') {                              // le jet : il blesse peu, il repousse
      e.vx = -e.face * 14; vise = m.mode ? .5 : -.02; genou = m.mode ? .25 : 0; incl = -.1 + Math.sin(e.t * 40) * .012; e.alerte = 1;
      const f = e.face, lim = f > 0 ? Monde.cam.x + lv + 20 : Monde.cam.x - 20;
      let touche = false;
      if (!m.mode) {                                        // tendu, à hauteur de poitrine : s'accroupir ou sauter
        m.jy = m.by; m.jx = lim; const b = J.boite();
        if (J.vivant && (J.x - m.bx) * f > 0 && Math.abs(m.by - b.y) < b.h + 4) { m.jx = J.x - f * 6; touche = true; }
      } else {                                              // nappe : le jet frappe le toit puis file au ras du sol — sauter
        m.jy = m.sol; m.jx = m.bx + f * Math.max(20, (m.sol - m.by) / Math.tan(.5)); m.jx2 = lim;
        if (J.vivant && (J.x - m.jx) * f > -10 && J.y > m.sol - 15) { touche = true; m.jx2 = J.x; }
        if (U.rv() < dt * 30) P.gerbe(U.mix(m.jx, m.jx2, U.rv()), m.sol, 2, f, .9);
      }
      if (touche && !(J.invul > 0 && J.etat === 'esquive')) {
        J.touche(7, f, false, null); J.x += f * 250 * dt; J.vx = f * 120;
        if (U.rv() < dt * 40) P.gerbe(J.x, J.y - (m.mode ? 2 : 30), 3, f, 1.2);
      }
      if (U.rv() < dt * 50) P.emet(P.GOUTTE, U.mix(m.bx, m.jx, U.rv()), U.mix(m.by, m.jy, U.rv()), f * (60 + U.rv() * 140), -40 - U.rv() * 80, .3, 1.3, '#dff6ff', 640);
      if (e.tEtat >= (m.mode ? .85 : 1.1)) { V.va(e, 'garde'); m.attente = (ph === 1 ? 1 : .7) * vif * court; P.vapeur(m.bx, m.by, 4, '#cfe9ff'); }
    } else if (et === 'cvise') {                            // annonce de la charge : pavois levé, le pied racle, bande rouge
      e.vx = U.pousse(e.vx, 0, 1400 * dt); garde = 1; incl = .16 + .1 * Math.min(1, e.tEtat / .5); genou = .22; vise = 1; tete = -.12; e.alerte = 1; m.gratte = 1;       // elle se tasse derrière le pavois, tête rentrée
      if (m.c === 0) {
        m.c = 1; if (m.n === 0) o.regarde(e); let dir = e.face;
        if (dir > 0 ? Dr - e.x < 130 : e.x - G < 130) { dir = -dir; e.face = dir; }
        m.dir = dir; m.xFin = dir > 0 ? Dr : G; m.z = EN.bande(e.x, m.xFin + dir * 26, m.sol, (m.n ? .42 : .65) * vif, dir);
      }
      if (m.tg <= 0) { m.tg = .05; EN.etincelles(e.x - e.face * 14, m.sol - 1, e.face > 0 ? U.PI * 1.15 : -.15 * U.PI, 2, '#ffc070', .8); }
      if (e.tEtat >= (m.n ? .42 : .65) * vif) { V.va(e, 'charge'); m.z = null; m.porte = false; Sons.joue('tirEnnemi'); }
    } else if (et === 'charge') {
      e.vx = m.dir * 760; garde = 1; incl = .3; vise = 1; e.alerte = 1;
      if (!m.porte && J.vivant && Math.abs(J.x - (e.x + m.dir * 20)) < 32 && J.y > e.y - 62 && J.touche(22, m.dir, true, null)) { m.porte = true; V.dit(e, 'Debout. Je t\'ai appris à encaisser mieux que ça.'); }
      if (m.tg <= 0) { m.tg = .03; P.gerbe(e.x - m.dir * 22, m.sol, 2, -m.dir, 1); EN.etincelles(e.x - m.dir * 20, m.sol - 2, m.dir > 0 ? U.PI * 1.1 : -.1 * U.PI, 2, '#ffc070', .9); }
      if ((e.x - m.xFin) * m.dir >= 0 || e.tEtat > 1.1) {
        e.vx = 0; e.x = U.borne(e.x, G, Dr); Monde.secousse(.4); P.gerbe(e.x + m.dir * 20, m.sol, 9, -m.dir, 1.4);
        if (ph === 3 && m.n === 0) { m.n = 1; m.c = 0; e.face = -m.dir; V.va(e, 'cvise'); }
        else { V.va(e, 'souffle'); m.dur = ph === 3 ? 1.25 : 1.5; if (!m.aide) { m.aide = 1; Interface.dit('ARIA', 'Elle reprend son souffle. Ses genoux : maintenant.', 2.6); } else V.dit(e, '…Pas mal. Tu tires toujours un poil à gauche.'); }
      }
    } else if (et === 'souffle') {                          // essoufflée : un genou à terre, évents ouverts, vérins à nu
      e.vx = U.pousse(e.vx, 0, 1400 * dt); genou = 1; incl = .26 + Math.sin(e.t * 7) * .03; faible = 1; vise = 1.2; tete = .2;
      if (m.tg <= 0) { m.tg = .14; P.vapeur(e.x - e.face * 12, e.y - 60, 1, '#e8e4f4'); EN.etincelles(m.kx, m.ky, U.rv() * U.TAU, 2, '#ffd9a0', .7); }
      if (e.tEtat >= m.dur) { V.va(e, 'garde'); m.attente = .5 * vif * court; }
    } else if (et === 'fvise') {                            // annonce du mur de flammes : lance plantée, la veilleuse grossit, bande rouge
      e.vx = U.pousse(e.vx, 0, 1400 * dt); vise = 1.05; genou = .3; incl = .12; feu = Math.min(1, e.tEtat / .8); e.alerte = 1;
      if (m.c === 0) { m.c = 1; o.regarde(e); m.dir = e.face; m.xFin = m.dir > 0 ? Monde.cam.x + lv + 30 : Monde.cam.x - 30; m.z = EN.bande(e.x + m.dir * 30, m.xFin, m.sol, .85 * vif, m.dir); }
      if (e.tEtat >= .85 * vif) { m.z = null; V.va(e, 'feu'); m.n = ph >= 2 ? 2 : 1; m.c = 0; }
    } else if (et === 'feu') {
      e.vx = 0; vise = 1.05; genou = .3; incl = .12; feu = 1; m.c -= dt;
      if (m.n > 0 && m.c <= 0) { m.n--; m.c = .7; V.mur(e.x + m.dir * 34, m.sol, m.dir, ph === 3 ? 380 : 330, m.xFin); m.kick = 1.4; Sons.joue('tirLourd'); Monde.secousse(.25); P.explosion(e.x + m.dir * 34, m.sol - 10, .5, '#ff7a2a'); }
      if (m.n <= 0 && m.c <= .1) { V.va(e, 'garde'); m.attente = .8 * vif * court; }
    } else if (et === 'bvise') {                            // annonce du bond : elle se ramasse 0,48 s, vole 0,42 s
      e.vx = 0; genou = .8; incl = .2; garde = .6; e.alerte = 1; e.face = m.zx >= e.x ? 1 : -1;
      if (e.tEtat >= .48) { V.va(e, 'bond'); e.vy = -400; e.auSol = false; e.pf = null; m.vxB = (m.zx - e.x) / .42; Sons.joue('saut'); P.gerbe(e.x, m.sol, 8, 0, 1.2); }
    } else if (et === 'bond') {
      e.vx = m.vxB; incl = -.1; garde = 1; vise = 1.2;
      if (e.auSol && e.tEtat > .1) {
        e.vx = 0; m.z = null; Monde.secousse(.6); Monde.gel(.07); Sons.joue('explosion'); P.gerbe(e.x, e.y, 14, 0, 1.6); P.anneau(e.x, e.y - 4, 84, '#ffb060', .36); EN.fumee(e.x, e.y - 6, 4, 10);
        V.mur(e.x + 46, m.sol, 1, 340, Monde.cam.x + lv + 30); V.mur(e.x - 46, m.sol, -1, 340, Monde.cam.x - 30);
        V.va(e, 'feu'); m.n = 0; m.c = .55; m.dir = e.face;
      }
    } else if (et === 'retraite') {                         // acte 1, à 65 % : elle rompt et gagne le toit du train
      genou = e.tEtat < 1 ? .6 : 0; garde = 1;
      if (e.tEtat < 1.9) e.vx = 0;
      else { if (m.n === 0) { m.n = 1; P.gerbe(e.x, e.y, 12, 0, 1.6); P.anneau(e.x, e.y - 4, 70, '#ffd0a0', .3); Sons.joue('saut'); Monde.secousse(.3); e.face = 1; e.boss = false; Interface.boss(null); } e.vy = -40; e.vx = 700; e.auSol = false; e.pf = null; incl = -.24; if (m.tg <= 0) { m.tg = .04; EN.etincelles(e.x - 26, e.y - 30, U.PI, 2, '#ffc070', .9); } }       // un bond tendu vers la droite : elle sort par le bord, sous l'ATH
      if (e.x > Monde.cam.x + lv + 70) m.partie = true;
    } else if (et === 'rage') {                             // 30 % : la visière se fend, deux secondes de répit
      e.vx = 0; genou = e.tEtat < 1.2 ? 1 : 0; tete = -.2; faible = 0;
      if (e.tEtat >= 1.2) { incl = -.17; tete = -.34; vise = -1.05; garde = 1; }       // elle se redresse, tête rejetée, lance brandie
      else { incl = .22; tete = .26; vise = 1.3; }
      if (m.tg <= 0) { m.tg = .1; EN.etincelles(m.ox, m.oy, U.rv() * U.TAU, 3, '#ffd9a0', .9); }
      if (e.tEtat >= 2.1) { m.phase = 3; m.i = 0; e.intouchable = false; V.va(e, 'garde'); m.attente = .3; }
    } else if (et === 'battue') {                           // vaincue : un genou à terre, elle parle ; la mission ouvre le choix
      e.vx = U.pousse(e.vx, 0, 1400 * dt); genou = 1; incl = .3 + Math.sin(e.t * 1.3) * .03; tete = .34 + Math.sin(e.t * 1.1) * .1 - (e.tEtat > 3.4 ? .3 : 0); vise = 1.3; e.intouchable = true;       // la tête pend, puis elle lève les yeux vers lui
      if (m.tg <= 0) { m.tg = .16; EN.etincelles(e.x + (U.rv() - .5) * 30, e.y - 30 - U.rv() * 50, U.rv() * U.TAU, 3, '#ffd9a0', .8); if (U.rv() < .5) EN.fumee(e.x - e.face * 14, e.y - 66, 1, 7); }
      if (e.tEtat > 4.4) V.demande = true;
    } else if (et === 'epargnee') {                         // épargnée : elle se relève, salue de la lance, et reste là
      o.regarde(e); e.vx = 0; genou = Math.max(0, 1 - e.tEtat / 1.2); incl = .3 * genou; vise = e.tEtat > 1.6 ? -1.25 : 1.2; tete = e.tEtat > 1.6 ? -.1 : .2;
    } else if (et === 'agonie') {                           // achevée : la Sentinelle se disloque
      const ua = Math.min(1, e.tEtat / 1.4); m.affaisse = ua;
      e.vx = 0; genou = 1; incl = .34 + .3 * ua + Math.sin(e.t * 31) * .06; tete = .4 + .35 * ua; vise = 1.4 + .25 * ua; garde = -.5 * ua;
      if (m.tg <= 0) { m.tg = .12; e.eclair = .05; Monde.secousse(.16); const bx = e.x + (U.rv() - .5) * 50, by = e.y - 10 - U.rv() * 70; EN.boum(bx, by, .7 + U.rv() * .6, 0); EN.etincelles(bx, by, U.rv() * U.TAU, 7, '#ffd9a0', 1.3); EN.epave(bx, by, 1, 3.2, '#b1352b'); }
      if (e.tEtat >= 1.6) { e.intouchable = false; Ennemis.tue(e, -e.face); return; }
    }
    // phase 3 : la machine fume
    if (ph === 3 && U.rv() < dt * 9) EN.fumee(e.x - e.face * 16, e.y - 70, 1, 7);
    const va = Math.abs(e.vx); m.w = U.vers(m.w, et === 'charge' ? 1.5 : Math.min(1, va / 90), 10, dt); m.ph += Math.min(va, 290) * dt / 62;       // foulée plafonnée : la charge se lit en grandes enjambées
    const las = et === 'souffle' || et === 'battue', calme = et === 'garde' || et === 'attend' || et === 'pose' || et === 'epargnee';
    m.resp += dt * (las ? 7.2 : ph === 3 ? 3.8 : 2.3); m.ampR = U.vers(m.ampR, las ? 2.3 : 1, 6, dt);
    if (e.auSol && !m.solAv) m.ecrase = 1;                    // réception : le corps s'écrase puis se détend
    m.solAv = e.auSol; m.ecrase = U.vers(m.ecrase, 0, 6.5, dt); m.air = U.vers(m.air, e.auSol ? 0 : 1, 13, dt);
    m.recul = U.vers(m.recul, 0, 9, dt); m.kick = U.vers(m.kick, et === 'jet' ? .45 + Math.sin(e.t * 52) * .16 : 0, 12, dt);
    incl += Math.sin(m.resp - .6) * (las ? .03 : .012) - m.recul * .15; tete += -m.recul * .26 + (calme ? Math.sin(e.t * 1.3) * .05 : 0);
    if (calme) vise += Math.sin(m.resp + 1) * .035; garde = Math.min(1.15, garde + m.recul * .35);       // au repos la lance respire avec elle ; touchée, le pavois sursaute
    m.vise = U.vers(m.vise, vise, 11, dt); m.genou = U.vers(m.genou, genou, 9, dt); m.incl = U.vers(m.incl, incl + U.borne(e.vx * e.face * .0005, -.1, .2), 9, dt);
    m.garde = U.vers(m.garde, garde, 12, dt); m.feu = U.vers(m.feu, feu, 8, dt); m.faible = U.vers(m.faible, faible, 10, dt); m.tete = U.vers(m.tete, tete, 8, dt);
    m.vent = U.vers(m.vent, U.borne((e.vx * e.face + GareNord.vitesse * e.face) * .0016, -1, 1), 6, dt);
    V.reperes(e);
  },
  pare(e, degats, dir, q) {
    const V = Valcourt, m = e.m, et = e.etat;
    if (e.intouchable || et === 'battue' || et === 'retraite' || et === 'rage' || et === 'agonie' || et === 'epargnee') return true;
    const faible = et === 'souffle', pavois = (et === 'cvise' || et === 'charge') && dir === -e.face, k = faible ? 2 : pavois ? .3 : V.K; m.kAff = k;
    const seuil = m.acte === 1 ? .65 * e.pvMax : m.phase < 3 ? .3 * e.pvMax : 0, apres = e.pv - degats * k;
    if (apres > seuil) {
      if (faible) { if (m.tx2 <= 0) { m.tx2 = .35; Particules.texte(e.x, e.y - 106, 'POINT FAIBLE', '#ffd66a', 13); } m.blinde = Math.max(m.blinde, 1.5); }
      else if (pavois && m.blinde <= 0) { m.blinde = 2.5; m.tx2 = Math.max(m.tx2, .9); Particules.texte(e.x, e.y - 100, 'PAVOIS', '#ffb24a', 13); }
    }
    if (apres <= seuil) { e.pv = Math.max(seuil, 1) + degats; m.suite = m.acte === 1 ? 'retraite' : m.phase < 3 ? 'rage' : 'battue'; return false; }
    e.pv = apres + degats; return false;
  },
  surCoup(e) { const m = e.m; m.recul = Math.min(1, m.recul + .3 * (m.kAff || 1)); if (m.suite) { const s = m.suite; m.suite = null; Valcourt.transition(e, s); } },
  surMort(e) {
    const y = e.y - 44, f = e.face;
    EN.epave(e.x, y, 12, 5, '#b1352b'); EN.epave(e.x, y, 6, 4.2, '#37344a'); EN.epave(e.x, y, 4, 3.6, '#f2dc82'); EN.epave(e.x + f * 10, y - 30, 3, 4, '#d6d2e2');
    EN.boum(e.x - f * 22, y - 12, 1.2, .12); EN.boum(e.x + f * 20, y + 10, 1.4, .3); EN.boum(e.x, y - 30, 1.7, .52); EN.fumee(e.x, y, 8, 15); Monde.secousse(.6);
  },
  dessine(c, e) { Valcourt.dessine(c, e); },
  lumiere(e, L) {
    if (e.mort) return;
    const m = e.m, et = e.etat, vif = et === 'vise' || et === 'cvise' || et === 'fvise' || et === 'bvise';
    L.halo(m.ox, m.oy, vif ? 17 : 11, vif ? '#ffb23a' : '#ff8a2a', m.phase >= 3 && ((e.t * 17) | 0) % 7 === 0 ? .2 : .75);
    if (et === 'vise') {
      const f = Math.min(1, e.tEtat / .7);
      if (!m.mode) EN.annonce(L, m.bx, m.by, m.ba, f, '#ff8a2a', 460);
      else { const gx = m.bx + e.face * Math.max(20, (m.sol - m.by) / Math.tan(.5)); L.rayon(m.bx, m.by, gx, m.sol, 1 + f, '#ff8a2a', .3 + .6 * f, f > .7); L.rayon(gx, m.sol - 2, gx + e.face * 460, m.sol - 2, 1.4 + f * 1.4, '#ff8a2a', .3 + .6 * f, f > .7); L.halo(m.bx, m.by, 6 + 10 * f, '#ff8a2a', .9); }
    }
    if (m.feu > .05) { L.halo(m.bx, m.by + 4, 10 + 20 * m.feu, '#ff7a2a', .9); L.halo(m.bx, m.by + 4, 6 * m.feu, '#fff0b8', .9); }
    if (m.faible > .3 && ((e.t * 12) | 0) % 2) L.halo(m.kx, m.ky, 22, '#ffffff', .85);
    if (et === 'charge') for (let k = 0; k < 4; k++) { const y = e.y - 14 - k * 22, l = 60 + ((k * 37 + ((e.t * 60) | 0) * 13) % 50); L.rayon(e.x - m.dir * (16 + (k & 1) * 8), y, e.x - m.dir * (16 + l), y, 1.6, k === 1 ? '#ffb060' : '#ff5a36', .5, k === 1); }       // filets de vitesse (plus de bande pleine)
  }
});

// Crochets (le moteur n'a pas de mise à jour ni de rendu « hors ennemi », voir demandes/tour2-mission3.md) : murs de flammes et jet d'eau.
addEventListener('load', () => Jeu.chaquePas.push(dt => Valcourt.majMurs(dt)));       // enregistré avant Jeu.init (99 est chargé après ce fichier)
(function () {
  const rendu = Ennemis.rendu;
  Ennemis.rendu = function (c) { Valcourt.annonces(c); Valcourt.cache(true); rendu.call(this, c); Valcourt.cache(false); Valcourt.renduMonde(c); };
})();
