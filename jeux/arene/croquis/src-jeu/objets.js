const ACIER = (a, b) => lg(a[0], a[1], b[0], b[1], [[0, '#f6f8fb'], [0.45, '#aab4c2'], [1, '#4f5a6a']]);
const ORM = (a, b) => lg(a[0], a[1], b[0], b[1], [[0, '#fff3b8'], [0.45, '#e9a520'], [1, '#8a5208']]);
const RAR = { commun: ['#8d8f96', 'commun'], rare: ['#2f6fd0', 'rare'], epique: ['#8a3fd6', 'épique'], legende: ['#d9920c', 'légendaire'], maudit: ['#b3261e', 'maudit'] };
function crayon(x, y, r) { X.save(); X.strokeStyle = 'rgba(70,110,170,0.22)'; X.lineWidth = 0.9; for (let i = 0; i < 2; i++) { X.beginPath(); X.ellipse(x + rr(-2, 2), y + rr(-2, 2), r + rr(-3, 3), r * rr(0.9, 1), rr(-0.2, 0.2), 0, TAU); X.stroke(); } X.beginPath(); X.moveTo(x - r - 8, y + rr(-2, 2)); X.lineTo(x + r + 8, y + rr(-2, 2)); X.moveTo(x + rr(-2, 2), y - r - 6); X.lineTo(x + rr(-2, 2), y + r + 6); X.stroke(); X.restore(); }
function along(pts, step, fn) { const s = spline(pts, 12); let tot = 0; for (let i = 1; i < s.length; i++) tot += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
  let acc = 0, d = 0, k = 0; for (let i = 1; i < s.length; i++) { const dx = s[i][0] - s[i - 1][0], dy = s[i][1] - s[i - 1][1], l = Math.hypot(dx, dy); acc += l; d += l; if (acc >= step) { acc = 0; X.save(); X.translate(s[i][0], s[i][1]); X.rotate(Math.atan2(dy, dx)); fn(k++, d / tot); X.restore(); } } }
