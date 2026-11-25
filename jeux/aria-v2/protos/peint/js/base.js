'use strict';
// ───────── Outils communs : maths, hasard, tracé « contour épais + deux tons », entrées ─────────
const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
function RNG(s) {
  return function () {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const pick = (r, a) => a[(r() * a.length) | 0];

const OUT = '#1d0f3d';      // couleur de contour (aubergine, jamais noir pur)
let LX = 1;                 // côté éclairé (suit le retournement des personnages)
let FLASH = false;          // personnage « flashé » en blanc quand il est touché
const K = c => FLASH ? '#ffffff' : c;

let RS = 1, W = 844; const H = 390;   // échelle de rendu (px par unité), largeur logique
const ZM = 1.18;           // zoom du plan de jeu (personnages plus présents à l'écran)
let VW = W / ZM;
function mk(w, h, k) {
  k = k || 1; const c = document.createElement('canvas');
  c.width = Math.ceil(w * RS * k); c.height = Math.ceil(h * RS * k);
  const x = c.getContext('2d'); x.scale(RS * k, RS * k);
  return [c, x];
}
function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
}
function disque(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }

// Membre en ligne brisée : contour, ton d'ombre, ton de lumière décalé vers le soleil.
function poly(c, pts, w, col, hi, o) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  const path = (dx, dy) => { c.beginPath(); c.moveTo(pts[0] + dx, pts[1] + dy); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i] + dx, pts[i + 1] + dy); };
  path(0, 0); c.strokeStyle = OUT; c.lineWidth = w + o * 2; c.stroke();
  c.strokeStyle = K(col); c.lineWidth = w; c.stroke();
  if (hi && !FLASH) { path(LX * w * .16, -w * .16); c.strokeStyle = hi; c.lineWidth = w * .52; c.stroke(); }
}
// Forme pleine deux tons : pathFn trace le chemin (avec beginPath).
function blob(c, pathFn, col, sh, ow, dx, dy) {
  pathFn(c); c.fillStyle = K(sh); c.fill();
  if (!FLASH) { c.save(); c.clip(); c.translate(dx * LX, dy); pathFn(c); c.fillStyle = col; c.fill(); c.restore(); }
  if (ow) { pathFn(c); c.lineWidth = ow; c.strokeStyle = OUT; c.lineJoin = 'round'; c.stroke(); }
}
function contour(c, w) { c.lineWidth = w; c.strokeStyle = OUT; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }

// Cinématique inverse à deux os. dir = sens de pliure.
function ik(ax, ay, bx, by, l1, l2, dir) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  const m = l1 + l2 - .02;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; }
  if (d < .5) { d = .5; dx = 0; dy = .5; }
  const a = Math.atan2(dy, dx), o = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const ja = a + dir * o;
  return { jx: ax + Math.cos(ja) * l1, jy: ay + Math.sin(ja) * l1, ex: ax + dx, ey: ay + dy };
}

// ───────── Entrées : clavier + tactile (manette flottante à gauche, tir tenu + saut à droite) ─────────
const inp = { mx: 0, saut: false, sautP: false, tir: false };
const tact = { stick: null, droite: new Map(), sautAppui: 0 };
const touches = {};
function majClavier() {
  const g = touches.ArrowLeft || touches.KeyA || touches.KeyQ, d = touches.ArrowRight || touches.KeyD;
  if (!tact.stick) inp.mx = (d ? 1 : 0) - (g ? 1 : 0);
  inp.saut = !!(touches.Space || touches.ArrowUp || touches.KeyZ || touches.KeyW) || tact.sautTenu;
  inp.tir = !!(touches.KeyX || touches.KeyJ) || tact.droite.size > 0;
}
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyZ' || e.code === 'KeyW') inp.sautP = true;
  touches[e.code] = true; majClavier();
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
});
addEventListener('keyup', e => { touches[e.code] = false; majClavier(); });
const boutonSaut = () => ({ x: W - 66, y: H - 70, r: 40 });
function ptLogique(e) { const k = H / innerHeight; return [e.clientX * k, e.clientY * k]; }
addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const [x, y] = ptLogique(e);
  if (x < W * .45) { if (!tact.stick) tact.stick = { id: e.pointerId, ox: x, oy: y, x, y }; }
  else {
    const b = boutonSaut(), surSaut = Math.hypot(x - b.x, y - b.y) < b.r + 14;
    tact.droite.set(e.pointerId, { x, y, y0: y, t0: performance.now(), saut: surSaut, flick: false });
    if (surSaut) { inp.sautP = true; tact.sautTenu = true; tact.sautAppui = 1; }
  }
  majClavier(); e.preventDefault();
}, { passive: false });
addEventListener('pointermove', e => {
  const [x, y] = ptLogique(e);
  const s = tact.stick;
  if (s && s.id === e.pointerId) {
    s.x = x; s.y = y;
    const dx = x - s.ox;
    if (Math.abs(dx) > 46) s.ox = x - Math.sign(dx) * 46;    // la base suit le pouce
    const v = (x - s.ox) / 34;
    inp.mx = Math.abs(v) < .22 ? 0 : clamp(v * 1.2, -1, 1);
  }
  const d = tact.droite.get(e.pointerId);
  if (d) {
    d.x = x; d.y = y;
    if (!d.flick && !d.saut && d.y0 - y > 26) { d.flick = true; inp.sautP = true; tact.sautTenu = true; }  // glissé vers le haut = saut
  }
});
function finPointeur(e) {
  if (tact.stick && tact.stick.id === e.pointerId) { tact.stick = null; inp.mx = 0; }
  const d = tact.droite.get(e.pointerId);
  if (d) { tact.droite.delete(e.pointerId); if (d.saut || d.flick) tact.sautTenu = false; }
  majClavier();
}
addEventListener('pointerup', finPointeur); addEventListener('pointercancel', finPointeur);
addEventListener('contextmenu', e => e.preventDefault());
