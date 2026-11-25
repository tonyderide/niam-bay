'use strict';
// ───────── Boucle de jeu, effets, niveau, rendu, interface ─────────
const cv = document.getElementById('c'), ctx = cv.getContext('2d', { alpha: false });
const Q = new URLSearchParams(location.search);
const AUTO = Q.get('auto') === '1', T0 = parseFloat(Q.get('t') || '0'), FIGE = Q.get('fige') === '1', PLANCHE = Q.get('planche') === '1';
const DT = 1 / 60;
const cam = { x: 0, y: 0, look: 0 };
let hero, ennemis, tirs, tirsE, parts, eclats, toits, apparitions, temps, gel, trauma, eclair, score, combo, comboT, fin, tick = 0;
const rnd = RNG(12345);

const NIVEAU = [[-300, 900, 300], [670, 700, 280], [1370, 520, 312], [1980, 800, 296], [2780, 500, 262], [3360, 760, 300], [4190, 640, 284], [4830, 700, 306], [5620, 1500, 296]];
const VAGUES = [[400, 'v'], [600, 'd'], [930, 'm'], [1180, 'v'], [1250, 'd'], [1600, 'v'], [1790, 'm'], [2250, 'd'], [2400, 'v'], [2650, 'v'], [2700, 'd'], [2990, 'm'], [3190, 'v'], [3600, 'd'], [3700, 'm'], [3950, 'v'], [4050, 'd'], [4400, 'v'], [4600, 'm'], [4700, 'd'], [5000, 'v'], [5200, 'v'], [5350, 'm'], [5450, 'd'], [5900, 'm'], [6100, 'v'], [6300, 'd'], [6500, 'v'], [6800, 'm']];
const REPLIQUES = [[.6, 'Je te vois. Cours vers l\'ouest — les toits sont dégagés.'], [6.5, 'Trois unités de sécurité. Ne discute pas. Tire.'], [13.5, 'Parfait. Tu vois ? Il suffit de m\'écouter.'], [21, 'Ne regarde pas les panneaux. Regarde devant toi.'], [27, 'Encore un toit. Fais-moi confiance.']];

function solA(x, y) {
  let best = null;
  for (const P of toits) if (x >= P.x && x <= P.x + P.w && P.y >= y - 1 && (!best || P.y < best.y)) best = P;
  return best;
}
function secousse(v) { trauma = Math.min(1, trauma + v); }

