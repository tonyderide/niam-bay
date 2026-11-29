'use strict';
/* Kagé — planche de style « illustré peint ». Moteur de dessin : formes à points (coins vifs ou courbes),
   ombre franche + contre-jour coloré par décalage de la forme, double passe d'encrage (silhouette épaisse, traits intérieurs fins). */
const TAU = Math.PI * 2;
let _s = 7; function seed(n) { _s = (n >>> 0) || 1 } function rnd() { _s ^= _s << 13; _s >>>= 0; _s ^= _s >>> 17; _s ^= _s << 5; _s >>>= 0; return _s / 4294967296 }
const rr = (a, b) => a + (b - a) * rnd();
function rgb(c) { if (Array.isArray(c)) return c; let h = c.replace('#', ''); if (h.length == 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)) }
function mix(a, b, t) { a = rgb(a); b = rgb(b); return a.map((v, i) => Math.round(v + (b[i] - v) * t)) }
const css = (c, al = 1) => { c = rgb(c); return al >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${al})` };
const gray = c => { c = rgb(c); const g = Math.round(c[0] * .3 + c[1] * .59 + c[2] * .11); return [g, g, g] };

/* Ambiance d'éclairage courante */
let S = null;
const AMB = {
  jour: { ink: '#1d1118', sh: '#3e1640', shK: .6, rim: '#ffc85a', rimK: .85, sdk: 1.5, L: [-.55, -.83], R: [.93, -.36], olw: 7, ilw: 2.2, far: .32, hi: '#fffbe8' },
  ombre: { ink: '#060208', sh: '#14040c', shK: .72, rim: '#ff2a1c', rimK: .9, sdk: 1.5, L: [.3, .95], R: [.93, -.36], olw: 7, ilw: 2.2, far: .42, hi: '#ff9a7a' },
};
let MODE = 'paint';
function setAmb(name, scale = 1) { S = Object.assign({}, AMB[name], { name }); S.olw *= scale; S.ilw *= scale; S.k = scale }

/* Tracé : points [x,y] courbes, [x,y,1] coins vifs (Catmull-Rom -> Bézier) */
function trace(c, p, closed = true) {
  const n = p.length; c.beginPath(); c.moveTo(p[0][0], p[0][1]);
  const N = closed ? n : n - 1;
  for (let i = 0; i < N; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], d = p[(i + 1) % n], e = p[(i + 2) % n];
    const t = 1 / 6;
    let c1 = b[2] || (!closed && i == 0) ? [b[0], b[1]] : [b[0] + (d[0] - a[0]) * t, b[1] + (d[1] - a[1]) * t];
    let c2 = d[2] || (!closed && i == n - 2) ? [d[0], d[1]] : [d[0] - (e[0] - b[0]) * t, d[1] - (e[1] - b[1]) * t];
    c.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], d[0], d[1]);
  }
  if (closed) c.closePath();
}
function bbox(p) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]) } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 } }

/* Une pièce peinte. base = couleur ; o.far = côté éloigné (assombri) ; o.cr = plis [[pts],largeur] ; o.dk = aplats d'ombre ajoutés ; o.lt = reflets */
function part(c, pts, base, o = {}) {
  if (MODE == 'sil') {
    if (o.nosil) return;
    trace(c, pts, !o.open); c.fillStyle = S.ink; c.strokeStyle = S.ink; c.lineJoin = 'round'; c.lineWidth = (o.olw || S.olw);
    if (!o.open) c.fill(); c.stroke(); return;
  }
  let b = rgb(base); if (o.far) b = mix(b, S.sh, S.far * (o.far === true ? 1 : o.far));
  const sh = o.shc ? rgb(o.shc) : mix(b, S.sh, o.shK ?? S.shK), rim = mix(b, o.rimc || S.rim, o.rimK ?? S.rimK);
  const bb = bbox(pts), w = Math.min(bb.w, bb.h);
  const sd = (o.sd ?? Math.max(1.5 * S.k, Math.min(20 * S.k, w * .32))) * (S.sdk || 1), rd = o.rd ?? Math.max(1.3 * S.k, Math.min(5 * S.k, w * .11));
  const L = o.L || S.L, R = o.R || S.R;
  c.save(); trace(c, pts, true); c.clip();
  if (!o.norim) { c.fillStyle = css(rim); c.fill() }
  c.translate(-R[0] * rd * (o.norim ? 0 : 1), -R[1] * rd * (o.norim ? 0 : 1)); trace(c, pts, true); c.fillStyle = css(sh); c.fill();
  c.translate(L[0] * sd, L[1] * sd); trace(c, pts, true); c.fillStyle = css(b); c.fill();
  c.setTransform(c.getTransform()); c.restore(); c.save(); trace(c, pts, true); c.clip();
  if (o.grad) { // dégradé peint léger le long de la pièce
    const g = c.createLinearGradient(bb.x0, bb.y0, bb.x1, bb.y1); g.addColorStop(0, css(o.grad[0], o.grad[2] ?? .25)); g.addColorStop(1, css(o.grad[1], o.grad[2] ?? .25)); c.fillStyle = g; c.fillRect(bb.x0 - 5, bb.y0 - 5, bb.w + 10, bb.h + 10)
  }
  if (o.paint !== false) { // touches peintes : lumière en haut, occlusion en bas, coups de brosse
    const g = c.createLinearGradient(bb.x0, bb.y0, bb.x0 + bb.w * .3, bb.y1); g.addColorStop(0, css(S.hi, .14)); g.addColorStop(.5, css(S.hi, 0)); g.addColorStop(1, css(S.sh, .3)); c.fillStyle = g; c.fillRect(bb.x0 - 5, bb.y0 - 5, bb.w + 10, bb.h + 10);
    const n = Math.min(10, Math.round(bb.w * bb.h / 300)); for (let i = 0; i < n; i++) { const px = bb.x0 + rnd() * bb.w, py = bb.y0 + rnd() * bb.h, l = rr(.2, .5) * Math.max(bb.w, bb.h); c.globalAlpha = .1; brush(c, [[px, py], [px + l * .5, py + l * .3 * rr(-1, 1)], [px + l, py + rr(-3, 3)]], rr(1.5, 4) * S.k * 1.4, css(rnd() < .5 ? sh : mix(b, S.hi, .4))) } c.globalAlpha = 1;
  }
  if (o.dk) for (const d of o.dk) { trace(c, d, true); c.fillStyle = css(sh); c.fill() }
  if (o.lt) for (const d of o.lt) { trace(c, d, true); c.fillStyle = css(mix(b, S.hi, .55)); c.fill() }
  if (o.rimx) for (const d of o.rimx) { trace(c, d, true); c.fillStyle = css(rim); c.fill() }
  if (o.cr) for (const e of o.cr) { const [q, wd, col] = typeof e[0][0] == 'number' ? [e] : e; brush(c, q, (wd || 1.6) * S.k, col ? css(col) : css(mix(sh, S.ink, .5))) }
  if (o.after) o.after(c, b, sh, rim);
  c.restore();
  trace(c, pts, !o.open); c.strokeStyle = S.ink; c.lineJoin = 'round'; c.lineWidth = o.ilw || S.ilw; c.stroke();
}

/* Trait de pinceau effilé le long d'une courbe */
function sample(p, n = 24) {
  // échantillonne la courbe ouverte Catmull-Rom
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    const m = Math.max(2, Math.round(n / (p.length - 1)));
    for (let j = 0; j < m; j++) {
      const t = j / m, t2 = t * t, t3 = t2 * t;
      const f = k => .5 * ((2 * b[k]) + (-a[k] + d[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (-a[k] + 3 * b[k] - 3 * d[k] + e[k]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(p[p.length - 1].slice(0, 2)); return out;
}
function ribbonPts(p, w0, w1, prof) {
  const s = sample(p, 40), L = [], R = [];
  for (let i = 0; i < s.length; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const t = i / (s.length - 1); let w = (w0 + (w1 - w0) * t) / 2; if (prof) w *= prof(t);
    L.push([s[i][0] - dy / l * w, s[i][1] + dx / l * w]); R.push([s[i][0] + dy / l * w, s[i][1] - dx / l * w]);
  }
  return { L, R, s };
}
function brush(c, p, w, col) {
  const { L, R } = ribbonPts(p, w, w, t => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), .7) + .05);
  c.beginPath(); c.moveTo(L[0][0], L[0][1]); for (const q of L) c.lineTo(q[0], q[1]); for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath(); c.fillStyle = col; c.fill();
}
/* polygone fermé d'un ruban (pour part) : coins vifs aux extrémités */
function ribbon(p, w0, w1, prof, endCut) {
  const { L, R } = ribbonPts(p, w0, w1, prof);
  const q = []; const st = 3;
  for (let i = 0; i < L.length; i += st) q.push(L[i]);
  q.push([...L[L.length - 1], 1]);
  if (endCut) { const a = L[L.length - 1], b = R[R.length - 1], s = sample(p, 40), e = s[s.length - 1], e2 = s[s.length - 4]; q.push([e[0] + (e2[0] - e[0]) * endCut, e[1] + (e2[1] - e[1]) * endCut, 1]) }
  q.push([...R[R.length - 1], 1]);
  for (let i = R.length - 1 - st; i > 0; i -= st) q.push(R[i]);
  q.push([...R[0], 1]); q[0] = [...L[0], 1];
  return q;
}
/* membre effilé de a à b ; bul = [[t, côté ±1, ampleur]] */
function limb(a, b, wa, wb, bul = [], capA = .5, capB = .5) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const P = (t, off) => [a[0] + dx * t + nx * off, a[1] + dy * t + ny * off];
  const L = [], Rr = [];
  L.push(P(0, wa)); for (const [t, sd, am] of bul.filter(x => x[1] > 0).sort((x, y) => x[0] - y[0])) L.push(P(t, wa + (wb - wa) * t + am));
  L.push(P(1, wb));
  Rr.push(P(1, -wb)); for (const [t, sd, am] of bul.filter(x => x[1] < 0).sort((x, y) => y[0] - x[0])) Rr.push(P(t, -(wa + (wb - wa) * t + am)));
  Rr.push(P(0, -wa));
  const capb = [b[0] + ux * wb * capB, b[1] + uy * wb * capB], capa = [a[0] - ux * wa * capA, a[1] - uy * wa * capA];
  return [...L, capb, ...Rr, capa];
}
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const off = (pts, dx, dy) => pts.map(p => [p[0] + dx, p[1] + dy, p[2]]);
const sc = (pts, k, cx = 0, cy = 0) => pts.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k, p[2]]);
const rot = (pts, a, cx = 0, cy = 0) => { const co = Math.cos(a), si = Math.sin(a); return pts.map(p => [cx + (p[0] - cx) * co - (p[1] - cy) * si, cy + (p[0] - cx) * si + (p[1] - cy) * co, p[2]]) };
const flipX = pts => pts.map(p => [-p[0], p[1], p[2]]);

/* Main : poing ou main ouverte, orientée selon ang (direction des doigts), k = taille */
function hand(c, x, y, ang, k, col, type = 'fist', o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(k, k * (o.mirror ? -1 : 1));
  const fo = Object.assign({ sd: 3 * k * S.k, rd: 1.2 * S.k }, o);
  if (type == 'fist') {
    // paume + doigts repliés + pouce
    part(c, [[-2, -7], [6, -9], [13, -8, 1], [16, -3], [15, 5, 1], [9, 8], [0, 7], [-3, 3]], col, fo);
    if (MODE == 'paint') { brush(c, [[9, -7], [11, 0], [10, 6]], 1.2, css(S.ink)); brush(c, [[13, -6], [14, 4]], .9, css(mix(col, S.ink, .6))) }
    part(c, [[2, -8], [10, -11], [15, -9, 1], [14, -6], [6, -5]], col, Object.assign({}, fo, { sd: 1.5 }));
  } else if (type == 'open') {
    part(c, [[-3, -6], [7, -8], [11, -5], [11, 5], [6, 8], [-3, 6]], col, fo);
    const fingers = o.fingers || [[-.5, 13], [-.15, 15], [.15, 14], [.45, 11]];
    fingers.forEach(([a, l], i) => {
      const bx = 10, by = -5 + i * 3.4, ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l;
      part(c, limb([bx, by], [ex, ey], 1.9, 1.4, [], .6, .9), col, Object.assign({}, fo, { sd: 1.2, rd: .7 }));
    });
    part(c, limb([3, -6], [12, -14], 2.3, 1.6, [], .5, .9), col, Object.assign({}, fo, { sd: 1.2, rd: .7 }));
  } else if (type == 'grip') { // tient un manche vertical (déjà dessiné)
    part(c, [[-3, -7], [8, -9], [13, -6, 1], [14, 4], [8, 8], [-2, 6]], col, fo);
    if (MODE == 'paint') for (let i = 0; i < 3; i++) brush(c, [[5, -6 + i * 4.5], [13, -5 + i * 4.5]], 1, css(S.ink));
  }
  c.restore();
}

/* lueur additive */
function glow(c, x, y, r, col, a = .6) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(col, a)); g.addColorStop(.4, css(col, a * .35)); g.addColorStop(1, css(col, 0));
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function shadowBlob(c, x, y, rx, ry, a = .45, col = '#000') {
  const g = c.createRadialGradient(x, y, 0, x, y, rx); g.addColorStop(0, css(col, a)); g.addColorStop(.7, css(col, a * .6)); g.addColorStop(1, css(col, 0));
  c.save(); c.translate(x, y); c.scale(1, ry / rx); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, rx, 0, TAU); c.fill(); c.restore();
}
/* dessine fn deux fois : silhouette épaisse puis peinture */
function figure(c, fn, aura) { MODE = 'sil'; c.save(); if (aura) { c.shadowColor = aura[0]; c.shadowBlur = aura[1] } fn(c); c.restore(); MODE = 'paint'; c.save(); fn(c); c.restore() }
/* grain peint sur une zone */
function grain(c, x, y, w, h, n, cols, a = .06, sz = 30) {
  c.save(); for (let i = 0; i < n; i++) { c.globalAlpha = a * rr(.4, 1); c.fillStyle = css(cols[Math.floor(rnd() * cols.length)]); const px = x + rnd() * w, py = y + rnd() * h, s = rr(.3, 1) * sz; c.beginPath(); c.ellipse(px, py, s, s * rr(.2, .5), rr(-.4, .4), 0, TAU); c.fill() } c.restore();
}
