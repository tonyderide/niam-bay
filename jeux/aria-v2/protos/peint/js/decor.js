'use strict';
// ───────── Décor : ciel, 4 bandes de parallaxe pré-rendues, toits jouables, premier plan ─────────
const DEC = { ciel: null, lueur: null, vignette: null, bandes: [], avant: null };
const VIVANT = { linge: [], vapeur: [], pigeons: [], neons: [], guirl: [] };
const SOLEIL = { x: .64, y: 182, r: 54 };
const POLICE = "'Arial Black','Roboto','Segoe UI',system-ui,sans-serif";

function peindreCiel() {
  const [cv, c] = mk(W, H);
  const g = c.createLinearGradient(0, 0, 0, 290);
  g.addColorStop(0, '#2a1b6b'); g.addColorStop(.2, '#6a2a96'); g.addColorStop(.4, '#c43c8e');
  g.addColorStop(.58, '#ff5f6d'); g.addColorStop(.78, '#ff9a4a'); g.addColorStop(1, '#ffdc7a');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const r = RNG(7);
  for (let i = 0; i < 46; i++) {           // étoiles naissantes
    const x = r() * W, y = r() * 80, s = .5 + r() * 1.1;
    c.fillStyle = 'rgba(255,235,255,' + (.25 + r() * .5) * (1 - y / 90) + ')';
    c.fillRect(x, y, s, s);
  }
  const sx = W * SOLEIL.x, sy = SOLEIL.y;
  for (const [rad, a] of [[190, .07], [140, .09], [100, .12], [72, .2]]) { c.fillStyle = 'rgba(255,214,120,' + a + ')'; disque(c, sx, sy, rad); c.fill(); }
  c.fillStyle = 'rgba(255,236,170,.075)';   // rayons en aplats
  for (let k = 0; k < 9; k++) {
    const a = -PI + .25 + k * .33 + (r() - .5) * .1, w = .05 + r() * .06;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - w) * 900, sy + Math.sin(a - w) * 900); c.lineTo(sx + Math.cos(a + w) * 900, sy + Math.sin(a + w) * 900); c.fill();
  }
  c.fillStyle = '#ffe58f'; disque(c, sx, sy, SOLEIL.r); c.fill();
  c.fillStyle = '#fff6c4'; disque(c, sx - 3, sy - 4, SOLEIL.r - 9); c.fill();
  DEC.ciel = cv;
  // lueur additive du soleil qui « bave » sur les immeubles
  const [lv, l] = mk(256, 256);
  const lg = l.createRadialGradient(128, 128, 0, 128, 128, 128);
  lg.addColorStop(0, 'rgba(255,190,110,.55)'); lg.addColorStop(.35, 'rgba(255,120,90,.22)'); lg.addColorStop(1, 'rgba(255,80,120,0)');
  l.fillStyle = lg; l.fillRect(0, 0, 256, 256); DEC.lueur = lv;
  const [vv, v] = mk(W, H);
  const vg = v.createRadialGradient(W / 2, H * .45, H * .55, W / 2, H * .45, W * .68);
  vg.addColorStop(0, 'rgba(24,8,52,0)'); vg.addColorStop(1, 'rgba(24,8,52,.55)');
  v.fillStyle = vg; v.fillRect(0, 0, W, H); DEC.vignette = vv;
}

function nuage(c, r, x, y, L, h, col, col2) {
  const n = 2 + (r() * 3 | 0);
  for (let i = 0; i < n; i++) {
    const l = L * (.45 + r() * .55), o = (L - l) * r();
    c.fillStyle = col; rr(c, x + o, y + i * h * .62, l, h, h / 2); c.fill();
    c.fillStyle = col2; rr(c, x + o + l * .12, y + i * h * .62 + h * .62, l * .7, h * .38, h * .19); c.fill();
  }
}
function bandeNuages() {
  const w = 1300, [cv, c] = mk(w, H); const r = RNG(21);
  for (let i = 0; i < 5; i++) nuage(c, r, 30 + r() * (w - 330), 10 + r() * 50, 150 + r() * 130, 9, '#4a2590', '#8f369e');
  for (let i = 0; i < 5; i++) nuage(c, r, 30 + r() * (w - 360), 72 + r() * 50, 170 + r() * 150, 10, '#a8348f', '#ff6f86');
  for (let i = 0; i < 6; i++) nuage(c, r, 30 + r() * (w - 300), 136 + r() * 80, 120 + r() * 150, 7, '#ff7a5c', '#ffe39a');
  return { cv, w: cv.width / RS, f: .025, fy: 0 };
}