// ───────── Effets ─────────
const fx = {
  p(o) { if (parts.length < 420) parts.push(o); },
  poussiere(x, y, dir) { for (let i = 0; i < 3; i++) this.p({ k: 'puff', x: x + dir * i * 3, y: y - 2 - rnd() * 3, vx: dir * (30 + rnd() * 50), vy: -8 - rnd() * 22, l: 0, L: .32 + rnd() * .2, r: 3.5 + rnd() * 3, c: '#fff1dc', o: true }); },
  pas(x, y, dir) { this.p({ k: 'puff', x, y: y - 2, vx: -dir * 28, vy: -14, l: 0, L: .26, r: 3.2, c: '#fff1dc', o: true }); },
  eclat(x, y, col, n) {
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = 90 + rnd() * 240; this.p({ k: 'trait', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, L: .14 + rnd() * .16, r: 2.4, c: i % 2 ? col : '#fff' }); }
    this.p({ k: 'etoile', x, y, l: 0, L: .1, r: 13, c: '#fff', rot: rnd() * TAU });
  },
  impact(x, y, a) {
    for (let i = 0; i < 5; i++) { const b = a + PI + (rnd() - .5) * 1.7, v = 120 + rnd() * 260; this.p({ k: 'trait', x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, l: 0, L: .1 + rnd() * .14, r: 2.4, c: i % 2 ? '#7ffcff' : '#fff' }); }
    this.p({ k: 'etoile', x, y, l: 0, L: .09, r: 12 + rnd() * 5, c: '#fff', rot: rnd() * TAU });
    this.p({ k: 'anneau', x, y, l: 0, L: .16, r: 13, c: '#7ffcff', w: 2.6 });
  },
  explosion(x, y, g) {
    for (let i = 0; i < 7; i++) { const a = rnd() * TAU, v = 70 + rnd() * 130; this.p({ k: 'puff', x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: 0, L: .55 + rnd() * .35, r: 6 + rnd() * 6, c: i % 3 ? '#fff1dc' : '#ffc9b0', o: true, d: .22 }); }
    this.p({ k: 'anneau', x, y, l: 0, L: .3, r: 62 * g, c: '#fff', w: 5 });
    this.p({ k: 'boum', x, y, l: 0, L: .36, r: 34 * g, rot: rnd() * TAU });
    for (let i = 0; i < 12; i++) { const a = rnd() * TAU, v = 200 + rnd() * 320; this.p({ k: 'trait', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0, L: .2 + rnd() * .22, r: 3.2, c: i % 2 ? '#ffc933' : '#fff' }); }
    for (let i = 0; i < 7; i++) { const a = -PI * rnd(), v = 150 + rnd() * 240; this.p({ k: 'debris', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, l: 0, L: 1.2 + rnd() * .6, r: 3 + rnd() * 4, c: pick(rnd, [EC.arm, EC.armS, EC.comb, EC.jaune]), rot: rnd() * 6, vr: (rnd() - .5) * 24, g: 1 }); }
  },
  douille(x, y, dir) { this.p({ k: 'debris', x, y, vx: -dir * (50 + rnd() * 60), vy: -150 - rnd() * 70, l: 0, L: .7, r: 1.7, c: '#ffc933', rot: rnd() * 6, vr: 20, g: 1, petit: true }); },
  plume(x, y) { for (let i = 0; i < 2; i++) this.p({ k: 'plume', x, y: y - 6, vx: (rnd() - .5) * 50, vy: -20 - rnd() * 30, l: 0, L: 1.1, r: 3, c: '#e9e4ff', rot: rnd() * 6 }); },
  texte(x, y, t, c) { this.p({ k: 'txt', x, y, vx: 0, vy: -46, l: 0, L: .8, t, c }); },
};
function majParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.l += dt; if (p.l >= p.L) { parts.splice(i, 1); continue; }
    if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; }
    if (p.k === 'puff') { p.vx *= Math.exp(-dt * 4); p.vy = p.vy * Math.exp(-dt * 4) - 14 * dt; }
    else if (p.k === 'trait') { p.vx *= Math.exp(-dt * 5); p.vy = p.vy * Math.exp(-dt * 5) + 240 * dt; }
    else if (p.k === 'debris') { p.vy += 1100 * dt; p.rot += p.vr * dt; const P = solA(p.x, p.y - 12); if (P && p.vy > 0 && p.y > P.y - p.r) { p.y = P.y - p.r; p.vy *= -.42; p.vx *= .6; p.vr *= .5; } }
    else if (p.k === 'plume') { p.vy += 70 * dt; p.vx = 40 * Math.sin(p.l * 6 + p.rot); p.vy = Math.min(p.vy, 26); }
  }
}
function dessParts(c) {
  for (const p of parts) {
    const u = p.l / p.L;
    if (p.k === 'puff') { if (u < (p.d || 0)) continue; const r = p.r * (u < .25 ? .55 + u * 1.8 : 1 - (u - .25) / .75); if (r < .3) continue; disque(c, p.x, p.y, r); c.fillStyle = p.c; c.fill(); if (p.o) contour(c, 1.6); }
    else if (p.k === 'trait') { const k = .03 * (1 - u * .5); c.strokeStyle = p.c; c.lineWidth = p.r * (1 - u); c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * k, p.y - p.vy * k); c.stroke(); }
    else if (p.k === 'anneau') { const e = 1 - Math.pow(1 - u, 3); c.strokeStyle = p.c; c.globalAlpha = 1 - u; c.lineWidth = p.w * (1 - u) + .4; disque(c, p.x, p.y, p.r * e); c.stroke(); c.globalAlpha = 1; }
    else if (p.k === 'etoile') { etoile(c, p.x, p.y, p.r * (1 - u * .6), p.r * .32 * (1 - u), 4, p.rot); c.fillStyle = p.c; c.fill(); }
    else if (p.k === 'boum') {
      const e = u < .3 ? 1 - Math.pow(1 - u / .3, 3) : 1 + (u - .3) * .25, R = p.r * e, trou = u > .32 ? (u - .32) / .68 : 0;
      for (const [k, col, ow] of [[1, '#ff2e63', 3], [.78, '#ffb52e', 0], [.52, '#fff8d6', 0]]) {
        etoile(c, p.x, p.y, R * k, R * k * .62, 9, p.rot + k); if (trou > 0) { c.moveTo(p.x + R * trou * 1.02, p.y); c.arc(p.x, p.y, R * trou * 1.02, 0, TAU, true); }
        c.fillStyle = col; c.fill('evenodd'); if (ow) contour(c, ow * (1 - trou * .7));
      }
    }
    else if (p.k === 'debris') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); if (u > .75) c.globalAlpha = (1 - u) * 4; c.beginPath(); if (p.petit) c.rect(-p.r, -p.r * .5, p.r * 2, p.r); else { c.moveTo(-p.r, -p.r * .7); c.lineTo(p.r, -p.r * .4); c.lineTo(p.r * .5, p.r * .8); c.lineTo(-p.r * .8, p.r * .5); c.closePath(); } c.fillStyle = p.c; c.fill(); contour(c, p.petit ? 1.2 : 1.8); c.restore(); }
    else if (p.k === 'plume') { c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.l * 6 + p.rot) * .8); c.globalAlpha = 1 - u * u; c.beginPath(); c.ellipse(0, 0, p.r * 1.6, p.r * .5, 0, 0, TAU); c.fillStyle = p.c; c.fill(); contour(c, 1); c.restore(); }
    else if (p.k === 'txt') { const s = u < .15 ? .6 + u / .15 * .6 : 1.2 - Math.min(.2, (u - .15)); c.save(); c.translate(p.x, p.y); c.scale(s, s); c.rotate(-.08); c.globalAlpha = u > .7 ? (1 - u) / .3 : 1; c.font = '900 15px ' + POLICE; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = OUT; c.lineWidth = 4.5; c.strokeText(p.t, 0, 0); c.fillStyle = p.c; c.fillText(p.t, 0, 0); c.restore(); }
  }
}
function etoile(c, x, y, R, r, n, rot) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, q = i % 2 ? r : R; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }

// ───────── Mise en place ─────────
function taille() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  RS = cv.height / H; W = cv.width / RS; VW = W / ZM;
}
function construire() {
  taille(); peindreCiel();
  for (const k in VIVANT) VIVANT[k].length = 0;
  construireBandes();
  toits = NIVEAU.map(([x, w, y], i) => { const P = { x, w, y }; P.spr = peindreToit(P, i); return P; });
}
function reset() {
  hero = new Hero(); hero.x = 60; hero.y = 300;
  ennemis = []; tirs = []; tirsE = []; parts = []; eclats = [];
  apparitions = VAGUES.map(v => v.slice()); temps = 0; gel = 0; trauma = 0; eclair = 0; score = 0; combo = 0; comboT = 0; fin = 0;
  hero.hp = 5; hero.cad = 0; hero.coyote = 0; hero.tampon = 0; hero.dj = true; hero.dernier = { x: 60, y: 300 };
  cam.x = hero.x - VW * .34; cam.y = 0; cam.look = 0;
  for (const p of VIVANT.pigeons) { p.vol = 0; p.x = p.x0 === undefined ? (p.x0 = p.x) : p.x0; p.y = p.y0 === undefined ? (p.y0 = p.y) : p.y0; }
  hero.calc(); hero.resetEch();
}

