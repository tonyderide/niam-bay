function parvis() {
  X.fillStyle = lg(0, 0, 0, 390, [[0, '#231c40'], [0.5, '#1a1533'], [1, '#0f0b20']]); X.fillRect(0, 0, 844, 390);
  seed = 31;
  for (let r = 0; r < 9; r++) for (let c = -1; c < 13; c++) { const x = c * 72 + (r % 2 ? 36 : 0), y = 48 + r * 40; fl(rrect(x + 1, y + 1, 70, 38, 3), `hsl(${252 + rr(-10, 10)},${22 + rr(0, 8)}%,${13 + rr(0, 6)}%)`); X.fillStyle = 'rgba(190,170,255,0.05)'; X.fillRect(x + 4, y + 2.5, 62, 1.6); }
  // marches du temple
  for (let i = 0; i < 4; i++) { X.fillStyle = lg(0, i * 12, 0, i * 12 + 12, [[0, '#3a3158'], [1, '#1c1730']]); X.fillRect(0, i * 12, 844, 12); }
  X.fillStyle = lg(0, 48, 0, 76, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); X.fillRect(0, 48, 844, 28);
  [[120, 0], [360, 0], [840, 0]].forEach(q => { shape(rrect(q[0] - 15, -6, 30, 66, 3), lg(q[0] - 15, 0, q[0] + 15, 0, [[0, '#5c1a2a'], [0.5, '#8a2432'], [1, '#3a0f20']]), { lw: 1.4 }); shape(rrect(q[0] - 19, 56, 38, 9, 2), '#2a2440', { lw: 1.1 }); });
  // grand sceau brisé au sol
  const sx = 470, sy = 222;
  X.save(); X.translate(sx, sy); X.scale(1, 0.6);
  glow(0, 0, 250, '170,60,255', 0.22);
  [205, 190, 140, 82].forEach((r, i) => sk(circ(0, 0, r), i === 0 ? 4 : 1.8, 'rgba(206,150,255,' + (0.5 - i * 0.06) + ')'));
  for (let i = 0; i < 36; i++) { const a = i * TAU / 36, r1 = 146, r2 = i % 3 ? 164 : 184; sk(`M${Math.cos(a) * r1},${Math.sin(a) * r1} L${Math.cos(a) * r2},${Math.sin(a) * r2}`, 2.4, 'rgba(206,150,255,0.4)'); }
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; sk(star(Math.cos(a) * 111, Math.sin(a) * 111, 4, 14, 6, a), 1.8, 'rgba(230,180,255,0.5)'); }
  X.restore();
  // fissure
  X.save(); X.globalCompositeOperation = 'lighter';
  const cr = [[250, 300], [330, 262], [372, 268], [440, 232], [500, 240], [560, 205], [640, 215], [720, 170]];
  ink(cr, 10, 'rgba(210,60,255,0.35)', 1); ink(cr, 3.4, '#ff9bf0', 0.95); ink([[372, 268], [392, 300], [380, 330]], 2.4, '#ff9bf0', 0.8); ink([[500, 240], [486, 198], [505, 170]], 2.4, '#ff9bf0', 0.8);
  X.restore();
  // lanternes de pierre à flamme bleue
  [[52, 108], [796, 112], [264, 340]].forEach(q => { glow(q[0], q[1] - 16, 60, '80,150,255', 0.5); at(q[0], q[1], 1, 0, () => { fl(circ(0, 2, 14, 5), 'rgba(0,0,0,0.5)'); shape('M-9,2 L-6,-8 L6,-8 L9,2Z', '#3d3a55', { lw: 1.1 }); shape(rrect(-7, -24, 14, 16, 2), '#4a4666', { lw: 1.1 }); fl(rrect(-4, -21, 8, 10, 1), '#bfe0ff'); shape('M-13,-24 L0,-36 L13,-24Z', '#34314c', { lw: 1.1 }); glow(0, -16, 12, '150,200,255', 0.9); }); });
  // feux follets
  seed = 77; for (let i = 0; i < 9; i++) { const x = rr(30, 420), y = rr(70, 350); glow(x, y, 16, '90,170,255', 0.55); shape(`M${x},${y - 9} C${x + 6},${y - 2} ${x + 5},${y + 5} ${x},${y + 6} C${x - 5},${y + 5} ${x - 4},${y - 1} ${x},${y - 9}Z`, '#d8f0ff', { lw: 0, }); }
  for (let i = 0; i < 12; i++) blob(rr(0, 844), rr(60, 390), rr(60, 130), '90,50,160', 0.1);
  X.fillStyle = rg(422, 195, 520, [[0.45, 'rgba(0,0,0,0)'], [1, 'rgba(4,0,14,0.7)']]); X.fillRect(0, 0, 844, 390);
}