// Immeuble haussmannien en élévation : mur, mansarde, lucarnes, étages, balcons filants, arête éclairée.
function immeuble(c, r, x, w, top, base, p, s, det) {
  const rh = 25 * s, bw = (17 + r() * 5) * s, fy0 = top + rh;
  const n = Math.max(1, Math.floor((w - 10 * s) / bw)), m = (w - n * bw) / 2;
  // cheminées
  let k = 1 + (r() * 3 | 0);
  while (k--) {
    const large = r() < .5, cw = (large ? 16 + r() * 16 : 5 + r() * 3) * s, ch = (large ? 9 + r() * 6 : 14 + r() * 12) * s, cx = x + 6 * s + r() * (w - cw - 12 * s);
    c.fillStyle = p.chem; c.fillRect(cx, top - ch, cw, ch + 2);
    c.fillStyle = p.rim; c.fillRect(cx + cw - 1.4 * s, top - ch, 1.4 * s, ch);
    c.fillStyle = p.corn; c.fillRect(cx - 1 * s, top - ch - 1.6 * s, cw + 2 * s, 1.8 * s);
    const np = Math.max(1, Math.floor(cw / (4.2 * s)));
    for (let i = 0; i < np; i++) { const ph = (3.5 + r() * 4.5) * s; c.fillStyle = p.pot; c.fillRect(cx + (i + .5) * cw / np - 1.3 * s, top - ch - 1.6 * s - ph, 2.6 * s, ph); }
  }
  if (det >= 2 && r() < .45) {   // antenne râteau
    const ax = x + 10 * s + r() * (w - 20 * s), ah = (26 + r() * 16) * s;
    c.fillStyle = p.chem; c.fillRect(ax, top - ah, 1.1 * s, ah);
    for (let i = 0; i < 4; i++) c.fillRect(ax - (7 - i) * s, top - ah + i * 3.2 * s, (14 - 2 * i) * s, .9 * s);
  }
  c.fillStyle = p.mur; c.fillRect(x, fy0, w, base - fy0);
  c.fillStyle = p.toit; c.beginPath(); c.moveTo(x - 1.5 * s, fy0); c.lineTo(x + 4 * s, top); c.lineTo(x + w - 4 * s, top); c.lineTo(x + w + 1.5 * s, fy0); c.closePath(); c.fill();
  if (det >= 2) { c.fillStyle = p.joint; for (let xx = x + 8 * s; xx < x + w - 6 * s; xx += 6.5 * s) c.fillRect(xx, top + 2 * s, .8 * s, rh - 2 * s); }
  c.fillStyle = p.lis; c.fillRect(x + 4 * s, top, w - 8 * s, 1.9 * s);
  for (let i = 0; i < n; i++) {      // lucarnes
    const bx = x + m + (i + .5) * bw, lw = 7.5 * s, lh = rh - 9 * s;
    if (det < 1) break;
    c.fillStyle = p.corn; c.fillRect(bx - lw / 2 - 1.3 * s, top + 7 * s, lw + 2.6 * s, lh + 2 * s);
    c.beginPath(); c.moveTo(bx - lw / 2 - 2.4 * s, top + 7.2 * s); c.lineTo(bx, top + 3 * s); c.lineTo(bx + lw / 2 + 2.4 * s, top + 7.2 * s); c.fill();
    c.fillStyle = r() < p.lit ? pick(r, p.lum) : p.vitre; c.fillRect(bx - lw / 2, top + 8.4 * s, lw, lh - .6 * s);
  }
  c.fillStyle = p.corn; c.fillRect(x - 2.2 * s, fy0 - 1 * s, w + 4.4 * s, 2.8 * s);
  const fh = 27 * s, ww = 8.6 * s, wh = 17 * s; let et = 0;
  for (let fy = fy0 + 7.5 * s; fy < base; fy += fh, et++) {
    for (let i = 0; i < n; i++) {
      const bx = x + m + (i + .5) * bw, lit = r() < p.lit;
      if (det >= 2) { c.fillStyle = p.corn; c.fillRect(bx - ww / 2 - 1.2 * s, fy - 1.6 * s, ww + 2.4 * s, 1.6 * s); }
      c.fillStyle = lit ? pick(r, p.lum) : p.vitre; c.fillRect(bx - ww / 2, fy, ww, wh);
      if (det >= 3) {
        c.fillStyle = p.mur; c.fillRect(bx - .45 * s, fy, .9 * s, wh); c.fillRect(bx - ww / 2, fy + 5 * s, ww, .9 * s);
        if (lit && r() < .3) { c.fillStyle = p.vitre; disque(c, bx + 1.5 * s, fy + 9 * s, 2 * s); c.fill(); c.fillRect(bx - 1.2 * s, fy + 11 * s, 5.4 * s, 6 * s); }
        if (r() < .32) { c.fillStyle = p.volet; c.fillRect(bx - ww / 2 - 3.4 * s, fy, 3 * s, wh); c.fillRect(bx + ww / 2 + .4 * s, fy, 3 * s, wh); }
        else if (r() < .25) { c.fillStyle = p.plante; rr(c, bx - ww / 2 - 1, fy + wh - 4.5 * s, ww + 2, 5 * s, 2 * s); c.fill(); c.fillStyle = p.fleur; c.fillRect(bx - 2 * s, fy + wh - 4 * s, 1.4 * s, 1.4 * s); c.fillRect(bx + 1.6 * s, fy + wh - 3 * s, 1.4 * s, 1.4 * s); }
      }
    }
    if ((et === 0 || et === 3) && det >= 2) {     // balcon filant en fer forgé
      c.fillStyle = p.fer; c.fillRect(x - 1 * s, fy + wh + .4 * s, w + 2 * s, 1.8 * s); c.fillRect(x, fy + wh - 5.6 * s, w, 1 * s);
      for (let xx = x + 1 * s; xx < x + w; xx += 2.6 * s) c.fillRect(xx, fy + wh - 5.6 * s, .7 * s, 6 * s);
    }
  }
  c.fillStyle = p.omb; c.fillRect(x, fy0 + 1.8 * s, 3.5 * s, base - fy0);
  c.fillStyle = p.rim; c.fillRect(x + w - 2 * s, fy0 + 1.8 * s, 2 * s, base - fy0);
  c.beginPath(); c.moveTo(x + w - 4 * s, top); c.lineTo(x + w + 1.5 * s, fy0); c.lineTo(x + w - 1.2 * s, fy0); c.lineTo(x + w - 6.4 * s, top); c.fill();
}
function tourModerne(c, r, x, w, top, base, p) {
  c.fillStyle = p.mur; c.beginPath(); c.moveTo(x, base); c.lineTo(x, top + 14); c.lineTo(x + w, top); c.lineTo(x + w, base); c.fill();
  c.fillStyle = p.rim; c.fillRect(x + w - 1.5, top, 1.5, base - top);
  c.fillStyle = p.lumT; for (let i = 0; i < 3; i++) c.fillRect(x + 3 + i * (w - 6) / 3, top + 22 + r() * 20, 1.2, 60 + r() * 60);
  c.fillStyle = p.mur; c.fillRect(x + w * .3, top - 16, 1.2, 26);
  c.fillStyle = '#ff5a7a'; c.fillRect(x + w * .3 - .6, top - 18, 2.4, 2.4);
}
function brume(c, w, y0, col, a) {     // perspective atmosphérique, appliquée sur la bande déjà peinte
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, y0, 0, 410); g.addColorStop(0, col.replace('A', '0')); g.addColorStop(1, col.replace('A', a));
  c.fillStyle = g; c.fillRect(0, 0, w, 430); c.globalCompositeOperation = 'source-over';
}