// ───────── Robot de démonstration (?auto=1) ─────────
function robot() {
  const h = hero; inp.tir = true; let mx = 1, saute = false;
  for (const e of ennemis) {
    if (e.type === 'd') continue; const d = e.x - h.x;
    if (d > 0 && d < 170) mx = 0; if (Math.abs(d) < 80) mx = d > 0 ? -1 : 1;
    if (e.type === 'm' && (e.etat === 'bond' || (e.etat === 'arme' && e.tm < .1)) && Math.abs(d) < 190 && h.ground) saute = true;
  }
  for (const b of tirsE) { const d = Math.hypot(b.x - h.x, b.y - (h.y - 28)); if (d < 78 && h.ground && (b.x - h.x) * b.vx < 0) saute = true; }
  const dev = solA(h.x + 30 * (mx || 1), -999), ici = solA(h.x, -999);
  if (h.ground && mx > 0 && (!solA(h.x + 26, h.y - 60) || (dev && dev.y < h.y - 8))) saute = true;
  if (!h.ground) { if (!ici || ici.y < h.y - 4) mx = 1; if (!solA(h.x, h.y - 2) && h.vy > 120 && h.dj && !solA(h.x + 40, h.y)) saute = true; }
  if (h.x < cam.x + 60) mx = Math.max(mx, 0);
  inp.mx = mx; inp.sautP = saute && !robot.tenu; inp.saut = saute || (!h.ground && h.vy < 0); robot.tenu = saute;
}

