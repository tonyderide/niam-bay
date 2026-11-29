'use strict';
// Kagé — prototype peint (marionnettes découpées dans les images Gemini).
// Repère monde : unités « u », le héros mesure 60 u ; Z = pixels CSS par u (héros ≈ 1/6 de la hauteur d'écran).
const Q = new URLSearchParams(location.search);
const AUTO = Q.has('auto'), PERF = Q.has('perf'), ATELIER = Q.has('atelier');
let graine = +(Q.get('seed') || 7);
function rnd() { graine = (graine * 1664525 + 1013904223) >>> 0; return graine / 4294967296; }
const R = (a, b) => a + (b - a) * rnd();
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const HH = 60;                       // hauteur du héros en u
const MW = 1800, MH = 900, Y0 = 150, Y1 = 800;   // rue praticable entre Y0 et Y1
const CYAN = '#4ff3ff', VERT = '#c8ff3a';        // balles : Jour (cyan, validé par Tony) ; Ombre (chartreuse, seule chose de cette teinte)

const cv = document.getElementById('c'), g = cv.getContext('2d');
let W = 0, H = 0, DPR = 1, Z = 1;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// ---------- images ----------
const IM = {};
function charge() {
  return Promise.all(Object.entries(ASSETS).map(([k, a]) => new Promise(ok => {
    const i = new Image(); i.onload = () => { IM[k] = i; ok(); }; i.onerror = () => { console.error('image', k); ok(); }; i.src = a.s;
  })));
}
function reduitImg(src, w, h) {
  let s = src, sw = src.width, sh = src.height;
  while (sw * 0.5 > w * 1.02 && sh * 0.5 > 1) {
    const c = mk(sw * 0.5, sh * 0.5), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(s, 0, 0, c.width, c.height); s = c; sw = c.width; sh = c.height;
  }
  const c = mk(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, c.width, c.height); return c;
}
function silhouette(c, coul) {
  const s = mk(c.width, c.height), x = s.getContext('2d');
  x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = coul; x.fillRect(0, 0, s.width, s.height); return s;
}

// ---------- marionnettes ----------
// chaque vue : pièces {c: toile réduite, w,h (u), ax,ay (u), tx,ty (u)} ; échelle k = u par pixel de pièce
const VUES = {};
function prepareRigs() {
  for (const [id, r] of Object.entries(RIGS)) {
    let top = 0;
    for (const p of Object.values(r.p)) if (!/katana|kunai|chapeau/.test(p.i)) top = Math.min(top, p.ty - p.ay);
    const k = HH / -top, v = { id, k, p: {} };
    for (const [n, p] of Object.entries(r.p)) {
      const a = ASSETS[p.i], im = IM[p.i]; if (!im) continue;
      const c = reduitImg(im, a.w * k * Z * DPR, a.h * k * Z * DPR);
      v.p[n] = { c, b: silhouette(c, '#fff'), w: a.w * k, h: a.h * k, ax: p.ax * k, ay: p.ay * k, tx: p.tx * k, ty: p.ty * k };
    }
    VUES[id] = v;
  }
  // l'arme de A (kunai) vit dans la vue AF mais sert à toutes les vues de A
  for (const id of ['AP', 'AQ', 'AK']) VUES[id].p.kunai = VUES.AF.p.kunai;
}
// points utiles (u, relatifs aux pieds) : cou, main droite
function pt(v, piece, px, py) { // px,py : pixels de l'image réduite de la pièce
  const p = v.p[piece]; return [p.tx + (px * v.k - p.ax), p.ty + (py * v.k - p.ay)];
}

// ---------- démons ----------
const TYPES = {
  tofu:      { h: 30, pv: 3, v: 34, saut: 1, contact: 1, gouttes: 2 },
  onigiri:   { h: 24, pv: 2, v: 78, saut: 0, contact: 1, gouttes: 1 },
  lanterne:  { h: 26, pv: 3, v: 46, vol: 1, tir: 'vise', cad: 2.6, gouttes: 2 },
  parapluie: { h: 40, pv: 6, v: 26, tir: 'anneau', cad: 2.4, gouttes: 3 },
  brute:     { h: 54, pv: 16, v: 20, contact: 1, gouttes: 6 },
  ombre:     { h: 50, pv: 8, v: 30, tir: 'spirale', cad: 3.2, gouttes: 4 },
  cloche:    { h: 84, pv: 90, v: 16, tir: 'boss', cad: 0.12, gouttes: 14, boss: 1 },
};
const SPR = {};
const TEINTES = [null, 'rgba(120,170,60,0.22)', 'rgba(230,120,160,0.20)', 'rgba(90,70,60,0.25)'];
function morceaux(c, n) { // découpe un sprite en n polygones convexes (coupes droites successives) + chair rouge sur les bords coupés
  let polys = [[[0, 0], [c.width, 0], [c.width, c.height], [0, c.height]]];
  const aire = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s / 2); };
  const coupe = (p, nx, ny, d, signe) => {
    const o = []; for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], da = (a[0] * nx + a[1] * ny - d) * signe, db = (b[0] * nx + b[1] * ny - d) * signe;
      if (da >= 0) o.push(a); if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    } return o;
  };
  while (polys.length < n) {
    polys.sort((a, b) => aire(b) - aire(a)); const p = polys.shift();
    let cx = 0, cy = 0; p.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= p.length; cy /= p.length;
    const an = R(0, Math.PI), nx = Math.cos(an), ny = Math.sin(an), d = cx * nx + cy * ny + R(-4, 4);
    polys.push(coupe(p, nx, ny, d, 1), coupe(p, nx, ny, d, -1));
  }
  return polys.map(p => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    const m = mk(x1 - x0 + 2, y1 - y0 + 2), x = m.getContext('2d');
    x.translate(-x0 + 1, -y0 + 1); x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath();
    x.save(); x.clip(); x.drawImage(c, 0, 0); x.restore();
    x.globalCompositeOperation = 'source-atop'; x.strokeStyle = '#8a0f14'; x.lineWidth = Math.max(2, c.width * 0.045); x.stroke();
    x.strokeStyle = '#d23a3a'; x.lineWidth = Math.max(1, c.width * 0.015); x.stroke();
    return { c: m, ox: (x0 + x1) / 2 - c.width / 2, oy: (y0 + y1) / 2 - c.height };
  });
}
function prepareDemons() {
  for (const [n, t] of Object.entries(TYPES)) {
    const d = DEM[n], im = IM[d.i]; if (!im) continue;
    const hmax = t.h * 1.25, k = hmax / d.h;        // u par pixel
    const c = reduitImg(im, d.w * k * Z * DPR, d.h * k * Z * DPR);
    const teintes = TEINTES.map(tt => { if (!tt) return c; const s = mk(c.width, c.height), x = s.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = tt; x.fillRect(0, 0, s.width, s.height); return s; });
    SPR[n] = { c, teintes, blanc: silhouette(c, '#fff'), w: d.w * k, h: d.h * k, hmax, morceaux: [morceaux(c, 7), morceaux(c, 6)] };
  }
}