function bandeLointaine() {       // plan 1 : silhouette de la ville, tour Eiffel, butte Montmartre
  const w = 1400, [cv, c] = mk(w, 430); const r = RNG(31); c.translate(0, 20);
  c.fillStyle = '#f7846c'; c.beginPath(); c.moveTo(0, 400);
  for (let x = 0; x <= w; x += 20) c.lineTo(x, 286 - 8 * Math.sin(x * TAU / w * 2 + 1) - 5 * Math.sin(x * TAU / w * 5)); c.lineTo(w, 400); c.fill();
  c.fillStyle = '#e25a7c';
  const butte = x => 26 * Math.exp(-Math.pow((x - 980) / 170, 2));
  let x = 0; c.beginPath(); c.moveTo(0, 400);
  while (x < w) { const bw = 10 + r() * 22, h = 272 + r() * 16 - butte(x) + (r() < .08 ? -14 : 0); c.lineTo(x, h); x = Math.min(w, x + bw); c.lineTo(x, h); }
  c.lineTo(w, 400); c.fill();
  // tour Eiffel
  const ex = 600, eb = 292, eh = 182;
  c.beginPath(); c.moveTo(ex - 36, eb); c.quadraticCurveTo(ex - 20, eb - 30, ex - 15, eb - 52); c.lineTo(ex - 17, eb - 52); c.lineTo(ex - 17, eb - 56); c.lineTo(ex - 13, eb - 56);
  c.quadraticCurveTo(ex - 9, eb - 78, ex - 7.5, eb - 92); c.lineTo(ex - 9.5, eb - 92); c.lineTo(ex - 9.5, eb - 95.5); c.lineTo(ex - 6.5, eb - 95.5);
  c.quadraticCurveTo(ex - 2.6, eb - 130, ex - 1.6, eb - eh + 14); c.lineTo(ex - 2.6, eb - eh + 14); c.lineTo(ex - 2.6, eb - eh + 10); c.lineTo(ex - .6, eb - eh + 10); c.lineTo(ex - .5, eb - eh - 8);
  c.lineTo(ex + .5, eb - eh - 8); c.lineTo(ex + .6, eb - eh + 10); c.lineTo(ex + 2.6, eb - eh + 10); c.lineTo(ex + 2.6, eb - eh + 14); c.lineTo(ex + 1.6, eb - eh + 14);
  c.quadraticCurveTo(ex + 2.6, eb - 130, ex + 6.5, eb - 95.5); c.lineTo(ex + 9.5, eb - 95.5); c.lineTo(ex + 9.5, eb - 92); c.lineTo(ex + 7.5, eb - 92);
  c.quadraticCurveTo(ex + 9, eb - 78, ex + 13, eb - 56); c.lineTo(ex + 17, eb - 56); c.lineTo(ex + 17, eb - 52); c.lineTo(ex + 15, eb - 52); c.quadraticCurveTo(ex + 20, eb - 30, ex + 36, eb);
  c.lineTo(ex + 24, eb); c.quadraticCurveTo(ex, eb - 62, ex - 24, eb); c.closePath(); c.fill();
  c.fillRect(ex - 22, eb - 34, 44, 2.4);
  c.globalCompositeOperation = 'destination-out';   // ajours du treillis
  for (const [yy, hw] of [[eb - 66, 5], [eb - 76, 4.2], [eb - 106, 2.6], [eb - 118, 2]]) { c.beginPath(); c.moveTo(ex - hw, yy + 4); c.lineTo(ex, yy - 4); c.lineTo(ex + hw, yy + 4); c.lineTo(ex, yy + 7); c.fill(); }
  c.globalCompositeOperation = 'source-over';
  // basilique sur la butte
  const bx = 985, bb = 250;
  c.fillRect(bx - 30, bb - 10, 60, 30);
  c.beginPath(); c.ellipse(bx, bb - 12, 10, 26, 0, PI, 0); c.fill(); c.fillRect(bx - 1, bb - 46, 2, 10);
  c.beginPath(); c.ellipse(bx - 19, bb - 10, 6, 14, 0, PI, 0); c.fill(); c.beginPath(); c.ellipse(bx + 19, bb - 10, 6, 14, 0, PI, 0); c.fill();
  c.fillRect(bx + 34, bb - 40, 9, 60); c.beginPath(); c.moveTo(bx + 33, bb - 40); c.lineTo(bx + 38.5, bb - 54); c.lineTo(bx + 44, bb - 40); c.fill();
  // flèches futuristes
  for (const [tx, th] of [[150, 96], [215, 62], [760, 120], [1210, 84], [1290, 130]]) { c.beginPath(); c.moveTo(tx - 7, 300); c.lineTo(tx - 5, 290 - th + 12); c.lineTo(tx + 1, 290 - th); c.lineTo(tx + 7, 300); c.fill(); c.fillRect(tx - .5, 290 - th - 14, 1, 16); }
  c.fillStyle = 'rgba(255,240,180,.75)'; for (let i = 0; i < 90; i++) c.fillRect(r() * w, 280 + r() * 22, 1.1, 1.1);
  c.fillStyle = '#ffe9a8'; c.fillRect(ex - .8, eb - eh - 9, 1.6, 1.6);
  brume(c, w, 215, 'rgba(255,170,96,A)', .85);
  return { cv, w: cv.width / RS, f: .06, fy: .1 };
}
function bandeVille(seed, w, f, s, det, tops, larg, p, extra, hazeY, haze, ha) {
  const [cv, c] = mk(w, 430); const r = RNG(seed); c.translate(0, 20);
  let x = 0; const liste = [];
  while (x < w) {
    let bw = larg[0] + r() * (larg[1] - larg[0]); if (x + bw > w - larg[0] * .6) bw = w - x;
    const top = r() < tops[2] ? tops[3] + r() * 26 : tops[0] + r() * (tops[1] - tops[0]);
    liste.push([x, bw, top]); x += bw + (r() < .3 ? 0 : (6 + r() * 34) * s);
  }
  if (extra) extra(c, r, 'derriere', liste);
  for (const [bx, bw, top] of liste) immeuble(c, r, bx, bw, top, 412, p, s, det);
  if (extra) extra(c, r, 'devant', liste);
  brume(c, w, hazeY, haze, ha);
  return { cv, w: cv.width / RS, f, fy: f * .8 };
}
const P2 = { mur: '#b53f88', toit: '#c44e93', joint: '#b53f88', lis: '#ffb07c', corn: '#cf5f98', chem: '#a93a84', pot: '#a93a84', rim: '#ff9a6e', omb: '#a83a84', vitre: '#9a3480', lum: ['#ffe19a', '#ffc978'], lit: .22, fer: '#9a3480', lumT: '#ffd98a' };
const P3 = { mur: '#7a2f8f', toit: '#9140a5', joint: '#7f3496', lis: '#ff9f7a', corn: '#a556b6', chem: '#6d2a86', pot: '#c2569a', rim: '#ff8a6c', omb: '#6c2884', vitre: '#5b2278', lum: ['#ffe08a', '#ffc15e', '#ff9ecb'], lit: .15, fer: '#57207a', volet: '#8f44a8', plante: '#3d8f8f', fleur: '#ffd23f', lumT: '#7ffcff' };
const P4 = { mur: '#48247a', toit: '#5c3198', joint: '#4f2988', lis: '#ff8e74', corn: '#64399f', chem: '#3e1f6e', pot: '#c2508f', rim: '#ff7a6a', omb: '#3b1c68', vitre: '#391b68', lum: ['#ffe08a', '#ffbf5a', '#ff9ecb', '#8ff3ff'], lit: .13, fer: '#371a66', volet: '#5a3196', plante: '#2f9f8f', fleur: '#ff6fa5', lumT: '#7ffcff' };