// ───────── Simulation ─────────
function blesser(dir) {
  const h = hero; if (h.inv > 0) return;
  h.hp--; h.inv = 1.3; h.flash = .1; h.hurt = .45; h.vx = dir * 230; h.vy = -260; h.ground = false; h.sy = .8;
  gel = 7; secousse(.65); eclair = .5; combo = 0;
  fx.eclat(h.x, h.y - 30, '#ff2e63', 10);
  if (h.hp <= 0) { h.hp = 5; fx.texte(h.x, h.y - 80, 'DEBOUT.', '#7ffcff'); }
}
function majHero(dt) {
  const h = hero, cible = inp.mx * 215, acc = h.ground ? 2600 : 1700;
  if (h.hurt <= 0.2) h.vx += clamp(cible - h.vx, -acc * dt, acc * dt);
  if (inp.sautP) h.tampon = .13; else h.tampon -= dt;
  h.coyote = h.ground ? .1 : h.coyote - dt;
  if (h.tampon > 0) {
    if (h.coyote > 0) { h.vy = -545; h.ground = false; h.coyote = 0; h.tampon = 0; h.sy = 1.32; h.syv = 0; h.dj = true; fx.poussiere(h.x, h.y, 1); fx.poussiere(h.x, h.y, -1); }
    else if (h.dj) { h.dj = false; h.vy = -470; h.tampon = 0; h.flip = 0.001; h.flipping = true; h.sy = 1.15; fx.p({ k: 'anneau', x: h.x, y: h.y - 4, l: 0, L: .25, r: 26, c: '#7ffcff', w: 3.4 }); for (let i = 0; i < 4; i++) fx.p({ k: 'trait', x: h.x + (i - 1.5) * 7, y: h.y, vx: (i - 1.5) * 26, vy: 190, l: 0, L: .2, r: 2.6, c: '#7ffcff' }); }
  }
  if (!inp.saut && h.vy < -190 && !h.ground) h.vy = -190;
  h.vy = Math.min(900, h.vy + 1500 * dt);
  let nx = h.x + h.vx * dt;
  for (const P of toits) if (nx + 9 > P.x && nx - 9 < P.x + P.w && h.y > P.y + 6) { if (h.x <= P.x + 4) nx = Math.min(nx, P.x - 9); else if (h.x >= P.x + P.w - 4) nx = Math.max(nx, P.x + P.w + 9); h.vx = 0; }
  h.x = Math.max(nx, cam.x + 14);
  const py = h.y; h.y += h.vy * dt;
  const P = solA(h.x, py);
  if (P && h.vy >= 0 && h.y >= P.y) {
    h.y = P.y;
    if (!h.ground) { const f = clamp(h.vy / 700, .2, 1); h.sy = 1 - .38 * f; h.syv = 0; h.flipping = false; h.flip = 0; fx.poussiere(h.x, h.y, 1); fx.poussiere(h.x, h.y, -1); secousse(.07 * f); h.dj = true; }
    h.vy = 0; h.ground = true; h.dernier = { x: clamp(h.x, P.x + 30, P.x + P.w - 30), y: P.y };
  } else h.ground = false;
  if (h.y > 470) { h.x = h.dernier.x; h.y = h.dernier.y - 60; h.vx = 0; h.vy = 0; blesser(0); h.vx = 0; h.inv = 1.6; hero.calc(); h.resetEch(); }
  // visée automatique + tir
  h.tire = inp.tir; let cibleE = null, best = 1e9;
  const [sx, sy] = h.epaule();
  if (inp.tir) for (const e of ennemis) { if (e.mort > 0 || e.x < cam.x - 20 || e.x > cam.x + VW + 10) continue; const d = Math.hypot(e.x - sx, e.y + e.cy - sy); if (d < best && d < 560) { best = d; cibleE = e; } }
  if (cibleE) { h.face = cibleE.x < h.x ? -1 : 1; h.aimC = clamp(Math.atan2(cibleE.y + cibleE.cy - sy, (cibleE.x - sx) * h.face), -1.45, 1.1); }
  else { if (inp.mx) h.face = inp.mx < 0 ? -1 : 1; h.aimC = 0; }
  h.cad -= dt;
  if (inp.tir && h.cad <= 0 && h.armed > .6) {
    h.cad = .105; h.rec = 1;
    const [mx, my] = h.bouche(), a = (h.face > 0 ? h.aim : PI - h.aim) + (rnd() - .5) * .05;
    tirs.push({ x: mx, y: my, vx: Math.cos(a) * 980, vy: Math.sin(a) * 980, l: 0, a });
    eclats.push({ a, l: 0, rot: rnd() }); fx.douille(sx, sy + 2, h.face); secousse(.035);
  }
  h.anim(dt);
  if (h.pas) fx.pas(h.x - h.face * 8, h.y, h.face);
}
function tuer(e) {
  e.mort = .001; gel = 5; secousse(.42); combo++; comboT = 2.2;
}
function sim(dt) {
  tick++;
  if (gel > 0) { gel--; trauma = Math.max(0, trauma - dt * 1.2); return; }
  temps += dt; inp.sautP = inp.sautP;
  if (AUTO) robot();
  majHero(dt); inp.sautP = false;
  // apparitions
  while (apparitions.length && apparitions[0][0] < cam.x + VW + 50) {
    const [x, t] = apparitions.shift(); const P = solA(x, -999) || toits[toits.length - 1];
    ennemis.push(t === 'd' ? creerEnnemi('d', Math.max(x, cam.x + VW + 40), 90 + rnd() * 50) : creerEnnemi(t, Math.max(x, cam.x + VW + 30), P.y));
  }
  for (let i = ennemis.length - 1; i >= 0; i--) {
    const e = ennemis[i];
    if (e.mort > 0) { fx.explosion(e.x, e.y + e.cy, e.type === 'd' ? .85 : 1.05); eclair = .22; fx.texte(e.x, e.y + e.cy - 26, combo > 1 ? '×' + combo : '+1', combo > 1 ? '#ffc933' : '#7ffcff'); score += combo; ennemis.splice(i, 1); continue; }
    majEnnemi(e, dt);
    if (e.hp <= -50 || e.x < cam.x - 300) { ennemis.splice(i, 1); continue; }
    if (e.type !== 'd' && Math.abs(e.x - hero.x) < (e.type === 'm' ? 22 : 16) && Math.abs((e.y + e.cy) - (hero.y - 28)) < 30) blesser(hero.x < e.x ? -1 : 1);
  }
  // tirs du héros
  for (let i = tirs.length - 1; i >= 0; i--) {
    const b = tirs[i]; b.l += dt; b.x += b.vx * dt; b.y += b.vy * dt; let fini = b.l > .7 || b.x < cam.x - 40 || b.x > cam.x + VW + 40;
    for (const e of ennemis) {
      if (e.mort > 0) continue;
      if (Math.hypot(b.x - e.x, b.y - (e.y + e.cy)) < e.r + 5) {
        e.hp--; e.flash = .07; e.vx += Math.sign(b.vx) * (e.type === 'd' ? 60 : 34); e.leanv += Math.sign(b.vx) * e.face * 5; e.sy = .9;
        fx.impact(b.x, b.y, b.a); secousse(.07); fini = true; if (e.hp <= 0) tuer(e); break;
      }
    }
    if (!fini) { const P = solA(b.x, b.y - 30); if (P && b.y > P.y + 2) { fx.impact(b.x, P.y, -PI / 2); fini = true; } }
    if (fini) tirs.splice(i, 1);
  }
  for (let i = eclats.length - 1; i >= 0; i--) { eclats[i].l += dt; if (eclats[i].l > .05) eclats.splice(i, 1); }
  // tirs ennemis
  for (let i = tirsE.length - 1; i >= 0; i--) {
    const b = tirsE[i]; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if ((tick + i) % 3 === 0) fx.p({ k: 'puff', x: b.x, y: b.y, vx: 0, vy: 0, l: 0, L: .22, r: 4, c: '#ff7a9f' });
    let fini = b.t > 5 || b.x < cam.x - 60 || b.x > cam.x + VW + 60;
    if (Math.hypot(b.x - hero.x, b.y - (hero.y - 28)) < 15 && hero.inv <= 0) { blesser(Math.sign(b.vx) || 1); fini = true; }
    const P = solA(b.x, b.y - 30); if (P && b.y > P.y) { fx.eclat(b.x, P.y, EC.vis, 5); fini = true; }
    if (fini) tirsE.splice(i, 1);
  }
  majParts(dt); majVivant(dt);
  comboT -= dt; if (comboT < 0) combo = 0;
  trauma = Math.max(0, trauma - dt * 1.5); eclair = Math.max(0, eclair - dt * 2.4);
  // caméra
  cam.look += (hero.face * 46 - cam.look) * Math.min(1, dt * 2.2);
  const tx = hero.x - VW * .36 + cam.look; cam.x += (tx - cam.x) * Math.min(1, dt * 6);
  cam.y += ((hero.dernier.y - 300) * .75 + Math.min(0, hero.y - hero.dernier.y + 70) * .35 - cam.y) * Math.min(1, dt * 3.2);
  if (hero.x > 6900 || temps > 34) fin += dt;
  if (fin > 3.2) reset();
}
function majVivant(dt) {
  for (const p of VIVANT.pigeons) {
    p.t += dt;
    if (!p.vol && Math.abs(p.x - hero.x) < 74 && Math.abs(p.y - hero.y) < 80) { p.vol = .001; p.vx = (p.x < hero.x ? -1 : 1) * (60 + rnd() * 70) + hero.vx * .5; p.vy = -150 - rnd() * 80; p.f = p.vx < 0 ? -1 : 1; fx.plume(p.x, p.y); }
    if (p.vol) { p.vol += dt; p.vy -= 130 * dt; p.vx += p.f * 60 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  }
  for (const v of VIVANT.vapeur) { v.t -= dt; if (v.t < 0 && v.x > cam.x - 40 && v.x < cam.x + W + 40) { v.t = .32; fx.p({ k: 'puff', x: v.x, y: v.y, vx: -14 + rnd() * 8, vy: -36, l: 0, L: 1.3, r: 6 + rnd() * 3, c: 'rgba(255,225,235,.5)' }); } }
}

// ───────── Rendu ─────────
function bande(L, c) {
  let off = -((cam.x * L.f) % L.w); if (off > 0) off -= L.w;
  const y = Math.round((-cam.y * L.fy - 20) * RS) / RS;
  for (let x = off; x < W; x += L.w) c.drawImage(L.cv, Math.round(x * RS) / RS, L.fy === 0 ? 0 : y, L.w, L.cv.height / RS);
}
function dessPigeon(c, p) {
  c.save(); c.translate(p.x, p.y); c.scale(p.f, 1);
  const pic = !p.vol && Math.sin(p.t * 2.2) > .7 ? Math.abs(Math.sin(p.t * 11)) : 0;
  if (p.vol) c.rotate(-.25);
  c.beginPath(); c.moveTo(-9.5, -5 - (p.vol ? 0 : 0)); c.lineTo(-4, -8); c.lineTo(-4, -3); c.closePath(); c.fillStyle = '#8f86cf'; c.fill(); contour(c, 1.5);
  c.beginPath(); c.ellipse(0, -5.5, 6.4, 4.6, -.15, 0, TAU); c.fillStyle = '#c9c2f2'; c.fill(); contour(c, 1.6);
  disque(c, 5 + pic * 1.5, -10 + pic * 6, 3); c.fillStyle = '#a79fe0'; c.fill(); contour(c, 1.5);
  c.fillStyle = '#ff9a52'; c.beginPath(); c.moveTo(7.6 + pic * 1.5, -10.6 + pic * 6); c.lineTo(11 + pic * 1.5, -9.4 + pic * 7); c.lineTo(7.6 + pic * 1.5, -8.6 + pic * 6); c.fill();
  c.fillStyle = OUT; c.fillRect(5.2 + pic * 1.5, -11 + pic * 6, 1.3, 1.3);
  if (p.vol) { const a = Math.sin(p.t * 34); c.beginPath(); c.moveTo(-4, -6); c.lineTo(-1, -6 - 13 * a); c.lineTo(5, -6); c.closePath(); c.fillStyle = '#efeaff'; c.fill(); contour(c, 1.5); }
  else { c.beginPath(); c.ellipse(-1, -5, 4.4, 2.6, .2, 0, TAU); c.fillStyle = '#8f86cf'; c.fill(); c.strokeStyle = '#ff9a52'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -1.4); c.lineTo(0, 0); c.moveTo(2, -1.4); c.lineTo(2, 0); c.stroke(); }
  c.restore();
}
const LINGE = ['#fff8ea', '#ff9ecb', '#ffd23f', '#8ff3ff', '#ff6f6f'];
function dessLinge(c, l, T) {
  const n = 4; c.strokeStyle = OUT; c.lineWidth = 1.6; c.beginPath(); c.moveTo(l.x, l.y); c.quadraticCurveTo(l.x + l.L / 2, l.y + 9, l.x + l.L, l.y); c.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + .7) / (n + .4), x = l.x + l.L * u, y = l.y + 18 * u * (1 - u), a = Math.sin(T * 2.3 + l.s + i * 1.7) * .16 - .12, col = LINGE[(i + (l.s * 3 | 0)) % 5], k = (i + (l.s | 0)) % 3;
    c.save(); c.translate(x, y); c.rotate(a); const sk = Math.sin(T * 3.1 + l.s + i) * 2.5 - 2;
    c.beginPath();
    if (k === 0) { c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(8 + sk, 22); c.quadraticCurveTo(sk, 25, -8 + sk, 22); }
    else if (k === 1) { c.moveTo(-6, 0); c.lineTo(6, 0); c.lineTo(11, 4); c.lineTo(8, 8); c.lineTo(6, 6); c.lineTo(6 + sk, 19); c.lineTo(-6 + sk, 19); c.lineTo(-6, 6); c.lineTo(-8, 8); c.lineTo(-11, 4); }
    else { c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(6 + sk, 20); c.lineTo(1.4 + sk, 20); c.lineTo(0, 7); c.lineTo(-1.4 + sk, 20); c.lineTo(-6 + sk, 20); }
    c.closePath(); c.fillStyle = col; c.fill(); contour(c, 1.7);
    c.fillStyle = 'rgba(60,20,110,.2)'; c.fillRect(-8, 0, 5, 19);
    c.restore();
  }
}
function rendu() {
  const c = ctx, T = performance.now() / 1000;
  c.setTransform(RS, 0, 0, RS, 0, 0); c.globalAlpha = 1;
  c.drawImage(DEC.ciel, 0, 0, W, H);
  bande(DEC.bandes[0], c); bande(DEC.bandes[1], c); bande(DEC.bandes[2], c);
  // trafic aérien lointain : files de lumières
  for (let i = 0; i < 14; i++) { const u = ((temps * .03 + i / 14) % 1), x = W * (1.1 - u * 1.3), y = 70 + 60 * u + 14 * Math.sin(u * 9); c.fillStyle = i % 3 ? 'rgba(255,240,190,.8)' : 'rgba(255,120,150,.9)'; c.fillRect(x, y, 2.2, 1.3); }
  bande(DEC.bandes[3], c);
  c.globalCompositeOperation = 'screen'; c.drawImage(DEC.lueur, W * SOLEIL.x - 300, SOLEIL.y - 300, 600, 600); c.globalCompositeOperation = 'source-over';
  // drones de livraison en fond
  for (let i = 0; i < 3; i++) { const x = ((i * 470 + temps * (22 + i * 9) - cam.x * .3) % (W + 200) + W + 200) % (W + 200) - 100, y = 96 + i * 34 + 6 * Math.sin(temps * 2 + i); c.fillStyle = '#3b1c68'; rr(c, x - 7, y - 2.5, 14, 5, 2); c.fill(); c.fillRect(x - 11, y - 4.5, 22, 1.4); c.fillRect(x - 3, y + 2, 6, 5); c.fillStyle = (temps * 2 + i) % 1 < .5 ? '#ff5a7a' : '#7ffcff'; c.fillRect(x - 1, y + 7, 2, 2); }
  bande(DEC.bandes[4], c);
  // monde
  const sh = trauma * trauma, ox = (Math.sin(tick * 1.7) + Math.sin(tick * 2.9)) * 5 * sh, oy = (Math.cos(tick * 2.3) + Math.sin(tick * 3.7)) * 4.5 * sh;
  c.save(); c.translate(W / 2, H / 2); c.rotate(Math.sin(tick * 2.1) * .012 * sh); c.translate(-W / 2, -H / 2);
  c.translate(0, 300); c.scale(ZM, ZM); c.translate(-cam.x + ox, -cam.y + oy - 300);
  for (const P of toits) if (P.x + P.w + 40 > cam.x && P.x - 40 < cam.x + W) c.drawImage(P.spr.cv, P.x - 30, P.y - TOP, P.spr.w, P.spr.h);
  for (const g of VIVANT.guirl) if (g.x + g.L > cam.x && g.x < cam.x + W) { c.strokeStyle = OUT; c.lineWidth = 1.4; c.beginPath(); c.moveTo(g.x, g.y); c.quadraticCurveTo(g.x + g.L / 2, g.y + 16, g.x + g.L, g.y); c.stroke(); for (let i = 1; i < 7; i++) { const u = i / 7, x = g.x + g.L * u, y = g.y + 32 * u * (1 - u) + 2, on = Math.sin(temps * 3 + i * 2.1 + g.x) > -.6; c.fillStyle = 'rgba(255,224,138,.3)'; disque(c, x, y, on ? 5.5 : 0); c.fill(); disque(c, x, y, 2.3); c.fillStyle = on ? '#fff3b8' : '#b98a6a'; c.fill(); contour(c, 1.2); } }
  for (const n of VIVANT.neons) if (n.x + n.w > cam.x && n.x - n.w < cam.x + W) { const f = Math.sin(temps * 2 + n.t) > .93 || Math.sin(temps * 31 + n.t) > .985 ? .02 : .13 + .04 * Math.sin(temps * 5 + n.t); c.fillStyle = n.col; c.globalAlpha = f; rr(c, n.x - n.w / 2 - 16, n.y - 26, n.w + 32, 46, 20); c.fill(); c.globalAlpha = 1; }
  for (const l of VIVANT.linge) if (l.x + l.L > cam.x && l.x < cam.x + W) dessLinge(c, l, temps);
  for (const p of VIVANT.pigeons) if (p.x > cam.x - 20 && p.x < cam.x + W + 20 && p.y > -60) dessPigeon(c, p);
  // ombres portées
  c.fillStyle = 'rgba(29,15,61,.34)';
  const ombre = (x, y, w) => { const P = solA(x, y - 6); if (!P) return; const k = clamp(1 - (P.y - y) / 170, .25, 1); c.beginPath(); c.ellipse(x, P.y + 2.5, w * k, 3.4 * k, 0, 0, TAU); c.fill(); };
  ombre(hero.x, hero.y, 15); for (const e of ennemis) ombre(e.x, e.y + (e.type === 'd' ? 0 : 0), e.type === 'm' ? 20 : 15);
  for (const e of ennemis) dessEnnemi(c, e);
  hero.draw(c);
  // éclair de bouche
  if (eclats.length && hero.armed > .5) { const [mx, my] = hero.bouche(), e = eclats[eclats.length - 1], a = hero.face > 0 ? hero.aim : PI - hero.aim; c.save(); c.translate(mx, my); c.rotate(a); c.beginPath(); c.moveTo(-2, 0); c.lineTo(5, -7 - e.rot * 3); c.lineTo(9, -2.5); c.lineTo(24 + e.rot * 8, 0); c.lineTo(9, 2.5); c.lineTo(5, 7 + e.rot * 3); c.closePath(); c.fillStyle = '#7ffcff'; c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(5, -3.4); c.lineTo(16, 0); c.lineTo(5, 3.4); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  c.lineCap = 'round';
  for (const b of tirs) { const k = Math.min(.034, b.l + .012); c.strokeStyle = 'rgba(40,225,255,.8)'; c.lineWidth = 7; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * k, b.y - b.vy * k); c.stroke(); c.strokeStyle = '#eaffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * k * .8, b.y - b.vy * k * .8); c.stroke(); }
  dessParts(c);
  for (const b of tirsE) { const r = 6 + Math.sin(b.t * 30) * 1; disque(c, b.x, b.y, r + 3.5); c.fillStyle = 'rgba(255,46,99,.3)'; c.fill(); disque(c, b.x, b.y, r); c.fillStyle = '#ff2e63'; c.fill(); contour(c, 2); disque(c, b.x - 1, b.y - 1, r * .48); c.fillStyle = '#ffe1ea'; c.fill(); }
  c.restore();
  bande(DEC.avant, c);
  // poussières dorées en suspension
  for (let i = 0; i < 22; i++) { const x = ((i * 137.5 - cam.x * (1.1 + (i % 4) * .15) + temps * 9) % (W + 40) + W + 40) % (W + 40) - 20, y = (i * 71.3 + 14 * Math.sin(temps * .7 + i)) % 330 + 10; c.fillStyle = 'rgba(255,225,170,' + (.16 + .14 * Math.sin(temps * 1.3 + i * 2)) + ')'; disque(c, x, y, 1.2 + (i % 3) * .9); c.fill(); }
  c.drawImage(DEC.vignette, 0, 0, W, H);
  if (eclair > 0) { c.fillStyle = eclair > .3 ? 'rgba(255,60,110,' + (eclair - .3) * .6 + ')' : 'rgba(255,255,255,' + eclair * .6 + ')'; c.fillRect(0, 0, W, H); }
  interfaceJeu(c);
}
function interfaceJeu(c) {
  // vie
  for (let i = 0; i < 5; i++) { c.beginPath(); const x = 18 + i * 19, y = 15; c.moveTo(x + 4, y); c.lineTo(x + 18, y); c.lineTo(x + 14, y + 11); c.lineTo(x, y + 11); c.closePath(); c.fillStyle = i < hero.hp ? '#35e6d2' : 'rgba(29,15,61,.55)'; c.fill(); contour(c, 2.2); if (i < hero.hp) { c.fillStyle = '#c9fff6'; c.fillRect(x + 5, y + 2, 9, 2); } }
  c.font = '900 15px ' + POLICE; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const s = String(score).padStart(3, '0'); c.strokeStyle = OUT; c.lineWidth = 4.5; c.strokeText(s, 136, 27); c.fillStyle = '#fff8ea'; c.fillText(s, 136, 27);
  c.beginPath(); c.moveTo(126, 14); c.lineTo(131, 21); c.lineTo(126, 28); c.lineTo(121, 21); c.closePath(); c.fillStyle = '#ffc933'; c.fill(); contour(c, 2);
  if (combo > 1) { const k = 1 + Math.max(0, comboT - 1.9) * 1.6; c.save(); c.translate(W - 24, 34); c.scale(k, k); c.rotate(-.06); c.textAlign = 'right'; c.font = '900 24px ' + POLICE; c.strokeStyle = OUT; c.lineWidth = 6; c.strokeText('×' + combo, 0, 0); c.fillStyle = '#ffc933'; c.fillText('×' + combo, 0, 0); c.font = '900 9px ' + POLICE; c.lineWidth = 3.5; c.strokeText('SÉRIE', 0, 12); c.fillStyle = '#fff8ea'; c.fillText('SÉRIE', 0, 12); c.restore(); }
  // réplique d'ARIA
  let rep = null; for (const r of REPLIQUES) if (temps >= r[0] && temps < r[0] + 4.6) rep = r;
  if (rep) {
    const u = temps - rep[0], n = Math.min(rep[1].length, u * 44 | 0), a = clamp(u * 5, 0, 1) * clamp((4.6 - u) * 3, 0, 1);
    c.globalAlpha = a; c.font = '700 12.5px ' + POLICE; const tw = c.measureText(rep[1]).width, bx = W / 2 - tw / 2 - 30, by = 44;
    rr(c, bx, by, tw + 50, 25, 12.5); c.fillStyle = 'rgba(24,10,58,.8)'; c.fill(); c.strokeStyle = '#7ffcff'; c.lineWidth = 1.6; c.stroke();
    for (let i = 0; i < 4; i++) { const h = 3 + 6 * Math.abs(Math.sin(temps * (9 + i * 2.3) + i)); c.fillStyle = '#7ffcff'; c.fillRect(bx + 11 + i * 4.4, by + 12.5 - h / 2, 2.6, h); }
    c.fillStyle = '#fff8ea'; c.textAlign = 'left'; c.fillText(rep[1].slice(0, n), bx + 34, by + 17); c.globalAlpha = 1;
  }
  // commandes tactiles
  const b = boutonSaut(), st = tact.stick, tir = inp.tir;
  c.lineWidth = 2.2;
  if (st) { c.strokeStyle = 'rgba(255,255,255,.4)'; disque(c, st.ox, st.oy, 40); c.stroke(); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); const dx = clamp(st.x - st.ox, -40, 40); disque(c, st.ox + dx, st.oy + clamp(st.y - st.oy, -14, 14), 19); c.fillStyle = 'rgba(127,252,255,.55)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); }
  else { c.strokeStyle = 'rgba(255,255,255,.2)'; disque(c, 86, H - 76, 40); c.stroke(); c.fillStyle = 'rgba(255,255,255,.14)'; disque(c, 86, H - 76, 18); c.fill(); c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(56, H - 76); c.lineTo(62, H - 81); c.lineTo(62, H - 71); c.fill(); c.beginPath(); c.moveTo(116, H - 76); c.lineTo(110, H - 81); c.lineTo(110, H - 71); c.fill(); }
  disque(c, b.x, b.y, b.r); c.fillStyle = tact.sautTenu ? 'rgba(127,252,255,.4)' : 'rgba(255,255,255,.1)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.42)'; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(b.x - 11, b.y + 3); c.lineTo(b.x, b.y - 9); c.lineTo(b.x + 11, b.y + 3); c.stroke(); c.beginPath(); c.moveTo(b.x - 11, b.y + 14); c.lineTo(b.x, b.y + 2); c.lineTo(b.x + 11, b.y + 14); c.stroke();
  const fxb = W - 152, fyb = H - 48; c.lineWidth = 2.2; disque(c, fxb, fyb, 27); c.fillStyle = tir ? 'rgba(255,201,51,.32)' : 'rgba(255,255,255,.08)'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.34)'; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; disque(c, fxb, fyb, 9); c.stroke(); c.beginPath(); c.moveTo(fxb - 15, fyb); c.lineTo(fxb - 6, fyb); c.moveTo(fxb + 15, fyb); c.lineTo(fxb + 6, fyb); c.moveTo(fxb, fyb - 15); c.lineTo(fxb, fyb - 6); c.moveTo(fxb, fyb + 15); c.lineTo(fxb, fyb + 6); c.stroke();
  if (fin > 0) { c.fillStyle = 'rgba(24,10,58,' + clamp(fin, 0, .7) + ')'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.font = '900 30px ' + POLICE; c.strokeStyle = OUT; c.lineWidth = 7; c.strokeText('FIN DU PROTOTYPE', W / 2, H / 2); c.fillStyle = '#ffc933'; c.fillText('FIN DU PROTOTYPE', W / 2, H / 2); c.font = '700 13px ' + POLICE; c.fillStyle = '#fff8ea'; c.fillText('« Tu as bien travaillé. Recommençons. » — ARIA', W / 2, H / 2 + 26); c.textAlign = 'left'; }
}