// ---------- balles ----------
const BAL = {};
function prepareBalles() {
  const f = (coul, halo) => {
    const r = 6, s = Z * DPR, n = Math.ceil(r * 2.6 * 2 * s), c = mk(n, n), x = c.getContext('2d'), m = n / 2;
    x.scale(s, s); const M = m / s;
    const gr = x.createRadialGradient(M, M, r * 0.6, M, M, r * 2.6); gr.addColorStop(0, halo); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(M, M, r * 2.6, 0, TAU); x.fill();
    x.fillStyle = '#06141a'; x.beginPath(); x.arc(M, M, r + 1.3, 0, TAU); x.fill();      // contour sombre net
    x.fillStyle = coul; x.beginPath(); x.arc(M, M, r, 0, TAU); x.fill();
    const g2 = x.createRadialGradient(M - r * 0.2, M - r * 0.25, 0, M, M, r * 0.75); g2.addColorStop(0, '#ffffff'); g2.addColorStop(0.55, '#f4ffff'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g2; x.beginPath(); x.arc(M, M, r * 0.72, 0, TAU); x.fill();
    return { c, t: n / s };
  };
  BAL[0] = f(CYAN, 'rgba(60,230,255,0.55)'); BAL[1] = f(VERT, 'rgba(190,255,60,0.55)');
  const o = mk(64, 32), x = o.getContext('2d'), gr = x.createRadialGradient(32, 16, 2, 32, 16, 30);
  gr.addColorStop(0, 'rgba(10,6,4,0.45)'); gr.addColorStop(1, 'rgba(10,6,4,0)'); x.setTransform(1, 0, 0, 0.5, 0, 8); x.fillStyle = gr; x.fillRect(0, -16, 64, 64);
  BAL.ombre = o;
}

// ---------- décor peint (Jour terne / Ombre de chair) ----------
const DEC = { s: 1, jour: null, ombre: null };
function peintRue(c, ombre) {
  const x = c.getContext('2d'); x.setTransform(DEC.s, 0, 0, DEC.s, 0, 0);
  let gs = 99; const r = () => { gs = (gs * 1103515245 + 12345) >>> 0; return (gs >>> 8) / 16777216; };
  const P = ombre ? { sol: [52, 22, 24], joint: '#2a0f10', bois: [44, 18, 18], toit: '#1d0c0d', noren: '#5a1418', lum: 'rgba(200,40,40,', voile: 'rgba(80,0,10,0.18)' }
                  : { sol: [138, 128, 114], joint: '#7a7062', bois: [96, 78, 62], toit: '#4a4541', noren: '#7d6656', lum: 'rgba(255,196,120,', voile: 'rgba(255,240,220,0.05)' };
  const rgb = (a, d) => `rgb(${a[0] + d | 0},${a[1] + d * 0.9 | 0},${a[2] + d * 0.8 | 0})`;
  x.fillStyle = P.joint; x.fillRect(0, 0, MW, MH);
  // pavés irréguliers, petits, peu contrastés (joints à peine plus sombres)
  for (let y = Y0 - 10, rang = 0; y < Y1 + 20; rang++) {
    const hh = 15 + r() * 9; let xx = -r() * 30;
    while (xx < MW) {
      const ww = 18 + r() * 22, d = (r() - 0.5) * 10 + (ombre ? 0 : (1 - Math.abs((y - 475) / 330)) * 6);
      const j = () => (r() - 0.5) * 4.5, x0 = xx + 1.5, x1 = xx + ww - 1.5, y0 = y + 1.5, y1 = y + hh - 1.5;
      x.fillStyle = rgb(P.sol, d); x.beginPath();
      x.moveTo(x0 + 3 + j(), y0 + j()); x.lineTo(x1 - 3 + j(), y0 + j()); x.lineTo(x1 + j(), (y0 + y1) / 2 + j());
      x.lineTo(x1 - 3 + j(), y1 + j()); x.lineTo(x0 + 3 + j(), y1 + j()); x.lineTo(x0 + j(), (y0 + y1) / 2 + j()); x.closePath(); x.fill();
      x.fillStyle = ombre ? 'rgba(255,120,120,0.04)' : 'rgba(255,250,240,0.07)'; x.fillRect(x0 + 3, y0 + 1, ww - 9, 2);
      x.fillStyle = 'rgba(0,0,0,0.06)'; x.fillRect(x0 + 3, y1 - 2.5, ww - 9, 2);
      xx += ww;
    }
    y += hh;
  }
  // coups de pinceau larges : casse l'uniformité sans créer de petites formes
  for (let i = 0; i < 160; i++) {
    const px = r() * MW, py = Y0 + r() * (Y1 - Y0), rr = 40 + r() * 140;
    const gr = x.createRadialGradient(px, py, 0, px, py, rr), d = r() < 0.5;
    gr.addColorStop(0, ombre ? (d ? 'rgba(10,0,0,0.16)' : 'rgba(120,20,30,0.10)') : (d ? 'rgba(40,30,20,0.08)' : 'rgba(255,245,230,0.06)'));
    gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
  if (ombre) { // veines de chair sur la rue
    x.lineCap = 'round'; x.lineJoin = 'round';
    for (let i = 0; i < 34; i++) {
      let px = r() * MW, py = Y0 + r() * (Y1 - Y0), an = r() * TAU; x.beginPath(); x.moveTo(px, py);
      const n = 8 + (r() * 14 | 0);
      for (let k = 0; k < n; k++) { an += (r() - 0.5) * 0.9; px += Math.cos(an) * 16; py += Math.sin(an) * 11; x.lineTo(px, py); }
      x.strokeStyle = 'rgba(15,0,2,0.45)'; x.lineWidth = 6; x.stroke(); x.strokeStyle = 'rgba(120,24,30,0.5)'; x.lineWidth = 2.4; x.stroke();
      x.strokeStyle = 'rgba(190,70,70,0.18)'; x.lineWidth = 0.8; x.stroke();
    }
  }
  // caniveaux
  x.fillStyle = ombre ? '#2a0d0e' : '#706658'; x.fillRect(0, Y0 - 14, MW, 14); x.fillRect(0, Y1, MW, 12);
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(0, Y0, MW, 10);
  // façades du haut (vues d'au-dessus, penchées)
  let fx = -20;
  while (fx < MW) {
    const fw = 170 + r() * 110, d = (r() - 0.5) * 16;
    x.fillStyle = rgb(P.bois, d); x.fillRect(fx, 30, fw, Y0 - 44);
    x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = 2;
    for (let px = fx + 12; px < fx + fw; px += 14 + r() * 6) { x.beginPath(); x.moveTo(px, 34); x.lineTo(px, Y0 - 16); x.stroke(); }
    // portes coulissantes ou rideau noren
    if (r() < 0.55) {
      const nx = fx + 24 + r() * (fw - 110), nw = 70; x.fillStyle = P.noren; x.fillRect(nx, 64, nw, 44);
      x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(nx + nw / 3, 64, 3, 44); x.fillRect(nx + 2 * nw / 3, 64, 3, 44);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(nx, 108, nw, Y0 - 16 - 108);
    } else {
      const nx = fx + 20 + r() * (fw - 100), nw = 76; x.fillStyle = ombre ? '#3a1c1a' : '#b9ae96'; x.fillRect(nx, 60, nw, Y0 - 76);
      x.strokeStyle = ombre ? 'rgba(10,0,0,0.6)' : 'rgba(60,45,35,0.55)'; x.lineWidth = 2;
      for (let gx = nx; gx <= nx + nw; gx += nw / 4) { x.beginPath(); x.moveTo(gx, 60); x.lineTo(gx, Y0 - 16); x.stroke(); }
      for (let gy = 60; gy <= Y0 - 16; gy += 14) { x.beginPath(); x.moveTo(nx, gy); x.lineTo(nx + nw, gy); x.stroke(); }
    }
    // toit
    x.fillStyle = P.toit; x.fillRect(fx - 6, 0, fw + 12, 36);
    x.strokeStyle = 'rgba(255,255,255,0.06)'; x.lineWidth = 3;
    for (let px = fx; px < fx + fw; px += 11) { x.beginPath(); x.moveTo(px, 2); x.lineTo(px, 34); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(fx - 6, 34, fw + 12, 5);
    // lanternes groupées en haut des façades (loin de l'aire de jeu)
    if (r() < 0.7) for (let k = 0; k < 2; k++) {
      const lx = fx + 18 + k * 22 + r() * 8, ly = 50;
      const gr = x.createRadialGradient(lx, ly, 2, lx, ly, 34); gr.addColorStop(0, P.lum + '0.30)'); gr.addColorStop(1, P.lum + '0)');
      x.fillStyle = gr; x.fillRect(lx - 34, ly - 34, 68, 68);
      x.fillStyle = ombre ? '#6a1a1a' : '#c99a62'; x.beginPath(); x.ellipse(lx, ly, 8, 11, 0, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(30,15,5,0.6)'; x.lineWidth = 1.5; x.stroke();
    }
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.fillRect(fx + fw - 3, 30, 3, Y0 - 44);
    fx += fw;
  }
  x.fillStyle = 'rgba(0,0,0,0.28)'; x.fillRect(0, Y0 - 14, MW, 6);
  // toits du premier plan (bas)
  x.fillStyle = P.toit; x.fillRect(0, Y1 + 12, MW, MH - Y1);
  x.strokeStyle = 'rgba(255,255,255,0.05)'; x.lineWidth = 3;
  for (let px = 0; px < MW; px += 12) { x.beginPath(); x.moveTo(px, Y1 + 20); x.lineTo(px + 4, MH); x.stroke(); }
  x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, Y1 + 12, MW, 8);
  for (let px = 0; px < MW; px += 220 + r() * 120) { x.fillStyle = 'rgba(0,0,0,0.28)'; x.fillRect(px, Y1 + 12, 4, MH); }
  // voile général (tient les valeurs du décor au milieu)
  x.fillStyle = P.voile; x.fillRect(0, 0, MW, MH);
  if (ombre) { // vieux sang sec en flaques larges
    for (let i = 0; i < 22; i++) { const px = r() * MW, py = Y0 + r() * (Y1 - Y0); x.fillStyle = 'rgba(25,0,0,0.30)'; x.beginPath(); x.ellipse(px, py, 30 + r() * 60, 12 + r() * 26, r() * 3, 0, TAU); x.fill(); }
  }
}
function prepareDecor() {
  DEC.s = Math.min(Z * DPR, 2, 4000 / MW);
  DEC.jour = mk(MW * DEC.s, MH * DEC.s); DEC.ombre = mk(MW * DEC.s, MH * DEC.s);
  peintRue(DEC.jour, false); peintRue(DEC.ombre, true);
  const v = mk(256, 256), x = v.getContext('2d'), gr = x.createRadialGradient(128, 128, 60, 128, 128, 182);
  gr.addColorStop(0, 'rgba(30,0,4,0)'); gr.addColorStop(1, 'rgba(30,0,4,0.75)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); DEC.vignette = v;
}
function tache(xw, yw, rr, sec) { // sang au sol, peint directement dans les deux décors (sèche : rouge sombre)
  for (const c of [DEC.jour, DEC.ombre]) {
    const x = c.getContext('2d'); x.setTransform(DEC.s, 0, 0, DEC.s, 0, 0);
    x.fillStyle = sec ? 'rgba(80,8,10,0.5)' : 'rgba(120,10,14,0.55)'; x.beginPath(); x.ellipse(xw, yw, rr, rr * 0.55, 0, 0, TAU); x.fill();
    for (let i = 0; i < 4; i++) { const a = rnd() * TAU, d = rr * R(0.8, 1.6); x.beginPath(); x.ellipse(xw + Math.cos(a) * d, yw + Math.sin(a) * d * 0.55, rr * 0.22, rr * 0.13, a, 0, TAU); x.fill(); }
  }
}
function tampon(c, xw, yw, w, h, rot, alpha) { // morceau qui reste au sol : peint dans le décor, pâli
  for (const d of [DEC.jour, DEC.ombre]) {
    const x = d.getContext('2d'); x.setTransform(DEC.s, 0, 0, DEC.s, 0, 0); x.globalAlpha = alpha; x.globalCompositeOperation = 'multiply';
    x.translate(xw, yw); x.rotate(rot); x.drawImage(c, -w / 2, -h / 2, w, h); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
}

// ---------- héros : choix de la vue, poses, dessin ----------
// secteurs de 45° : 0 E, 1 SE, 2 S, 3 SO, 4 O, 5 NO, 6 N, 7 NE ; [vue, miroir] (null = garder le miroir)
const VUE_A = [['AP', false], ['AF', false], ['AF', null], ['AF', true], ['AP', true], ['AQ', false], ['AK', null], ['AQ', true]];
const ORDRE = {
  AF: ['jambeG', 'jambeD', 'torse', 'brasG', 'brasD', 'tete'],
  AP: ['jambes', 'torse', 'tete'], AQ: ['jambeG', 'jambeD', 'torse', 'tete'], AK: ['jambeG', 'jambeD', 'torse', 'tete'],
  BF: ['jambeG', 'jambeD', 'pans', 'torse', 'brasG', 'brasD', 'tete', 'masque', 'chapeau'],
};
const JAMBES = { jambeG: 1, jambeD: 1, jambes: 1, pans: 1 };
const MAIN = { AF: [45, 140], BF: [38, 270] };     // main droite : pixels source relatifs à l'attache du bras
const HEROS = { A: { v: 125, nom: 'Kagé (coursier masqué)' }, B: { v: 112, nom: 'le rōnin' } };

function choisitVue(h, a) {
  if (h.type === 'B') { const c = Math.cos(a); if (Math.abs(c) > 0.2) h.flip = c < 0; h.vue = 'BF'; return; }
  const s = ((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8, [v, f] = VUE_A[s];
  h.vue = v; if (f !== null) h.flip = f;
}

function pose(h) {
  const P = { bob: 0, lean: 0, sx: 1, sy: 1, rot: {}, roll: 0, sk: 0, arme: null };
  const t = h.horloge, ph = h.ph, sp = Math.hypot(h.vx, h.vy), cour = sp > 20 && h.st !== 'roll';
  const sg = h.flip ? -1 : 1, la = h.flip ? Math.PI - h.visee : h.visee;   // angle de visée dans le repère (miroir) de la marionnette
  if (cour) {
    const s = Math.sin(ph); P.bob = -Math.abs(Math.cos(ph)) * 2.2;
    P.rot.jambeG = s * 0.42; P.rot.jambeD = -s * 0.42; P.sk = s * 0.22;
    P.rot.brasG = -s * 0.38; P.rot.brasD = s * 0.38; P.lean = sg * clamp(h.vx / 150, -1, 1) * 0.10;
    P.rot.tete = Math.sin(ph * 2) * 0.03;
  } else {
    const b = Math.sin(t * 2.3); P.sy = 1 + b * 0.012; P.sx = 1 - b * 0.006; P.bob = b * 0.5;
    P.rot.brasG = b * 0.05; P.rot.brasD = -b * 0.05; P.rot.tete = Math.sin(t * 1.1) * 0.03; P.rot.pans = 0;
  }
  if (h.atk > 0) {        // coup : le bras droit part vers la visée, l'arme suit
    const d = h.type === 'A' ? 0.22 : 0.36, u = 1 - h.atk / d, e = u < 0.35 ? -1 + u / 0.35 * 0.2 : -0.8 + Math.min(1, (u - 0.35) / 0.3) * 1.25;
    const base = la - Math.PI / 2;
    P.rot.brasD = base + e * (h.type === 'A' ? 0.9 : 1.5);
    P.lean += sg * Math.cos(h.visee) * 0.06;
    P.arme = { a: la - P.rot.brasD + (h.type === 'B' ? e * 0.8 : 0) };
  } else P.arme = { a: h.type === 'B' ? Math.PI / 2 + 0.5 - (P.rot.brasD || 0) : Math.PI / 2 + 0.2 };
  if (h.st === 'roll') {
    const u = 1 - h.roll / 0.32; P.roll = u * TAU * (Math.cos(h.rollA) < 0 ? -1 : 1); P.sx = P.sy = 0.86;
    P.rot.jambeG = -0.9; P.rot.jambeD = 0.9; P.rot.brasG = 0.8; P.rot.brasD = -0.8; P.bob = 0;
  }
  if (h.touche > 0) { P.lean -= sg * 0.25 * h.touche / 0.3; P.sx *= 1.04; P.sy *= 0.96; }
  return P;
}

function dessineRig(v, x, y, flip, P, blanc, masqueOmbre) {
  const ordre = ORDRE[v.id], hp = v.p.torse;
  g.save(); g.translate(x, y);
  if (P.roll) { g.translate(0, -HH * 0.42); g.rotate(P.roll); g.translate(0, HH * 0.42); }
  g.scale(flip ? -P.sx : P.sx, P.sy);
  for (const n of ordre) {
    if (n === 'masque' && !masqueOmbre) continue;
    if (n === 'tete' && v.id === 'BF' && masqueOmbre) continue;
    const p = v.p[n]; if (!p) continue;
    g.save();
    if (!JAMBES[n]) { g.translate(hp.tx, hp.ty + P.bob); g.rotate(P.lean); g.translate(-hp.tx, -hp.ty); }
    g.translate(p.tx, p.ty);
    if (n === 'jambes' || n === 'pans') g.transform(1, 0, n === 'pans' ? P.sk * 0.5 : P.sk, 1, 0, 0);
    g.rotate(P.rot[n] || 0);
    g.drawImage(blanc ? p.b : p.c, -p.ax, -p.ay, p.w, p.h);
    if (n === 'brasD' && P.arme) dessineArme(v, P.arme.a, MAIN[v.id], blanc);
    g.restore();
  }
  if (!v.p.brasD && P.arme && v.p.kunai) {     // vues sans bras séparé : l'arme flotte au flanc
    g.save(); g.translate(hp.tx + 9, hp.ty - 14 + P.bob); dessineArme(v, P.arme.a, null, blanc); g.restore();
  }
  g.restore();
}
function dessineArme(v, a, main, blanc) {
  const k = v.k * 0.5, arme = v.p.katana || v.p.kunai;
  if (main) g.translate(main[0] * k, main[1] * k);
  g.rotate(a); g.drawImage(blanc ? arme.b : arme.c, -arme.ax, -arme.ay, arme.w, arme.h);
}

// ---------- écharpe (chaîne verlet, peinte en ruban) ----------
function echarpeInit(h) { h.ech = []; for (let i = 0; i < 10; i++) h.ech.push({ x: h.x, y: h.y - 50, px: h.x, py: h.y - 50 }); }
function echarpeMaj(h, ax, ay, dt) {
  const c = h.ech, L = 5.2; c[0].x = ax; c[0].y = ay; c[0].px = ax; c[0].py = ay;
  const sg = h.flip ? 1 : -1, wx = -h.vx * 0.7 + sg * 26, wy = -h.vy * 0.5 + 14;
  for (let i = 1; i < c.length; i++) {
    const p = c[i], vx = (p.x - p.px) * 0.93, vy = (p.y - p.py) * 0.93;
    const fl = Math.sin(h.horloge * 7 - i * 0.9) * (34 + Math.hypot(h.vx, h.vy) * 0.3);
    const n = Math.hypot(wx, wy) || 1;
    p.px = p.x; p.py = p.y; p.x += vx + (wx + (-wy / n) * fl) * dt * dt * 6; p.y += vy + (wy + (wx / n) * fl) * dt * dt * 6;
  }
  for (let it = 0; it < 3; it++) for (let i = 1; i < c.length; i++) {
    const a = c[i - 1], b = c[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - L) / d;
    if (i === 1) { b.x -= dx * k; b.y -= dy * k; } else { a.x += dx * k * 0.5; a.y += dy * k * 0.5; b.x -= dx * k * 0.5; b.y -= dy * k * 0.5; }
  }
}
function echarpeDessin(h) {
  const c0 = h.ech, gche = [], drte = [], c = [];
  for (let i = 0; i < c0.length; i++) {   // ondulation ajoutée au dessin (le ruban flotte même à l'arrêt)
    const a = c0[Math.max(0, i - 1)], b = c0[Math.min(c0.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const o = Math.sin(h.horloge * 8 - i * 0.95) * i * 0.75;
    c.push({ x: c0[i].x - dy / d * o, y: c0[i].y + dx / d * o });
  }
  for (let i = 0; i < c.length; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    const w = lerp(4.6, 1.6, i / (c.length - 1)) * (1 + 0.25 * Math.sin(h.horloge * 9 - i));
    gche.push([c[i].x - dy / d * w, c[i].y + dx / d * w]); drte.push([c[i].x + dy / d * w, c[i].y - dx / d * w]);
  }
  g.beginPath(); g.moveTo(gche[0][0], gche[0][1]);
  for (let i = 1; i < gche.length; i++) g.lineTo(gche[i][0], gche[i][1]);
  for (let i = drte.length - 1; i >= 0; i--) g.lineTo(drte[i][0], drte[i][1]);
  g.closePath(); g.fillStyle = '#b6442a'; g.fill(); g.lineWidth = 0.9; g.strokeStyle = '#2b120c'; g.stroke();
  g.beginPath(); g.moveTo(c[0].x, c[0].y); for (let i = 1; i < c.length - 2; i++) g.lineTo(c[i].x + 0.6, c[i].y - 0.8);
  g.strokeStyle = 'rgba(240,140,90,0.55)'; g.lineWidth = 0.8; g.stroke();
}
function cou(h) { // point d'attache de l'écharpe (bas de la tête), en u monde
  const v = VUES[h.vue], t = v.p.tete; return [h.x + (h.flip ? -1 : 1) * t.tx, h.y + t.ty - 2];
}

// ---------- état de partie ----------
let S;          // tout l'état
const cam = { x: MW / 2, y: MH / 2, sec: 0 };
function nouvellePartie() {
  S = {
    t: 0, h: { x: 300, y: 480, vx: 0, vy: 0, type: S ? S.h.type : 'A', vue: 'AF', flip: false, visee: 0.5, ph: 0, horloge: 0, st: 'idle',
               atk: 0, cd: 0, lance: 0, roll: 0, rollA: 0, rollCd: 0, inv: 1, touche: 0, pv: 5, mort: 0, ombre: false, sang: 12 },
    en: [], balles: [], tirs: [], gouttes: [], parts: [], gibs: [], fx: [], msgs: [], file: [], vague: -1, vagueT: 0,
    arret: 0, arretDer: 0, tues: 0, victoire: 0, trans: null, fileT: 0, bossT: 0,
  };
  if (Q.has('pv')) S.h.pv = +Q.get('pv');
  if (Q.has('ombre')) { S.h.ombre = true; S.h.sang = 99; }
  echarpeInit(S.h); cam.x = S.h.x; cam.y = S.h.y;
  if (DEC.jour) { peintRue(DEC.jour, false); peintRue(DEC.ombre, true); }
  message('Vague 1 — les tofus arrivent', 2.4);
}
function message(t, d) { S.msgs.push({ t, d: d || 2, a: 0 }); if (S.msgs.length > 3) S.msgs.shift(); }

const VAGUES = [
  { t: 0, l: [['tofu', 7]] },
  { t: 14, l: [['tofu', 8], ['onigiri', 4]], m: 'Vague 2 — onigiris pressés' },
  { t: 28, l: [['parapluie', 2], ['tofu', 5], ['lanterne', 3]], m: 'Vague 3 — anneaux de lumière' },
  { t: 46, l: [['ombre', 2], ['brute', 1], ['tofu', 6], ['onigiri', 3]], m: 'Vague 4 — tirs d’ombre : passe en Ombre !' },
  { t: 64, l: [['lanterne', 3], ['parapluie', 1], ['ombre', 1], ['tofu', 7], ['brute', 1]], m: 'Vague 5' },
  { t: 84, l: [['cloche', 1], ['tofu', 5]], m: 'La Cloche du dimanche !' },
];
function apparait(type) {
  const T = TYPES[type], h = S.h, vw = W / 2 / Z + 40;
  let x, y; const cote = rnd();
  if (T.boss) { x = clamp(h.x + (h.x < MW / 2 ? 260 : -260), 120, MW - 120); y = (Y0 + Y1) / 2; }
  else if (cote < 0.5) { x = clamp(h.x + (rnd() < 0.5 ? -vw : vw) * R(0.9, 1.2), 30, MW - 30); y = R(Y0 + 30, Y1 - 10); }
  else { x = clamp(h.x + R(-vw, vw), 30, MW - 30); y = rnd() < 0.5 ? Y0 + 10 : Y1 - 5; }
  const s = type === 'tofu' ? R(0.75, 1.25) : type === 'cloche' ? 1 : R(0.92, 1.08);
  S.en.push({ type, T, x, y, z: T.vol ? 26 : 0, vz: 0, pv: T.pv * (type === 'tofu' ? s : 1), s, ph: R(0, TAU), cd: R(0.8, 1.6) * (T.cad || 1),
    vx: 0, vy: 0, kx: 0, ky: 0, flash: 0, teinte: type === 'tofu' ? (rnd() * TEINTES.length) | 0 : 0, flip: false, charge: 0, ang: R(0, TAU), naissance: 0 });
}

// ---------- tirs ennemis ----------
function tir(x, y, a, v, f) { if (S.balles.length < 420) S.balles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, f, age: 0 }); }
function tireEnnemi(e, dt) {
  const h = S.h, T = e.T, cx = e.x, cy = e.y - T.h * e.s * 0.5 - e.z, av = Math.atan2(h.y - 22 - cy, h.x - cx);
  e.cd -= dt; if (e.cd > 0) return;
  if (T.tir === 'vise') { for (let i = -1; i <= 1; i++) tir(cx, cy, av + i * 0.22, 105, 0); e.cd = T.cad * R(0.8, 1.2); }
  else if (T.tir === 'anneau') { const n = 14, o = R(0, TAU); for (let i = 0; i < n; i++) tir(cx, cy, o + i * TAU / n, 78, 0); e.cd = T.cad * R(0.85, 1.15); e.flash = 0.06; }
  else if (T.tir === 'spirale') { // rafale en spirale à deux bras (chartreuse : l'Ombre passe au travers)
    e.rafale = (e.rafale || 0) + 1; e.ang += 0.36; tir(cx, cy, e.ang, 86, 1); tir(cx, cy, e.ang + Math.PI, 86, 1);
    if (e.rafale >= 26) { e.rafale = 0; e.cd = T.cad; } else e.cd = 0.07;
  } else if (T.tir === 'boss') {
    e.cyc = (e.cyc || 0) + dt + 0.12; const ph = Math.floor(e.cyc / 5) % 3;
    if (ph === 0) { e.ang += 0.31; for (let k = 0; k < 3; k++) tir(cx, cy, e.ang + k * TAU / 3, 80, 1); e.cd = 0.11; }
    else if (ph === 1) { const n = 20, o = R(0, TAU); for (let i = 0; i < n; i++) tir(cx, cy, o + i * TAU / n, 70, i % 2); e.cd = 0.85; }
    else { for (let i = -2; i <= 2; i++) tir(cx, cy, av + i * 0.16, 120, 0); e.cd = 0.5; }
  }
}

// ---------- héros : commandes ----------
const IN = { mx: 0, my: 0, ax: 0, ay: 0, vise: false, frappe: false, roule: false, bascule: false, change: false };
function majHeros(dt) {
  const h = S.h; h.horloge += dt;
  if (h.mort) { h.mort += dt; return; }
  let mx = IN.mx, my = IN.my; const m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; }
  const vmax = HEROS[h.type].v;
  if (IN.roule && h.rollCd <= 0 && h.st !== 'roll') {
    h.st = 'roll'; h.roll = 0.32; h.rollCd = 0.55; h.rollA = m > 0.1 ? Math.atan2(my, mx) : h.visee; IN.roule = false;
  }
  IN.roule = false;
  if (IN.change) { IN.change = false; h.type = h.type === 'A' ? 'B' : 'A'; message(HEROS[h.type].nom, 1.4); }
  if (IN.bascule) {
    IN.bascule = false;
    if (!h.ombre && h.sang < 10) message('Pas assez de sang (10)', 1.2);
    else { if (!h.ombre) h.sang -= 10; h.ombre = !h.ombre; S.trans = { t: 0, x: h.x, y: h.y - 25, vers: h.ombre }; }
  }
  if (h.ombre) { h.sang -= 2 * dt; if (h.sang <= 0) { h.sang = 0; h.ombre = false; S.trans = { t: 0, x: h.x, y: h.y - 25, vers: false }; message('À sec : retour au Jour', 1.4); } }
  if (h.st === 'roll') {
    h.roll -= dt; h.vx = Math.cos(h.rollA) * 300; h.vy = Math.sin(h.rollA) * 300;
    if (h.roll <= 0) h.st = 'idle';
  } else {
    const ac = 1 - Math.pow(0.0001, dt); h.vx = lerp(h.vx, mx * vmax, ac); h.vy = lerp(h.vy, my * vmax, ac);
  }
  h.rollCd -= dt; h.inv -= dt; h.touche = Math.max(0, h.touche - dt);
  h.x = clamp(h.x + h.vx * dt, 20, MW - 20); h.y = clamp(h.y + h.vy * dt, Y0 + 30, Y1 - 4);
  const sp = Math.hypot(h.vx, h.vy); h.ph += sp * dt * 0.085;
  if (IN.vise) h.visee = Math.atan2(IN.ay, IN.ax); else if (sp > 20) h.visee = Math.atan2(h.vy, h.vx);
  if (h.st !== 'roll') choisitVue(h, h.visee);
  // frappe automatique dans la direction visée
  h.cd -= dt; h.atk = Math.max(0, h.atk - dt); h.lance -= dt;
  if (IN.vise && h.cd <= 0 && h.st !== 'roll') {
    if (h.type === 'A') { h.atk = 0.22; h.cd = 0.24; frappe(h, 52, 1.9, 1.3); if (h.lance <= 0) { h.lance = 0.5; lanceKunai(h); } }
    else { h.atk = 0.36; h.cd = 0.4; frappe(h, 74, 2.6, 3.2); }
  }
  const [nx, ny] = cou(h); echarpeMaj(h, nx, ny, dt);
}
function frappe(h, portee, arc, deg) {
  const cx = h.x, cy = h.y - 20, mul = h.ombre ? 1.5 : 1;
  S.fx.push({ k: 'arc', x: cx, y: cy, a: h.visee, r: portee, arc, t: 0, d: h.type === 'A' ? 0.13 : 0.2, sens: (S.t * 7 | 0) % 2 ? 1 : -1 });
  for (const e of S.en) {
    const dx = e.x - cx, dy = e.y - e.T.h * e.s * 0.4 - e.z - cy, d = Math.hypot(dx, dy), r = e.T.h * e.s * 0.4;
    if (d > portee + r) continue;
    let da = Math.atan2(dy, dx) - h.visee; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) > arc / 2 && d > r) continue;
    blesse(e, deg * mul, dx / (d || 1), dy / (d || 1));
  }
}
function lanceKunai(h) { S.tirs.push({ x: h.x, y: h.y - 24, vx: Math.cos(h.visee) * 420, vy: Math.sin(h.visee) * 420, a: h.visee, t: 0.55 }); }
function blesse(e, deg, nx, ny) {
  e.pv -= deg; e.flash = 0.09; const rk = e.T.boss ? 20 : e.type === 'brute' ? 60 : 170; e.kx += nx * rk; e.ky += ny * rk;
  giclee(e.x, e.y - e.T.h * e.s * 0.45 - e.z, 4, nx, ny, 90);
  if (e.pv <= 0) tue(e, nx, ny);
}
function tue(e, nx, ny) {
  e.mort = 1; S.tues++;
  const sp = SPR[e.type], cy = e.y - e.T.h * e.s * 0.5 - e.z;
  const kk = sp.w / sp.c.width * e.s / 1.25, set = sp.morceaux[(rnd() * 2) | 0], f = e.flip ? -1 : 1;
  for (const m of set) {
    const w = m.c.width * kk, hh = m.c.height * kk;
    S.gibs.push({ c: m.c, w, h: hh, x: e.x + m.ox * kk * f, y: e.y, z: -m.oy * kk + e.z, vx: nx * 70 + m.ox * kk * 4 * f + R(-50, 50), vy: ny * 50 + R(-40, 40),
      vz: R(70, 190), rot: 0, vr: R(-9, 9), f, vie: 0 });
  }
  giclee(e.x, cy, e.T.boss ? 60 : 22, nx, ny, 170);
  tache(e.x, e.y - 2, e.T.h * e.s * 0.5, false);
  for (let i = 0; i < e.T.gouttes; i++) S.gouttes.push({ x: e.x + R(-14, 14), y: e.y + R(-8, 8), t: 0 });
  if (S.t - S.arretDer > 0.18) { S.arret = e.T.boss ? 0.25 : 0.035; S.arretDer = S.t; }
  cam.sec = Math.min(6, cam.sec + (e.T.boss ? 6 : 1.6));
  if (e.T.boss) message('La Cloche sonne le glas… pour elle-même', 3);
}
function giclee(x, y, n, nx, ny, v) {
  for (let i = 0; i < n && S.parts.length < 360; i++) {
    const a = Math.atan2(ny, nx) + R(-0.9, 0.9), s = R(0.3, 1) * v;
    S.parts.push({ x, y: y + 20, z: 20, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: R(20, 140), r: R(1, 2.6) });
  }
}
function heroTouche(nx, ny) {
  const h = S.h; if (h.inv > 0 || h.st === 'roll' || h.mort) return;
  h.pv--; h.inv = 1.1; h.touche = 0.3; h.vx += nx * 220; h.vy += ny * 220; cam.sec = 5;
  giclee(h.x, h.y - 26, 10, nx, ny, 120);
  if (h.pv <= 0) meurt(h);
}
const MORTS = ['Kagé s’est fait tofuter.', 'Démonté façon puzzle.', 'Même le masque a eu peur.', 'Le tofu gagne cette fois.'];
function meurt(h) {
  h.mort = 0.001; h.st = 'mort'; const v = VUES[h.vue], f = h.flip ? -1 : 1;
  for (const n of ORDRE[v.id]) {
    const p = v.p[n]; if (!p || (n === 'masque')) continue;
    const tete = n === 'tete';
    S.gibs.push({ c: p.c, w: p.w, h: p.h, x: h.x + (p.tx - p.ax + p.w / 2) * f, y: h.y + 1, z: -p.ty + p.ay - p.h / 2, vx: R(-110, 110) + p.tx * f * 4, vy: R(-60, 60),
      vz: tete ? 330 : R(90, 200), rot: 0, vr: tete ? R(-14, 14) : R(-6, 6), f, vie: 0, heros: 1, tete });
  }
  giclee(h.x, h.y - 40, 50, 0, -1, 160); tache(h.x, h.y, 26, false);
  message(MORTS[(rnd() * MORTS.length) | 0] + (AUTO ? '' : '  Tape pour relancer.'), 99);
}

// ---------- mise à jour ----------
function maj(dt) {
  if (S.arret > 0) { S.arret -= dt; return; }
  S.t += dt; const h = S.h;
  if (Q.has('mort') && !h.mort && S.t >= +Q.get('mort')) { h.pv = 0; meurt(h); }
  majHeros(dt);
  // vagues
  const vSuiv = VAGUES[S.vague + 1];
  if (vSuiv && !h.mort && (S.t >= vSuiv.t || (S.en.length === 0 && S.file.length === 0 && S.t > 2 && S.vague >= 0))) {
    S.vague++; if (vSuiv.m) message(vSuiv.m, 2.4);
    for (const [ty, n] of vSuiv.l) for (let i = 0; i < n; i++) S.file.push(ty);
    S.file.sort(() => rnd() - 0.5); S.file.sort((a, b) => (TYPES[b].boss || 0) - (TYPES[a].boss || 0));
    if (S.t < vSuiv.t) S.t = vSuiv.t;
  }
  S.fileT -= dt; if (S.file.length && S.fileT <= 0) { apparait(S.file.shift()); S.fileT = 0.28; }
  const boss = S.en.find(e => e.T.boss);
  if (boss) { S.bossT -= dt; if (S.bossT <= 0 && S.en.length < 14) { apparait('tofu'); S.bossT = 3.2; } }
  if (!S.victoire && S.vague === VAGUES.length - 1 && !S.file.length && !S.en.length && !h.mort) { S.victoire = 0.001; message('Rue purifiée ! ' + S.tues + ' démons. ' + (AUTO ? '' : 'Tape pour rejouer.'), 99); }
  if (S.victoire) S.victoire += dt;
  // démons
  for (const e of S.en) {
    const T = e.T, dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
    e.naissance += dt; e.flash -= dt; e.ph += dt * (T.saut ? 7 : 9);
    let vx = 0, vy = 0;
    const loin = T.tir && !T.boss ? (T.vol ? 170 : 150) : 0;
    if (h.mort) { vx = -dx / d * 0.3; vy = -dy / d * 0.3; }
    else if (loin) { const s = d > loin + 20 ? 1 : d < loin - 30 ? -1 : 0; vx = dx / d * s - dy / d * 0.5; vy = dy / d * s + dx / d * 0.5; }
    else { vx = dx / d; vy = dy / d; }
    if (e.type === 'brute') {        // charge : se ramasse, tremble, fonce
      e.charge -= dt;
      if (e.charge < -2.4 && d < 260) e.charge = 0.9;
      if (e.charge > 0.5) { vx = vy = 0; e.cdx = dx / d; e.cdy = dy / d; }
      else if (e.charge > 0) { vx = e.cdx * 5; vy = e.cdy * 5; }
    }
    // séparation
    for (const o of S.en) if (o !== e) { const ox = e.x - o.x, oy = e.y - o.y, od = ox * ox + oy * oy, rr = (T.h * e.s + o.T.h * o.s) * 0.4; if (od < rr * rr && od > 0.01) { const q = 1 / Math.sqrt(od); vx += ox * q * 0.8; vy += oy * q * 0.8; } }
    let v = T.v; if (T.saut) { const s = Math.sin(e.ph); e.z = Math.max(0, s) * 9; v *= s > 0 ? 1.8 : 0.1; }
    if (T.vol) e.z = 24 + Math.sin(e.ph * 0.5) * 6;
    e.x += (vx * v + e.kx) * dt; e.y += (vy * v + e.ky) * dt; e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt);
    e.x = clamp(e.x, 15, MW - 15); e.y = clamp(e.y, Y0 + 15, Y1 - 2);
    if (Math.abs(dx) > 4) e.flip = dx > 0;
    if (T.tir && !h.mort && e.naissance > 0.8 && d < 420) tireEnnemi(e, dt);
    if (T.contact !== undefined || !T.tir) if (!h.mort && d < T.h * e.s * 0.32 + 9 && e.z < 12) heroTouche(dx / d, dy / d);
  }
  S.en = S.en.filter(e => !e.mort);
  // balles
  const hx = h.x, hy = h.y - 22;
  for (const b of S.balles) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.age += dt;
    const dx = b.x - hx, dy = b.y - hy;
    if (dx * dx + dy * dy < 81 && !(h.ombre && b.f === 1)) { if (h.inv <= 0 && h.st !== 'roll' && !h.mort) { heroTouche(-dx / 9, -dy / 9); b.mort = 1; } }
    if (b.x < -20 || b.x > MW + 20 || b.y < Y0 - 80 || b.y > Y1 + 40 || b.age > 9) b.mort = 1;
  }
  S.balles = S.balles.filter(b => !b.mort);
  // kunais lancés
  for (const k of S.tirs) {
    k.x += k.vx * dt; k.y += k.vy * dt; k.t -= dt;
    for (const e of S.en) { const dx = e.x - k.x, dy = e.y - e.T.h * e.s * 0.45 - e.z - k.y; if (dx * dx + dy * dy < (e.T.h * e.s * 0.4 + 4) ** 2) { blesse(e, (h.ombre ? 1.5 : 1) * 1, k.vx / 420, k.vy / 420); k.t = 0; break; } }
  }
  S.en = S.en.filter(e => !e.mort); S.tirs = S.tirs.filter(k => k.t > 0);
  // sang
  for (const d of S.gouttes) {
    d.t += dt; const dx = hx - d.x, dy = h.y - 10 - d.y, dd = Math.hypot(dx, dy);
    if (dd < 48 && !h.mort) { d.x += dx / dd * 260 * dt; d.y += dy / dd * 260 * dt; if (dd < 10) { d.pris = 1; h.sang = Math.min(99, h.sang + 1); } }
  }
  S.gouttes = S.gouttes.filter(d => !d.pris && d.t < 8);
  for (const p of S.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= 520 * dt; p.z += p.vz * dt; if (p.z <= 0) { p.mort = 1; if (rnd() < 0.35) tache(p.x, p.y, p.r * 1.6, true); } }
  S.parts = S.parts.filter(p => !p.mort);
  for (const m of S.gibs) {
    m.vie += dt; m.vz -= 560 * dt; m.z += m.vz * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.rot += m.vr * dt;
    if (m.z < 0) { m.z = 0; m.vz *= -0.35; m.vx *= 0.55; m.vy *= 0.55; m.vr *= 0.5; if (Math.abs(m.vz) < 30) m.vz = 0; }
    if (!m.heros && m.vie > 1.4) { tampon(m.c, m.x, m.y - 4, m.w, m.h, m.rot, 0.32); m.mort = 1; }
  }
  S.gibs = S.gibs.filter(m => !m.mort);
  for (const f of S.fx) f.t += dt; S.fx = S.fx.filter(f => f.t < f.d);
  for (const m of S.msgs) m.a += dt; S.msgs = S.msgs.filter(m => m.a < m.d);
  if (S.trans) { S.trans.t += dt; if (S.trans.t > 0.45) S.trans = null; }
  // caméra : suit le héros (léger regard vers la visée)
  const tx = h.x + Math.cos(h.visee) * 30, ty = h.y - 25 + Math.sin(h.visee) * 18, vw = W / 2 / Z, vh = H / 2 / Z;
  cam.x = lerp(cam.x, tx, 1 - Math.pow(0.004, dt)); cam.y = lerp(cam.y, ty, 1 - Math.pow(0.004, dt));
  cam.x = clamp(cam.x, vw, MW - vw); cam.y = clamp(cam.y, Math.min(vh, MH / 2), Math.max(MH - vh, MH / 2));
  cam.sec = Math.max(0, cam.sec - dt * 18);
  if ((h.mort > 3 || S.victoire > 4) && AUTO) nouvellePartie();
}

// ---------- rendu ----------
let GOUTTE, HALO;
function prepareDivers() {
  const s = Z * DPR;
  GOUTTE = mk(14 * s, 18 * s); let x = GOUTTE.getContext('2d'); x.scale(s, s);
  x.beginPath(); x.moveTo(7, 1); x.bezierCurveTo(9, 6, 13, 9, 13, 12); x.arc(7, 12, 6, 0, Math.PI); x.bezierCurveTo(1, 9, 5, 6, 7, 1); x.closePath();
  x.fillStyle = '#e3182a'; x.fill(); x.lineWidth = 1.4; x.strokeStyle = '#2a0306'; x.stroke(); x.fillStyle = 'rgba(255,220,220,0.85)'; x.beginPath(); x.ellipse(5, 11, 1.4, 2.2, 0.4, 0, TAU); x.fill();
  HALO = mk(80 * s, 80 * s); x = HALO.getContext('2d'); const gr = x.createRadialGradient(40 * s, 40 * s, 4 * s, 40 * s, 40 * s, 40 * s);
  gr.addColorStop(0, 'rgba(150,60,255,0.55)'); gr.addColorStop(1, 'rgba(150,60,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, HALO.width, HALO.height);
}
function dessineDemon(e) {
  const sp = SPR[e.type], q = e.s / 1.25, w = sp.w * q, hh = sp.h * q;
  let sx = 1, sy = 1, rot = 0, dx = 0;
  if (e.T.saut) { const s = Math.sin(e.ph); sy = s > 0 ? 1 + 0.12 * s : 1 - 0.16 * Math.min(1, -s * 2); }
  else if (e.type === 'onigiri') { rot = Math.sin(e.ph * 1.6) * 0.14; sy = 1 + Math.abs(Math.sin(e.ph * 1.6)) * 0.06; }
  else if (e.type === 'lanterne') { sx = 1 + Math.sin(e.ph * 2.2) * 0.07; rot = Math.sin(e.ph * 0.6) * 0.08; }
  else if (e.type === 'brute') { sy = 1 + Math.sin(e.ph * 0.7) * 0.025; if (e.charge > 0.5) dx = Math.sin(e.ph * 9) * 2.2; if (e.charge > 0 && e.charge <= 0.5) { sx = 1.1; sy = 0.92; } }
  else if (e.type === 'cloche') { rot = Math.sin(e.ph * 0.35) * 0.07; sy = 1 + Math.sin(e.ph * 0.7) * 0.03; }
  else { sy = 1 + Math.sin(e.ph * 0.8) * 0.04; rot = Math.sin(e.ph * 0.5) * 0.05; }
  if (e.naissance < 0.3) { const u = e.naissance / 0.3; sy *= u; sx *= 2 - u; }
  sx /= Math.sqrt(sy);
  g.save(); g.translate(e.x + dx, e.y - e.z); g.rotate(rot); g.scale(e.flip ? -sx : sx, sy);
  g.drawImage(sp.teintes[e.teinte] || sp.c, -w / 2, -hh, w, hh);
  if (e.flash > 0) { g.globalAlpha = 0.75; g.drawImage(sp.blanc, -w / 2, -hh, w, hh); g.globalAlpha = 1; }
  g.restore();
}
function dessineHeros(h) {
  if (h.mort) return;
  const v = VUES[h.vue], P = pose(h), dos = h.vue === 'AQ' || h.vue === 'AK';
  if (h.ombre) g.drawImage(HALO, h.x - 34, h.y - 62, 68, 68);
  if (h.type === 'A' && !dos) echarpeDessin(h);
  const cl = h.inv > 0 && ((h.inv * 16) | 0) % 2 === 0;
  if (cl) g.globalAlpha = 0.45;
  dessineRig(v, h.x, h.y, h.flip, P, h.touche > 0.2, h.ombre);
  g.globalAlpha = 1;
  if (h.type === 'A' && dos) echarpeDessin(h);
}
function rendu() {
  const h = S.h, sh = cam.sec, ox = W / 2 - cam.x * Z + (Math.random() - 0.5) * sh, oy = H / 2 - cam.y * Z + (Math.random() - 0.5) * sh;
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#1a1614'; g.fillRect(0, 0, W, H);
  g.setTransform(DPR * Z, 0, 0, DPR * Z, DPR * ox, DPR * oy);
  const vx0 = Math.max(0, -ox / Z), vy0 = Math.max(0, -oy / Z), vw = Math.min(MW - vx0, W / Z), vh = Math.min(MH - vy0, H / Z), s = DEC.s;
  const fond = (c) => g.drawImage(c, vx0 * s, vy0 * s, vw * s, vh * s, vx0, vy0, vw, vh);
  const tr = S.trans;
  if (tr) {
    fond(tr.vers ? DEC.jour : DEC.ombre);
    const r = Math.pow(tr.t / 0.45, 0.8) * 700;
    g.save(); g.beginPath(); g.arc(tr.x, tr.y, r, 0, TAU); g.clip(); fond(tr.vers ? DEC.ombre : DEC.jour); g.restore();
    g.beginPath(); g.arc(tr.x, tr.y, r, 0, TAU); g.lineWidth = 6; g.strokeStyle = tr.vers ? 'rgba(150,20,30,0.7)' : 'rgba(255,240,210,0.7)'; g.stroke();
  } else fond(h.ombre ? DEC.ombre : DEC.jour);
  // ombres portées + anneau du héros
  for (const e of S.en) { const w = e.T.h * e.s * 0.9; g.drawImage(BAL.ombre, e.x - w / 2, e.y - w / 4, w, w / 2); }
  if (!h.mort) {
    g.drawImage(BAL.ombre, h.x - 22, h.y - 11, 44, 22);
    g.beginPath(); g.ellipse(h.x, h.y, 17, 6.5, 0, 0, TAU); g.lineWidth = 1.4; g.strokeStyle = h.ombre ? 'rgba(190,120,255,0.85)' : 'rgba(255,150,90,0.85)'; g.stroke();
  }
  // gouttes de sang à ramasser
  for (const d of S.gouttes) { if (d.t > 6 && ((d.t * 8) | 0) % 2) continue; const b = Math.sin(d.t * 6) * 1.5; g.drawImage(GOUTTE, d.x - 4.5, d.y - 13 + b, 9, 11.5); }
  // entités triées en profondeur
  const L = [];
  for (const e of S.en) L.push([e.y, 0, e]);
  L.push([h.y, 1, h]);
  for (const m of S.gibs) L.push([m.y, 2, m]);
  L.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of L) {
    if (k === 0) dessineDemon(o);
    else if (k === 1) dessineHeros(o);
    else { g.save(); g.translate(o.x, o.y - o.z - 2); g.rotate(o.rot); g.scale(o.f, 1); g.drawImage(o.c, -o.w / 2, -o.h / 2, o.w, o.h); g.restore(); }
  }
  if (h.mort && h.type === 'A') { const t = S.gibs.find(m => m.tete); if (t) { echarpeMaj(h, t.x, t.y - t.z + 3, 1 / 60); echarpeDessin(h); } }
  // sang en vol (vectoriel)
  if (S.parts.length) {
    g.beginPath(); for (const p of S.parts) { g.moveTo(p.x + p.r, p.y - p.z); g.arc(p.x, p.y - p.z, p.r, 0, TAU); }
    g.fillStyle = '#b0101c'; g.fill();
  }
  // coups du héros : discrets, pâles, froids
  for (const f of S.fx) {
    const u = f.t / f.d, a0 = f.a - f.arc / 2, a1 = f.a + f.arc / 2, p = Math.min(1, u * 2.2);
    const deb = f.sens > 0 ? a0 : a1, fin = f.sens > 0 ? lerp(a0, a1, p) : lerp(a1, a0, p);
    g.beginPath(); g.arc(f.x, f.y, f.r * 0.85, Math.min(deb, fin), Math.max(deb, fin));
    g.lineWidth = 7 * (1 - u); g.strokeStyle = `rgba(225,238,255,${0.5 * (1 - u)})`; g.stroke();
    g.lineWidth = 2; g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; g.stroke();
  }
  g.lineWidth = 1.6; g.strokeStyle = 'rgba(220,235,255,0.6)'; g.beginPath();
  for (const k of S.tirs) { g.moveTo(k.x - k.vx * 0.035, k.y - k.vy * 0.035); g.lineTo(k.x, k.y); } g.stroke();
  // voile de l'Ombre sous les balles (les balles restent l'objet le plus lumineux)
  if (h.ombre || (tr && tr.vers)) { g.setTransform(DPR, 0, 0, DPR, 0, 0); g.globalAlpha = tr ? (tr.vers ? tr.t / 0.45 : 1 - tr.t / 0.45) : 1; g.drawImage(DEC.vignette, 0, 0, W, H); g.globalAlpha = 1; g.setTransform(DPR * Z, 0, 0, DPR * Z, DPR * ox, DPR * oy); }
  // balles ennemies : par-dessus tout
  for (const b of S.balles) { const B = BAL[b.f], t = B.t * (b.age < 0.12 ? b.age / 0.12 : 1); g.drawImage(B.c, b.x - t / 2, b.y - t / 2, t, t); }
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  hud();
}
const BOUTONS = [];
function hud() {
  const h = S.h;
  for (let i = 0; i < 5; i++) coeur(18 + i * 21, 18, i < h.pv);
  g.drawImage(GOUTTE, 12, 32, 12 * Z / Z, 15); g.font = '600 14px system-ui,sans-serif'; g.fillStyle = '#f2e6dc'; g.textBaseline = 'middle';
  g.fillText(Math.floor(h.sang), 28, 41);
  g.textAlign = 'right'; g.font = '12px system-ui,sans-serif'; g.fillStyle = 'rgba(242,230,220,0.8)';
  g.fillText(`vague ${Math.max(1, S.vague + 1)}/${VAGUES.length} · ${S.tues} démons`, W - 12, 14);
  if (PERF) g.fillText(`${(window.__perf || {}).moy || 0} ms/image (p95 ${(window.__perf || {}).p95 || 0})`, W - 12, 30);
  g.textAlign = 'left';
  // boutons au bord droit + changement de héros
  BOUTONS.length = 0;
  bouton('ombre', W - 34, H * 0.30, 22, h.ombre ? 'Jour' : 'Ombre', h.ombre ? '#3a1030' : '#2a1a14', h.sang >= 10 || h.ombre);
  bouton('roule', W - 34, H * 0.30 + 54, 22, 'Roule', '#1e2a2a', h.rollCd <= 0);
  bouton('heros', 30, 70, 18, h.type === 'A' ? '→B' : '→A', '#2a2420', true);
  // boss
  const b = S.en.find(e => e.T.boss);
  if (b) { const w = Math.min(320, W * 0.45); g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(W / 2 - w / 2, 10, w, 7); g.fillStyle = '#c9a24a'; g.fillRect(W / 2 - w / 2, 10, w * Math.max(0, b.pv / b.T.pv), 7); }
  // messages (haut, jamais sur le héros)
  g.textAlign = 'center'; g.font = '600 15px system-ui,sans-serif';
  S.msgs.forEach((m, i) => { const a = Math.min(1, m.a * 4, (m.d - m.a) * 2); g.globalAlpha = a; g.fillStyle = 'rgba(20,12,10,0.55)';
    const tw = g.measureText(m.t).width; g.fillRect(W / 2 - tw / 2 - 8, 30 + i * 24 - 10, tw + 16, 21); g.fillStyle = '#f6ece2'; g.fillText(m.t, W / 2, 30 + i * 24 + 1); });
  g.globalAlpha = 1;
  if (S.t < 7 && !AUTO) {
    g.globalAlpha = Math.min(1, (7 - S.t) / 1.5); g.font = '12px system-ui,sans-serif'; g.fillStyle = 'rgba(246,236,226,0.85)';
    g.fillText('pouce gauche : bouger · pouce droit : viser et frapper · PC : ZQSD/flèches + souris, Espace roulade, E Ombre, Tab héros', W / 2, H - 14); g.globalAlpha = 1;
  }
  g.textAlign = 'left';
  // manettes sous les pouces
  for (const t of Object.values(TOUCH)) {
    g.beginPath(); g.arc(t.ox, t.oy, 42, 0, TAU); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.25)'; g.stroke();
    const dx = t.x - t.ox, dy = t.y - t.oy, d = Math.hypot(dx, dy), k = d > 42 ? 42 / d : 1;
    g.beginPath(); g.arc(t.ox + dx * k, t.oy + dy * k, 17, 0, TAU); g.fillStyle = t.role === 'g' ? 'rgba(255,255,255,0.22)' : 'rgba(255,170,120,0.25)'; g.fill();
  }
}
function coeur(x, y, plein) {
  g.beginPath(); g.moveTo(x, y + 6); g.bezierCurveTo(x - 9, y - 1, x - 5, y - 9, x, y - 4); g.bezierCurveTo(x + 5, y - 9, x + 9, y - 1, x, y + 6);
  g.fillStyle = plein ? '#d8283a' : 'rgba(60,30,30,0.6)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#1c0a0a'; g.stroke();
}
function bouton(id, x, y, r, txt, fond, actif) {
  BOUTONS.push({ id, x, y, r: r + 8 });
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fond; g.globalAlpha = actif ? 0.8 : 0.35; g.fill();
  g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,235,220,0.5)'; g.stroke();
  g.fillStyle = '#f4e8dc'; g.font = '600 10px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x, y + 0.5); g.textAlign = 'left'; g.globalAlpha = 1;
}