function boss() { // « Le Porte-Lanternes », origine au sol, ~265 de haut
  const skin = lg(-90, 0, 90, 0, [[0, '#4a0f22'], [0.45, '#9a1c26'], [1, '#c2432c']]);
  const sh = () => { wash(-180, 0, 180, 0, [[0, 'rgba(14,0,30,.7)'], [0.45, 'rgba(0,0,0,0)'], [1, 'rgba(255,170,110,.3)']]); };
  // fumée
  for (let i = 0; i < 16; i++) blob(rr(-120, 120), rr(-40, 12), rr(30, 62), '16,6,28', 0.75);
  // crinière
  shape('M-40,-190 L-66,-204 L-50,-176 L-80,-170 L-54,-156 L-74,-136 L-40,-142 L0,-130 L40,-142 L74,-136 L54,-156 L80,-170 L50,-176 L66,-204 L40,-190 C20,-214 -20,-214 -40,-190Z', '#150b1c', { lw: 1.6 });
  // bras hauts (portent les lanternes)
  [-1, 1].forEach(s => { X.save(); X.scale(s, 1);
    shape(limb(72, -148, 21, 122, -164, 17), skin, { lw: 1.7, shade: sh }); shape(limb(122, -164, 16, 164, -150, 13), skin, { lw: 1.7, shade: sh });
    shape(circ(170, -148, 14), '#7a1420', { lw: 1.6 }); for (let i = 0; i < 3; i++) sk(`M${162 + i * 6},-158 v10`, 1.2, '#2a0510');
    fl(limb(140, -158, 15.5, 154, -153, 14), '#2a2136'); sk(limb(140, -158, 15.5, 154, -153, 14), 1.2); sk('M139,-172 L152,-166 M141,-144 L154,-140', 2, '#e8b040');
    X.restore(); });
  // bras bas (griffes au sol)
  [-1, 1].forEach(s => { X.save(); X.scale(s, 1);
    shape(limb(60, -112, 18, 100, -70, 15), '#6a1220', { lw: 1.7, shade: sh }); shape(limb(100, -70, 14, 116, -22, 12), '#6a1220', { lw: 1.7, shade: sh });
    shape('M102,-26 C96,-10 100,0 108,2 L132,2 C138,-8 134,-22 126,-28Z', '#7a1624', { lw: 1.6 });
    for (let i = 0; i < 4; i++) shape(`M${104 + i * 8},-2 L${102 + i * 9},14 L${110 + i * 8},0Z`, '#efe3c4', { lw: 0.9 });
    X.restore(); });
  // torse
  shape('M-64,-150 C-84,-118 -68,-80 -52,-50 L52,-50 C68,-80 84,-118 64,-150 C40,-170 -40,-170 -64,-150Z', skin, { lw: 2, shade: () => { sh(); blob(0, -104, 40, '255,150,60', 0.75); } });
  sk('M0,-148 L0,-70 M-40,-126 Q-20,-112 -3,-122 M40,-126 Q20,-112 3,-122 M-26,-92 Q-12,-86 -2,-90 M26,-92 Q12,-86 2,-90', 1.6, '#2a0510', 0.8);
  X.save(); X.globalCompositeOperation = 'lighter'; ink([[-6, -132], [4, -116], [-5, -104], [6, -90], [0, -76]], 4.5, '#ffd27a', 0.95); ink([[4, -116], [22, -108]], 3, '#ffd27a', 0.8); ink([[-5, -104], [-24, -98]], 3, '#ffd27a', 0.8); X.restore();
  // épaulières
  [-1, 1].forEach(s => { X.save(); X.scale(s, 1); shape('M46,-164 C58,-182 92,-180 98,-152 C84,-146 62,-148 46,-150Z', '#262036', { lw: 1.7, shade: () => wash(0, -180, 0, -146, [[0, 'rgba(160,150,220,.5)'], [1, 'rgba(0,0,0,0)']]) }); sk('M50,-152 C64,-150 82,-148 96,-153', 2.4, '#e8b040'); shape('M70,-176 L78,-196 L84,-174Z', '#efe3c4', { lw: 1 }); X.restore(); });
  // corde sacrée et papiers
  shape('M-58,-66 C-30,-52 30,-52 58,-66 L56,-50 C30,-38 -30,-38 -56,-50Z', '#d9c07a', { lw: 1.6, shade: () => { for (let x = -60; x < 60; x += 7) sk(`M${x},-70 l8,34`, 1.2, '#7a6030', 0.8); } });
  [-36, -12, 12, 36].forEach(x => shape(`M${x - 4},-44 l8,0 l-3,8 l6,0 l-4,9 l5,0 l-6,11 l-2,-9 l-4,0 l3,-9 l-5,0Z`, '#f6f0e0', { lw: 0.9 }));
  // tête
  shape('M-30,-200 C-33,-172 -24,-150 0,-142 C24,-150 33,-172 30,-200 C16,-214 -16,-214 -30,-200Z', lg(-30, 0, 30, 0, [[0, '#5a1022'], [0.5, '#b0222a'], [1, '#d2502e']]), { lw: 2, shade: () => wash(0, -214, 0, -142, [[0, 'rgba(0,0,0,.45)'], [0.4, 'rgba(0,0,0,0)']]) });
  [-1, 1].forEach(s => { X.save(); X.scale(s, 1);
    shape('M14,-204 C34,-222 46,-246 38,-272 C32,-250 22,-232 4,-214Z', lg(0, -272, 0, -204, [[0, '#3a2a22'], [0.35, '#efe3c4'], [1, '#c9b68c']]), { lw: 1.6 }); sk('M20,-214 L30,-206 M27,-226 L37,-220', 1.3, '#5a4630');
    shape('M5,-190 L27,-200 L25,-186 Z', '#1a0a14', { lw: 0.8 }); X.restore(); });
  glow(-15, -188, 22, '255,220,90', 0.95); glow(15, -188, 22, '210,90,255', 0.95);
  fl('M-25,-194 L-7,-187 L-23,-183Z', '#fff3a8'); fl('M25,-194 L7,-187 L23,-183Z', '#f0b6ff');
  shape('M-20,-170 C-10,-164 10,-164 20,-170 C16,-150 -16,-150 -20,-170Z', '#200408', { lw: 1.3, shade: () => blob(0, -156, 16, '255,160,50', 1) });
  [-15, -8, 8, 15].forEach((x, i) => shape(`M${x - 3},-168.5 L${x},${(i === 0 || i === 3) ? -154 : -159} L${x + 3},-168.5Z`, '#fff8e6', { lw: 0.7 }));
  shape('M-4,-180 L0,-172 L4,-180Z', '#5a1022', { lw: 0.8 });
  // lanternes géantes suspendues
  [-1, 1].forEach(s => { const lx = s * 172, c = s < 0 ? ['#fff6c0', '#ffb347', '#c2571a', '255,190,80'] : ['#f0b6ff', '#7a2bd0', '#2a0c56', '190,80,255'];
    chaine([[lx, -134], [lx + s * 3, -118], [lx, -104]], 3.2, '#b9b0a0');
    glow(lx, -72, 70, c[3], 0.6);
    shape(`M${lx - 15},-102 C${lx - 28},-92 ${lx - 28},-52 ${lx - 15},-42 L${lx + 15},-42 C${lx + 28},-52 ${lx + 28},-92 ${lx + 15},-102Z`, rg(lx, -72, 34, [[0, c[0]], [0.55, c[1]], [1, c[2]]]), { lw: 1.6, shade: () => { for (let y = -96; y < -44; y += 8) sk(`M${lx - 30},${y} Q${lx},${y + 4} ${lx + 30},${y}`, 0.9, 'rgba(40,10,10,0.55)'); } });
    shape(rrect(lx - 15, -107, 30, 6, 2), '#1c1420', { lw: 1 }); shape(rrect(lx - 15, -43, 30, 5, 2), '#1c1420', { lw: 1 });
    sk(star(lx, -72, 4, 9, 3.5, 0.78), 1.6, s < 0 ? '#7a3a00' : '#f6d8ff'); });
}

