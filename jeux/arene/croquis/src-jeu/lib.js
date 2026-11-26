// ---------- carnet de croquis : outils de dessin ----------
const cv = document.getElementById('c'), X = cv.getContext('2d');
const TAU = Math.PI * 2, INK = '#1c1512';
let seed = 11, LW = 1;
function R() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
function rr(a, b) { return a + (b - a) * R(); }
function P(d) { return typeof d === 'string' ? new Path2D(d) : d; }
function rgba(c, a) { return 'rgba(' + c + ',' + a + ')'; }

function spline(pts, k = 8) {
  const o = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t;
      o.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  o.push(pts[pts.length - 1]);
  return o;
}
// trait d'encre d'épaisseur variable (plein au milieu, délié aux bouts)
function ink(pts, w = 2, col = INK, a = 1, taper = 1) {
  const s = pts.length > 2 ? spline(pts, 8) : spline([pts[0], [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2], pts[1]], 8);
  const n = s.length, L = [], Rt = [];
  for (let i = 0; i < n; i++) {
    const p = s[i], q = s[Math.min(n - 1, i + 1)], o = s[Math.max(0, i - 1)];
    let dx = q[0] - o[0], dy = q[1] - o[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    const t = i / (n - 1);
    let k = taper ? Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * t)), 0.6) : 1;
    if (taper === 2) k = 1 - t * 0.85;
    if (taper === 3) k = 0.15 + t * 0.85;
    k *= 0.82 + 0.36 * R();
    const hw = w * k / 2;
    L.push([p[0] - dy * hw, p[1] + dx * hw]); Rt.push([p[0] + dy * hw, p[1] - dx * hw]);
  }
  X.save(); X.globalAlpha *= a; X.fillStyle = col; X.beginPath();
  X.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) X.lineTo(L[i][0], L[i][1]);
  for (let i = n - 1; i >= 0; i--) X.lineTo(Rt[i][0], Rt[i][1]);
  X.closePath(); X.fill(); X.restore();
}
// forme encrée : plein côté ombre, délié côté lumière
function shape(p, fill, o = {}) {
  p = P(p);
  const lw = (o.lw ?? 1.4) * LW, dx = o.dx ?? 0.7, dy = o.dy ?? 1.1, ic = o.ink || INK;
  X.save(); X.lineJoin = 'round'; X.lineCap = 'round';
  if (lw > 0) {
    X.save(); X.translate(dx * lw, dy * lw); X.fillStyle = ic; X.strokeStyle = ic; X.lineWidth = lw * 1.3; X.fill(p); X.stroke(p); X.restore();
    X.strokeStyle = ic; X.lineWidth = lw; X.stroke(p);
  }
  if (fill) { X.fillStyle = fill; X.fill(p); }
  if (o.shade) { X.save(); X.clip(p); o.shade(); X.restore(); }
  if (lw > 0) { X.globalAlpha *= 0.5; X.strokeStyle = ic; X.lineWidth = lw * 0.45; X.stroke(p); }
  X.restore(); return p;
}
function lg(x1, y1, x2, y2, stops) { const g = X.createLinearGradient(x1, y1, x2, y2); stops.forEach((s, i) => g.addColorStop(s[0], s[1])); return g; }
function rg(x, y, r, stops, x0, y0) { const g = X.createRadialGradient(x0 ?? x, y0 ?? y, 0, x, y, r); stops.forEach(s => g.addColorStop(s[0], s[1])); return g; }
function blob(x, y, r, c, a = 1, ry) { X.save(); X.translate(x, y); if (ry) X.scale(1, ry / r); X.fillStyle = rg(0, 0, r, [[0, rgba(c, a)], [1, rgba(c, 0)]]); X.beginPath(); X.arc(0, 0, r, 0, TAU); X.fill(); X.restore(); }
function glow(x, y, r, c, a = 0.6, ry) { X.save(); X.globalCompositeOperation = 'lighter'; blob(x, y, r, c, a, ry); X.restore(); }
function wash(x1, y1, x2, y2, stops) { X.fillStyle = lg(x1, y1, x2, y2, stops); X.fillRect(-4000, -4000, 8000, 8000); }
function circ(x, y, r, ry) { const p = new Path2D(); p.ellipse(x, y, r, ry ?? r, 0, 0, TAU); return p; }
function rrect(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
function poly(pts) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; }
function star(x, y, n, r1, r2, rot = 0) { const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r2 : r1; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return poly(pts); }
// membre : capsule effilée entre deux articulations
function limb(ax, ay, aw, bx, by, bw) {
  const an = Math.atan2(by - ay, bx - ax), p = new Path2D();
  p.arc(ax, ay, aw, an + Math.PI / 2, an - Math.PI / 2); p.arc(bx, by, bw, an - Math.PI / 2, an + Math.PI / 2); p.closePath(); return p;
}
function hatch(p, x, y, w, h, ang = -0.9, gap = 4, a = 0.25, col = INK, lw = 0.7) {
  X.save(); X.clip(P(p)); X.translate(x + w / 2, y + h / 2); X.rotate(ang); const d = Math.hypot(w, h) / 2;
  X.strokeStyle = col; X.globalAlpha *= a; X.lineWidth = lw; X.lineCap = 'round';
  for (let i = -d; i < d; i += gap) { X.beginPath(); X.moveTo(-d + rr(0, 6), i + rr(-0.8, 0.8)); X.lineTo(d - rr(0, 6), i + rr(-0.8, 0.8)); X.stroke(); }
  X.restore();
}
function sk(p, lw = 1, col = INK, a = 1) { X.save(); X.globalAlpha *= a; X.strokeStyle = col; X.lineWidth = lw; X.lineJoin = 'round'; X.lineCap = 'round'; X.stroke(P(p)); X.restore(); }
function fl(p, col, a = 1) { X.save(); X.globalAlpha *= a; X.fillStyle = col; X.fill(P(p)); X.restore(); }
function at(x, y, s, rot, f) { X.save(); X.translate(x, y); if (rot) X.rotate(rot); if (s !== 1) { if (Array.isArray(s)) X.scale(s[0], s[1]); else X.scale(s, s); } f(); X.restore(); }