// ---------- commandes ----------
const TOUCH = {}, TOUCHES = {}, SOURIS = { x: 0, y: 0, bas: false, vu: false };
function surBouton(x, y) { for (const b of BOUTONS) if (Math.hypot(x - b.x, y - b.y) < b.r) return b.id; return null; }
function actionBouton(id) { if (id === 'ombre') IN.bascule = true; else if (id === 'roule') IN.roule = true; else if (id === 'heros') IN.change = true; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  if (S && (S.h.mort > 1.2 || S.victoire > 1.5)) { nouvellePartie(); return; }
  const b = surBouton(e.clientX, e.clientY); if (b) { actionBouton(b); return; }
  if (e.pointerType === 'mouse') { SOURIS.bas = true; SOURIS.vu = true; SOURIS.x = e.clientX; SOURIS.y = e.clientY; return; }
  TOUCH[e.pointerId] = { role: e.clientX < W / 2 ? 'g' : 'd', ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  for (const t of Object.values(TOUCH)) if (t !== TOUCH[e.pointerId] && t.role === TOUCH[e.pointerId].role) delete TOUCH[Object.keys(TOUCH).find(k => TOUCH[k] === t)];
}, { passive: false });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { SOURIS.x = e.clientX; SOURIS.y = e.clientY; SOURIS.vu = true; } const t = TOUCH[e.pointerId]; if (t) { t.x = e.clientX; t.y = e.clientY; } });
const fin = e => { if (e.pointerType === 'mouse') SOURIS.bas = false; delete TOUCH[e.pointerId]; };
addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); TOUCHES[k] = true;
  if (k === ' ') { IN.roule = true; e.preventDefault(); } if (k === 'e' || k === 'shift') IN.bascule = true; if (k === 'tab' || k === 'h') { IN.change = true; e.preventDefault(); }
  if (k === 'r' || ((S.h.mort > 1.2 || S.victoire > 1.5) && k === 'enter')) nouvellePartie();
});
addEventListener('keyup', e => { TOUCHES[e.key.toLowerCase()] = false; });
addEventListener('contextmenu', e => e.preventDefault());
function lisCommandes() {
  if (AUTO) { robot(); return; }
  const k = TOUCHES; let mx = (k.d || k.arrowright ? 1 : 0) - (k.q || k.a || k.arrowleft ? 1 : 0), my = (k.s || k.arrowdown ? 1 : 0) - (k.z || k.w || k.arrowup ? 1 : 0);
  IN.vise = false;
  for (const t of Object.values(TOUCH)) {
    const dx = t.x - t.ox, dy = t.y - t.oy, d = Math.hypot(dx, dy);
    if (t.role === 'g') { const q = Math.min(1, d / 42) / (d || 1); mx = dx * q; my = dy * q; if (d < 6) mx = my = 0; }
    else if (d > 10) { IN.vise = true; IN.ax = dx; IN.ay = dy; }
  }
  if (!IN.vise && SOURIS.bas) { const h = S.h; IN.vise = true; IN.ax = SOURIS.x - ((h.x - cam.x) * Z + W / 2); IN.ay = SOURIS.y - ((h.y - 22 - cam.y) * Z + H / 2); }
  IN.mx = mx; IN.my = my;
}
// robot de démonstration (?auto=1)
function robot() {
  const h = S.h; let fx = 0, fy = 0, menace = 0, vert = 0;
  for (const b of S.balles) {
    if (h.ombre && b.f === 1) continue;
    const dx = h.x - b.x, dy = h.y - 22 - b.y, d = Math.hypot(dx, dy) || 1; if (d > 120) continue;
    if (b.f === 1 && d < 150) vert++;
    const app = (dx * b.vx + dy * b.vy) / d, w = (120 - d) / 120 * (app > 0 ? 2.2 : 0.4);
    const bv = Math.hypot(b.vx, b.vy) || 1, px = -b.vy / bv, py = b.vx / bv, sg = px * dx + py * dy > 0 ? 1 : -1;
    fx += (dx / d * 0.6 + px * sg) * w; fy += (dy / d * 0.6 + py * sg) * w;
    if (d < 22 && app > 0) menace++;
  }
  for (const b of S.balles) if (b.f === 1) { const d = Math.hypot(h.x - b.x, h.y - 22 - b.y); if (d < 150) vert++; }
  let cible = null, dc = 1e9;
  for (const e of S.en) { const d = Math.hypot(e.x - h.x, e.y - h.y); if (d < dc) { dc = d; cible = e; } }
  const voulu = h.type === 'A' ? 40 : 52;
  if (cible) {
    const dx = cible.x - h.x, dy = cible.y - h.y, d = dc || 1, prudent = cible.T.tir ? 1.4 : 1;
    const s = d > voulu * prudent ? 1 : d < voulu * 0.7 ? -1.2 : 0; fx += dx / d * s * 1.2; fy += dy / d * s * 1.2;
    IN.vise = d < (h.type === 'A' ? 200 : 110); IN.ax = dx; IN.ay = dy - cible.T.h * cible.s * 0.4 + 22;
  } else IN.vise = false;
  for (const e of S.en) { const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1; if (d < e.T.h * e.s * 0.5 + 16) { fx += dx / d * 1.5; fy += dy / d * 1.5; } }
  if (!cible || dc > 90) for (const d of S.gouttes) { const dx = d.x - h.x, dy = d.y - h.y, dd = Math.hypot(dx, dy) || 1; if (dd < 160) { fx += dx / dd * 0.5; fy += dy / dd * 0.5; } }
  fy += ((Y0 + Y1) / 2 - h.y) / 600; fx += (MW / 2 - h.x) / 3000;
  const m = Math.hypot(fx, fy); IN.mx = m > 0.15 ? fx / m : 0; IN.my = m > 0.15 ? fy / m : 0;
  if (menace && h.rollCd <= 0) IN.roule = true;
  if (!h.ombre && h.sang >= 22 && vert >= 6) IN.bascule = true;
  else if (h.ombre && vert === 0 && h.sang < 8) IN.bascule = true;
  if ((S.t > 38 && S.t < 39 && h.type === 'A') || (S.t > 56 && S.t < 57 && h.type === 'B')) IN.change = true;
}

