// ---------- personnages et objets de jeu (coordonnées écran 844x390) ----------
const OR = '255,200,90', VIO = '190,80,255';
function heros(mode, o = {}) { // origine aux pieds, ~58 de haut, regarde à droite, en course
  const J = mode === 'jour';
  const c1 = J ? '#f4ecd6' : '#46327a', c2 = J ? '#b9a67a' : '#2a1d4c', tr = J ? '#e9a520' : '#c44dff', sc = '#d22c1e', sc2 = '#8a1611', bt = J ? '#6d5a3a' : '#0b0714';
  if (!o.nosh) fl(circ(0, 1, 18, 5.5), 'rgba(0,0,0,0.5)');
  const shT = () => wash(-9, 0, 11, 0, [[0, J ? 'rgba(70,50,90,.5)' : 'rgba(0,0,0,.5)'], [0.55, 'rgba(0,0,0,0)'], [1, J ? 'rgba(255,255,255,.5)' : 'rgba(200,120,255,.35)']]);
  // écharpe au vent
  shape('M-2,-45 C-13,-52 -22,-41 -34,-47 C-43,-51 -50,-44 -60,-49 L-56,-41 C-48,-38 -42,-43 -34,-39 C-24,-34 -13,-41 -3,-39Z', sc, { lw: 1, shade: () => wash(0, -52, 0, -36, [[0, 'rgba(255,170,100,.55)'], [1, 'rgba(70,0,0,.55)']]) });
  shape('M-4,-42 C-12,-38 -20,-29 -30,-31 C-38,-33 -42,-25 -50,-27 L-45,-21 C-39,-20 -34,-26 -28,-24 C-18,-21 -10,-30 -3,-37Z', sc2, { lw: 0.9 });
  // jambe arrière
  shape(limb(-3, -22, 5.2, -11, -12, 4.2), c2, { lw: 1 }); shape(limb(-11, -12, 4, -19, -5, 3.2), c2, { lw: 1 });
  shape('M-18,-8 L-25,-4 L-26,0 L-16,-2Z', bt, { lw: 0.9 });
  // bras arrière
  shape(limb(-4, -40, 4.2, -12, -33, 3.6), c2, { lw: 1 }); shape(limb(-12, -33, 3.4, -16, -25, 3), c2, { lw: 1 });
  fl(limb(-14.5, -29, 3.5, -16, -25, 3.2), tr); sk(limb(-14.5, -29, 3.5, -16, -25, 3.2), 0.6);
  // torse
  shape('M-8,-42 C-9.5,-36 -7,-28 -6,-21 L5.5,-20 C8,-28 10.5,-35 8.5,-43 C4,-47.5 -4,-47 -8,-42Z', c1, { lw: 1.2, shade: shT });
  fl('M-6.6,-24.2 L5.9,-23.2 L5.4,-20 L-6,-21Z', tr); sk('M-6.6,-24.2 L5.9,-23.2', 0.6);
  sk('M-1,-45 L0,-25', 0.7, tr, 0.9); sk(circ(1, -36, 3.2), 1, tr); fl('M1,-39.2 A3.2,3.2 0 0 1 1,-32.8 A1.9,3.2 0 0 0 1,-39.2Z', tr);
  // jambe avant
  shape(limb(2, -21, 5.8, 10, -12, 4.7), c1, { lw: 1.1, shade: shT }); shape(limb(10, -12, 4.5, 8, -2.5, 3.5), c1, { lw: 1.1 });
  shape('M4.5,-5 L11.5,-5 L17,-0.5 L4.5,0.8Z', bt, { lw: 0.9 }); fl(limb(9.6, -9, 4.4, 8.6, -5, 3.9), tr, 0.9);
  // bras avant tendu
  shape(limb(6, -40, 4.8, 15, -36, 4), c1, { lw: 1.1, shade: shT }); shape(limb(15, -36, 3.9, 25, -38, 3.3), c1, { lw: 1.1 });
  fl(limb(19.5, -37, 4, 24, -38, 3.6), tr); sk(limb(19.5, -37, 4, 24, -38, 3.6), 0.6);
  shape(circ(27.3, -38.6, 3.1), c2, { lw: 0.9 });
  shape('M2,-45.5 C6,-47 11,-45 12,-41 C9,-40 5,-40.5 2,-42Z', tr, { lw: 0.8 });
  // tête : capuche et masque fendu
  shape('M-5.5,-50 C-6,-56 -1,-59 3,-58.6 C8,-58 10.5,-54 10,-49.5 C9.5,-45 6,-42.3 2,-42.5 C-2,-42.8 -5,-46 -5.5,-50Z', c2, { lw: 1.2 });
  shape('M0.5,-55 C5,-56.5 9.3,-53.5 9.3,-49.6 C9.3,-46 6.5,-43.6 3.5,-43.6 C1.3,-46 0,-50 0.5,-55Z', '#f7f0e2', { lw: 0.7 });
  fl('M5.2,-55.6 C8.2,-54.4 9.3,-51.6 9.3,-49.6 C9.3,-46.6 7.6,-44.6 5.6,-43.9 C4.6,-47 4.4,-51 5.2,-55.6Z', '#17111f');
  fl('M2.2,-50.6 L4.6,-50 L4.4,-49 L2,-49.4Z', '#e8961a'); fl('M6.2,-50 L8.5,-50.6 L8.6,-49.4 L6.3,-49Z', '#d06bff');
  shape('M-5,-52 C-9,-51 -11,-48 -13,-49 C-10,-46 -7,-46 -4.6,-47.5Z', c2, { lw: 0.8 });
}
function yokaiLanterne(o = {}) { // origine au sol, flotte
  fl(circ(0, 0, 13, 4), 'rgba(0,0,0,0.45)');
  glow(0, -26, 44, '255,120,40', 0.45);
  shape('M-3,-9 L3,-9 L1,-3 L0,2 L-1,-3Z', '#3a2a22', { lw: 0.8 });
  shape('M-9,-41 C-16,-36 -17,-19 -10,-12 L10,-12 C17,-19 16,-36 9,-41Z', '#e2452a', { lw: 1.3, shade: () => { blob(0, -22, 18, '255,225,120', 0.95); wash(-16, 0, 16, 0, [[0, 'rgba(60,0,20,.55)'], [0.4, 'rgba(0,0,0,0)'], [1, 'rgba(90,0,10,.35)']]); for (let y = -37; y < -12; y += 5) sk('M-17,' + y + ' Q0,' + (y + 3) + ' 17,' + y, 0.6, '#5b0f10', 0.7); } });
  shape(rrect(-9.5, -44, 19, 4, 1.5), '#241a1c', { lw: 0.9 }); shape(rrect(-10, -13, 20, 3.6, 1.5), '#241a1c', { lw: 0.9 });
  shape('M-8,-43 C-12,-50 -10,-54 -8,-56 C-8,-51 -6,-48 -4,-44Z', '#efe3c4', { lw: 0.8 }); shape('M8,-43 C12,-50 10,-54 8,-56 C8,-51 6,-48 4,-44Z', '#efe3c4', { lw: 0.8 });
  shape(circ(0, -31, 5.6, 4.6), '#fff3b0', { lw: 0.9 }); fl(circ(0.5, -31, 1.5, 4), '#1a0b10');
  shape('M-10,-21 L-6,-23 L-3,-20 L0,-23 L3,-20 L6,-23 L10,-21 C7,-15 -7,-15 -10,-21Z', '#22090c', { lw: 0.8 });
  shape('M-2,-18 C-3,-12 0,-8 3,-9 C5,-11 3,-15 2.5,-18Z', '#f0607a', { lw: 0.7 });
}
function oni(o = {}) { // petit démon cornu, origine aux pieds
  const sk1 = o.c || '#a3252c', skd = o.d || '#5c0f1c';
  fl(circ(0, 1, 16, 5), 'rgba(0,0,0,0.5)');
  const sh = () => wash(-16, 0, 16, 0, [[0, 'rgba(20,0,30,.6)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(255,170,120,.3)']]);
  shape(limb(-10, -29, 5.4, -19, -19, 4.6), skd, { lw: 1 }); shape(limb(-19, -19, 4.4, -22, -9, 4.8), skd, { lw: 1 });
  shape('M-12,-3 C-17,-17 -15,-32 -4,-36 C6,-38 15,-30 15,-18 C15,-10 12,-5 10,-2Z', sk1, { lw: 1.3, shade: sh });
  shape('M-11,-13 L12,-13 L10,-2 L5,-7 L1,0 L-4,-7 L-10,-1Z', '#2a2136', { lw: 1 });
  sk('M-11,-14 Q0,-10 12,-14', 2.2, '#d8c48e');
  shape(limb(12, -29, 5.6, 21, -20, 4.8), sk1, { lw: 1, shade: sh }); shape(limb(21, -20, 4.6, 25, -10, 5), sk1, { lw: 1 });
  [[-22, -5], [25, -6]].forEach(q => { for (let i = -1; i <= 1; i++) ink([[q[0] + i * 2.5, q[1] - 1], [q[0] + i * 4, q[1] + 6]], 2.2, '#efe3c4', 1, 2); });
  shape('M-10,-40 C-11,-48 -4,-51 2,-50.5 C8,-50 12,-45 11,-39 C10,-33 5,-31 0,-31.5 C-5,-32 -9,-35 -10,-40Z', sk1, { lw: 1.3, shade: sh });
  shape('M-7,-47 C-12,-53 -11,-59 -8,-62 C-8,-56 -5,-52 -2,-50Z', '#efe3c4', { lw: 0.9 }); shape('M8,-47 C13,-53 12,-59 9,-62 C9,-56 6,-52 3,-50Z', '#efe3c4', { lw: 0.9 });
  fl('M-9,-48 C-4,-45 4,-45 10,-48 C7,-52 -5,-53 -9,-48Z', '#1a1220');
  glow(-3.5, -41.5, 6, '255,220,80', 0.9); glow(5, -41.5, 6, '255,220,80', 0.9);
  fl('M-6.5,-43 L-1.5,-41.5 L-6,-40Z', '#ffe36a'); fl('M8,-43 L3,-41.5 L7.5,-40Z', '#ffe36a');
  fl('M-5,-36.5 Q0,-33.5 6,-36.5 Q0,-32 -5,-36.5Z', '#1a0508'); fl('M-4,-36.6 L-3,-33 L-2,-36Z', '#fff'); fl('M5,-36.6 L4,-33 L3,-36Z', '#fff');
}
// --- tirs ---
function tirClair(x, y, r = 5, a = 1) {
  X.save(); X.globalAlpha *= a; glow(x, y, r * 3.4, '255,196,90', 0.55);
  X.fillStyle = rg(x, y, r, [[0, '#ffffff'], [0.55, '#fff0b8'], [1, '#ffab3a']], x - r * 0.3, y - r * 0.3); X.fill(circ(x, y, r));
  sk(circ(x, y, r), 0.9, '#b85316', 0.9); X.restore();
}
function tirSombre(x, y, r = 5, ang = 0, a = 1) {
  X.save(); X.globalAlpha *= a; glow(x, y, r * 3.2, '170,50,255', 0.5); X.translate(x, y); X.rotate(ang);
  const p = P(`M${r * 1.9},0 C${r * 0.8},${-r * 1.05} ${-r * 0.9},${-r * 1.05} ${-r * 1.5},0 C${-r * 0.9},${r * 1.05} ${r * 0.8},${r * 1.05} ${r * 1.9},0Z`);
  X.fillStyle = rg(0, 0, r * 1.6, [[0, '#04020a'], [0.6, '#1c0a36'], [1, '#5a1c9a']]); X.fill(p); sk(p, 1.3, '#e773ff');
  fl(circ(-r * 0.2, -r * 0.3, r * 0.3, r * 0.2), '#f0a6ff', 0.85); X.restore();
}
function medaille(x, y, r, t = 0) { // 0 bronze 1 argent 2 or 3 jade
  const c = [['#e9a46a', '#8a4a1e'], ['#f1f4f8', '#7c8796'], ['#ffe27a', '#b9770f'], ['#9ff5cf', '#1e8a66']][t];
  glow(x, y, r * 2.4, t === 3 ? '120,255,200' : '255,215,110', 0.5);
  shape(star(x, y, 6, r, r * 0.84, 0.2), rg(x, y, r, [[0, '#fff'], [0.35, c[0]], [1, c[1]]], x - r * 0.35, y - r * 0.35), { lw: Math.max(0.7, r * 0.11) });
  sk(circ(x, y, r * 0.52), Math.max(0.6, r * 0.09), c[1]); fl(star(x, y, 4, r * 0.38, r * 0.14, 0.78), '#fff', 0.85);
}
function chaine(pts, w = 3, col = '#d9d2c0', a = 1) { // maillons le long d'une courbe
  const s = spline(pts, 10); let acc = 0, k = 0;
  for (let i = 1; i < s.length; i++) {
    const dx = s[i][0] - s[i - 1][0], dy = s[i][1] - s[i - 1][1]; acc += Math.hypot(dx, dy);
    if (acc >= w * 1.55) { acc = 0; k++; X.save(); X.globalAlpha *= a; X.translate(s[i][0], s[i][1]); X.rotate(Math.atan2(dy, dx));
      if (k % 2) { sk(circ(0, 0, w * 1.15, w * 0.62), w * 0.5, INK); sk(circ(0, 0, w * 1.15, w * 0.62), w * 0.28, col); }
      else { sk('M' + (-w * 1.1) + ',0 L' + (w * 1.1) + ',0', w * 0.75, INK); sk('M' + (-w * 1.1) + ',0 L' + (w * 1.1) + ',0', w * 0.42, col); }
      X.restore(); }
  }
}
function etincelles(x, y, n, r, col = '#fff2b0') { for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = rr(r * 0.3, r); ink([[x + Math.cos(a) * d * 0.4, y + Math.sin(a) * d * 0.4], [x + Math.cos(a) * d, y + Math.sin(a) * d]], rr(1, 2.2), col, 0.95, 2); } }

