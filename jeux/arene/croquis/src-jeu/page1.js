papier(); titre('KAGÉ — interface et combat', 'planche 1 / 3  ·  écran 844 × 390 agrandi');
ecran(40, 74, 1.06, scene1);
ecran(40, 540, 1.06, scene2);
note('1. ruelle des Lanternes, état JOUR : les tirs clairs le traversent, il ne craint que les sombres', 46, 521, 20, { rot: 0 });
note('2. parvis du sceau, état OMBRE + furie : il traverse les anneaux violets et se glisse dans la brèche des clairs', 46, 987, 20, { rot: 0 });

const CX = 968;
// ---------- A B C : bouton Jour / Ombre ----------
soustitre('Bascule Jour / Ombre — trois propositions', CX, 96);
function pastilleSombre(x, y, w, h) { shape(rrect(x, y, w, h, 16), '#231d33', { lw: 1.8, shade: () => { blob(x + w * 0.3, y + h * 0.3, w * 0.6, '70,56,110', 0.6); } }); }
pastilleSombre(CX, 112, 192, 132); pastilleSombre(CX + 204, 112, 192, 132); pastilleSombre(CX + 408, 112, 192, 132);
tag('A', CX + 4, 116); tag('B', CX + 208, 116); tag('C', CX + 412, 116);
boutonJO(CX + 62, 178, 40, 'jour'); boutonJO(CX + 146, 190, 26, 'ombre'); arrow([[CX + 100, 150], [CX + 122, 146], [CX + 138, 160]], '#fff1cf', 1.6);
// B : masque qui se retourne
(function () { const x = CX + 204 + 96, y = 178;
  [['jour', -44], ['ombre', 44]].forEach(q => { const J = q[0] === 'jour'; glow(x + q[1], y, 56, J ? OR : VIO, 0.45);
    at(x + q[1], y, 2.5, J ? -0.12 : 0.12, () => { shape('M-11,-15 C-15,0 -9,13 0,17 C9,13 15,0 11,-15 C5,-19 -5,-19 -11,-15Z', J ? '#f7f0e2' : '#1b1426', { lw: 0.9, ink: J ? INK : '#d58bff', shade: () => wash(-12, 0, 12, 0, [[0, 'rgba(0,0,0,.25)'], [0.6, 'rgba(0,0,0,0)']]) }); fl('M-8.5,-4 L-2,-2 L-2.6,1 L-8,0Z', J ? '#e8961a' : '#d06bff'); fl('M8.5,-4 L2,-2 L2.6,1 L8,0Z', J ? '#e8961a' : '#d06bff'); sk('M0,-17 L0,-8 M-3,8 Q0,10 3,8', 0.7, J ? '#b9a67a' : '#6a4a9a'); }); });
  arrow([[x - 14, y - 34], [x, y - 42], [x + 14, y - 34]], '#fff1cf', 1.6); arrow([[x + 14, y + 36], [x, y + 44], [x - 14, y + 36]], '#fff1cf', 1.6); })();
// C : anneau autour de la manette de visée
(function () { const x = CX + 408 + 96, y = 180; X.save(); X.lineWidth = 9; X.lineCap = 'butt'; glow(x, y, 70, OR, 0.25);
  X.strokeStyle = '#ffcf5a'; X.beginPath(); X.arc(x, y, 52, Math.PI * 0.55, Math.PI * 1.45); X.stroke(); X.strokeStyle = '#b060ff'; X.beginPath(); X.arc(x, y, 52, -Math.PI * 0.45, Math.PI * 0.45); X.stroke(); X.restore();
  at(x, y, 0.8, 0, () => manette(0, 0, 30, -18, '255,226,150')); arrow([[x + 26, y - 16], [x + 44, y - 28], [x + 62, y - 38]], '#fff', 2); })();
note('gros bouton soleil/lune\nsous le pouce droit', CX + 6, 264, 18.5); note('le masque se retourne :\nun 2ᵉ doigt, n\'importe où', CX + 210, 264, 18.5); note('pas de bouton : sortir le\npouce de l\'anneau = bascule', CX + 414, 264, 18.5);
note('→ mon choix : A dans la maquette (toujours visible, 54 px)', CX + 6, 312, 18.5, { col: '#b3261e' });