function extraLoin(c, r, quand, liste) {
  if (quand !== 'derriere') return;
  for (const tx of [260, 700, 1190, 1480]) tourModerne(c, r, tx, 13 + r() * 7, 130 + r() * 50, 412, P2);
  // dôme (Panthéon stylisé)
  const dx = 940, db = 250; c.fillStyle = P2.mur; c.fillRect(dx - 26, db - 26, 52, 60);
  c.fillStyle = P2.corn; for (let i = -24; i < 26; i += 5) c.fillRect(dx + i, db - 26, 2, 26);
  c.fillStyle = P2.toit; c.beginPath(); c.ellipse(dx, db - 26, 24, 30, 0, PI, 0); c.fill(); c.fillRect(dx - 3, db - 66, 6, 12); c.fillRect(dx - .6, db - 76, 1.2, 12);
  c.fillStyle = P2.rim; c.beginPath(); c.ellipse(dx, db - 26, 24, 30, 0, -PI * .42, 0); c.ellipse(dx - 3, db - 26, 22, 30, 0, 0, -PI * .42, true); c.fill();
}
function extraProche(c, r, quand, liste) {
  if (quand === 'derriere') {
    for (let i = 0; i + 1 < liste.length; i++) {   // linge tendu entre deux immeubles
      const a = liste[i], b = liste[i + 1], gx = a[0] + a[1], gw = b[0] - gx;
      if (gw > 8) { c.strokeStyle = P4.fer; c.lineWidth = 1; const y = Math.max(a[2], b[2]) + 50; c.beginPath(); c.moveTo(gx, y); c.quadraticCurveTo(gx + gw / 2, y + 6, gx + gw, y); c.stroke(); c.fillStyle = pick(r, ['#ff9ecb', '#ffe08a', '#8ff3ff']); c.fillRect(gx + gw * .3, y + 3, 5, 7); }
    }
    return;
  }
  // grand panneau holographique d'ARIA
  const b = liste[2], px = b[0] + b[1] * .5 - 62, py = b[2] - 86;
  c.fillStyle = P4.chem; c.fillRect(px + 14, py + 60, 3, 28); c.fillRect(px + 106, py + 60, 3, 28);
  c.strokeStyle = P4.chem; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px + 15, py + 86); c.lineTo(px + 107, py + 62); c.moveTo(px + 107, py + 86); c.lineTo(px + 15, py + 62); c.stroke();
  c.fillStyle = 'rgba(127,252,255,.16)'; rr(c, px - 7, py - 7, 138, 76, 10); c.fill();
  c.fillStyle = '#120a3a'; rr(c, px, py, 124, 62, 5); c.fill();
  c.strokeStyle = '#7ffcff'; c.lineWidth = 2; rr(c, px, py, 124, 62, 5); c.stroke();
  c.strokeStyle = '#7ffcff'; c.lineWidth = 2.2; disque(c, px + 28, py + 30, 15); c.stroke(); c.lineWidth = 1.2; disque(c, px + 28, py + 30, 20); c.stroke();
  c.fillStyle = '#ffffff'; disque(c, px + 28, py + 30, 6.5); c.fill(); c.fillStyle = '#ff4f9a'; disque(c, px + 28, py + 30, 3); c.fill();
  c.fillStyle = '#7ffcff'; c.font = '900 22px ' + POLICE; c.textBaseline = 'alphabetic'; c.fillText('ARIA', px + 55, py + 33);
  c.fillStyle = '#ffd6ea'; c.font = '700 7.5px ' + POLICE; c.fillText('JE VEILLE SUR VOUS', px + 55, py + 46);
  c.fillStyle = 'rgba(127,252,255,.18)'; for (let y = py + 3; y < py + 60; y += 4) c.fillRect(px + 2, y, 120, 1);
  // enseignes néon verticales et sur toit
  const ens = [[5, 'HÔTEL', '#ff5fa2'], [8, 'CINÉ', '#ffd23f'], [0, 'TABAC', '#ff5a5a']];
  for (const [i, txt, col] of ens) {
    const B = liste[i % liste.length]; if (!B) continue;
    const x0 = B[0] + B[1] - 15, y0 = B[2] + 44;
    c.fillStyle = col + '2e'; rr(c, x0 - 11, y0 - 6, 23, txt.length * 13 + 12, 6); c.fill();
    c.fillStyle = '#1a0c3c'; rr(c, x0 - 7, y0 - 2, 15, txt.length * 13 + 4, 3); c.fill();
    c.fillStyle = col; c.font = '900 11px ' + POLICE; c.textAlign = 'center';
    for (let k = 0; k < txt.length; k++) c.fillText(txt[k], x0 + .5, y0 + 10 + k * 13);
    c.textAlign = 'left';
  }
  // jardins suspendus sur quelques toits
  for (const i of [1, 4, 7]) {
    const B = liste[i]; if (!B) continue; const gx = B[0] + 12, gy = B[2];
    for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#2f9f8f' : '#247f86'; disque(c, gx + k * 13 + r() * 4, gy - 6 - r() * 5, 8 + r() * 4); c.fill(); }
    c.fillStyle = P4.chem; c.fillRect(gx - 5, gy - 5, 60, 6);
    c.fillStyle = '#ff8e74'; for (let k = 0; k < 4; k++) c.fillRect(gx + 3 + k * 13, gy - 14 - r() * 5, 2, 2);
  }
}

