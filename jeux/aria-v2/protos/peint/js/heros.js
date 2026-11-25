'use strict';
// ───────── Le héros : squelette articulé, formes pleines, animation entièrement procédurale ─────────
const HC = {
  ves: '#35e6d2', vesS: '#149aa8', vesB: '#11899a', vesBS: '#0b6378',
  pan: '#5a4bc0', panS: '#392d86', panB: '#3d3290', panBS: '#2b2168',
  peau: '#ffcfa3', peauS: '#e6957e', chev: '#2a1f6b', chevH: '#ff4f9a',
  ech: '#ff3d5e', echS: '#c61f5b', sac: '#ffbe3b', sacS: '#ee7f2e', gant: '#2a1f6b',
  bask: '#fff8ea', baskS: '#d9c6e6', sem: '#ff7a3d', arme: '#f6f2ff', armeS: '#3b3470', cyan: '#7ffcff'
};
class Hero {
  constructor() {
    Object.assign(this, { x: 0, y: 300, vx: 0, vy: 0, face: 1, ground: true, ph: 0, run: 0, airT: 0, aim: 0, aimC: 0, armed: 0, tire: false, rec: 0, sy: 1, syv: 0, flip: 0, flipping: false, lean: 0, hx: 0, hy: 0, hvx: 0, hvy: 0, ant: 0, antv: 0, t: 0, inv: 0, hurt: 0, flash: 0, pas: false, fige: false, pvx: 0, clin: 0, flashBouche: 0 });
    this.e1 = this.chaine(8, 4.6); this.e2 = this.chaine(6, 4.3);
    this.calc(); this.resetEch();
  }
  chaine(n, l) { const a = []; for (let i = 0; i < n; i++) a.push({ x: 0, y: 0, px: 0, py: 0 }); a.l = l; return a; }
  resetEch() { for (const ch of [this.e1, this.e2]) { const [ax, ay] = this.ancre(); ch.forEach((p, i) => { p.x = p.px = ax - i * ch.l * .8; p.y = p.py = ay + i * 1.5; }); } }
  ancre() { const P = this.P; return this.monde(P.neck[0] - 4.5, P.neck[1] + 1.5); }
  monde(lx, ly) {
    const sx = this.face * (1 + (1 - this.sy) * .7); let dx = lx, dy = ly + 30;
    if (this.flip) { const c = Math.cos(this.flip), s = Math.sin(this.flip), rx = dx * c - dy * s, ry = dx * s + dy * c; dx = rx; dy = ry; }
    return [this.x + sx * dx, this.y + this.sy * (dy - 30)];
  }
  anim(dt) {
    this.t += dt; const sp = Math.abs(this.vx);
    const rc = this.ground ? clamp(sp / 185, 0, 1) : 0; this.run += (rc - this.run) * Math.min(1, dt * 12);
    this.pas = false;
    if (this.ground && !this.fige) {
      const d = (this.vx * this.face >= 0 ? 1 : -1) * sp * dt / 74, o = this.ph;
      this.ph = ((this.ph + d) % 1 + 1) % 1;
      if (this.run > .5 && Math.floor(o * 2) !== Math.floor(this.ph * 2)) this.pas = true;
    }
    this.airT += ((this.ground ? 0 : 1) - this.airT) * Math.min(1, dt * 16);
    this.syv += (-320 * (this.sy - 1) - 15 * this.syv) * dt; this.sy = clamp(this.sy + this.syv * dt, .55, 1.45);
    const ax = (this.vx - this.pvx) / Math.max(dt, 1e-4); this.pvx = this.vx;
    const lc = clamp(this.vx * this.face / 210, -1, 1) * .24 + clamp(ax * this.face / 2600, -1, 1) * .14 + (this.ground ? 0 : clamp(this.vy / 900, -1, 1) * .14);
    this.lean += (lc - this.lean) * Math.min(1, dt * 10);
    this.armed += ((this.tire ? 1 : 0) - this.armed) * Math.min(1, dt * 18);
    this.rec *= Math.exp(-dt * 15);
    this.aim += (this.aimC - this.aim) * Math.min(1, dt * 22);
    if (this.flipping) { this.flip += dt * TAU / .44; if (this.flip >= TAU) { this.flip = 0; this.flipping = false; } }
    const tx = clamp(-this.vx * this.face * .02, -5, 3), ty = clamp(-this.vy * .013, -6.5, 5);
    this.hvx += (170 * (tx - this.hx) - 10 * this.hvx) * dt; this.hvy += (170 * (ty - this.hy) - 10 * this.hvy) * dt; this.hx += this.hvx * dt; this.hy += this.hvy * dt;
    const ta = -.3 - this.vx * this.face * .0028 + clamp(this.vy * .0009, -.5, .5);
    this.antv += (240 * (ta - this.ant) - 6 * this.antv) * dt; this.ant += this.antv * dt;
    this.inv -= dt; this.flash -= dt; this.hurt -= dt;
    this.clin -= dt; if (this.clin < -3.2) this.clin = .12;
    this.calc(); this.simEch(dt);
  }
  calc() {
    const r = this.run, ph = this.ph, a = this.flipping ? 1 : this.airT, T = this.t, idle = (1 - r) * (1 - a);
    const hx = 1.5 * r;
    let hy = -25 + 1.6 * r + 2.4 * r * Math.cos(ph * 2 * TAU) + idle * (.8 * Math.sin(T * 2.6) + .6);
    hy = lerp(hy, -25.5, a);
    const foot = p => {
      p = ((p % 1) + 1) % 1; const S = 21 * r;
      if (p < .5) { const u = p / .5; return [lerp(S, -S, u) + 2 * r, 0, lerp(-.5, .6, u * u) * r]; }
      const u = (p - .5) / .5;
      return [lerp(-S, S, smooth(u)) + 2 * r, -(8 * Math.sin(PI * u) + 8 * Math.sin(PI * u) * (1 - u)) * r, lerp(1.15, -.5, u) * r];
    };
    const A = foot(ph), B = foot(ph + .5); A[0] += idle * 5.5; B[0] -= idle * 5.5;
    const u = clamp(this.vy / 420, -1, 1) * .5 + .5;
    let aA = [hx + lerp(10, 5, u), hy + lerp(11, 21.5, u), lerp(.4, -.2, u)], aB = [hx + lerp(-10, -7, u), hy + lerp(18, 15, u), lerp(1.1, .7, u)];
    if (this.flipping) { aA = [hx + 9, hy + 9, .5]; aB = [hx + 3, hy + 12, .9]; }
    const fA = [lerp(A[0], aA[0], a), lerp(A[1] - 4.5, aA[1], a), lerp(A[2], aA[2], a)], fB = [lerp(B[0], aB[0], a), lerp(B[1] - 4.5, aB[1], a), lerp(B[2], aB[2], a)];
    const th = this.lean + (this.flipping ? .55 : 0) - this.rec * .05 * this.armed, st = Math.sin(th), ct = Math.cos(th);
    const neck = [hx + 19 * st, hy - 19 * ct], sh = [hx + 15.5 * st + .5, hy - 15.5 * ct];
    const ht = th * .35 + this.aim * .25 * this.armed - a * (u - .5) * .35;
    const head = [neck[0] + 8.2 * Math.sin(ht) + 1.2, neck[1] - 8.2 * Math.cos(ht)];
    const lA = ik(hx + 1.5, hy, fA[0], fA[1], 13.4, 13.4, -1), lB = ik(hx - 1.5, hy, fB[0], fB[1], 13.4, 13.4, -1);
    const sA = -Math.cos(ph * TAU) * r, am = this.armed, ai = this.aim;
    let hF = [sh[0] + 5 + 9 * sA, sh[1] + 9 - 3 * Math.abs(sA) + idle];
    hF = [lerp(hF[0], sh[0] + 9, a), lerp(hF[1], sh[1] + lerp(4, -7, u), a)];
    const reach = 16.8 - 5.5 * this.rec, hT = [sh[0] + 2 + reach * Math.cos(ai), sh[1] + 1 + reach * Math.sin(ai)];
    hF = [lerp(hF[0], hT[0], am), lerp(hF[1], hT[1], am)];
    const ga = lerp(lerp(-1.0 - sA * .35, -1.25, a), ai - this.rec * .4, am);
    let hB = [sh[0] + 1 - 9 * sA, sh[1] + 9 - 3 * Math.abs(sA) + idle];
    hB = [lerp(hB[0], sh[0] - 9, a), lerp(hB[1], sh[1] + lerp(5, -9, u), a)];
    hB = [lerp(hB[0], hT[0] + 1.5 * Math.cos(ai), am * .9), lerp(hB[1], hT[1] + 1.5 * Math.sin(ai) + 2, am * .9)];
    const eF = ik(sh[0], sh[1], hF[0], hF[1], 9.5, 9.5, 1), eB = ik(sh[0] - 1.5, sh[1], hB[0], hB[1], 9.5, 9.5, 1);
    const cg = Math.cos(ga), sg = Math.sin(ga);
    this.P = { hip: [hx, hy], th, neck, sh, ht, head, lA, lB, anA: fA[2], anB: fB[2], eF, eB, ga, u, muz: [eF.ex + cg * 18 + sg * 1.6, eF.ey + sg * 18 - cg * 1.6] };
  }
  bouche() { const [x, y] = this.monde(this.P.muz[0], this.P.muz[1]); return [x, y]; }
  epaule() { return this.monde(this.P.sh[0], this.P.sh[1]); }
  simEch(dt) {
    const [ax, ay] = this.ancre(), T = this.t; let k = 0;
    for (const ch of [this.e1, this.e2]) {
      k++; ch[0].x = ax; ch[0].y = ay + (k - 1) * 1.5;
      for (let i = 1; i < ch.length; i++) {
        const p = ch[i], vx = (p.x - p.px) * .93, vy = (p.y - p.py) * .93; p.px = p.x; p.py = p.y;
        const wx = -330 + 150 * Math.sin(T * 5.3 + i * .9 + k), wy = 150 + 300 * Math.sin(T * 8.1 + i * 1.3 + k * 2);
        p.x += vx + wx * dt * dt; p.y += vy + wy * dt * dt;
      }
      for (let it = 0; it < 3; it++) for (let i = 1; i < ch.length; i++) {
        const a = ch[i - 1], b = ch[i]; let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3; const f = (d - ch.l) / d;
        if (i === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; }
      }
    }
  }
  ruban(c, ch, w0, w1, col, hi) {
    const n = ch.length, G = [], D = [];
    for (let i = 0; i < n; i++) {
      const a = ch[Math.max(0, i - 1)], b = ch[Math.min(n - 1, i + 1)]; let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = lerp(w0, w1, Math.sin(i / (n - 1) * PI * .8) * .9 + .1) / 2;
      G.push([ch[i].x - dy * w, ch[i].y + dx * w]); D.push([ch[i].x + dy * w, ch[i].y - dx * w]);
    }
    const e = ch[n - 1], q = ch[n - 2], tx = e.x - q.x, ty = e.y - q.y, tl = Math.hypot(tx, ty) || 1;
    c.beginPath(); c.moveTo(G[0][0], G[0][1]); for (let i = 1; i < n; i++) c.lineTo(G[i][0], G[i][1]);
    c.lineTo(G[n - 1][0] + tx / tl * 4.5, G[n - 1][1] + ty / tl * 4.5); c.lineTo(e.x, e.y); c.lineTo(D[n - 1][0] + tx / tl * 4.5, D[n - 1][1] + ty / tl * 4.5);
    for (let i = n - 1; i >= 0; i--) c.lineTo(D[i][0], D[i][1]); c.closePath();
    c.fillStyle = K(col); c.fill(); contour(c, 2.2);
    if (!FLASH) { c.beginPath(); c.moveTo(lerp(ch[1].x, D[1][0], .4), lerp(ch[1].y, D[1][1], .4)); for (let i = 2; i < n - 1; i++) c.lineTo(lerp(ch[i].x, D[i][0], .4), lerp(ch[i].y, D[i][1], .4)); c.strokeStyle = hi; c.lineWidth = 1.7; c.stroke(); }
  }
  jambe(c, hx, hy, L, an, col, hi, devant) {
    poly(c, [hx, hy, L.jx, L.jy, L.ex, L.ey], 6.8, col, hi, 2.2);
    c.save(); c.translate(L.ex, L.ey); c.rotate(an);
    c.beginPath(); c.moveTo(-4.4, 4); c.lineTo(-4.6, -1); c.quadraticCurveTo(-4.2, -4.6, -.5, -4.4); c.lineTo(2.6, -3.8); c.quadraticCurveTo(8.2, -1.8, 9.8, 1.6); c.lineTo(9.8, 4); c.closePath();
    c.fillStyle = K(devant ? HC.bask : HC.baskS); c.fill(); contour(c, 2.2);
    rr(c, -5, 2.6, 15.4, 2.9, 1.3); c.fillStyle = K(HC.sem); c.fill(); contour(c, 1.6);
    if (!FLASH) { c.strokeStyle = devant ? HC.ves : HC.vesBS; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-1.5, -.6); c.lineTo(3.4, .6); c.stroke(); }
    c.restore();
  }
  draw(c) {
    const P = this.P, sxx = this.face * (1 + (1 - this.sy) * .7);
    if (this.inv > 0 && ((this.t * 22 | 0) % 2) && this.flash <= 0) c.globalAlpha = .5;
    FLASH = this.flash > 0; LX = this.face;
    const Tr = () => { c.save(); c.translate(this.x, this.y); c.scale(sxx, this.sy); c.translate(0, -30); c.rotate(this.flip); c.translate(0, 30); };
    Tr();
    // bras arrière, jambes
    poly(c, [P.sh[0] - 1.5, P.sh[1], P.eB.jx, P.eB.jy, P.eB.ex, P.eB.ey], 5.6, HC.vesBS, HC.vesB, 2.2);
    disque(c, P.eB.ex, P.eB.ey, 3); c.fillStyle = K(HC.gant); c.fill(); contour(c, 2);
    this.jambe(c, P.hip[0] - 1.5, P.hip[1], P.lB, P.anB, HC.panBS, HC.panB, false);
    this.jambe(c, P.hip[0] + 1.5, P.hip[1], P.lA, P.anA, HC.panS, HC.pan, true);
    c.restore();
    LX = 1; this.ruban(c, this.e2, 5, 6.5, HC.echS, HC.ech); this.ruban(c, this.e1, 5.5, 8, HC.ech, '#ff8a9a');
    LX = this.face; Tr();
    // sac + antenne (suivi)
    c.save(); c.translate(P.hip[0], P.hip[1]); c.rotate(P.th);
    const ax = -11 + Math.sin(this.ant) * 15, ay = -19 - Math.cos(this.ant) * 15;
    c.strokeStyle = OUT; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-11, -18); c.quadraticCurveTo(-11 + Math.sin(this.ant * .4) * 8, -27, ax, ay); c.stroke();
    disque(c, ax, ay, 2.3); c.fillStyle = K(HC.cyan); c.fill(); contour(c, 1.6);
    blob(c, q => rr(q, -14.5, -19.5, 9, 14, 3.5), HC.sac, HC.sacS, 2.2, 1.6, -1.8);
    // torse
    const pan = clamp(this.hx * .8, -4, 3), pany = clamp(this.hy * .5, -3, 3);
    blob(c, q => {
      q.beginPath(); q.moveTo(-6, 3); q.quadraticCurveTo(-8.8, -8, -6.6, -17); q.quadraticCurveTo(-5, -21.6, 0, -21.2); q.quadraticCurveTo(6.2, -20.6, 7.6, -14);
      q.quadraticCurveTo(8.8, -6, 6.8, 3.6); q.quadraticCurveTo(1, 5.6, -3, 4.4); q.lineTo(-10 + pan, 6.5 + pany); q.closePath();
    }, HC.ves, HC.vesS, 2.2, 2.6, -2.2);
    if (!FLASH) {
      c.fillStyle = HC.bask; c.beginPath(); c.moveTo(-5.2, -.5); c.quadraticCurveTo(1, 1.6, 6.9, -.2); c.lineTo(7, 1.8); c.quadraticCurveTo(1, 3.6, -5.4, 1.6); c.fill();
      c.strokeStyle = HC.vesS; c.lineWidth = 1.3; c.beginPath(); c.moveTo(4.4, -18); c.lineTo(5.6, -1.6); c.stroke();
      c.fillStyle = HC.sac; c.fillRect(-2.6, -12.4, 4.6, 2.2);
    }
    c.restore();
    // col d'écharpe
    blob(c, q => { q.beginPath(); q.ellipse(P.neck[0] - .3, P.neck[1] + 1.6, 6.6, 3.9, P.th - .12, 0, TAU); }, HC.ech, HC.echS, 2.2, 1.2, -1.2);
    this.tete(c);
    // bras avant + arme
    poly(c, [P.sh[0], P.sh[1], P.eF.jx, P.eF.jy, P.eF.ex, P.eF.ey], 6, HC.vesS, HC.ves, 2.2);
    c.save(); c.translate(P.eF.ex, P.eF.ey); c.rotate(P.ga);
    c.beginPath(); c.moveTo(-2.4, 0); c.lineTo(3, 0); c.lineTo(1.6, 7); c.lineTo(-3.4, 6.4); c.closePath(); c.fillStyle = K(HC.armeS); c.fill(); contour(c, 2);
    rr(c, 8, -3.4, 10.5, 3.6, 1.2); c.fillStyle = K(HC.armeS); c.fill(); contour(c, 2);
    blob(c, q => rr(q, -4.4, -4.6, 15.5, 6, 2), HC.arme, '#c9bfe8', 2, 0, -2);
    if (!FLASH) { c.strokeStyle = HC.cyan; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1, -1.6); c.lineTo(7, -1.6); c.stroke(); c.fillStyle = HC.sem; c.fillRect(9, -.4, 2, 1.6); }
    disque(c, 0, 2.2, 3.3); c.fillStyle = K(HC.gant); c.fill(); contour(c, 2);
    c.restore();
    c.restore(); FLASH = false; c.globalAlpha = 1; LX = 1;
  }
  tete(c) {
    const P = this.P, hx = this.hx, hy = this.hy;
    c.save(); c.translate(P.head[0], P.head[1]); c.rotate(P.ht);
    const air = this.airT, vise = this.armed, mal = this.hurt > 0;
    // mèches arrière (suivi)
    c.beginPath(); c.moveTo(-3, -11); c.lineTo(-13 + hx, -12.5 + hy); c.lineTo(-9.5, -6.5); c.lineTo(-18.5 + hx * 1.3, -4.5 + hy * 1.2); c.lineTo(-9.5, -.5); c.lineTo(-15 + hx, 4.5 + hy); c.lineTo(-6, 5); c.closePath();
    c.fillStyle = K(HC.chev); c.fill(); contour(c, 2.2);
    // visage
    blob(c, q => { q.beginPath(); q.moveTo(8.4, -3); q.quadraticCurveTo(10.6, 1.6, 8.6, 4.6); q.quadraticCurveTo(6.5, 9.6, .5, 9.4); q.quadraticCurveTo(-8.6, 9, -8.8, 0); q.quadraticCurveTo(-8.8, -9.6, 0, -9.6); q.quadraticCurveTo(6.4, -9.6, 8.4, -3); q.closePath(); }, HC.peau, HC.peauS, 2.2, 2, -1.6);
    // casque de cheveux
    c.beginPath(); c.moveTo(9.4, -4.6); c.quadraticCurveTo(8, -13, -1, -12.6); c.quadraticCurveTo(-10.5, -12.2, -10.4, -2); c.lineTo(-8.4, 4.6); c.lineTo(-5.4, 4.4); c.lineTo(-4, -1.6); c.lineTo(-.6, -4.6); c.lineTo(2.4, -2.6); c.lineTo(4.4, -6.2); c.lineTo(6.2, -4); c.closePath();
    c.fillStyle = K(HC.chev); c.fill(); contour(c, 2.2);
    if (!FLASH) {
      c.fillStyle = HC.chevH; c.beginPath(); c.moveTo(4.6, -11); c.quadraticCurveTo(7.4, -9, 8.4, -5.6); c.lineTo(6.2, -5); c.quadraticCurveTo(5.6, -8.4, 2.6, -10.8); c.fill();
      c.strokeStyle = '#5a48b8'; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6.6, -8.4); c.quadraticCurveTo(-3, -11, 1, -10.6); c.stroke();
    }
    // oreillette d'ARIA
    const pu = (this.t * 1.4) % 1;
    if (!FLASH) { c.strokeStyle = 'rgba(127,252,255,' + (.45 * (1 - pu)) + ')'; c.lineWidth = 1; disque(c, -3.4, 2.4, 2 + pu * 3); c.stroke(); }
    disque(c, -3.4, 2.4, 2.1); c.fillStyle = K(HC.cyan); c.fill(); contour(c, 1.7);
    // œil, sourcil, bouche
    if (mal) { c.strokeStyle = OUT; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, -2.4); c.lineTo(6, -.6); c.lineTo(3, 1); c.stroke(); }
    else if (this.clin > 0) { c.strokeStyle = OUT; c.lineWidth = 1.8; c.beginPath(); c.moveTo(3, -.4); c.lineTo(6.6, -.4); c.stroke(); }
    else {
      const oh = 3.2 + air * .7 - vise * .9;
      c.beginPath(); c.ellipse(4.8, -.4, 2.5, oh, 0, 0, TAU); c.fillStyle = K('#ffffff'); c.fill(); contour(c, 1.4);
      disque(c, 5.7, -.3 + this.aim * vise * 1.2, 1.55); c.fillStyle = OUT; c.fill();
      c.fillStyle = '#fff'; c.fillRect(5.9, -1.4 + this.aim * vise, .9, .9);
    }
    c.strokeStyle = OUT; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(2, -4.6 - air * 1.2 + vise * .2); c.lineTo(7.6, -3.6 - air * 1.6 + vise * 1.5); c.stroke();
    if (air > .5 || mal) { c.beginPath(); c.ellipse(6, 5.4, 1.5, 1.9, 0, 0, TAU); c.fillStyle = '#7a2148'; c.fill(); contour(c, 1.2); }
    else { c.lineWidth = 1.5; c.beginPath(); c.moveTo(4.6, 5.4); c.quadraticCurveTo(6.2, 5.4 + (vise ? -.8 : .9), 7.6, 5); c.stroke(); }
    c.restore();
  }
}
