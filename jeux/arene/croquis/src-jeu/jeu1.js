// ================= PLANCHE 1 : interface et combat =================
function cadreEtat(mode) { const c = mode === 'jour' ? OR : VIO; X.save(); X.globalCompositeOperation = 'lighter';
  X.fillStyle = lg(0, 0, 0, 40, [[0, rgba(c, 0.28)], [1, rgba(c, 0)]]); X.fillRect(0, 0, 844, 40); X.fillStyle = lg(0, 390, 0, 350, [[0, rgba(c, 0.28)], [1, rgba(c, 0)]]); X.fillRect(0, 350, 844, 40);
  X.fillStyle = lg(0, 0, 36, 0, [[0, rgba(c, 0.3)], [1, rgba(c, 0)]]); X.fillRect(0, 0, 36, 390); X.fillStyle = lg(844, 0, 808, 0, [[0, rgba(c, 0.3)], [1, rgba(c, 0)]]); X.fillRect(808, 0, 36, 390); X.restore(); }

function rue() {
  X.fillStyle = lg(0, 0, 0, 390, [[0, '#322b47'], [0.5, '#2a243c'], [1, '#1b1729']]); X.fillRect(0, 0, 844, 390);
  seed = 5;
  for (let r = 0; r < 17; r++) { const y = 62 + r * 20; for (let c = -1; c < 27; c++) { const x = c * 33 + (r % 2 ? 16 : 0) + rr(-1, 1), l = rr(0, 1), w = 31 + rr(-2, 1);
    fl(rrect(x, y, w, 18, 4), `hsl(${248 + rr(-14, 12)},${15 + rr(0, 9)}%,${19 + l * 9}%)`); X.fillStyle = 'rgba(255,255,255,0.05)'; X.fillRect(x + 3, y + 1.5, w - 6, 1.6); } }
  // flaques
  [[420, 310, 52, 13], [205, 150, 34, 9], [655, 215, 40, 10]].forEach(q => { fl(circ(q[0], q[1], q[2], q[3]), 'rgba(110,130,210,0.2)'); sk(circ(q[0], q[1], q[2], q[3]), 1, 'rgba(190,200,255,0.18)'); fl(circ(q[0] - 8, q[1] - 2, q[2] * 0.45, q[3] * 0.3), 'rgba(255,190,120,0.22)'); });
  // lumière des lanternes sur le sol
  for (let i = 0; i < 6; i++) glow(70 + i * 150, 104, 130, '255,130,50', 0.26, 62);
  // façades
  X.fillStyle = lg(0, 16, 0, 64, [[0, '#2a1d1c'], [1, '#46302a']]); X.fillRect(0, 14, 844, 50);
  for (let b = 0; b < 6; b++) { const x = b * 150 - 20;
    X.fillStyle = '#1b1213'; X.fillRect(x, 14, 5, 50);
    glow(x + 46, 42, 46, '255,170,70', 0.5);
    fl(rrect(x + 16, 26, 58, 30, 2), lg(0, 26, 0, 56, [[0, '#ffe2a0'], [1, '#f09a3c']])); sk('M' + (x + 16) + ',36 h58 M' + (x + 16) + ',46 h58 M' + (x + 30) + ',26 v30 M' + (x + 45) + ',26 v30 M' + (x + 60) + ',26 v30', 1.1, '#5b3320'); sk(rrect(x + 16, 26, 58, 30, 2), 2, '#2a1714');
    fl(rrect(x + 88, 22, 50, 42, 1), '#150e10');
    for (let k = 0; k < 3; k++) { fl(P(`M${x + 89 + k * 16.5},22 h15.5 v${24 + (k % 2) * 3} h-15.5Z`), b % 2 ? '#26356b' : '#7a1f24'); fl(circ(x + 96.5 + k * 16.5, 34, 3.6), 'rgba(245,235,210,0.85)'); fl(circ(x + 97.6 + k * 16.5, 33.4, 2.6), b % 2 ? '#26356b' : '#7a1f24'); }
  }
  X.fillStyle = lg(0, 0, 0, 22, [[0, '#12141f'], [1, '#262c44']]); X.fillRect(0, 0, 844, 20);
  for (let x = -4; x < 850; x += 13) { fl(circ(x, 20, 6.5), '#1b2032'); sk(P(`M${x - 6.5},20 A6.5,6.5 0 0 0 ${x + 6.5},20`), 1, '#4a5578', 0.9); sk('M' + x + ',2 v14', 0.8, '#0b0d16', 0.8); }
  X.fillStyle = lg(0, 64, 0, 92, [[0, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']]); X.fillRect(0, 64, 844, 28);
  // guirlande de lanternes
  const g = []; for (let i = 0; i <= 12; i++) g.push([i * 72 - 10, 72 + (i % 2 ? 9 : 0)]); ink(g, 1.2, '#0c0a10', 0.9, 0);
  for (let i = 0; i < 12; i++) { const x = i * 72 + 26, y = 86; glow(x, y, 26, '255,110,40', 0.6); shape(circ(x, y, 6.2, 7.6), rg(x, y, 8, [[0, '#ffe9a0'], [0.5, '#ff7a30'], [1, '#b3261e']]), { lw: 0.8 }); fl(rrect(x - 3, y - 9.5, 6, 2.2, 1), '#15101a'); fl(rrect(x - 3, y + 7, 6, 2, 1), '#15101a'); }
  // ombrelle de papier (étal)
  at(128, 142, 1, 0.2, () => { fl(circ(7, 9, 37, 30), 'rgba(0,0,0,0.4)'); shape(circ(0, 0, 36, 30), rg(0, 0, 38, [[0, '#f26a3c'], [0.7, '#c22a1e'], [1, '#7c1412']], -10, -10), { lw: 1.4 }); for (let i = 0; i < 14; i++) { const a = i * TAU / 14; sk('M0,0 L' + Math.cos(a) * 36 + ',' + Math.sin(a) * 30, 0.8, '#4a0d0c', 0.8); } sk(circ(0, 0, 20, 16.5), 0.8, '#ffd9a0', 0.5); shape(circ(0, 0, 3.4), '#2a1714', { lw: 0.8 }); });
  // caisses et tonneau
  shape(rrect(500, 78, 30, 26, 2), '#7a5a36', { lw: 1.2, shade: () => wash(500, 78, 530, 104, [[0, 'rgba(255,220,160,.3)'], [1, 'rgba(0,0,0,.45)']]) }); sk('M500,86 h30 M500,95 h30 M510,78 v26', 0.8, '#2f1f12', 0.8);
  shape(rrect(526, 92, 26, 24, 2), '#8a673e', { lw: 1.2, shade: () => wash(526, 92, 552, 116, [[0, 'rgba(255,220,160,.3)'], [1, 'rgba(0,0,0,.45)']]) }); sk('M526,104 h26 M539,92 v24', 0.8, '#2f1f12', 0.8);
  shape(circ(476, 100, 12), rg(476, 100, 12, [[0, '#9a7446'], [1, '#4d351e']], 472, 96), { lw: 1.2 }); sk(circ(476, 100, 7.5), 1, '#2f1f12', 0.8);
  // érable
  fl(circ(790, 118, 44, 16), 'rgba(0,0,0,0.35)');
  seed = 9; for (let i = 0; i < 16; i++) { const a = rr(0, TAU), d = rr(0, 26), x = 786 + Math.cos(a) * d * 1.3, y = 82 + Math.sin(a) * d * 0.8, r = rr(10, 17); shape(circ(x, y, r, r * 0.85), ['#c4391c', '#e2622a', '#a8241b', '#f08b3a'][i % 4], { lw: 0.9, shade: () => blob(x - r * 0.3, y - r * 0.4, r, '255,220,150', 0.5) }); }
  for (let i = 0; i < 46; i++) { const x = rr(560, 844), y = rr(96, 380) * 1; if (R() < 0.55 || x > 700) fl(star(x, y, 3, rr(2, 3.4), 1, rr(0, 6)), ['#c4391c', '#e2622a', '#f08b3a'][i % 3], 0.75); }
  // faille du portail (bord droit)
  glow(850, 232, 110, '190,60,255', 0.55, 150); for (let i = 0; i < 5; i++) ink([[846, 150 + i * 30], [826 - i % 2 * 10, 190 + i * 14], [838, 240 + i * 8], [846, 300 - i * 12]], 2.4, '#e58bff', 0.55);
  // toits du premier plan
  X.fillStyle = lg(0, 356, 0, 390, [[0, '#1a1e30'], [1, '#0c0e18']]); X.fillRect(0, 358, 844, 32);
  for (let x = -4; x < 850; x += 15) { fl(circ(x, 358, 7.5), '#1a1e30'); sk(P(`M${x - 7.5},358 A7.5,7.5 0 0 1 ${x + 7.5},358`), 1, '#56628c', 0.7); sk('M' + x + ',362 v28', 0.8, '#07080f', 0.8); }
  X.fillStyle = rg(422, 195, 520, [[0.5, 'rgba(0,0,0,0)'], [1, 'rgba(6,3,14,0.6)']]); X.fillRect(0, 0, 844, 390);
}

function hud(mode, o = {}) {
  const J = mode === 'jour';
  // bloc haut gauche
  X.fillStyle = lg(0, 0, 250, 0, [[0, 'rgba(8,5,14,0.88)'], [0.7, 'rgba(8,5,14,0.6)'], [1, 'rgba(8,5,14,0)']]); X.fillRect(0, 0, 290, 64);
  portraitMasque(31, 30, 20, mode);
  fl(rrect(14, 44, 34, 13, 6), '#c3271c'); sk(rrect(14, 44, 34, 13, 6), 1, '#ffe2cf'); T('Nv 7', 31, 54, 10, '#fff', { al: 'center', w: 700 });
  vie(68, 20, o.vie ?? 4, 5);
  jauge(60, 35, 150, 10, o.furie ?? 0.62, '#8a2be2', '#ffcf40', { bord: o.furie >= 1 ? '#fff3b0' : undefined });
  T(o.furie >= 1 ? 'FURIE PRÊTE' : 'FURIE', 60, 57, 9.5, o.furie >= 1 ? '#ffe27a' : 'rgba(255,240,210,0.85)', { w: 700, ls: 1.2 });
  if (o.furie >= 1) { glow(204, 40, 26, '255,210,80', 0.8); etincelles(206, 40, 7, 16); }
  // chaîne de médailles
  medaille(34, 86, 11, o.med ?? 2); T('×' + (o.chaine ?? 24), 50, 95, 25, '#ffe27a', { f: TITRE, w: 700, st: 'italic', stroke: 'rgba(30,10,0,0.85)', sw: 4 });
  T('CHAÎNE', 52, 107, 8.5, 'rgba(255,240,210,0.9)', { w: 700, ls: 1.5, sh: '#000' }); jauge(95, 101, 44, 5, 0.7, '#ffe27a', '#ff8a3c');
  // haut droit
  X.fillStyle = lg(844, 0, 620, 0, [[0, 'rgba(8,5,14,0.65)'], [1, 'rgba(8,5,14,0)']]); X.fillRect(620, 0, 224, 52);
  if (!o.boss) {
    fl(circ(800, 42, 31), 'rgba(14,10,24,0.82)'); X.save(); X.clip(circ(800, 42, 29)); sk('M770,42 h60 M792,12 v60 M770,58 h22 M808,26 h24 M808,26 v-14', 5, 'rgba(120,130,170,0.5)'); fl(circ(824, 47, 5), '#c44dff'); glow(824, 47, 12, VIO, 0.8); fl(circ(806, 30, 2.2), '#ff5a3c'); fl(circ(812, 40, 2.2), '#ff5a3c'); fl(circ(816, 52, 2.2), '#ff5a3c'); fl(star(797, 44, 3, 5, 2.4, -0.5), '#fff'); X.restore(); sk(circ(800, 42, 31), 1.6, 'rgba(255,240,210,0.75)');
    T('◆ Fermer le portail du vieux quartier', 834, 90, 10, '#fff1cf', { al: 'right', w: 600, sh: '#000' });
  }
  const px = o.boss ? 818 : 746; fl(circ(px, 22, 12), 'rgba(14,10,24,0.8)'); sk(circ(px, 22, 12), 1.3, 'rgba(255,240,210,0.75)'); X.fillStyle = '#fff1cf'; X.fillRect(px - 4.5, 16.5, 3, 11); X.fillRect(px + 1.5, 16.5, 3, 11);
  medaille(o.boss ? 722 : 652, 22, 6.5, 2); T('1 280', o.boss ? 734 : 664, 26.5, 13, '#fff1cf', { w: 700, sh: '#000' });
  // armes en bas au centre
  [[380, 'fouet'], [426, 'lancer']].forEach((q, i) => { const p = rrect(q[0], 346, 38, 38, 7); fl(p, 'rgba(12,8,20,0.78)'); sk(p, 1.4, i ? 'rgba(255,240,210,0.6)' : (J ? '#ffd772' : '#d58bff'));
    if (!i) { chaine([[388, 376], [392, 362], [404, 358], [408, 368], [400, 374]], 2.1, '#e6dcc4'); fl(star(399, 373, 4, 4.5, 1.6, 0.3), '#ffd772'); }
    else { shape(star(445, 365, 4, 12, 4, 0.5), lg(435, 355, 455, 375, [[0, '#f4f6fa'], [1, '#6c7a8c']]), { lw: 0.9 }); fl(circ(445, 365, 2.2), '#15101a'); T('12', 461, 381, 9.5, '#fff', { al: 'right', w: 700, sh: '#000' }); } });
  // manettes
  manette(o.lx ?? 112, o.ly ?? 296, o.ldx ?? 16, o.ldy ?? -9);
  manette(o.rx ?? 716, o.ry ?? 292, o.rdx ?? 19, o.rdy ?? -5, J ? '255,226,150' : '226,170,255');
  boutonJO(o.jx ?? 628, o.jy ?? 340, 27, mode);
  T(J ? 'JOUR' : 'OMBRE', o.jx ?? 628, (o.jy ?? 340) - 33, 9.5, J ? '#ffe27a' : '#e2aaff', { al: 'center', w: 700, ls: 1.2, sh: '#000' });
  boutonBombe(o.bx ?? 798, o.by ?? 214, 21, o.bombes ?? 2);
  cadreEtat(mode);
}

function scene1() {
  rue();
  const hx = 292, hy = 248, hs = 1.3, cx = hx + 1 * hs, cy = hy - 33 * hs;
  // ennemis
  seed = 21;
  const en = [[560, 170, 'l'], [690, 196, 'o'], [548, 316, 'l'], [452, 118, 'o']];
  // l'ennemi fouetté éclate en médailles
  const tx = 428, ty = 222;
  // tirs
  const B = [];
  for (let a = 0; a < 5; a++) for (let k = 1; k < 9; k++) { const an = a * TAU / 5 + k * 0.2 + 0.5, r = 20 + k * 27; B.push([560 + Math.cos(an) * r, 144 + Math.sin(an) * r, 0, 4.6, an]); }
  const ah = Math.atan2(cy - 170, cx - 690);
  for (let w = 0; w < 5; w++) for (let k = -2; k <= 2; k++) { const an = ah + k * 0.2, r = 46 + w * 76; B.push([690 + Math.cos(an) * r, 168 + Math.sin(an) * r, 1, 4.6, an]); }
  for (let k = 0; k < 18; k++) { const an = k * TAU / 18; B.push([548 + Math.cos(an) * 62, 290 + Math.sin(an) * 62, 1, 4, an]); }
  for (let k = 0; k < 26; k++) { const an = k * TAU / 26 + 0.1; B.push([548 + Math.cos(an) * 128, 290 + Math.sin(an) * 128, 0, 4.2, an]); }
  for (let k = 0; k < 7; k++) { const an = 2.3 + Math.sin(k * 0.8) * 0.12, r = 34 + k * 30; B.push([452 + Math.cos(an) * r, 96 + Math.sin(an) * r, 0, 6.2, an]); }
  // traces de mouvement du héros
  X.save(); X.globalAlpha = 0.16; at(hx - 34, hy + 9, hs, 0, () => heros('jour', { nosh: 1 })); X.globalAlpha = 0.3; at(hx - 17, hy + 5, hs, 0, () => heros('jour', { nosh: 1 })); X.restore();
  en.forEach(e => at(e[0], e[1], 1.12, 0, () => e[2] === 'l' ? yokaiLanterne() : oni()));
  // démon touché
  X.save(); X.globalAlpha = 0.55; at(tx + 6, ty + 26, 1.05, 0.25, () => oni({ c: '#ffd9a0', d: '#ffb070' })); X.restore();
  glow(tx, ty, 60, '255,230,150', 0.75); etincelles(tx, ty, 14, 44); fl(star(tx, ty, 6, 26, 7, 0.3), '#fffbe6', 0.95);
  // halo du héros (état Jour)
  glow(cx, cy, 58, OR, 0.42);
  X.save(); X.strokeStyle = 'rgba(255,225,140,0.5)'; X.lineWidth = 1.2; X.setLineDash([4, 5]); X.beginPath(); X.arc(cx, cy, 26, 0, TAU); X.stroke(); X.restore();
  at(hx, hy, hs, 0, () => heros('jour'));
  // chaîne-fouet
  const hd = [hx + 27.3 * hs, hy - 38.6 * hs];
  X.save(); X.globalCompositeOperation = 'lighter'; X.fillStyle = rgba(OR, 0.22); X.fill(P(`M${hd[0]},${hd[1]} C${hd[0] + 30},${hd[1] - 62} ${tx - 10},${ty - 70} ${tx + 6},${ty - 4} C${tx - 26},${ty - 36} ${hd[0] + 40},${hd[1] - 30} ${hd[0]},${hd[1]}Z`)); X.restore();
  chaine([hd, [hd[0] + 26, hd[1] - 22], [hd[0] + 62, hd[1] - 24], [tx - 14, ty - 22], [tx, ty]], 2.6, '#fff0c4');
  // lame lancée
  X.save(); X.globalCompositeOperation = 'lighter'; X.strokeStyle = 'rgba(200,220,255,0.35)'; X.lineWidth = 7; X.lineCap = 'round'; X.beginPath(); X.moveTo(350, 262); X.quadraticCurveTo(430, 262, 520, 238); X.stroke(); X.restore();
  at(528, 236, 1, 0.5, () => { shape(star(0, 0, 4, 11, 3.6, 0), lg(-10, -10, 10, 10, [[0, '#fff'], [1, '#7c8aa0']]), { lw: 0.9 }); fl(circ(0, 0, 2), '#15101a'); });
  // médailles aspirées
  [[418, 246, 5, 0], [398, 240, 6, 0], [378, 236, 7, 1], [358, 230, 8, 1], [336, 224, 9.5, 2]].forEach(m => medaille(m[0], m[1], m[2], m[3]));
  // tirs
  let fr = null;
  B.forEach(b => { if (b[0] < -10 || b[0] > 854 || b[1] < 24 || b[1] > 394) return; const d = Math.hypot(b[0] - cx, b[1] - cy);
    if (b[2] === 1 && d < 15) { const k = 15 / (d || 1); b[0] = cx + (b[0] - cx) * k; b[1] = cy + (b[1] - cy) * k; }
    if (b[2] === 1 && d < 30 && (!fr || d < fr[2])) fr = [b[0], b[1], d];
    if (b[2] === 0) { const thru = Math.abs(b[0] - hx) < 22 && b[1] > hy - 78 && b[1] < hy + 4; tirClair(b[0], b[1], b[3], thru ? 0.38 : 1); if (thru) sk(circ(b[0], b[1], b[3] + 5), 1, 'rgba(255,240,190,0.7)'); }
    else tirSombre(b[0], b[1], b[3], b[4]); });
  if (fr) { etincelles((fr[0] + cx) / 2, (fr[1] + cy) / 2, 8, 13, '#f3c8ff'); T('FRÔLÉ +12', cx - 4, cy - 62, 11, '#f3c8ff', { al: 'center', w: 800, st: 'italic', stroke: 'rgba(20,0,40,0.9)', sw: 3 }); }
  // zone de touche
  glow(cx, cy, 10, '255,255,255', 0.9); fl(circ(cx, cy, 4.6), '#1c1512'); fl(circ(cx, cy, 3.8), '#ff3b2e'); fl(circ(cx, cy, 2), '#fff');
  T('128', tx + 22, ty - 30, 17, '#fff', { f: TITRE, w: 700, st: 'italic', stroke: '#7a1410', sw: 4 });
  hud('jour', { vie: 4, furie: 0.62, chaine: 24 });
}
