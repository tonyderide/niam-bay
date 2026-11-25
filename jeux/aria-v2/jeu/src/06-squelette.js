'use strict';
// ───────── Squelette : corps articulé commun à tous les personnages (poses clés interpolées + cinématique inverse) ─────────
// Repère local : origine aux pieds, x vers l'avant (sens du regard), y vers le bas. Gabarit standard : 60 unités de haut.
// Une pose clé = 14 nombres : hanche (x,y), inclinaison du torse, de la tête, pied avant (x,y,angle), pied arrière (x,y,angle),
// main proche (x,y relatifs à l'épaule), main lointaine (x,y relatifs à l'épaule).
const Squelette = {
  GABARIT: { echelle: 1, cuisse: 14, tibia: 14.5, cheville: 3, torse: 18.5, epaule: 16, cou: 6.8, bras: 9.6, avantBras: 9.4, tete: 1, carrure: 1 },
  // course à 8 temps (une jambe sur un cycle complet) : contact, amorti, passage, poussée, décollé, talon-fesse, genou levé, extension
  PIED_X: [1.0, .45, -.15, -.75, -1.10, -.60, .30, .95],
  PIED_Y: [0, 0, 0, -.5, -6, -15, -11.5, -4.5],
  PIED_A: [-.30, 0, 0, .45, 1.15, 1.35, .55, -.15],
  BASSIN: [.5, 2.4, 1.0, -1.4, .5, 2.4, 1.0, -1.4],     // descente du bassin (amorti) / montée (poussée)
  FOULEE: 18,
  // poses clés fixes                 hx   hy    th   ht    Ax   Ay   Aa    Bx   By   Ba    Fx   Fy   Gx   Gy
  POSES: {
    monte:    new Float32Array([ 1, -31,  .14, -.05,   8, -13,  .55,  -9,  -3, 1.05,   7,   6,  -9,  -3]),
    descend:  new Float32Array([ 0, -30, -.06,  .10,   6,  -4, -.25,  -7,  -9,  .80,   9,  -1,  -9,  -9]),
    vrille:   new Float32Array([ 0, -27,  .75,  .45,   6, -15,  .60,   1, -12,  .90,   7,   8,   3,  10]),
    accroupi: new Float32Array([ 0, -18,  .34, -.20,   7,   0,   0,   -7,  -1,  .55,   8,   7,   3,   9]),
    glisse:   new Float32Array([-3, -11, -.80,  .45,  19,  -1, -.55,   7,  -1,  .10,  12,   2,  -6,  19]),
    blesse:   new Float32Array([-3, -28, -.38, -.45,   7,   0, -.30,  -8,   0,   0,    7,  -5, -10,  -3]),
    genoux:   new Float32Array([-4, -17, -.20, -.50,   8,   0,   0,   -9,  -1, 1.20,   5,  12,  -6,  12]),
    mort:     new Float32Array([-9,  -4.5, -1.45, -.15, 18, -2.5, -1.25, 15, -2.5, -1.3,  9,   4, -10,   3])
  },
  // interpolation cyclique lisse (Catmull-Rom) dans une table de 8 clés ; ph ∈ [0,1)
  cle(tab, ph) {
    ph = ((ph % 1) + 1) % 1; const f = ph * 8, i = f | 0, t = f - i;
    const p0 = tab[(i + 7) & 7], p1 = tab[i], p2 = tab[(i + 1) & 7], p3 = tab[(i + 2) & 7];
    return .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  },
  melange(S, P, w) { if (w <= 0) return; for (let i = 0; i < 14; i++) S[i] += (P[i] - S[i]) * w; }
};