function construireBandes() {
  DEC.bandes = [
    bandeNuages(), bandeLointaine(),
    bandeVille(41, 1600, .14, .5, 1, [226, 266, .12, 196], [50, 110], P2, extraLoin, 190, 'rgba(255,140,96,A)', .8),
    bandeVille(52, 1900, .3, .74, 2, [214, 256, .16, 168], [100, 180], P3, null, 170, 'rgba(255,110,110,A)', .6),
    bandeVille(63, 2400, .55, 1.08, 3, [206, 262, .2, 142], [170, 300], P4, extraProche, 170, 'rgba(255,90,130,A)', .42),
  ];
  // premier plan (plan 6) : silhouettes sombres qui passent vite
  const w = 2600, [cv, c] = mk(w, 430); const r = RNG(77); c.translate(0, 20);
  const N = '#150a2c', R = '#ff7a6a';
  for (let x = 300; x < w - 320; x += 700 + r() * 500) {     // souches de cheminées toutes proches, tout en bas de l'écran
    const cw = 130 + r() * 70, top = 372 + r() * 10; c.fillStyle = N; c.fillRect(x, top, cw, 60); rr(c, x - 5, top - 6, cw + 10, 8, 2); c.fill();
    for (let i = 0; i < cw / 22 - .5; i++) { const ph = 12 + r() * 14, px = x + 8 + i * 22; c.beginPath(); c.moveTo(px, top - 6); c.lineTo(px + 2, top - 6 - ph); c.lineTo(px + 12, top - 6 - ph); c.lineTo(px + 14, top - 6); c.fill(); if (r() < .4) { c.beginPath(); c.moveTo(px - 1, top - 6 - ph - 3); c.lineTo(px + 7, top - 6 - ph - 10); c.lineTo(px + 15, top - 6 - ph - 3); c.fill(); } }
    c.fillStyle = R; c.fillRect(x + cw - 2.2, top + 2, 2.2, 60); c.fillRect(x - 5, top - 6, cw + 10, 1.4);
  }
  c.strokeStyle = N; c.lineWidth = 2.2;
  for (let x = 0; x < w; x += 650) { c.beginPath(); c.moveTo(x, -22); c.quadraticCurveTo(x + 325, 34 + r() * 16, x + 650, -22); c.stroke(); }
  DEC.avant = { cv, w: cv.width / RS, f: 1.55, fy: 1.2 };
}