// --- interface ---
function manette(x, y, dx, dy, col = '255,255,255') {
  fl(circ(x, y, 46), 'rgba(10,8,20,0.28)'); sk(circ(x, y, 46), 2, rgba(col, 0.55)); sk(circ(x, y, 30), 1, rgba(col, 0.2));
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4; fl(poly([[x + Math.cos(a) * 41, y + Math.sin(a) * 41], [x + Math.cos(a + 0.09) * 35, y + Math.sin(a + 0.09) * 35], [x + Math.cos(a - 0.09) * 35, y + Math.sin(a - 0.09) * 35]]), rgba(col, 0.45)); }
  const an = Math.atan2(dy, dx); X.save(); X.strokeStyle = rgba(col, 0.9); X.lineWidth = 4; X.lineCap = 'round'; X.beginPath(); X.arc(x, y, 46, an - 0.5, an + 0.5); X.stroke(); X.restore();
  glow(x + dx, y + dy, 34, col, 0.35);
  X.fillStyle = rg(x + dx, y + dy, 22, [[0, rgba(col, 0.75)], [0.7, rgba(col, 0.38)], [1, rgba(col, 0.18)]], x + dx - 6, y + dy - 7); X.fill(circ(x + dx, y + dy, 22)); sk(circ(x + dx, y + dy, 22), 1.6, rgba(col, 0.9));
}
function soleil(x, y, r, col = '#ffd45a') { fl(circ(x, y, r * 0.5), col); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; fl(poly([[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a + 0.22) * r * 0.62, y + Math.sin(a + 0.22) * r * 0.62], [x + Math.cos(a - 0.22) * r * 0.62, y + Math.sin(a - 0.22) * r * 0.62]]), col); } }
function lune(x, y, r, col = '#d58bff') { const p = new Path2D(); p.arc(x, y, r, 0.6, TAU - 0.9); p.arc(x + r * 0.45, y - r * 0.12, r * 0.78, TAU - 1.3, 0.95, true); p.closePath(); fl(p, col); }
// bouton Jour/Ombre, proposition A : disque fendu soleil / lune
function boutonJO(x, y, r, mode) {
  const J = mode === 'jour';
  glow(x, y, r * 1.7, J ? OR : VIO, 0.5);
  fl(circ(x, y, r), '#120d1c');
  X.save(); X.clip(circ(x, y, r));
  const s = P(`M${x - r},${y - r} L${x + r * 0.15},${y - r} C${x - r * 0.5},${y - r * 0.3} ${x + r * 0.5},${y + r * 0.3} ${x - r * 0.15},${y + r} L${x - r},${y + r}Z`);
  X.fillStyle = J ? lg(x - r, y - r, x, y + r, [[0, '#fff0b0'], [1, '#e08a16']]) : '#4a3a20'; X.fill(s);
  X.fillStyle = J ? '#2a1846' : lg(x, y - r, x + r, y + r, [[0, '#b060ff'], [1, '#3a1470']]);
  X.fill(P(`M${x + r},${y - r} L${x + r * 0.15},${y - r} C${x - r * 0.5},${y - r * 0.3} ${x + r * 0.5},${y + r * 0.3} ${x - r * 0.15},${y + r} L${x + r},${y + r}Z`));
  X.restore();
  soleil(x - r * 0.45, y - r * 0.05, r * 0.36, J ? '#7a3d00' : '#8a7340'); lune(x + r * 0.42, y + r * 0.08, r * 0.33, J ? '#7d5fb0' : '#fff');
  sk(circ(x, y, r), 2.4, J ? '#ffe08a' : '#e09bff'); sk(circ(x, y, r + 4), 1, 'rgba(255,255,255,0.35)');
}
function boutonBombe(x, y, r, n) {
  glow(x, y, r * 1.6, '255,90,60', 0.35); fl(circ(x, y, r), 'rgba(20,10,16,0.75)'); sk(circ(x, y, r), 2, '#ff8a5c');
  // sceau de papier explosif
  at(x, y, r / 22, -0.25, () => { shape(rrect(-7, -12, 14, 24, 1.5), '#f3e6c4', { lw: 1 }); sk('M-3,-7 L3,-7 M0,-7 L0,6 M-4,0 Q0,-4 4,0 Q0,5 -4,0', 1.6, '#c3271c'); });
  fl(circ(x + r * 0.72, y - r * 0.72, r * 0.42), '#c3271c'); sk(circ(x + r * 0.72, y - r * 0.72, r * 0.42), 1, '#ffd9b0'); T(String(n), x + r * 0.72, y - r * 0.72 + r * 0.15, r * 0.56, '#fff', { al: 'center', w: 800 });
}
function vie(x, y, n, max) { // éclats de masque
  for (let i = 0; i < max; i++) {
    const px = x + i * 19, on = i < n; const p = P(`M${px},${y - 8} L${px + 7},${y - 3} L${px + 5},${y + 7} L${px - 5},${y + 7} L${px - 7},${y - 3}Z`);
    if (on) glow(px, y, 13, '255,80,60', 0.5);
    fl(p, on ? lg(px - 7, y - 8, px + 7, y + 8, [[0, '#ffb89a'], [0.45, '#f0452e'], [1, '#93150f']]) : 'rgba(30,20,30,0.7)'); sk(p, 1.2, on ? '#ffe2cf' : 'rgba(255,255,255,0.3)');
    if (on) fl(P(`M${px - 3},${y - 4} L${px + 1},${y - 6} L${px - 1},${y}Z`), '#fff', 0.7);
  }
}
function jauge(x, y, w, h, v, c1, c2, o = {}) {
  const p = P(`M${x},${y} L${x + w},${y} L${x + w - h * 1.1},${y + h} L${x - h * 0.0},${y + h}Z`);
  fl(p, 'rgba(12,8,20,0.8)');
  X.save(); X.clip(p); X.fillStyle = lg(x, 0, x + w, 0, [[0, c1], [1, c2]]); X.fillRect(x, y, w * v, h); X.fillStyle = 'rgba(255,255,255,0.35)'; X.fillRect(x, y, w * v, h * 0.35);
  if (o.seg) for (let i = 1; i < o.seg; i++) { X.fillStyle = 'rgba(0,0,0,0.75)'; X.fillRect(x + w * i / o.seg - 1, y, 2.2, h); } X.restore();
  sk(p, 1.2, o.bord || 'rgba(255,240,210,0.8)');
}
function portraitMasque(x, y, r, mode) {
  const J = mode === 'jour';
  fl(circ(x, y, r), '#17111f'); sk(circ(x, y, r), 2, J ? '#ffd772' : '#d58bff');
  X.save(); X.clip(circ(x, y, r - 1.5));
  const s = r / 17;
  at(x, y, s, 0, () => { fl('M-9,-13 C-13,0 -8,12 0,15 C8,12 13,0 9,-13 C4,-17 -4,-17 -9,-13Z', '#f7f0e2'); fl('M0,-16 C5,-17 8,-15 9,-13 C13,0 8,12 0,15Z', '#1b1426'); fl('M-7.5,-3 L-2,-1.5 L-2.5,1 L-7,0Z', '#e8961a'); fl('M7.5,-3 L2,-1.5 L2.5,1 L7,0Z', '#d06bff'); fl('M-14,10 Q0,22 14,10 L14,20 L-14,20Z', '#d22c1e'); });
  X.restore();
}