// Un Corps porte l'état d'animation d'un personnage. Le jeu écrit x, y, face puis appelle maj(dt, e).
Squelette.Corps = class {
  constructor(perso) {
    this.perso = typeof perso === 'string' ? Persos.liste[perso] : perso;
    if (!this.perso) throw new Error('Perso inconnu : ' + perso);
    this.g = this.perso.gabarit;
    Object.assign(this, { x: 0, y: 0, face: 1, t: U.rv() * 10, ph: 0, course: 0, air: 0, vyN: 0, arme: 0, visee: 0, recul: 0,
      sy: 1, syv: 0, penche: 0, rot: 0, vrille: false, acc: 0, gli: 0, ble: 0, mort: 0, tMort: 0, pvx: 0, pas: false, eclair: 0, opacite: 1,
      armeDef: null, charge: 0 });
    this.S = new Float32Array(14); this.Q = new Float32Array(14);
    this.P = { hanche: [0, 0], th: 0, cou: [0, 0], ep: [0, 0], epF: [0, 0], epB: [0, 0], tete: [0, 0], ht: 0, jA: {}, jB: {}, anA: 0, anB: 0, bF: {}, bB: {}, ga: 0, bouche: [0, 0], hA: [0, 0], hB: [0, 0] };
    this.tmp = [0, 0];
    this.rubans = [];
    if (this.perso.tenue.echarpe) { this.rubans.push(this.chaine(7, 4.4), this.chaine(6, 4.1)); }
    this.calc(); this.poseRubans();
  }
  chaine(n, l) { const a = []; for (let i = 0; i < n; i++) a.push({ x: 0, y: 0, px: 0, py: 0 }); a.l = l; return a; }
  poseRubans() {
    for (const ch of this.rubans) { const an = this.monde(this.P.cou[0] - 3, this.P.cou[1] + 2), ax = an[0], ay = an[1]; for (let i = 0; i < ch.length; i++) { const p = ch[i]; p.x = p.px = ax - this.face * i * ch.l * .8; p.y = p.py = ay + i * 1.4; } }
  }
  // repère local → monde (tient compte de l'échelle, de l'étirement et de la vrille)
  monde(lx, ly) {
    const e = this.g.echelle, sx = this.face * (1 + (1 - this.sy) * .6); let dx = lx, dy = ly + 30;
    if (this.rot) { const c = Math.cos(this.rot), s = Math.sin(this.rot), rx = dx * c - dy * s, ry = dx * s + dy * c; dx = rx; dy = ry; }
    this.tmp[0] = this.x + sx * dx * e; this.tmp[1] = this.y + this.sy * (dy - 30) * e; return this.tmp;
  }
  bouche() { return this.monde(this.P.bouche[0], this.P.bouche[1]); }
  centre() { return this.monde(this.P.hanche[0], this.P.hanche[1] - 9); }
  // e : {vx, vy, auSol, tire (arme levée), visee (angle, <0 = vers le haut), etat ('', 'esquive', 'blesse', 'mort', 'genoux'), accroupi}
  maj(dt, e) {
    const B = U.borne, k = Math.min(1, dt * 14);
    this.t += dt; const v = Math.abs(e.vx), dir = (e.vx * this.face >= 0 ? 1 : -1);
    const cc = e.auSol ? B(v / 170, 0, 1) : 0; this.course += (cc - this.course) * Math.min(1, dt * 12);
    this.pas = false;
    if (e.auSol && e.etat !== 'esquive') {
      const av = this.ph; this.ph = ((this.ph + dir * v * dt / 86) % 1 + 1) % 1;
      if (this.course > .5 && Math.floor(av * 2 + .1) !== Math.floor(this.ph * 2 + .1)) this.pas = true;
    }
    this.air += ((e.auSol ? 0 : 1) - this.air) * Math.min(1, dt * 16);
    this.vyN = B(e.vy / 420, -1, 1);
    this.syv += (-340 * (this.sy - 1) - 17 * this.syv) * dt; this.sy = B(this.sy + this.syv * dt, .78, 1.2);
    const ax = (e.vx - this.pvx) / Math.max(dt, 1e-4); this.pvx = e.vx;
    const pc = B(ax * this.face / 3000, -1, 1) * .16 + (e.auSol ? 0 : B(e.vy / 900, -1, 1) * .1);
    this.penche += (pc - this.penche) * Math.min(1, dt * 10);
    const m = e.etat === 'mort', b = e.etat === 'blesse', g = e.etat === 'esquive';
    this.arme += (((e.tire && !m && !b) ? 1 : 0) - this.arme) * Math.min(1, dt * 20);
    this.recul *= Math.exp(-dt * 16);
    this.visee += U.ecartAngle(this.visee, e.visee || 0) * Math.min(1, dt * 24);
    this.acc += ((e.accroupi && e.auSol ? 1 : 0) - this.acc) * k;
    this.gli += ((g && e.auSol ? 1 : 0) - this.gli) * Math.min(1, dt * 26);
    this.ble += ((b ? 1 : 0) - this.ble) * Math.min(1, dt * (b ? 30 : 9));
    this.gen = (this.gen || 0) + (((e.etat === 'genoux') ? 1 : 0) - (this.gen || 0)) * Math.min(1, dt * 8);
    if (m) { this.tMort += dt; this.mort = U.lisse(B(this.tMort / .55, 0, 1)); } else { this.mort = 0; this.tMort = 0; }
    if (this.vrille) { this.rot += dt * U.TAU / .42; if (this.rot >= U.TAU || e.auSol) { this.rot = 0; this.vrille = false; } }
    if (this.eclair > 0) this.eclair -= dt;
    this.calc(); this.simRubans(dt, e.vx);
  }
  // secousse d'étirement/écrasement (v<0 : écrase, v>0 : étire)
  impulsion(v) { this.syv += v; }
  calc() {
    const Sq = Squelette, g = this.g, S = this.S, Q = this.Q, P = this.P, c = this.course, T = this.t, ph = this.ph;
    const kj = (g.cuisse + g.tibia) / 28.5, hh = g.cuisse + g.tibia + g.cheville - 1.5;
    // repos (respiration)
    const resp = Math.sin(T * 2.3);
    S[0] = 0; S[1] = -hh + .5 * resp + .5; S[2] = .05; S[3] = 0; S[4] = 5; S[5] = 0; S[6] = 0; S[7] = -5.5; S[8] = 0; S[9] = 0;
    S[10] = 2.5; S[11] = 17 + .4 * resp; S[12] = -1.5; S[13] = 17.5 + .4 * resp;
    // course : tables à 8 temps
    if (c > .001) {
      const F = Sq.FOULEE * kj * (.5 + .5 * c), sw = Math.sin(ph * U.TAU + .5), cw = Math.cos(ph * U.TAU + .5);
      Q[0] = 2.5; Q[1] = -hh + 1.2 + Sq.cle(Sq.BASSIN, ph) * kj; Q[2] = .27 + .035 * Math.cos(ph * 2 * U.TAU); Q[3] = .02;
      Q[4] = Sq.cle(Sq.PIED_X, ph) * F + 1; Q[5] = Sq.cle(Sq.PIED_Y, ph) * kj; Q[6] = Sq.cle(Sq.PIED_A, ph);
      Q[7] = Sq.cle(Sq.PIED_X, ph + .5) * F + 1; Q[8] = Sq.cle(Sq.PIED_Y, ph + .5) * kj; Q[9] = Sq.cle(Sq.PIED_A, ph + .5);
      // bras en opposition des jambes (le bras proche part en arrière quand la jambe proche avance)
      Q[10] = 3 - cw * 9; Q[11] = 11 - Math.abs(cw) * 2.5 + (cw > 0 ? 0 : cw * 2); Q[12] = 1 + cw * 9.5; Q[13] = 11 - Math.abs(cw) * 2.5 + (cw < 0 ? 0 : -cw * 2);
      Sq.melange(S, Q, c); this.sr = -cw * c;
    } else this.sr = 0;
    // air
    if (this.air > .001) {
      const u = this.vyN * .5 + .5, A = Sq.POSES.monte, D = Sq.POSES.descend;
      for (let i = 0; i < 14; i++) Q[i] = A[i] + (D[i] - A[i]) * u;
      Q[1] = (Q[1] + 30) - hh - .5;
      Sq.melange(S, this.vrille ? Sq.POSES.vrille : Q, this.vrille ? 1 : this.air);
    }
    Sq.melange(S, Sq.POSES.accroupi, this.acc);
    Sq.melange(S, Sq.POSES.glisse, this.gli);
    Sq.melange(S, Sq.POSES.blesse, this.ble);
    Sq.melange(S, Sq.POSES.genoux, this.gen || 0);
    if (this.mort > 0) {                       // chute en deux temps : genoux qui lâchent puis dos au sol
      const m = this.mort; Sq.melange(S, Sq.POSES.genoux, Math.sin(m * U.PI) * .8); Sq.melange(S, Sq.POSES.mort, m * m);
    }
    const hx = S[0], hy = S[1], th = S[2] + this.penche * (1 - this.mort) - this.recul * .05 * this.arme, st = Math.sin(th), ct = Math.cos(th);
    P.hanche[0] = hx; P.hanche[1] = hy; P.th = th;
    P.cou[0] = hx + g.torse * st; P.cou[1] = hy - g.torse * ct;
    P.ep[0] = hx + g.epaule * st + .4; P.ep[1] = hy - g.epaule * ct;
    const sr = this.sr * (1 - this.arme * .7);
    P.epF[0] = P.ep[0] + .8 + sr * 2.2; P.epF[1] = P.ep[1] + .2; P.epB[0] = P.ep[0] - 1.4 - sr * 2.2; P.epB[1] = P.ep[1] + .1;
    const viseeEff = this.visee * this.arme;
    const ht = S[3] + th * .35 + viseeEff * .3; P.ht = ht;
    P.tete[0] = P.cou[0] + g.cou * Math.sin(ht) + .8; P.tete[1] = P.cou[1] - g.cou * Math.cos(ht);
    // jambes : A = proche (devant), B = lointaine
    const D = Dessin;
    D.ik(hx + .8 - sr * 1.1, hy, S[4], S[5] - g.cheville, g.cuisse, g.tibia, -1, P.jA);
    D.ik(hx - .8 + sr * 1.1, hy, S[7], S[8] - g.cheville, g.cuisse, g.tibia, -1, P.jB);
    P.anA = S[6]; P.anB = S[9];
    // bras et arme
    const ad = this.armeDef, am = this.arme * (1 - this.ble) * (1 - this.mort), ai = this.visee, L = g.bras + g.avantBras;
    const deux = ad && ad.prise === 2, garde = ad ? (ad.garde || 0) : 0;
    let fx = P.epF[0] + S[10], fy = P.epF[1] + S[11], gx = P.epB[0] + S[12], gy = P.epB[1] + S[13];
    let ga = U.mix(U.mix(1.25, -1.05 + this.sr * .25, c), -.9, this.air);          // arme d'une main : le long de la jambe au repos, levée en course
    if (deux) { fx = P.epF[0] + 3 + c * 1; fy = P.epF[1] + 11 - c * 1.5 + this.sr; ga = U.mix(.42, -.5, Math.max(c, this.air)); }
    if (this.gli > .01) ga = U.mix(ga, -.1, this.gli);
    if (ad) {
      const port = deux ? L * .42 : L * .86, rc = this.recul * (deux ? 3 : 5);
      const tx = P.epF[0] + (deux ? 2.5 : 2) + (port - rc) * Math.cos(ai), ty = P.epF[1] + (deux ? 3.5 : 1.2) + (port - rc) * Math.sin(ai);
      fx += (tx - fx) * am; fy += (ty - fy) * am; ga += U.ecartAngle(ga, ai - this.recul * .35) * am;
      const w2 = deux ? (1 - this.ble) * (1 - this.mort) : am * .95;
      const sx = fx + (garde || 1.2) * Math.cos(ga) + (deux ? 0 : .6 * Math.sin(ga)), sy = fy + (garde || 1.2) * Math.sin(ga) + (deux ? 1 : 1.8);
      gx += (sx - gx) * w2; gy += (sy - gy) * w2;
    }
    D.ik(P.epF[0], P.epF[1], fx, fy, g.bras, g.avantBras, 1, P.bF);
    D.ik(P.epB[0], P.epB[1], gx, gy, g.bras, g.avantBras, 1, P.bB);
    P.ga = ga;
    const bx = ad ? ad.bouche[0] : 10, by = ad ? ad.bouche[1] : 0, cg = Math.cos(ga), sg = Math.sin(ga);
    P.bouche[0] = P.bF.ex + cg * bx - sg * by; P.bouche[1] = P.bF.ey + sg * bx + cg * by;
  }
  simRubans(dt, vx) {
    if (!this.rubans.length) return;
    const T = this.t; let k = 0; dt = Math.min(dt, 1 / 30);
    const an = this.monde(this.P.cou[0] - 3.2, this.P.cou[1] + 2.2), ax = an[0], ay = an[1];
    for (const ch of this.rubans) {
      k++; ch[0].x = ax; ch[0].y = ay + (k - 1) * 1.2;
      for (let i = 1; i < ch.length; i++) {
        const p = ch[i], qx = (p.x - p.px) * .92, qy = (p.y - p.py) * .92; p.px = p.x; p.py = p.y;
        const wx = -170 - this.face * 60 + 120 * Math.sin(T * 5.3 + i * .9 + k), wy = 260 + 260 * Math.sin(T * 7.7 + i * 1.3 + k * 2);
        p.x += qx + wx * dt * dt; p.y += qy + wy * dt * dt;
      }
      for (let it = 0; it < 3; it++) for (let i = 1; i < ch.length; i++) {
        const a = ch[i - 1], b = ch[i]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3, f = (d - ch.l) / d;
        if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; }
      }
      if (this.y - ay < 80) for (let i = 1; i < ch.length; i++) if (ch[i].y > this.y - 1 && this.mort < .5 && this.air < .5) ch[i].y = this.y - 1;
    }
  }
  dessine(c) { Persos.dessine(c, this); }
};
