'use strict';
// ───────── Trois ennemis de la « Sécurité ARIA » : vigile (bipède), drone (volant), molosse (quadrupède) ─────────
const EC = { arm: '#f6efff', armS: '#b9a5e2', armB: '#9d8acb', comb: '#43318a', combS: '#2c1f62', vis: '#ff2e63', jaune: '#ffc933', noir: '#241650' };

function creerEnnemi(type, x, y) {
  const e = { type, x, y, vx: 0, vy: 0, face: -1, hp: 3, flash: 0, ph: 0, mv: 0, sy: 1, syv: 0, lean: 0, leanv: 0, etat: 'marche', tm: 0, t: Math.random() * 0, aim: .5, rec: 0, ground: true, mort: 0, r: 16, cy: -28, seed: x * .37 % 7 };
  if (type === 'd') { e.hp = 2; e.r = 15; e.cy = 0; e.etat = 'vol'; e.tm = 1.2; e.ground = false; e.cote = 1; e.tilt = 0; e.oeil = 0; }
  if (type === 'm') { e.hp = 4; e.r = 15; e.cy = -15; e.etat = 'trotte'; e.queue = 0; e.queuev = 0; e.gueule = 0; }
  return e;
}
function majEnnemi(e, dt) {
  e.t += dt; e.flash -= dt; e.rec *= Math.exp(-dt * 10);
  e.syv += (-260 * (e.sy - 1) - 13 * e.syv) * dt; e.sy = clamp(e.sy + e.syv * dt, .55, 1.4);
  e.leanv += (-200 * e.lean - 9 * e.leanv) * dt; e.lean += e.leanv * dt;
  const dx = hero.x - e.x, adx = Math.abs(dx);
  if (e.type === 'v') {
    e.face = dx < 0 ? -1 : 1; e.tm -= dt;
    let cible = 0;
    if (e.etat === 'marche') { if (adx > 250) cible = e.face * 62; else if (adx < 120) cible = -e.face * 40; if (adx < 300 && e.tm < 0 && e.x < cam.x + VW - 20) { e.etat = 'vise'; e.tm = .55; } }
    else if (e.etat === 'vise') {
      if (e.tm < 0) {
        e.etat = 'tir'; e.tm = .3; e.rec = 1; e.leanv -= 3;
        const [mx, my] = boucheVigile(e), ty = hero.y - 30, a = Math.atan2(ty - my, hero.x - mx);
        tirsE.push({ x: mx, y: my, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, t: 0 });
        fx.eclat(mx, my, EC.vis, 5);
      }
    } else if (e.etat === 'tir') { if (e.tm < 0) { e.etat = 'marche'; e.tm = 1.1 + (e.seed % 1) * .6; } }
    const ac = Math.atan2((hero.y - 30) - (e.y - 42), dx * e.face);
    e.aim += ((e.etat === 'marche' ? .45 : clamp(ac, -1.1, .9)) - e.aim) * Math.min(1, dt * 9);
    e.vx += clamp(cible - e.vx, -500 * dt, 500 * dt);
    const P = solA(e.x + e.vx * dt + Math.sign(e.vx) * 14, e.y); if (!P) e.vx = 0;
    e.x += e.vx * dt; e.mv += (clamp(Math.abs(e.vx) / 55, 0, 1) - e.mv) * Math.min(1, dt * 10);
    e.ph = (e.ph + e.vx * e.face * dt / 44 + 1) % 1;
  } else if (e.type === 'd') {
    e.tm -= dt; if (adx < 60) e.cote = dx < 0 ? 1 : -1;
    const g = solA(hero.x, 0), gy = (g ? g.y : hero.y);
    const tx = hero.x + e.cote * (175 + 50 * Math.sin(e.t * .7 + e.seed)), ty = gy - 138 + 20 * Math.sin(e.t * 1.6 + e.seed);
    e.vx += ((tx - e.x) * 2.2 - e.vx * 1.9) * dt; e.vy += ((ty - e.y) * 3 - e.vy * 2.4) * dt;
    e.x += e.vx * dt; e.y += e.vy * dt; e.face = dx < 0 ? -1 : 1;
    e.tilt += (clamp(e.vx * .0028, -.45, .45) - e.tilt) * Math.min(1, dt * 6);
    if (e.etat === 'vol' && e.tm < 0 && e.x > cam.x + 10 && e.x < cam.x + VW - 10) { e.etat = 'charge'; e.tm = .6; }
    else if (e.etat === 'charge' && e.tm < 0) {
      e.etat = 'vol'; e.tm = 1.9 + (e.seed % 1); e.vy -= 90; e.sy = .8;
      const a = Math.atan2(hero.y - 30 - e.y - 10, dx);
      tirsE.push({ x: e.x + Math.cos(a) * 12, y: e.y + 10 + Math.sin(a) * 8, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, t: 0 });
      fx.eclat(e.x, e.y + 10, EC.vis, 4);
    }
    e.oeil += ((e.etat === 'charge' ? 1 : 0) - e.oeil) * Math.min(1, dt * 12);
  } else {
    e.tm -= dt;
    if (e.etat === 'trotte') {
      e.face = dx < 0 ? -1 : 1;
      const cible = adx > 40 ? e.face * 150 : 0; e.vx += clamp(cible - e.vx, -700 * dt, 700 * dt);
      if (adx < 185 && adx > 50 && e.tm < 0 && Math.abs(hero.y - e.y) < 90) { e.etat = 'arme'; e.tm = .42; e.syv = -4; }
      const P = solA(e.x + e.vx * dt + Math.sign(e.vx) * 18, e.y); if (!P) e.vx = 0;
    } else if (e.etat === 'arme') {
      e.vx *= Math.exp(-dt * 12); e.sy += (.7 - e.sy) * Math.min(1, dt * 14); e.syv = 0;
      if (e.tm < 0) { e.etat = 'bond'; e.vx = e.face * clamp(adx * 2.1, 260, 400); e.vy = -330; e.ground = false; e.sy = 1.25; fx.poussiere(e.x, e.y, -e.face); }
    } else if (e.etat === 'recup') { e.vx *= Math.exp(-dt * 9); if (e.tm < 0) { e.etat = 'trotte'; e.tm = .5; } }
    if (!e.ground) {
      e.vy += 1300 * dt; const py = e.y; e.y += e.vy * dt;
      const P = solA(e.x, py);
      if (P && e.vy > 0 && e.y >= P.y) { e.y = P.y; e.vy = 0; e.ground = true; e.etat = 'recup'; e.tm = .45; e.sy = .68; fx.poussiere(e.x, e.y, 1); fx.poussiere(e.x, e.y, -1); secousse(.12); }
      if (e.y > 520) e.hp = -99;
    } else if (!solA(e.x, e.y)) { e.ground = false; }
    e.x += e.vx * dt;
    e.mv += (clamp(Math.abs(e.vx) / 120, 0, 1) - e.mv) * Math.min(1, dt * 10);
    e.ph = (e.ph + Math.abs(e.vx) * dt / 62) % 1;
    e.gueule += (((e.etat === 'arme' || e.etat === 'bond') ? 1 : 0) - e.gueule) * Math.min(1, dt * 14);
    const tq = .6 - e.vx * e.face * .004 + (e.etat === 'arme' ? .7 : 0);
    e.queuev += (150 * (tq - e.queue) - 7 * e.queuev) * dt; e.queue += e.queuev * dt;
  }
}
function boucheVigile(e) { const a = e.aim, sx = 2, sy = -43; return [e.x + e.face * (sx + Math.cos(a) * 36), e.y + sy + Math.sin(a) * 36]; }