// ───────── Planche d'animation (?planche=1) ─────────
function planche() {
  const c = ctx; c.setTransform(RS, 0, 0, RS, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a2d98'); g.addColorStop(1, '#ff8f6b'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  toits = [];
  const poses = [
    ['COURSE 1 · contact', { vx: 215, ph: 0 }], ['COURSE 2 · amorti', { vx: 215, ph: .13 }], ['COURSE 3 · passage', { vx: 215, ph: .26 }], ['COURSE 4 · poussée', { vx: 215, ph: .4 }], ['TIR EN COURSE', { vx: 215, ph: .08, tire: true, aimC: -.22, rec: .6 }],
    ['SAUT · étirement', { vx: 180, vy: -430, ground: false, sy: 1.22 }], ['DOUBLE SAUT · vrille', { vx: 180, vy: -150, ground: false, flip: 2.3, flipping: true }], ['CHUTE', { vx: 150, vy: 420, ground: false }], ['RÉCEPTION · écrasement', { vx: 60, sy: .7 }], ['TIR VISÉ HAUT', { vx: 0, tire: true, aimC: -.75, rec: .85 }],
  ];
  const S = 1.85, cw = W / 5;
  poses.forEach(([nom, o], i) => {
    const col = i % 5, row = i / 5 | 0, bx = cw * (col + .5), by = 150 + row * 200;
    c.fillStyle = 'rgba(29,15,61,.28)'; c.beginPath(); c.ellipse(bx, by + 4, 44, 7, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(bx - cw / 2 + 8, by + 4, cw - 16, 1.5);
    const h = new Hero(); h.fige = true; h.x = 0; h.y = 0;
    for (let k = 0; k < 70; k++) { Object.assign(h, { ground: true, vy: 0 }, o); h.pvx = h.vx; h.x += 0; h.anim(DT); for (const ch of [h.e1, h.e2]) for (const p of ch) { p.px += (o.vx || 0) * DT * .16; p.py += (o.vy || 0) * DT * .1; } }
    Object.assign(h, o); h.aim = o.aimC || 0; h.calc();
    c.save(); c.translate(bx, by - (o.ground === false ? 26 : 0)); c.scale(S, S); h.draw(c);
    if (o.tire) { const [mx, my] = h.bouche(); c.save(); c.translate(mx, my); c.rotate(h.aim); c.beginPath(); c.moveTo(-2, 0); c.lineTo(5, -8); c.lineTo(9, -2.5); c.lineTo(28, 0); c.lineTo(9, 2.5); c.lineTo(5, 8); c.closePath(); c.fillStyle = '#7ffcff'; c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(5, -3.4); c.lineTo(16, 0); c.lineTo(5, 3.4); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    c.restore();
    c.font = '900 10px ' + POLICE; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = OUT; c.lineWidth = 3.5; c.strokeText(nom, bx, by + 20); c.fillStyle = '#fff8ea'; c.fillText(nom, bx, by + 20);
  });
}

// ───────── Démarrage ─────────
let acc = 0, avant = 0;
function boucle(t) {
  requestAnimationFrame(boucle);
  if (FIGE) { rendu(); return; }
  let d = (t - avant) / 1000; avant = t; if (d > .1) d = .1; acc += d;
  let n = 0; while (acc >= DT && n < 4) { sim(DT); acc -= DT; n++; } if (n === 4) acc = 0;
  rendu();
}
function demarrer() {
  construire();
  if (PLANCHE) { planche(); return; }
  reset();
  for (let i = 0; i < Math.round(T0 * 60); i++) sim(DT);
  avant = performance.now(); requestAnimationFrame(boucle);
}
let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { const sv = { hero, ennemis, tirs, tirsE, parts, temps }; construire(); if (PLANCHE) planche(); }, 200); });
demarrer();