// ---------- texte ----------
const HAND = '"Z003","URW Chancery L","C059",serif', UI = '"Fira Sans Condensed","Fira Sans","Ubuntu",sans-serif', TITRE = '"C059","P052","URW Bookman",serif';
function T(t, x, y, size = 12, col = '#fff', o = {}) {
  X.save(); X.font = (o.st || '') + ' ' + (o.w || 600) + ' ' + size + 'px ' + (o.f || UI); X.textAlign = o.al || 'left'; X.textBaseline = o.bl || 'alphabetic';
  if (o.ls) try { X.letterSpacing = o.ls + 'px'; } catch (e) { }
  if (o.rot) { X.translate(x, y); X.rotate(o.rot); x = 0; y = 0; }
  if (o.sh) { X.fillStyle = o.sh; X.fillText(t, x + (o.shd ?? 1), y + (o.shd ?? 1.5)); }
  if (o.stroke) { X.strokeStyle = o.stroke; X.lineWidth = o.sw || 3; X.lineJoin = 'round'; X.strokeText(t, x, y); }
  X.fillStyle = col; X.fillText(t, x, y); const w = X.measureText(t).width; X.restore(); return w;
}
// annotation manuscrite
function note(t, x, y, size = 21, o = {}) {
  const lines = String(t).split('\n');
  X.save(); X.translate(x, y); X.rotate(o.rot ?? -0.012);
  lines.forEach((l, i) => T(l, 0, i * size * 1.02, size, o.col || '#2a2019', { f: HAND, st: 'italic', w: o.w || 500, al: o.al }));
  X.restore();
}
function arrow(pts, col = '#2a2019', w = 2.1) {
  ink(pts, w, col, 0.9, 3);
  const n = pts.length, a = pts[n - 1], b = pts[n - 2], an = Math.atan2(a[1] - b[1], a[0] - b[0]);
  ink([[a[0] - Math.cos(an - 0.45) * 11, a[1] - Math.sin(an - 0.45) * 11], a], w * 1.1, col, 0.9, 3);
  ink([[a[0] - Math.cos(an + 0.45) * 11, a[1] - Math.sin(an + 0.45) * 11], a], w * 1.1, col, 0.9, 3);
}
function tag(l, x, y, r = 15, col = '#b3261e') { // pastille A / B / C
  shape(circ(x, y, r), col, { lw: 1.6 }); T(l, x, y + r * 0.42, r * 1.25, '#fff4dc', { f: TITRE, w: 700, al: 'center' });
}
function titre(t, sous) {
  T(t, 40, 46, 34, '#1c1512', { f: TITRE, w: 700, st: 'italic' });
  const w = (X.font = 'italic 700 34px ' + TITRE, X.measureText(t).width);
  ink([[38, 56], [40 + w * 0.5, 59], [46 + w, 54]], 3.4, '#b3261e', 0.9);
  if (sous) note(sous, 62 + w, 46, 22, { col: '#5a4a3c', rot: 0 });
}
function soustitre(t, x, y, w) { T(t, x, y, 21, '#1c1512', { f: TITRE, w: 700, st: 'italic' }); const ww = (X.font = 'italic 700 21px ' + TITRE, X.measureText(t).width); ink([[x - 2, y + 7], [x + ww * 0.6, y + 9], [x + ww + 6, y + 6]], 2.2, '#b3261e', 0.85); }