// ---------- zoom zone de touche ----------
soustitre('Zone de touche et frôlement — zoom × 4', CX, 356);
shape(rrect(CX, 372, 600, 250, 18), '#1f1a2e', { lw: 2, shade: () => { blob(CX + 190, 500, 260, '80,60,120', 0.55); } });
X.save(); X.clip(rrect(CX, 372, 600, 250, 18));
(function () { const hx = CX + 170, hy = 606, s = 3.7, cx = hx + 1 * s, cy = hy - 33 * s;
  glow(cx, cy, 190, OR, 0.3);
  X.save(); X.strokeStyle = 'rgba(255,225,140,0.75)'; X.lineWidth = 2; X.setLineDash([9, 8]); X.beginPath(); X.arc(cx, cy, 88, 0, TAU); X.stroke(); X.restore();
  at(hx, hy, s, 0, () => heros('jour'));
  tirClair(cx - 60, cy + 44, 15, 0.42); sk(circ(cx - 60, cy + 44, 22), 1.5, 'rgba(255,240,190,0.8)'); tirClair(cx + 34, cy - 70, 15, 0.42); sk(circ(cx + 34, cy - 70, 22), 1.5, 'rgba(255,240,190,0.8)'); tirClair(cx + 150, cy - 96, 15); tirClair(cx - 150, cy + 20, 15);
  tirSombre(cx + 58, cy + 30, 14, 2.4); tirSombre(cx + 176, cy + 4, 14, 2.6); tirSombre(cx + 150, cy + 96, 14, 2.9); tirSombre(cx - 118, cy - 86, 14, 0.6);
  seed = 8; etincelles(cx + 38, cy + 20, 10, 26, '#f3c8ff');
  glow(cx, cy, 30, '255,255,255', 0.95); fl(circ(cx, cy, 13), '#1c1512'); fl(circ(cx, cy, 11), '#ff3b2e'); fl(circ(cx, cy, 6), '#fff');
  T('FRÔLÉ +12', cx + 84, cy + 74, 17, '#f3c8ff', { w: 800, st: 'italic', stroke: 'rgba(20,0,40,0.9)', sw: 4 });
  window._z = [cx, cy]; })();
X.restore();
(function () { const [cx, cy] = window._z, c = '#fff1cf';
  note('zone de touche :\n3 px, au cœur', CX + 372, 408, 19, { col: c }); arrow([[CX + 368, 410], [cx + 60, cy - 30], [cx + 13, cy - 5]], c, 1.8);
  note('anneau de frôlement :\nchaque tir sombre qui\nle traverse remplit\nla furie', CX + 432, 500, 19, { col: c }); arrow([[CX + 428, 520], [cx + 120, cy + 62], [cx + 76, cy + 46]], c, 1.8);
})();
note('clair = perle ronde dorée · sombre = graine pointue violette → lisibles sans la couleur', CX + 4, 646, 18.5);

// ---------- médailles + deux pouces ----------
soustitre('Médailles en chaîne', CX, 700);
[[0, 9, '×1'], [1, 13, '×10'], [2, 18, '×25'], [3, 24, '×50']].forEach((m, i) => { const x = CX + 28 + i * 66 + i * i * 4; X.save(); shape(circ(x, 760, m[1] + 10), '#231d33', { lw: 1.4 }); medaille(x, 760, m[1], m[0]); X.restore(); note(m[2], x - 14, 812, 20); if (i < 3) arrow([[x + m[1] + 14, 760], [x + m[1] + 24, 757], [x + m[1] + 34, 760]], '#2a2019', 1.6); });
note('bronze → argent → or → jade', CX + 4, 842, 19);
note('chaque médaille ramassée fait grossir\nla suivante ; un seul coup reçu\net la chaîne retombe au bronze.', CX + 4, 870, 18.5, { col: '#5a4a3c' });
soustitre('Deux pouces', CX + 306, 700);
(function () { const x = CX + 306, y = 722, w = 286, h = 132;
  shape(rrect(x, y, w, h, 14), '#231d33', { lw: 2 });
  X.save(); X.clip(rrect(x, y, w, h, 14)); X.fillStyle = 'rgba(255,255,255,0.06)'; X.fillRect(x, y, w / 2, h); X.fillStyle = rgba(OR, 0.1); X.fillRect(x + w / 2, y, w / 2, h); X.restore();
  X.save(); X.setLineDash([5, 5]); sk(`M${x + w / 2},${y + 6} v${h - 12}`, 1.2, 'rgba(255,255,255,0.5)'); X.restore();
  at(x + 66, y + 80, 0.62, 0, () => manette(0, 0, 18, -12)); at(x + w - 70, y + 76, 0.62, 0, () => manette(0, 0, 20, -8, '255,226,150'));
  T('BOUGER', x + w / 4, y + 22, 12, '#fff1cf', { al: 'center', w: 700, ls: 1.5 }); T('VISER = FRAPPER', x + w * 0.75, y + 22, 12, '#ffe27a', { al: 'center', w: 700, ls: 1.2 });
  // pouces
  [[x + 40, y + h + 26, 0.5, x + 70, y + 84], [x + w - 40, y + h + 26, -0.5, x + w - 62, y + 78]].forEach(q => { X.save(); X.globalAlpha = 0.92; const p = P(`M${q[0] - 26},${q[1] + 30} C${q[0] - 24},${q[1] - 10} ${q[3] - 22},${q[4] + 10} ${q[3] - 12},${q[4] - 12} C${q[3] - 4},${q[4] - 26} ${q[3] + 16},${q[4] - 22} ${q[3] + 18},${q[4] - 4} C${q[3] + 22},${q[4] + 20} ${q[0] + 30},${q[1] - 6} ${q[0] + 30},${q[1] + 30}Z`); shape(p, '#e0b48c', { lw: 1.8, shade: () => wash(q[0] - 30, 0, q[0] + 30, 0, [[0, 'rgba(120,60,30,.35)'], [0.6, 'rgba(0,0,0,0)']]) }); sk(circ(q[3] + 3, q[4] - 8, 9, 7), 1, '#8a5a3c', 0.7); X.restore(); });
})();
note('la manette naît là où le pouce se pose ;\nfouet tout près, lancer si la cible est loin.', CX + 306, 936, 18.5, { col: '#5a4a3c' });