function rarete(k, x, y) { const r = RAR[k]; shape(poly([[x, y - 6], [x + 6, y], [x, y + 6], [x - 6, y]]), r[0], { lw: 1 }); T(r[1], x + 11, y + 4.5, 12.5, r[0], { w: 700, ls: 0.6 }); }
function nom(t, x, y, s = 17) { T(t, x, y, s, '#1c1512', { f: TITRE, w: 700, st: 'italic', al: 'center' }); }
function poignee(c1, c2, c3) { shape(rrect(-42, -6, 42, 12, 4), c1, { lw: 1.5, shade: () => { wash(0, -6, 0, 6, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(0,0,0,.45)']]); for (let x = -40; x < 0; x += 6) sk(`M${x},-7 l5,14`, 1.3, c3 || 'rgba(0,0,0,0.5)'); } }); shape(circ(-46, 0, 6.5), c2, { lw: 1.4, shade: () => blob(-48, -2, 6, '255,255,255', 0.6) }); fl(circ(-46, 0, 2.2), '#1c1512'); shape(rrect(-3, -8, 7, 16, 2.5), c2, { lw: 1.4 }); }
const CH = [[-66, 52], [-40, 8], [6, -48], [62, -62], [98, -26], [84, 26], [36, 48], [-6, 26], [2, -12], [36, -20], [58, 2]];
const TIP = [58, 2, Math.atan2(22, 22)];
function fouet(i) {
  const tip = f => at(TIP[0], TIP[1], 1, TIP[2], f), hand = (a, b, c) => at(-66, 52, 1, -Math.PI / 4, () => poignee(a, b, c));
  if (i === 0) { // Chaîne du Veilleur
    blob(10, 0, 110, '120,140,170', 0.22); chaine(CH, 5, '#d5dae2'); hand('#5a3a2a', '#aab4c2');
    tip(() => { shape('M0,-5 L12,-5 C26,-8 34,4 26,14 C22,19 14,18 13,12 C18,13 22,8 18,4 C14,1 8,5 0,5Z', ACIER([0, -8], [30, 16]), { lw: 1.5 }); });
  } else if (i === 1) { // Fouet-Lanterne
    blob(40, 0, 110, '255,150,50', 0.3); chaine(CH, 5, '#e2a050'); hand('#7a1f24', '#e9a520', 'rgba(255,220,150,0.6)');
    tip(() => { blob(20, 0, 44, '255,190,60', 0.75); shape('M4,-4 L10,-11 L30,-11 L36,-4 L36,4 L30,11 L10,11 L4,4Z', rg(20, 0, 20, [[0, '#fffbe0'], [0.5, '#ffb030'], [1, '#c2441a']]), { lw: 1.5 }); sk('M10,-11 v22 M20,-11 v22 M30,-11 v22', 1.6, '#3a1a10'); shape('M36,-3 L44,0 L36,3Z', '#3a1a10', { lw: 1 });
      [[26, -16, -0.5], [14, -19, -0.2], [34, -22, -0.9]].forEach(q => shape(`M${q[0]},${q[1]} c6,-6 2,-12 8,-18 c2,8 8,10 2,20 c-3,3 -8,2 -10,-2Z`, '#ff8a2a', { lw: 0.9 })); });
  } else if (i === 2) { // Vertèbres d'Oni
    blob(10, 0, 110, '170,40,50', 0.22);
    ink(CH, 3, '#3a2030', 1, 0);
    along(CH, 15, (k, t) => { const s = 1.25 - t * 0.55; X.scale(s, s); shape('M-5,-4 L3,-6.5 L7,-2 L7,2 L3,6.5 L-5,4 L-3,0Z', '#efe3c4', { lw: 1.2, shade: () => wash(0, -6, 0, 6, [[0, 'rgba(255,255,255,.4)'], [1, 'rgba(110,70,40,.55)']]) }); shape('M0,-6 L2,-11 L4,-6Z', '#efe3c4', { lw: 0.8 }); shape('M0,6 L2,11 L4,6Z', '#d8c9a4', { lw: 0.8 }); });
    hand('#2a2136', '#a3252c', 'rgba(220,80,80,0.7)');
    tip(() => shape('M0,-5 C14,-10 30,-6 40,8 C28,2 16,4 0,5Z', lg(0, -8, 30, 8, [[0, '#fff8e6'], [1, '#b9a67a']]), { lw: 1.5 }));
  } else if (i === 3) { // Fil de Lune
    blob(20, -5, 110, '255,230,150', 0.4); ink(CH, 3.6, '#4a5a78', 1, 0); ink(CH, 1.6, '#f4f8ff', 1, 0);
    along(CH, 34, () => { shape(circ(0, 0, 3.6), '#fff6c8', { lw: 1 }); });
    hand('#f4ecd6', '#e9a520', 'rgba(180,140,40,0.7)');
    tip(() => { const p = new Path2D(); p.arc(18, 0, 20, -2.3, 2.3); p.arc(8, 0, 17, 1.9, -1.9, true); p.closePath(); shape(p, lg(0, -20, 40, 20, [[0, '#ffffff'], [0.5, '#ffe9a0'], [1, '#c98a1a']]), { lw: 1.5 }); });
  } else if (i === 4) { // Ronce d'Encre
    blob(10, 0, 110, '150,70,220', 0.28); ink(CH, 9, '#120a1e', 1, 2);
    along(CH, 13, (k, t) => { const s = (1.2 - t * 0.6) * (k % 2 ? 1 : -1); shape(`M-3,0 L1,${-11 * s} L4,0Z`, '#120a1e', { lw: 0.6 }); });
    ink(CH.map(p => [p[0] - 1.2, p[1] - 1.2]), 1.6, '#b05cff', 0.8, 2);
    hand('#1a1026', '#8a3fd6', 'rgba(190,120,255,0.7)');
    tip(() => { shape('M0,-3 C10,-10 22,-4 34,0 C22,4 10,10 0,3Z', '#120a1e', { lw: 1 }); [[40, 4, 3], [46, -5, 2], [50, 6, 1.6]].forEach(q => fl(circ(q[0], q[1], q[2]), '#120a1e')); });
  } else { // Tonnerre enroulé
    blob(10, 0, 110, '80,200,255', 0.28); ink(CH, 7, '#1c1512', 1, 0); ink(CH, 4.4, '#3b4a6a', 1, 0);
    along(CH, 20, (k) => { shape(rrect(-2.5, -5.5, 5, 11, 2), '#e08a3a', { lw: 1 }); if (k % 3 === 1) { const p = `M0,-6 l5,-9 l-3,-1 l6,-10`; sk(p, 3.4, '#1c1512'); sk(p, 1.8, '#9ff0ff'); } if (k % 3 === 2) { const p = `M0,6 l-4,8 l4,1 l-5,10`; sk(p, 3.4, '#1c1512'); sk(p, 1.8, '#fff36a'); } });
    hand('#f2c21a', '#1c1512', 'rgba(0,0,0,0.75)');
    tip(() => { shape('M0,-4 L8,-4 L8,-12 L30,-12 L30,-8 L13,-8 L13,-2 L34,-2 L34,2 L13,2 L13,8 L30,8 L30,12 L8,12 L8,4 L0,4Z', ACIER([0, -12], [30, 12]), { lw: 1.4 }); sk('M34,0 l8,-7 l-2,6 l9,-5', 2, '#35c8f0'); });
  }
}
const FOUETS = [['Chaîne du Veilleur', 'commun', 'l\'arme de départ, équilibrée'], ['Fouet-Lanterne', 'rare', 'enflamme, éclaire l\'Ombre'], ['Vertèbres d\'Oni', 'epique', 'lourd, brise les gardes'], ['Fil de Lune', 'legende', 'très long, tranche les tirs clairs'], ['Ronce d\'Encre', 'maudit', 'saigne ; coûte un peu de vie'], ['Tonnerre Enroulé', 'epique', 'l\'éclair saute de démon en démon']];

function lancer(i) {
  if (i === 0) { // Dards de veille
    blob(0, 0, 70, '120,140,170', 0.22);
    [-0.5, 0, 0.5].forEach(a => at(0, 34, 1, a, () => { shape('M0,-82 C8,-66 7,-44 3,-30 L-3,-30 C-7,-44 -8,-66 0,-82Z', ACIER([-7, 0], [7, 0]), { lw: 1.4 }); sk('M0,-78 L0,-32', 0.8, '#3a4452', 0.7); shape(rrect(-3, -30, 6, 22, 2), '#7a1f24', { lw: 1.2, shade: () => { for (let y = -28; y < -8; y += 5) sk(`M-4,${y} l8,3`, 1, 'rgba(0,0,0,.5)'); } }); sk(circ(0, -3, 5), 2.6, '#1c1512'); sk(circ(0, -3, 5), 1.2, '#aab4c2'); }));
  } else if (i === 1) { // Étoile à quatre branches
    blob(0, 0, 70, '120,140,170', 0.22);
    shape(star(0, 0, 4, 58, 15, 0.35), ACIER([-40, -40], [40, 40]), { lw: 1.6, shade: () => { for (let k = 0; k < 4; k++) { const a = 0.35 + k * Math.PI / 2; fl(poly([[0, 0], [Math.cos(a) * 58, Math.sin(a) * 58], [Math.cos(a + Math.PI / 4) * 15, Math.sin(a + Math.PI / 4) * 15]]), 'rgba(20,30,50,0.35)'); } } });
    shape(circ(0, 0, 8), '#ecdfc2', { lw: 1.3 }); sk(circ(0, 0, 13), 1, '#3a4452', 0.6);
  } else if (i === 2) { // Chakram solaire
    blob(0, 0, 74, '255,200,80', 0.4);
    const p = star(0, 0, 16, 60, 50, 0); p.addPath(circ(0, 0, 36));
    X.save(); shape(star(0, 0, 16, 60, 50, 0), ORM([-50, -50], [50, 50]), { lw: 1.6 }); X.restore();
    shape(circ(0, 0, 37), '#eadcbc', { lw: 1.4 }); sk(circ(0, 0, 44), 1.2, '#7a4a08', 0.8);
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8; fl(circ(Math.cos(a) * 44, Math.sin(a) * 44, 2.4), '#c3271c'); }
    shape(limb(-37, 0, 4, 37, 0, 4), '#7a1f24', { lw: 1.2 }); for (let x = -30; x < 32; x += 7) sk(`M${x},-4 l4,8`, 1, 'rgba(255,220,160,.6)');
  } else if (i === 3) { // Disque-scie
    blob(0, 0, 72, '170,40,50', 0.2);
    const pts = []; for (let k = 0; k < 14; k++) { const a = k * TAU / 14; pts.push([Math.cos(a) * 44, Math.sin(a) * 44], [Math.cos(a + 0.1) * 60, Math.sin(a + 0.1) * 60], [Math.cos(a + 0.36) * 45, Math.sin(a + 0.36) * 45]); }
    shape(poly(pts), lg(-50, -50, 50, 50, [[0, '#c8d0da'], [0.5, '#6a7686'], [1, '#2a323e']]), { lw: 1.6 });
    sk(circ(0, 0, 34), 1.2, '#1c1512', 0.6); shape(circ(0, 0, 17), '#a3252c', { lw: 1.4, shade: () => blob(-5, -6, 14, '255,160,140', 0.6) }); shape(circ(0, 0, 5), '#1c1512', { lw: 0 });
    for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.4; fl(circ(Math.cos(a) * 27, Math.sin(a) * 27, 4, 4), '#ecdfc2'); sk(circ(Math.cos(a) * 27, Math.sin(a) * 27, 4), 1, INK); }
  } else if (i === 4) { // Éventail-rasoir
    blob(0, 10, 76, '210,60,40', 0.25);
    const n = 7; for (let k = 0; k < n; k++) { const a0 = -Math.PI / 2 - 1.05 + k * 0.3, a1 = a0 + 0.3; const q = (a, r) => [Math.cos(a) * r, 46 + Math.sin(a) * r];
      shape(poly([q(a0, 30), q(a0, 92), q((a0 + a1) / 2, 100), q(a1, 92), q(a1, 30)]), k % 2 ? '#c22a1e' : '#e2452a', { lw: 1.2, shade: () => wash(0, -50, 0, 30, [[0, 'rgba(255,200,150,.35)'], [1, 'rgba(60,0,0,.4)']]) });
      shape(poly([q(a0 + 0.04, 88), q((a0 + a1) / 2, 104), q(a1 - 0.04, 88)]), ACIER([0, -60], [0, -40]), { lw: 1 }); }
    for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 - 1.05 + k * 0.3; sk(`M0,46 L${Math.cos(a) * 90},${46 + Math.sin(a) * 90}`, 1.6, '#2a1714'); }
    shape(circ(0, 46, 6), '#e9a520', { lw: 1.3 }); sk('M0,52 q-6,12 2,20', 1.6, '#7a1f24');
  } else if (i === 5) { // Croissant jumeau
    blob(0, 0, 72, '60,190,140', 0.28);
    [1, -1].forEach(s => { X.save(); X.scale(s, s); const p = new Path2D(); p.arc(0, -26, 36, Math.PI * 1.02, Math.PI * 1.98); p.arc(0, -14, 30, Math.PI * 1.9, Math.PI * 1.1, true); p.closePath(); shape(p, lg(-36, -60, 36, -20, [[0, '#e6fff4'], [0.5, '#5fcfa4'], [1, '#17694e']]), { lw: 1.5 }); X.restore(); });
    shape(limb(-33, -22, 5, 33, 22, 5), '#3a2a22', { lw: 1.4, shade: () => { for (let x = -30; x < 32; x += 6) sk(`M${x},${x * 0.66 - 6} l2,12`, 1.1, 'rgba(255,220,160,.55)'); } });
    shape(circ(0, 0, 6), '#e9a520', { lw: 1.2 });
  } else if (i === 6) { // Sceaux explosifs
    blob(0, 0, 72, '255,140,50', 0.28);
    [-0.45, 0.05, 0.5].forEach((a, k) => at(k * 16 - 16, 6 - Math.abs(k - 1) * -6, 1, a, () => { shape(rrect(-17, -50, 34, 96, 2), '#f6edd4', { lw: 1.4, shade: () => wash(-17, 0, 17, 0, [[0, 'rgba(120,90,50,.25)'], [0.6, 'rgba(0,0,0,0)']]) }); sk('M-9,-38 h18 M0,-38 v18 M-10,-14 q10,-10 20,0 q-10,12 -20,0 M-8,8 l16,10 M8,8 l-16,10 M-9,28 h18 M-5,36 h10', 2.6, '#c3271c'); sk(rrect(-13, -46, 26, 88, 1), 0.9, '#c3271c', 0.6); }));
    shape('M24,-46 c8,-8 2,-16 10,-24 c2,10 10,14 3,26 c-4,5 -11,3 -13,-2Z', '#ff8a2a', { lw: 1.1 }); fl(circ(30, -46, 4), '#fff3a8');
  } else { // Toupie hurlante
    blob(0, 0, 72, '120,90,180', 0.25);
    X.save(); X.rotate(0.22);
    shape('M-6,-58 L6,-58 L8,-34 L-8,-34Z', '#7a1f24', { lw: 1.4 });
    shape('M-50,-30 C-50,-40 50,-40 50,-30 C50,-12 20,20 4,52 L0,62 L-4,52 C-20,20 -50,-12 -50,-30Z', lg(-50, 0, 50, 0, [[0, '#2a323e'], [0.4, '#8a96a6'], [0.7, '#dfe5ec'], [1, '#4f5a6a']]), { lw: 1.7 });
    sk('M-49,-24 Q0,-10 49,-24 M-40,-8 Q0,6 40,-8', 1.3, '#1c1512', 0.7); sk('M-46,-18 Q0,-3 46,-18', 4, '#c3271c');
    [-50, 50].forEach(x => shape(`M${x},-34 L${x * 1.34},-28 L${x},-22Z`, ACIER([x, -34], [x, -22]), { lw: 1.1 }));
    X.restore(); ink([[-62, 34], [-30, 50], [20, 56], [60, 40]], 1.6, '#5a4a3c', 0.7); ink([[-52, 48], [-10, 64], [44, 58]], 1.4, '#5a4a3c', 0.6);
  }
}
const LANCERS = [['Dards de veille', 'trois d\'un coup, rapides'], ['Étoile à quatre branches', 'rebondit sur les murs'], ['Chakram solaire', 'part et revient en main'], ['Disque-scie', 'reste planté et tourne'], ['Éventail-rasoir', 'cône large, de près'], ['Croissant jumeau', 'grande courbe, traverse'], ['Sceaux explosifs', 'collent puis éclatent'], ['Toupie hurlante', 'danse et renvoie les tirs']];

function bonus(i) {
  const verre = (p) => shape(p, 'rgba(235,245,255,0.75)', { lw: 1.4 });
  if (i === 0) { blob(0, 0, 44, '240,70,50', 0.35); shape('M0,-34 L24,-12 L16,30 L-16,30 L-24,-12Z', lg(-24, -34, 24, 30, [[0, '#ffc2a6'], [0.45, '#f0452e'], [1, '#8a120c']]), { lw: 1.6 }); fl('M-10,-14 L2,-24 L-3,-4Z', '#fff', 0.75); sk('M0,-34 L-4,-4 L16,30 M-4,-4 L-24,-12', 1, '#5a0d08', 0.6); }
  else if (i === 1) { blob(0, 4, 44, '170,80,255', 0.35); shape(rrect(-7, -38, 14, 9, 2), '#7a5a36', { lw: 1.3 }); verre('M-6,-30 L-6,-14 C-28,-6 -28,34 0,34 C28,34 28,-6 6,-14 L6,-30Z'); X.save(); X.clip(P('M-6,-30 L-6,-14 C-28,-6 -28,34 0,34 C28,34 28,-6 6,-14 L6,-30Z')); X.fillStyle = lg(0, 0, 0, 34, [[0, '#ffcf40'], [1, '#8a2be2']]); X.fillRect(-30, 0, 60, 40); X.fillStyle = 'rgba(255,255,255,.5)'; X.fillRect(-30, 0, 60, 2.5); fl(circ(-10, 12, 5, 9), 'rgba(255,255,255,.4)'); X.restore(); sk('M-6,-30 L-6,-14 C-28,-6 -28,34 0,34 C28,34 28,-6 6,-14 L6,-30Z', 1.4); shape('M-2,-44 c6,-5 0,-9 5,-15 c2,7 6,8 2,15Z', '#ffb030', { lw: 0.9 }); }
  else if (i === 2) { blob(0, 4, 44, '255,120,50', 0.3); shape(circ(0, 6, 27), rg(0, 6, 28, [[0, '#6a6278'], [1, '#17131f']], -9, -4), { lw: 1.7 }); shape(rrect(-10, -20, 20, 52, 1.5), '#f6edd4', { lw: 1.2 }); sk('M-5,-13 h10 M0,-13 v12 M-6,4 q6,-7 12,0 q-6,8 -12,0 M-5,18 l10,6 M5,18 l-10,6', 2, '#c3271c'); shape(rrect(-5, -29, 10, 9, 2), '#3a2a22', { lw: 1.2 }); ink([[0, -29], [6, -40], [16, -40]], 2.4, '#7a5a36', 1, 0); shape(star(19, -41, 5, 9, 3.5, 0.2), '#ffcf40', { lw: 0.9 }); }
  else if (i === 3) { blob(0, 0, 44, '220,50,50', 0.25); const p = new Path2D(); p.arc(0, -6, 26, Math.PI, 0); p.lineTo(26, 26); p.lineTo(10, 26); p.lineTo(10, -6); p.arc(0, -6, 10, 0, Math.PI, true); p.lineTo(-10, 26); p.lineTo(-26, 26); p.closePath(); shape(p, lg(-26, 0, 26, 0, [[0, '#f0553c'], [0.5, '#c3271c'], [1, '#7a1410']]), { lw: 1.6 }); shape(rrect(-26, 16, 16, 12, 1), '#e8ebf0', { lw: 1.3 }); shape(rrect(10, 16, 16, 12, 1), '#e8ebf0', { lw: 1.3 }); at(0, 40, 1, 0, () => { shape(star(0, 0, 6, 8, 6.6, 0.2), '#ffd45a', { lw: 0.9 }); }); sk('M-12,34 q4,-4 6,2 M12,34 q-4,-4 -6,2', 1.3, '#5a4a3c'); }
  else if (i === 4) { blob(0, 4, 44, '255,200,80', 0.4); ink([[-16, -42], [-6, -34], [0, -24]], 3, '#c3271c', 1, 0); ink([[14, -44], [6, -34], [0, -24]], 3, '#c3271c', 1, 0); shape(circ(0, 6, 27), ORM([-20, -20], [22, 30]), { lw: 1.7, shade: () => blob(-9, -6, 16, '255,255,240', 0.7) }); sk('M-26,2 Q0,10 26,2', 1.4, '#6a3e06'); shape(P('M-13,14 Q0,20 13,14 L10,18 Q0,23 -10,18Z'), '#2a1a08', { lw: 0 }); fl(circ(-13, 14, 3.4), '#2a1a08'); fl(circ(13, 14, 3.4), '#2a1a08'); shape(rrect(-5, -27, 10, 8, 2), '#b9770f', { lw: 1.2 }); ink([[32, -12], [38, -4], [36, 6]], 1.6, '#5a4a3c', 0.8); ink([[-32, -12], [-38, -4], [-36, 6]], 1.6, '#5a4a3c', 0.8); }
  else if (i === 5) { blob(0, 0, 44, '150,170,220', 0.3); shape('M-22,-28 C-28,0 -18,26 0,34 C18,26 28,0 22,-28 C10,-36 -10,-36 -22,-28Z', '#f7f0e2', { lw: 1.7, shade: () => wash(-24, 0, 24, 0, [[0, 'rgba(90,70,110,.35)'], [0.55, 'rgba(0,0,0,0)']]) }); fl('M-17,-8 L-4,-4 L-5,2 L-16,0Z', '#1c1512'); fl('M17,-8 L4,-4 L5,2 L16,0Z', '#1c1512'); sk('M0,-34 L-3,-16 L4,-6 L-2,8 L2,34', 1.8, '#c3271c'); sk('M-8,18 Q0,22 8,18', 1.2, '#5a4a3c'); sk('M-22,-28 q-10,-6 -16,2 M22,-28 q10,-6 16,2', 2, '#c3271c'); }
  else if (i === 6) { blob(0, 0, 44, '90,190,230', 0.3); at(0, 4, 1, -0.3, () => { shape(rrect(-30, -4, 60, 12, 5), lg(0, -4, 0, 8, [[0, '#c99a62'], [1, '#6e4a26']]), { lw: 1.6 }); shape(rrect(-20, 8, 9, 16, 1), '#6e4a26', { lw: 1.3 }); shape(rrect(10, 8, 9, 16, 1), '#6e4a26', { lw: 1.3 }); sk('M-10,-4 Q4,-22 16,-4', 4.5, '#1c1512'); sk('M-10,-4 Q4,-22 16,-4', 2.6, '#c3271c'); }); [[-40, -18, 22], [-44, -4, 28], [-38, 12, 18]].forEach(q => { ink([[q[0], q[1]], [q[0] + q[2] * 0.5, q[1] - 3], [q[0] + q[2], q[1]]], 2.2, '#3a9ac0', 0.85, 2); }); shape('M14,-30 C24,-44 40,-40 44,-30 C36,-32 30,-28 26,-20 C24,-26 18,-28 14,-30Z', '#eaf6ff', { lw: 1.2 }); }
  else if (i === 7) { blob(0, 0, 44, '120,60,200', 0.3); at(0, 0, 1, 0.5, () => { shape('M0,-40 C16,-24 16,10 4,30 L0,40 L-4,30 C-16,10 -16,-24 0,-40Z', lg(-14, 0, 14, 0, [[0, '#0e0a18'], [0.5, '#3a2a5a'], [1, '#15101f']]), { lw: 1.6 }); sk('M0,-38 L0,44', 1.6, '#b9a6e0'); for (let y = -28; y < 26; y += 7) { sk(`M0,${y} l-11,-7 M0,${y} l11,-7`, 0.9, '#8a76b8', 0.8); } }); }
  else if (i === 8) { blob(0, 4, 46, '255,120,30', 0.45); shape('M0,-40 C10,-22 28,-14 24,10 C22,26 10,34 0,34 C-10,34 -24,26 -24,8 C-24,-4 -14,-8 -12,-20 C-6,-14 -4,-8 -2,-4 C-4,-18 -4,-30 0,-40Z', lg(0, -40, 0, 34, [[0, '#ffd45a'], [0.5, '#ff7a1a'], [1, '#c3271c']]), { lw: 1.6 }); shape('M0,-6 C6,4 12,8 10,18 C9,26 4,29 0,29 C-5,29 -10,25 -10,17 C-10,10 -4,6 0,-6Z', '#fff3a8', { lw: 0.8 }); shape(circ(0, 38, 14, 4.5), '#2a1a14', { lw: 1.2 }); }
  else if (i === 9) { blob(0, 0, 44, '200,170,110', 0.35); shape(rrect(-22, -38, 44, 8, 2), '#7a5a36', { lw: 1.4 }); shape(rrect(-22, 30, 44, 8, 2), '#7a5a36', { lw: 1.4 }); verre('M-17,-30 L17,-30 C17,-12 4,-6 4,0 C4,6 17,12 17,30 L-17,30 C-17,12 -4,6 -4,0 C-4,-6 -17,-12 -17,-30Z'); fl('M-12,-22 L12,-22 C10,-12 3,-7 0,-3 C-3,-7 -10,-12 -12,-22Z', '#8a8496'); fl('M-15,30 C-12,18 -4,16 0,14 C4,16 12,18 15,30Z', '#8a8496'); sk('M0,-3 L0,14', 1.4, '#8a8496'); sk('M-19,-30 v60 M19,-30 v60', 2, '#5a3f22'); }
  else if (i === 10) { blob(0, 0, 44, '120,140,170', 0.3); at(-9, 6, 0.48, 0.2, () => shape(star(0, 0, 4, 58, 15, 0.35), ACIER([-40, -40], [40, 40]), { lw: 2.6 })); at(12, -8, 0.48, 0.9, () => { shape(star(0, 0, 4, 58, 15, 0.35), ACIER([-40, -40], [40, 40]), { lw: 2.6 }); fl(circ(0, 0, 8), '#ecdfc2'); sk(circ(0, 0, 8), 2); }); T('×2', 20, 36, 20, '#c3271c', { f: TITRE, w: 700, st: 'italic' }); }
  else { blob(0, 0, 44, '190,80,255', 0.3); at(0, 0, 1, 0.6, () => { sk(circ(0, -26, 12), 8, '#1c1512'); sk(circ(0, -26, 12), 5, '#e9a520'); shape(rrect(-3.5, -14, 7, 52, 2), ORM([-4, 0], [4, 0]), { lw: 1.4 }); shape('M3,22 h12 v6 h-6 v4 h6 v6 h-12Z', '#e9a520', { lw: 1.3 }); fl(circ(0, -26, 4), '#c44dff'); sk(circ(0, -26, 4), 1); }); }
}
const BONUS = [['Éclat de cœur', 'rend un point de vie'], ['Fiole de furie', 'remplit la jauge'], ['Sceau-bombe', 'une bombe de plus'], ['Aimant', 'aspire les médailles'], ['Grelot', 'frôlement plus large'], ['Masque fêlé', 'encaisse un coup'], ['Sandale de vent', 'vitesse, 10 s'], ['Plume noire', 'bascule qui ralentit'], ['Braise', 'dégâts +, 15 s'], ['Sablier', 'tirs au ralenti'], ['Lame jumelle', 'double lancer'], ['Clé du portail', 'ouvre un donjon']];