// ---------- papier ----------
function papier() {
  X.fillStyle = lg(0, 0, 1600, 1000, [[0, '#f1e6cd'], [0.5, '#ecdfc2'], [1, '#e3d3b2']]); X.fillRect(0, 0, 1600, 1000);
  for (let i = 0; i < 26; i++) blob(rr(0, 1600), rr(0, 1000), rr(120, 380), R() < 0.5 ? '255,248,228' : '196,170,128', rr(0.05, 0.14));
  X.save();
  for (let i = 0; i < 15000; i++) { X.fillStyle = R() < 0.5 ? 'rgba(90,66,40,' + rr(0.03, 0.1) + ')' : 'rgba(255,252,240,' + rr(0.05, 0.2) + ')'; X.fillRect(rr(0, 1600), rr(0, 1000), rr(0.6, 1.8), rr(0.6, 1.8)); }
  X.strokeStyle = 'rgba(110,84,52,0.07)'; X.lineWidth = 0.6;
  for (let i = 0; i < 500; i++) { const x = rr(0, 1600), y = rr(0, 1000), a = rr(0, TAU), l = rr(6, 26); X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + rr(-4, 4), y + Math.sin(a) * l * 0.5 + rr(-4, 4), x + Math.cos(a) * l, y + Math.sin(a) * l); X.stroke(); }
  X.restore();
  X.fillStyle = rg(800, 500, 1050, [[0.55, 'rgba(70,45,20,0)'], [1, 'rgba(70,45,20,0.26)']]); X.fillRect(0, 0, 1600, 1000);
}
// écran de téléphone 844x390 posé sur le papier
function ecran(x, y, s, f, W = 844, H = 390) {
  X.save(); X.translate(x, y); X.scale(s, s);
  X.save(); X.shadowColor = 'rgba(40,24,10,0.45)'; X.shadowBlur = 18; X.shadowOffsetX = 5; X.shadowOffsetY = 8; X.fillStyle = '#0e0c12'; X.fill(rrect(-9, -9, W + 18, H + 18, 22)); X.restore();
  shape(rrect(-9, -9, W + 18, H + 18, 22), '#15121a', { lw: 2 });
  X.save(); X.clip(rrect(0, 0, W, H, 14)); f(); X.restore();
  sk(rrect(0, 0, W, H, 14), 1.2, '#000', 0.8);
  sk(rrect(-6.5, -6.5, W + 13, H + 13, 20), 0.8, '#6d6478', 0.6);
  X.restore();
}