// ───────── Toits jouables (pré-rendus, un sprite par toit) ─────────
const TOP = 150;        // marge au-dessus de la surface pour les accessoires
const Z = { zinc: '#5b78d6', zincS: '#3f4fa6', zincJ: '#34418f', lis: '#b9d2ff', sol: '#ffe6b3', pierre: '#ffc2a6', pierreS: '#d98aa0', mur: '#c9789f', murS: '#9c5590', vitre: '#2b1c66', lum: ['#ffe08a', '#ffc15e', '#fff1b8'], brique: '#b9506f', briqueL: '#f08060', pot: '#ff9a52', potS: '#d6564b', bois: '#a85a8a', vert: '#35cfa0', vertS: '#1e9790', fer: '#22124a' };

function cheminee(c, r, x, wd, h) {
  rr(c, x, -h, wd, h + 2, 1.5); c.fillStyle = Z.brique; c.fill();
  c.save(); c.clip(); c.fillStyle = Z.briqueL; c.fillRect(x + wd - 8, -h, 8, h);
  c.fillStyle = 'rgba(40,10,60,.22)'; for (let i = 0; i < 9; i++) c.fillRect(x + 3 + r() * (wd - 16), -h + 6 + r() * (h - 10), 6, 1.6);
  c.restore(); rr(c, x, -h, wd, h + 2, 1.5); contour(c, 2);
  rr(c, x - 3, -h - 5, wd + 6, 5.5, 1.5); c.fillStyle = Z.pierre; c.fill(); contour(c, 2);
  const n = Math.max(2, Math.floor(wd / 10));
  for (let i = 0; i < n; i++) {
    const px = x + (i + .5) * wd / n, ph = 9 + r() * 9, chap = r() < .35;
    c.beginPath(); c.moveTo(px - 3.4, -h - 5); c.lineTo(px - 2.6, -h - 5 - ph); c.lineTo(px + 2.6, -h - 5 - ph); c.lineTo(px + 3.4, -h - 5); c.closePath();
    c.fillStyle = Z.potS; c.fill(); c.save(); c.clip(); c.fillStyle = Z.pot; c.fillRect(px - .4, -h - 30, 5, 30); c.restore(); contour(c, 1.8);
    if (chap) { c.beginPath(); c.moveTo(px - 4.6, -h - 5 - ph - 2); c.lineTo(px, -h - 5 - ph - 6.5); c.lineTo(px + 4.6, -h - 5 - ph - 2); c.closePath(); c.fillStyle = Z.lis; c.fill(); contour(c, 1.6); }
  }
}
function antenne(c, r, x) {
  const h = 52 + r() * 22; c.strokeStyle = OUT; c.lineCap = 'round'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -h); c.stroke();
  c.lineWidth = 1.8; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x - 13 + i * 2, -h + 4 + i * 5); c.lineTo(x + 13 - i * 2, -h + 4 + i * 5); c.stroke(); }
  c.beginPath(); c.moveTo(x, -8); c.lineTo(x + 9, 0); c.moveTo(x, -8); c.lineTo(x - 9, 0); c.stroke();
}
function lanterneau(c, r, x) {
  c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6, -13); c.lineTo(x + 40, -13); c.lineTo(x + 46, 0); c.closePath(); c.fillStyle = Z.lis; c.fill(); contour(c, 2);
  c.beginPath(); c.moveTo(x + 5, -2); c.lineTo(x + 9, -10.5); c.lineTo(x + 37, -10.5); c.lineTo(x + 41, -2); c.closePath(); c.fillStyle = '#ffe08a'; c.fill();
  c.save(); c.clip(); c.fillStyle = '#fff6cf'; c.beginPath(); c.moveTo(x + 14, 0); c.lineTo(x + 22, -14); c.lineTo(x + 28, -14); c.lineTo(x + 20, 0); c.fill(); c.restore(); contour(c, 1.5);
}
function clim(c, r, x, wx, wy) {
  rr(c, x, -24, 34, 21, 3); c.fillStyle = '#8fa6e6'; c.fill(); c.save(); c.clip(); c.fillStyle = '#c7d6ff'; c.fillRect(x + 22, -24, 12, 21); c.restore(); contour(c, 2);
  disque(c, x + 12, -13.5, 7); c.fillStyle = Z.vitre; c.fill(); contour(c, 1.6);
  c.strokeStyle = '#8fa6e6'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 6, -13.5); c.lineTo(x + 18, -13.5); c.moveTo(x + 12, -19.5); c.lineTo(x + 12, -7.5); c.stroke();
  c.fillStyle = OUT; c.fillRect(x + 4, -3.5, 3, 3.5); c.fillRect(x + 27, -3.5, 3, 3.5);
  VIVANT.vapeur.push({ x: wx + x + 26, y: wy - 25, t: r() * 2 });
}
function jardin(c, r, x, wx, wy) {
  const L = 74;
  for (let k = 0; k < 4; k++) {
    const bx = x + 9 + k * 18 + r() * 5, br = 9 + r() * 5, by = -9 - br * .6;
    blob(c, q => disque(q, bx, by, br), Z.vert, Z.vertS, 2, 2.4, -2.4);
    c.fillStyle = pick(r, ['#ff6fa5', '#ffd23f', '#fff6e6']); disque(c, bx - 3 + r() * 6, by - 2 + r() * 5, 1.5); c.fill(); disque(c, bx + 2 + r() * 3, by - 5 + r() * 4, 1.3); c.fill();
  }
  rr(c, x, -10, L, 11, 2); c.fillStyle = Z.bois; c.fill(); c.save(); c.clip(); c.fillStyle = '#d27a9c'; c.fillRect(x, -10, L, 3.5); c.restore(); contour(c, 2);
  c.strokeStyle = OUT; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 6, 0); c.lineTo(x - 6, -50); c.moveTo(x + L + 6, 0); c.lineTo(x + L + 6, -50); c.stroke();
  VIVANT.guirl.push({ x: wx + x - 6, y: wy - 49, L: L + 12 });
}
function enseigne(c, r, x, txt, col, wx, wy) {
  c.font = '900 30px ' + POLICE; const tw = c.measureText(txt).width;
  c.strokeStyle = OUT; c.lineWidth = 2.6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x + 8, 0); c.lineTo(x + 8, -34); c.moveTo(x + tw + 8, 0); c.lineTo(x + tw + 8, -34); c.moveTo(x + 8, 0); c.lineTo(x + tw + 8, -30); c.moveTo(x + tw + 8, 0); c.lineTo(x + 8, -30); c.stroke();
  rr(c, x - 2, -40, tw + 20, 7, 2); c.fillStyle = Z.fer; c.fill(); contour(c, 2);
  c.lineJoin = 'round'; c.textBaseline = 'alphabetic';
  c.strokeStyle = col + '33'; c.lineWidth = 16; c.strokeText(txt, x + 8, -42);
  c.strokeStyle = OUT; c.lineWidth = 6; c.strokeText(txt, x + 8, -42);
  c.fillStyle = col; c.fillText(txt, x + 8, -42);
  c.save(); c.beginPath(); c.rect(x, -72, tw + 20, 16); c.clip(); c.fillStyle = '#fff3d6'; c.fillText(txt, x + 8, -42); c.restore();
  VIVANT.neons.push({ x: wx + x + 8 + tw / 2, y: wy - 54, w: tw, col, t: r() * 9 });
}
function gardeCorps(c, x, L) {
  c.strokeStyle = Z.fer; c.lineCap = 'round'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, -15); c.lineTo(x + L, -15); c.stroke();
  c.lineWidth = 1.4; for (let xx = x; xx <= x + L + .1; xx += L / Math.round(L / 9)) { c.beginPath(); c.moveTo(xx, 0); c.lineTo(xx, -15); c.stroke(); }
  for (let xx = x; xx < x + L - 1; xx += L / Math.round(L / 9)) { disque(c, xx + L / Math.round(L / 9) / 2, -9, 2.6); c.stroke(); }
}