function scene2() {
  parvis();
  const bx = 598, by = 322, bs = 0.86, ox = bx, oy = by - 104 * bs;
  const hx = 214, hy = 262, hs = 1.3, cx = hx + 1 * hs, cy = hy - 33 * hs;
  at(bx, by, bs, 0, boss);
  // rideau : anneaux alternés clair / sombre
  const ah = Math.atan2(cy - oy, cx - ox);
  seed = 3;
  [78, 118, 160, 204, 250, 298, 348, 398, 450].forEach((r, i) => {
    const n = Math.round(r / 6.4), dark = i % 2 === 1, ph = i * 0.37;
    for (let k = 0; k < n; k++) { const a = ph + k * TAU / n, x = ox + Math.cos(a) * r, y = oy + Math.sin(a) * r * 0.9;
      if (x < -8 || x > 852 || y < 44 || y > 396) continue;
      let da = Math.atan2(Math.sin(a - ah), Math.cos(a - ah));
      if (!dark && Math.abs(da) < 0.085 && r > 300) continue; // la brèche où se glisse le héros
      const onBoss = Math.abs(x - bx) < 60 && y < by - 120 && y > by - 235;
      if (onBoss) continue;
      if (dark) { const thru = Math.hypot(x - cx, y - cy + 6) < 30; tirSombre(x, y, 4.3, a, thru ? 0.4 : 1); if (thru) sk(circ(x, y, 9), 1, 'rgba(230,170,255,0.7)'); }
      else tirClair(x, y, 4.4);
    } });
  // gros tirs des deux lanternes
  for (let k = 1; k < 8; k++) { const a = 2.55 + Math.sin(k * 0.9) * 0.2, r = k * 44; tirClair(bx - 172 * bs + Math.cos(a) * r, by - 72 * bs + Math.sin(a) * r, 8); }
  for (let k = 1; k < 6; k++) { const a = 1.2 + Math.sin(k * 0.9) * 0.22, r = k * 40; tirSombre(bx + 172 * bs + Math.cos(a) * r, by - 72 * bs + Math.sin(a) * r, 7.5, a); }
  // héros en Ombre, furie déclenchée
  glow(cx, cy, 70, VIO, 0.5);
  seed = 14; for (let i = 0; i < 9; i++) { const a = rr(0, TAU), d = rr(20, 44); ink([[cx + Math.cos(a) * d * 0.5, cy + Math.sin(a) * d * 0.5], [cx + Math.cos(a + 0.3) * d, cy + Math.sin(a + 0.3) * d - 8], [cx + Math.cos(a + 0.5) * d * 1.3, cy + Math.sin(a + 0.5) * d * 1.3 - 20]], 3.4, '#b05cff', 0.5, 2); }
  X.save(); X.globalAlpha = 0.18; at(hx - 30, hy + 10, hs, 0, () => heros('ombre', { nosh: 1 })); X.globalAlpha = 0.34; at(hx - 15, hy + 5, hs, 0, () => heros('ombre', { nosh: 1 })); X.restore();
  X.save(); X.strokeStyle = 'rgba(230,170,255,0.5)'; X.lineWidth = 1.2; X.setLineDash([4, 5]); X.beginPath(); X.arc(cx, cy, 26, 0, TAU); X.stroke(); X.restore();
  at(hx, hy, hs, 0, () => heros('ombre'));
  // chaîne-fouet qui frappe la griffe du boss (état opposé : dégâts doublés)
  const hd = [hx + 27.3 * hs, hy - 38.6 * hs], tx = bx - 112 * bs, ty = by - 18 * bs;
  X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = rgba(VIO, 0.22); X.fill(P(`M${hd[0]},${hd[1]} C${hd[0] + 80},${hd[1] - 90} ${tx - 40},${ty - 110} ${tx},${ty} C${tx - 70},${ty - 70} ${hd[0] + 90},${hd[1] - 46} ${hd[0]},${hd[1]}Z`)); X.restore();
  chaine([hd, [hd[0] + 50, hd[1] - 38], [hd[0] + 130, hd[1] - 46], [tx - 50, ty - 52], [tx, ty]], 2.7, '#f0d6ff');
  glow(tx, ty, 54, '240,200,255', 0.8); etincelles(tx, ty, 14, 40, '#fbe6ff'); fl(star(tx, ty, 6, 22, 6, 0.4), '#fff', 0.95);
  T('412', tx - 66, ty + 30, 19, '#fff', { f: TITRE, w: 700, st: 'italic', stroke: '#4a1080', sw: 4, al: 'center' });
  T('OPPOSÉ ×2', tx - 66, ty + 10, 10.5, '#ffe27a', { w: 800, st: 'italic', stroke: 'rgba(30,0,50,0.9)', sw: 3, al: 'center' });
  [[300, 246, 7, 2], [330, 250, 6, 2], [356, 258, 5, 1]].forEach(m => medaille(m[0], m[1], m[2], m[3]));
  glow(cx, cy, 10, '255,255,255', 0.9); fl(circ(cx, cy, 4.6), '#1c1512'); fl(circ(cx, cy, 3.8), '#ff3b2e'); fl(circ(cx, cy, 2), '#fff');
  // barre du boss
  X.fillStyle = lg(0, 0, 0, 46, [[0, 'rgba(6,2,14,0.75)'], [1, 'rgba(6,2,14,0)']]); X.fillRect(250, 0, 440, 46);
  T('LE PORTE-LANTERNES', 470, 17, 13, '#fff1cf', { f: TITRE, w: 700, al: 'center', ls: 2, sh: '#000' });
  jauge(292, 23, 360, 10, 0.58, '#ff5a3c', '#ffcf40', { seg: 3 });
  T('PHASE 2 / 3', 470, 44, 8.5, '#ffb0a0', { al: 'center', w: 700, ls: 1.5, sh: '#000' });
  fl(star(284, 28, 4, 8, 3, 0.78), '#ff5a3c'); fl(star(660, 28, 4, 8, 3, 0.78), '#ff5a3c');
  hud('ombre', { vie: 2, furie: 1, chaine: 57, med: 3, boss: 1, bombes: 1, ldx: 12, ldy: 14, rdx: 20, rdy: 2 });
  T('FURIE !', hx + 4, hy - 86, 14, '#ffe27a', { f: TITRE, w: 700, st: 'italic', stroke: 'rgba(40,0,70,0.9)', sw: 4, al: 'center' });
}