function dessEnnemi(c, e) {
  FLASH = e.flash > 0 || e.mort > 0; LX = e.face;
  c.save(); c.translate(e.x, e.y);
  if (e.type === 'v') dessVigile(c, e); else if (e.type === 'd') dessDrone(c, e); else dessMolosse(c, e);
  c.restore(); FLASH = false; LX = 1;
}
function dessVigile(c, e) {
  c.scale(e.face * (1 + (1 - e.sy) * .6), e.sy);
  const r = e.mv, ph = e.ph, vise = e.etat === 'vise', T = e.t;
  const hy = -26 + 1.6 * Math.cos(ph * 2 * TAU) * r + (1 - r) * .7 * Math.sin(T * 2.2), th = e.lean + .06 + r * .08;
  const foot = p => { p = ((p % 1) + 1) % 1; const S = 10 * r; if (p < .5) return [lerp(S, -S, p / .5), 0]; const u = (p - .5) / .5; return [lerp(-S, S, smooth(u)), -7 * Math.sin(PI * u) * r]; };
  const A = foot(ph), B = foot(ph + .5); A[0] += 4.5; B[0] -= 5;
  const lA = ik(2, hy, A[0], A[1] - 5, 12.5, 12.5, -1), lB = ik(-2, hy, B[0], B[1] - 5, 12.5, 12.5, -1);
  const st = Math.sin(th), ct = Math.cos(th), sh = [19 * st + 1, hy - 19 * ct], neck = [23 * st, hy - 23 * ct];
  const a = e.aim, reach = 15 - e.rec * 5, hd = [sh[0] + 1 + Math.cos(a) * reach, sh[1] + 2 + Math.sin(a) * reach];
  const eF = ik(sh[0], sh[1], hd[0], hd[1], 9.5, 9.5, 1), h2 = [hd[0] + Math.cos(a) * 9, hd[1] + Math.sin(a) * 9 + 1.5], eB = ik(sh[0] - 3, sh[1], h2[0], h2[1], 10.5, 10.5, 1);
  const botte = (L, col) => { c.save(); c.translate(L.ex, L.ey); c.beginPath(); c.moveTo(-4.6, 5); c.lineTo(-4.6, -2); c.quadraticCurveTo(0, -5, 4, -1.6); c.lineTo(9.4, 1.6); c.lineTo(9.4, 5); c.closePath(); c.fillStyle = K(col); c.fill(); contour(c, 2.2); c.restore(); };
  // arrière
  poly(c, [sh[0] - 3, sh[1], eB.jx, eB.jy, eB.ex, eB.ey], 6.4, EC.combS, EC.comb, 2.2);
  poly(c, [-2, hy, lB.jx, lB.jy], 7.6, EC.combS, null, 2.2); poly(c, [lB.jx, lB.jy, lB.ex, lB.ey], 7.6, EC.armB, EC.armS, 2.2); botte(lB, EC.armB);
  poly(c, [2, hy, lA.jx, lA.jy], 8, EC.combS, EC.comb, 2.2); poly(c, [lA.jx, lA.jy, lA.ex, lA.ey], 8, EC.armS, EC.arm, 2.2); botte(lA, EC.arm);
  disque(c, lA.jx, lA.jy, 3.6); c.fillStyle = K(EC.jaune); c.fill(); contour(c, 1.8);
  // torse
  c.save(); c.translate(0, hy); c.rotate(th);
  rr(c, -7.5, -6, 14.5, 9.5, 3); c.fillStyle = K(EC.comb); c.fill(); contour(c, 2.2);
  blob(c, q => { q.beginPath(); q.moveTo(-8, -4); q.quadraticCurveTo(-11.6, -14, -8.6, -22); q.quadraticCurveTo(-4, -27, 3.4, -25.6); q.quadraticCurveTo(11.4, -23, 11, -13.4); q.quadraticCurveTo(10.6, -6.4, 6.6, -3.4); q.closePath(); }, EC.arm, EC.armS, 2.2, 3, -2.4);
  if (!FLASH) {
    c.fillStyle = EC.jaune; c.beginPath(); c.moveTo(-9.2, -11); c.lineTo(10.6, -8.6); c.lineTo(10, -5.6); c.lineTo(-8.8, -8); c.fill();
    c.fillStyle = EC.noir; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-7 + i * 5, -10.6 + i * .6); c.lineTo(-4.6 + i * 5, -10.3 + i * .6); c.lineTo(-6 + i * 5, -7.5 + i * .6); c.lineTo(-8.4 + i * 5, -7.8 + i * .6); c.fill(); }
  }
  disque(c, 5.4, -17, 2.7); c.fillStyle = K(vise ? '#fff' : EC.vis); c.fill(); contour(c, 1.6);
  c.restore();
  // tête casquée
  c.save(); c.translate(neck[0] + 1, neck[1] - 6.4); c.rotate(th * .5 + (vise ? a * .3 : 0));
  c.beginPath(); c.moveTo(-6, -6); c.lineTo(-13, -11); c.lineTo(-8.4, -1.6); c.closePath(); c.fillStyle = K(EC.armB); c.fill(); contour(c, 2);
  blob(c, q => { q.beginPath(); q.moveTo(-8.6, 4.6); q.quadraticCurveTo(-10.6, -8.6, 0, -9.4); q.quadraticCurveTo(9.4, -9.4, 9.8, .6); q.lineTo(8.4, 6.6); q.quadraticCurveTo(0, 8.6, -8.6, 4.6); q.closePath(); }, EC.arm, EC.armS, 2.2, 2.4, -2);
  const vp = vise ? .5 + .5 * Math.sin(T * 40) : 0;
  rr(c, -.6, -3.6, 11.4, 5.6, 2.6); c.fillStyle = K(vise ? (vp > .5 ? '#ffffff' : '#ffd0de') : EC.vis); c.fill(); contour(c, 1.9);
  if (!FLASH && !vise) { c.fillStyle = '#ff9ab5'; c.fillRect(5.6, -2.6, 3.4, 1.4); }
  c.restore();
  // bras avant + fusil
  c.save(); c.translate(eF.ex, eF.ey); c.rotate(a - e.rec * .3);
  rr(c, 14, -2.6, 13, 3.8, 1.2); c.fillStyle = K(EC.noir); c.fill(); contour(c, 2);
  blob(c, q => rr(q, -7, -4.4, 23, 7.6, 2.4), EC.comb, EC.combS, 2.2, 0, -2.6);
  c.beginPath(); c.moveTo(4, 3); c.lineTo(9.4, 3); c.lineTo(8, 9.6); c.lineTo(4.6, 9.4); c.closePath(); c.fillStyle = K(EC.jaune); c.fill(); contour(c, 1.8);
  if (!FLASH) { c.fillStyle = EC.vis; c.fillRect(-3, -2, 9, 1.6); }
  if (vise) { const k = 1 - e.tm / .55; disque(c, 28.5, -.6, 2 + 5 * k); c.fillStyle = '#ffd0de'; c.fill(); c.strokeStyle = EC.vis; c.lineWidth = 2; c.stroke(); c.strokeStyle = 'rgba(255,46,99,' + (.35 + .4 * k) + ')'; c.lineWidth = 1.2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(32, -.6); c.lineTo(260, -.6); c.stroke(); c.setLineDash([]); }
  c.restore();
  poly(c, [sh[0], sh[1], eF.jx, eF.jy, eF.ex, eF.ey], 6.8, EC.armS, EC.arm, 2.2);
  disque(c, eF.ex, eF.ey, 3.4); c.fillStyle = K(EC.noir); c.fill(); contour(c, 2);
  blob(c, q => disque(q, sh[0] - .6, sh[1] - .6, 6.2), EC.arm, EC.armS, 2.2, 1.6, -1.6);
  if (vise && !FLASH) { c.strokeStyle = EC.jaune; c.lineWidth = 2.4; c.lineCap = 'round'; const hx = neck[0] + 1, hy2 = neck[1] - 22 - 2 * Math.sin(T * 30); c.beginPath(); c.moveTo(hx, hy2); c.lineTo(hx, hy2 - 7); c.moveTo(hx - 6, hy2 + 2); c.lineTo(hx - 10, hy2 - 3.6); c.moveTo(hx + 6, hy2 + 2); c.lineTo(hx + 10, hy2 - 3.6); c.stroke(); }
}
function dessDrone(c, e) {
  c.rotate(e.tilt); c.scale(1 + (1 - e.sy) * .6, e.sy);
  const T = e.t, f = e.face, k = e.oeil;
  // bras + rotors
  for (const s of [-1, 1]) {
    poly(c, [s * 8, -4, s * 21, -9], 4, EC.combS, EC.comb, 2);
    c.fillStyle = 'rgba(255,255,255,' + (.34 + .2 * Math.sin(T * 70 + s)) + ')'; c.beginPath(); c.ellipse(s * 21, -13.5, 13 + 2 * Math.sin(T * 90 + s * 2), 2.3, 0, 0, TAU); c.fill();
    c.strokeStyle = OUT; c.lineWidth = 1.2; c.stroke();
    rr(c, s * 21 - 2.2, -14.5, 4.4, 6, 1.4); c.fillStyle = K(EC.noir); c.fill(); contour(c, 1.6);
  }
  // antenne (suivi)
  const an = -e.tilt * 2.2 + Math.sin(T * 6) * .1; c.strokeStyle = OUT; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-f * 3, -9); c.lineTo(-f * 3 + Math.sin(an) * 11, -9 - Math.cos(an) * 11); c.stroke();
  disque(c, -f * 3 + Math.sin(an) * 11, -9 - Math.cos(an) * 11, 2); c.fillStyle = K(EC.vis); c.fill(); contour(c, 1.4);
  // canon ventral
  const ga = Math.atan2(hero.y - 30 - e.y - 10, hero.x - e.x) - e.tilt;
  c.save(); c.translate(0, 9); c.rotate(ga); rr(c, 0, -2.2, 13, 4.4, 1.4); c.fillStyle = K(EC.noir); c.fill(); contour(c, 2);
  if (k > .05) { disque(c, 14.5, 0, 1.5 + 4.5 * k); c.fillStyle = '#ffd0de'; c.fill(); c.strokeStyle = EC.vis; c.lineWidth = 2; c.stroke(); }
  c.restore();
  // coque
  blob(c, q => { q.beginPath(); q.ellipse(0, 0, 14.5, 11, 0, 0, TAU); }, EC.arm, EC.armS, 2.2, 3, -3);
  c.save(); c.beginPath(); c.ellipse(0, 0, 14.5, 11, 0, 0, TAU); c.clip();
  c.fillStyle = K(EC.comb); c.fillRect(-16, 4.6, 32, 9); c.fillStyle = K(EC.jaune); c.fillRect(-16, 3, 32, 2.2); c.restore();
  c.beginPath(); c.ellipse(0, 0, 14.5, 11, 0, 0, TAU); contour(c, 2.2);
  // œil
  const ox = f * 4.4, oa = Math.atan2(hero.y - 30 - e.y, hero.x - e.x);
  disque(c, ox, -1.6, 6.2); c.fillStyle = K(EC.noir); c.fill(); contour(c, 2);
  disque(c, ox + Math.cos(oa) * 1.9, -1.6 + Math.sin(oa) * 1.9, 3 + k * 1.4); c.fillStyle = K(k > .5 && Math.sin(T * 40) > 0 ? '#ffffff' : EC.vis); c.fill();
  if (!FLASH) { c.fillStyle = '#fff'; c.fillRect(ox + Math.cos(oa) * 1.9 - 1.8, -3.6 + Math.sin(oa) * 1.9, 1.3, 1.3); }
}
function dessMolosse(c, e) {
  const sxx = e.face * (1 + (1 - e.sy) * .8); c.scale(sxx, e.sy);
  const r = e.mv, ph = e.ph, air = !e.ground, T = e.t, arme = e.etat === 'arme';
  const by = -17 + 1.8 * Math.sin(ph * 2 * TAU) * r, pitch = air ? clamp(e.vy / 900, -.4, .45) : .07 * Math.sin(ph * TAU * 2 + 1) * r + (arme ? .16 : 0);
  const foot = (p, hx) => { p = ((p % 1) + 1) % 1; const S = 12 * r; if (air) return [hx + (hx > 0 ? 13 : -15), by + (hx > 0 ? 6 : 8)]; if (p < .45) return [hx + lerp(S, -S, p / .45), -1.6]; const u = (p - .45) / .55; return [hx + lerp(-S, S, smooth(u)), -1.6 - 8 * Math.sin(PI * u) * r]; };
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const hipR = [-11 * cp, by + 3 - 11 * sp], hipF = [11 * cp, by + 3 + 11 * sp];
  const legs = [[hipR, foot(ph, -12), 1, true], [hipF, foot(ph + .5, 12), -1, true], [hipR, foot(ph + .14, -10), 1, false], [hipF, foot(ph + .62, 13), -1, false]];
  const patte = (L, loin) => { const k = ik(L[0][0], L[0][1], L[1][0], L[1][1], 9.6, 9.6, L[2]); poly(c, [L[0][0], L[0][1], k.jx, k.jy], 5.6, loin ? EC.combS : EC.comb, loin ? null : '#5d47b0', 2.1); poly(c, [k.jx, k.jy, k.ex, k.ey], 4.8, loin ? EC.armB : EC.armS, loin ? null : EC.arm, 2.1); disque(c, k.ex + 1, k.ey, 2.6); c.fillStyle = K(EC.noir); c.fill(); contour(c, 1.8); };
  patte(legs[0], true); patte(legs[1], true);
  c.save(); c.translate(0, by); c.rotate(pitch);
  // queue-antenne
  c.strokeStyle = OUT; c.lineWidth = 2.6; c.lineCap = 'round'; const qx = -16 - Math.cos(e.queue) * 13, qy = -3 - Math.sin(e.queue) * 13;
  c.beginPath(); c.moveTo(-15, -3); c.quadraticCurveTo(-21, -5, qx, qy); c.stroke(); disque(c, qx, qy, 2.2); c.fillStyle = K(EC.vis); c.fill(); contour(c, 1.5);
  // corps
  blob(c, q => { q.beginPath(); q.moveTo(-17, -1); q.quadraticCurveTo(-18, -8.6, -9, -8.6); q.lineTo(8, -9.6); q.quadraticCurveTo(17, -9.6, 17, -1); q.quadraticCurveTo(16, 5.4, 8, 4.4); q.quadraticCurveTo(0, 2, -8, 4.6); q.quadraticCurveTo(-16, 6, -17, -1); q.closePath(); }, EC.arm, EC.armS, 2.2, 2.4, -2.6);
  if (!FLASH) { c.fillStyle = EC.jaune; c.beginPath(); c.moveTo(-3, -9.2); c.lineTo(1.6, -9.4); c.lineTo(-.4, 2.6); c.lineTo(-4.6, 3.2); c.fill(); c.fillStyle = EC.comb; c.fillRect(-12, -6, 6, 2); }
  // tête
  c.save(); c.translate(16, -6); c.rotate(-pitch * .6 + (arme ? .1 : 0) + Math.sin(T * 3) * .03);
  const g = e.gueule;
  c.save(); c.rotate(.12 + g * .5); c.beginPath(); c.moveTo(-1, 2); c.lineTo(13, 3); c.lineTo(11.6, 6.4); c.lineTo(0, 6.6); c.closePath(); c.fillStyle = K(EC.comb); c.fill(); contour(c, 2);
  if (g > .2 && !FLASH) { c.fillStyle = EC.jaune; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(4 + i * 3, 3); c.lineTo(5.4 + i * 3, .4); c.lineTo(6.6 + i * 3, 3); c.fill(); } }
  c.restore();
  c.beginPath(); c.moveTo(-4.6, -7.4); c.lineTo(-9, -13); c.lineTo(-.6, -8.4); c.closePath(); c.fillStyle = K(EC.armB); c.fill(); contour(c, 1.9);
  blob(c, q => { q.beginPath(); q.moveTo(-6, 2.6); q.quadraticCurveTo(-7.6, -7.6, 0, -8); q.lineTo(9, -6); q.quadraticCurveTo(15, -3.6, 14.4, 1.4); q.lineTo(13.4, 3); q.lineTo(-2, 4.4); q.closePath(); }, EC.arm, EC.armS, 2.1, 1.8, -2);
  c.beginPath(); c.moveTo(3, -4.4); c.lineTo(9.6, -3.2); c.lineTo(8.6, -.8); c.lineTo(3.4, -1.4); c.closePath(); c.fillStyle = K(arme && Math.sin(T * 40) > 0 ? '#ffffff' : EC.vis); c.fill(); contour(c, 1.6);
  c.restore(); c.restore();
  patte(legs[2], false); patte(legs[3], false);
  if (arme && !FLASH) { c.strokeStyle = EC.jaune; c.lineWidth = 2.4; c.lineCap = 'round'; const hx = 18, hy2 = by - 22 - 2 * Math.sin(T * 30); c.beginPath(); c.moveTo(hx, hy2); c.lineTo(hx, hy2 - 7); c.moveTo(hx - 6, hy2 + 2); c.lineTo(hx - 10, hy2 - 3.6); c.moveTo(hx + 6, hy2 + 2); c.lineTo(hx + 10, hy2 - 3.6); c.stroke(); }
}