function peindreToit(P, idx) {
  const r = RNG(900 + idx * 13), w = P.w, bas = 440 - P.y;
  const [cv, c] = mk(w + 60, TOP + bas, ZM); c.translate(30, TOP);
  const wx = P.x, wy = P.y;
  // ── accessoires posés sur le toit (derrière les personnages)
  const acc = [], libre = [];
  let x = 16;
  const types = ['chem', 'vide', 'ant', 'lant', 'vide', 'clim', 'jard', 'chem', 'vide', 'linge', 'gc', 'ens', 'chem', 'vide'];
  let ensFait = false, tour = idx * 3;
  while (x < w - 80) {
    let t = types[(tour++ + (r() * 3 | 0)) % types.length];
    if (t === 'ens' && (ensFait || idx % 2 === 0)) t = 'ant';
    if (t === 'chem') { const cw = 36 + r() * 34; cheminee(c, r, x, cw, 28 + r() * 20); x += cw + 34 + r() * 60; }
    else if (t === 'ant') { antenne(c, r, x + 12); x += 50 + r() * 50; }
    else if (t === 'lant') { lanterneau(c, r, x); libre.push(x + 23); x += 80 + r() * 50; }
    else if (t === 'clim') { clim(c, r, x, wx, wy); libre.push(x + 17); x += 70 + r() * 60; }
    else if (t === 'jard') { jardin(c, r, x + 8, wx, wy); x += 120 + r() * 40; }
    else if (t === 'linge') { c.strokeStyle = OUT; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -42); c.moveTo(x + 96, 0); c.lineTo(x + 96, -42); c.moveTo(x - 5, -38); c.lineTo(x + 5, -38); c.moveTo(x + 91, -38); c.lineTo(x + 101, -38); c.stroke(); VIVANT.linge.push({ x: wx + x, y: wy - 38, L: 96, s: r() * 9 }); x += 130 + r() * 40; }
    else if (t === 'gc') { gardeCorps(c, x, 72); libre.push(x + 36); x += 100 + r() * 40; }
    else if (t === 'ens') { enseigne(c, r, x, pick(r, ['CAFÉ', 'HÔTEL', 'CINÉ', 'BAR']), pick(r, ['#ff5fa2', '#ffd23f', '#7ffcff']), wx, wy); ensFait = true; x += 150 + r() * 30; }
    else { libre.push(x + 20); x += 60 + r() * 60; }
  }
  for (const lx of libre) if (r() < .75) { const n = 1 + (r() * 3 | 0); for (let i = 0; i < n; i++) VIVANT.pigeons.push({ x: wx + lx + i * 13 - 8, y: wy, t: r() * 9, f: r() < .5 ? -1 : 1, vol: 0, vx: 0, vy: 0, toit: true }); }
  // ── façade (sous la corniche)
  c.fillStyle = Z.murS; c.fillRect(-2, 66, w + 4, bas);
  c.fillStyle = Z.mur; c.fillRect(10, 66, w - 6, bas);
  const bw = 46, n = Math.floor((w - 30) / bw), m = (w - n * bw) / 2;
  for (let i = 0; i < n; i++) {
    const bx = m + (i + .5) * bw, lit = r() < .4;
    rr(c, bx - 10, 86, 20, 70, 9); c.fillStyle = Z.pierre; c.fill(); contour(c, 1.8);
    rr(c, bx - 7, 90, 14, 70, 6.5); c.fillStyle = lit ? pick(r, Z.lum) : Z.vitre; c.fill(); contour(c, 1.4);
    c.fillStyle = Z.pierre; c.fillRect(bx - .8, 90, 1.6, 60);
  }
  c.fillStyle = Z.fer; c.fillRect(-2, 118, w + 4, 2.4); c.fillRect(-2, 106, w + 4, 1.6);
  for (let xx = 0; xx < w; xx += 5) c.fillRect(xx, 106, 1.1, 12);
  c.strokeStyle = OUT; c.lineWidth = 2; c.strokeRect(-2, 66, w + 4, bas + 4);
  // ── brisis de la mansarde (zinc à joints debout ou ardoise en écailles)
  const ardoise = idx % 3 === 1;
  const brisis = q => { q.beginPath(); q.moveTo(0, 6); q.lineTo(w, 6); q.lineTo(w + 7, 60); q.lineTo(-7, 60); q.closePath(); };
  brisis(c); c.fillStyle = ardoise ? '#3d6aa8' : Z.zinc; c.fill(); c.save(); c.clip();
  if (ardoise) {
    c.strokeStyle = '#2c4f8e'; c.lineWidth = 1.4;
    for (let row = 0; row < 7; row++) for (let xx = -10 + (row % 2) * 6; xx < w + 12; xx += 12) { c.beginPath(); c.arc(xx, 8 + row * 8, 6, 0, PI); c.stroke(); }
  } else {
    for (let xx = 9; xx < w; xx += 15) { c.fillStyle = Z.zincJ; c.fillRect(xx, 6, 2, 56); c.fillStyle = '#7f9cf0'; c.fillRect(xx + 2, 6, 1.4, 56); }
  }
  c.fillStyle = 'rgba(40,20,110,.28)'; c.fillRect(-8, 44, w + 16, 20);
  c.fillStyle = 'rgba(255,210,170,.16)'; c.fillRect(-8, 6, w + 16, 9);
  c.restore(); brisis(c); contour(c, 2.2);
  const pas = 66 + r() * 16, nl = Math.max(1, Math.floor((w - 50) / pas)), ml = (w - nl * pas) / 2;
  for (let i = 0; i < nl; i++) {       // lucarnes
    const bx = ml + (i + .5) * pas, lit = r() < .5, rond = ardoise && i % 2 === 0;
    if (rond) {
      disque(c, bx, 33, 14); c.fillStyle = Z.pierre; c.fill(); contour(c, 2);
      disque(c, bx, 33, 9.5); c.fillStyle = lit ? pick(r, Z.lum) : Z.vitre; c.fill(); contour(c, 1.6);
      c.fillStyle = Z.pierre; c.fillRect(bx - .9, 24, 1.8, 18); c.fillRect(bx - 9, 32.1, 18, 1.8);
    } else {
      c.beginPath(); c.moveTo(bx - 13, 58); c.lineTo(bx - 13, 22); c.quadraticCurveTo(bx, 8, bx + 13, 22); c.lineTo(bx + 13, 58); c.closePath(); c.fillStyle = Z.pierreS; c.fill();
      c.save(); c.clip(); c.fillStyle = Z.pierre; c.fillRect(bx - 9, 0, 30, 60); c.restore(); contour(c, 2);
      c.beginPath(); c.moveTo(bx - 8, 58); c.lineTo(bx - 8, 25); c.quadraticCurveTo(bx, 17, bx + 8, 25); c.lineTo(bx + 8, 58); c.closePath(); c.fillStyle = lit ? pick(r, Z.lum) : Z.vitre; c.fill();
      if (!lit) { c.save(); c.clip(); c.fillStyle = '#4a3a9a'; c.beginPath(); c.moveTo(bx - 8, 44); c.lineTo(bx + 4, 18); c.lineTo(bx + 9, 18); c.lineTo(bx - 3, 44); c.fill(); c.restore(); }
      contour(c, 1.6); c.fillStyle = Z.pierre; c.fillRect(bx - .9, 20, 1.8, 38); c.fillRect(bx - 8, 38, 16, 1.8);
    }
  }
  // ── corniche à denticules
  c.fillStyle = Z.pierreS; for (let xx = -4; xx < w + 2; xx += 7) c.fillRect(xx, 66, 4, 4.5);
  rr(c, -9, 58, w + 18, 9, 2); c.fillStyle = Z.pierre; c.fill(); c.save(); c.clip(); c.fillStyle = Z.pierreS; c.fillRect(-9, 63.5, w + 18, 4); c.restore(); contour(c, 2);
  // ── terrasson : la surface où l'on court
  rr(c, -5, 0, w + 10, 8, 2.5); c.fillStyle = Z.lis; c.fill(); c.save(); c.clip();
  c.fillStyle = Z.sol; c.fillRect(-5, 0, w + 10, 2.6); c.fillStyle = '#7f9cf0'; c.fillRect(-5, 5.4, w + 10, 3);
  c.restore(); contour(c, 2.2);
  return { cv, w: w + 60, h: TOP + bas };
}