// ---------- atelier (?atelier=1) : toutes les vues et poses côte à côte ----------
function atelier() {
  g.setTransform(DPR, 0, 0, DPR, 0, 0); g.fillStyle = '#7d776e'; g.fillRect(0, 0, W, H);
  const lignes = [['AF', 'A'], ['AP', 'A'], ['AQ', 'A'], ['AK', 'A'], ['BF', 'B'], ['BF', 'B', 1]];
  const cols = ['repos', 'course 1', 'course 2', 'coup', 'roulade', 'touché', 'miroir'];
  const cw = W / (cols.length + 0.6), lh = (H - 70) / (lignes.length + 1);
  g.font = '11px system-ui'; g.fillStyle = '#fff';
  cols.forEach((c, i) => g.fillText(c, cw * (i + 0.6) + 8, 12));
  lignes.forEach(([vid, ty, om], j) => {
    g.fillStyle = '#fff'; g.fillText(vid + (om ? ' ombre' : ''), 4, 24 + lh * (j + 0.6));
    cols.forEach((c, i) => {
      const h = { type: ty, vue: vid, flip: c === 'miroir', visee: 0.3, ph: c === 'course 2' ? 1.6 : 0.2, horloge: 0.7, vx: c.startsWith('course') ? 120 : 0, vy: 0,
                  atk: c === 'coup' ? (ty === 'A' ? 0.08 : 0.14) : 0, st: c === 'roulade' ? 'roll' : 'idle', roll: 0.22, rollA: 0, touche: c === 'touché' ? 0.28 : 0 };
      const P = pose(h);
      g.setTransform(DPR * Z, 0, 0, DPR * Z, DPR * (cw * (i + 0.6) + cw / 2), DPR * (24 + lh * (j + 1)));
      g.drawImage(BAL.ombre, -20, -8, 40, 16);
      dessineRig(VUES[vid], 0, 0, h.flip, P, c === 'touché' && false, !!om);
      g.setTransform(DPR, 0, 0, DPR, 0, 0);
    });
  });
  // démons
  const ty = Object.keys(TYPES); const dw = W / (ty.length + 1);
  ty.forEach((n, i) => { const sp = SPR[n]; if (!sp) return; g.setTransform(DPR * Z, 0, 0, DPR * Z, DPR * dw * (i + 1), DPR * (H - 6));
    const w = sp.w / 1.25, hh = sp.h / 1.25; g.drawImage(sp.c, -w / 2, -hh, w, hh); });
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
}

// ---------- démarrage ----------
function taille() {
  DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  Z = Math.min(H, W * 0.62) / 6 / HH; if (ATELIER) Z = (H - 70) / 7.6 / HH;
  prepareRigs(); prepareDemons(); prepareBalles(); prepareDivers(); prepareDecor();
}
let dernier = 0, acc = 0; const PF = [];
function image(now) {
  requestAnimationFrame(image);
  const t0 = performance.now(), dt = Math.min(0.05, (now - (dernier || now)) / 1000); dernier = now;
  if (ATELIER) { atelier(); window.__fini = true; return; }
  lisCommandes(); acc += dt; let n = 0;
  while (acc >= 1 / 60 && n++ < 4) { maj(1 / 60); acc -= 1 / 60; }
  rendu();
  PF.push(performance.now() - t0); if (PF.length > 300) PF.shift();
  if (PF.length % 30 === 0) { const s = PF.slice().sort((a, b) => a - b); window.__perf = { moy: +(s.reduce((a, b) => a + b, 0) / s.length).toFixed(2), p95: +s[(s.length * 0.95) | 0].toFixed(2), n: s.length }; }
  if (AUTO && S.t > 9 && (!PERF || PF.length >= 150)) window.__fini = true;
}
charge().then(() => {
  taille(); nouvellePartie();
  const tt = +(Q.get('tt') || 0); for (let i = 0; S.t < tt && i < 60 * 400; i++) { lisCommandes(); maj(1 / 60); }
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { taille(); }, 200); });
  requestAnimationFrame(image);
});
window.onerror = (m) => { document.title = 'ERR ' + m; };
