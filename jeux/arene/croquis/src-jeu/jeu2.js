// ================= PLANCHE 2 : écrans de RPG =================
const GOLD = '#e2b24a', CREME = '#fff1cf';
function herosDebout(mode) { // origine aux pieds, 200 de haut, de face
  const J = mode !== 'ombre';
  const c1 = J ? '#f4ecd6' : '#46327a', c2 = J ? '#b9a67a' : '#2a1d4c', c3 = J ? '#857248' : '#1a1230', tr = J ? '#e9a520' : '#c44dff', sc = '#d22c1e', sc2 = '#8a1611', bt = J ? '#5d4c30' : '#0f0a1c';
  const sh = () => wash(-46, 0, 46, 0, [[0, J ? 'rgba(70,50,100,.55)' : 'rgba(0,0,0,.55)'], [0.5, 'rgba(0,0,0,0)'], [1, J ? 'rgba(255,255,255,.5)' : 'rgba(200,130,255,.3)']]);
  fl(circ(0, 2, 48, 8), 'rgba(0,0,0,0.45)');
  shape('M4,-173 C30,-184 48,-162 72,-170 C88,-176 98,-161 116,-168 L106,-150 C94,-146 86,-157 72,-151 C52,-143 30,-158 6,-160Z', sc, { lw: 1.5, shade: () => wash(0, -184, 0, -146, [[0, 'rgba(255,170,100,.55)'], [1, 'rgba(70,0,0,.5)']]) });
  shape('M2,-166 C24,-158 40,-138 62,-140 C76,-142 84,-127 100,-129 L90,-116 C80,-114 72,-125 60,-123 C40,-121 20,-138 0,-155Z', sc2, { lw: 1.3 });
  [-1, 1].forEach(s => { // jambes
    shape(limb(s * 10, -98, 12.5, s * 16, -54, 8.5), c1, { lw: 1.5, shade: sh });
    shape(limb(s * 16, -54, 9.2, s * 21, -12, 6), c2, { lw: 1.5, shade: sh });
    shape(`M${s * 14},-15 L${s * 27},-15 L${s * 34},-3 L${s * 35},2 L${s * 12},2Z`, bt, { lw: 1.4 });
    shape(circ(s * 16, -55, 7.2, 8.5), tr, { lw: 1.2, shade: () => blob(s * 16 - 2, -58, 6, '255,255,230', 0.6) });
    sk(`M${s * 12},-30 L${s * 26},-32`, 2, tr); sk(`M${s * 5},-80 Q${s * 14},-72 ${s * 22},-82`, 1, INK, 0.5);
  });
  shape('M-19,-104 L19,-104 L15,-88 L0,-92 L-15,-88Z', c2, { lw: 1.4 });
  [-1, 1].forEach(s => { // bras
    shape(limb(s * 33, -157, 9, s * 40, -124, 6.8), c1, { lw: 1.5, shade: sh });
    shape(limb(s * 40, -124, 7.2, s * 43, -97, 5.2), c2, { lw: 1.5, shade: sh });
    shape(limb(s * 41, -116, 7.6, s * 43, -100, 6), tr, { lw: 1.2 }); sk(`M${s * 34},-112 L${s * 48},-110`, 1, INK, 0.6);
    shape(rrect(s * 43.5 - 6.5, -96, 13, 14, 5), c3, { lw: 1.4 }); sk(`M${s * 43.5 - 5},-89 h10`, 0.9, INK, 0.6);
    shape(circ(s * 32, -160, 10, 10.5), s < 0 ? tr : c1, { lw: 1.5, shade: sh });
  });
  shape('M-44,-170 C-36,-176 -24,-174 -19,-166 C-24,-160 -36,-156 -45,-158Z', tr, { lw: 1.4 }); sk('M-41,-166 L-24,-164', 1, '#7a4a08');
  // torse
  shape('M-10,-178 L-25,-168 L25,-168 L10,-178Z', c2, { lw: 1.3 });
  shape('M-28,-168 C-34,-150 -24,-134 -16,-118 C-18,-112 -20,-106 -19,-100 L19,-100 C20,-106 18,-112 16,-118 C24,-134 34,-150 28,-168 C14,-173 -14,-173 -28,-168Z', c1, { lw: 1.7, shade: sh });
  fl('M-28,-168 C-34,-150 -24,-134 -16,-118 L-10,-118 C-17,-134 -22,-152 -19,-170Z', c2, 0.9); fl('M28,-168 C34,-150 24,-134 16,-118 L10,-118 C17,-134 22,-152 19,-170Z', c2, 0.9);
  sk('M-19,-170 C-22,-152 -17,-134 -10,-118 M19,-170 C22,-152 17,-134 10,-118', 1.2, tr);
  sk('M-17,-140 Q-8,-134 -1,-139 M17,-140 Q8,-134 1,-139 M0,-136 L0,-110 M-7,-126 h14 M-6,-116 h12', 0.9, INK, 0.55);
  shape(circ(0, -151, 5.6), J ? '#3a2a5a' : '#1a1230', { lw: 1 }); fl('M0,-156.6 A5.6,5.6 0 0 1 0,-145.4 A3.2,5.6 0 0 0 0,-156.6Z', tr); sk(circ(0, -151, 5.6), 1, tr);
  shape(rrect(-20, -108, 40, 8.5, 2), c3, { lw: 1.3 }); shape(rrect(-6, -110, 12, 12, 2), tr, { lw: 1.2 }); shape(rrect(9, -107, 9, 10, 2), bt, { lw: 1 });
  shape('M-6,-98 L5,-98 L8,-68 L0,-76 L-8,-66Z', sc, { lw: 1.3 });
  // chaîne lovée à la hanche
  chaine([[-42, -92], [-52, -80], [-46, -66], [-36, -74], [-40, -88], [-50, -90]], 2.6, '#d5dae2');
  // tête
  shape(rrect(-5.5, -180, 11, 10, 2), c3, { lw: 1.2 });
  shape('M-11.5,-190 C-13,-204 13,-204 11.5,-190 C11.5,-180 6,-173.5 0,-172.5 C-6,-173.5 -11.5,-180 -11.5,-190Z', c2, { lw: 1.6, shade: sh });
  shape('M-8.2,-193 C-9.4,-183 -5,-176.6 0,-175.4 C5,-176.6 9.4,-183 8.2,-193 C4,-196.5 -4,-196.5 -8.2,-193Z', '#f7f0e2', { lw: 1 });
  fl('M0,-196 C4,-196.4 6.6,-194.6 8.2,-193 C9.4,-183 5,-176.6 0,-175.4 C1.2,-182 -1.2,-188 0,-196Z', '#17111f');
  fl('M-6.6,-188.6 L-1.6,-187 L-2,-185 L-6.2,-186Z', '#e8961a'); fl('M6.6,-188.6 L1.6,-187 L2,-185 L6.2,-186Z', '#d06bff');
  shape('M-11,-190 C-16,-188 -18,-182 -22,-183 C-18,-178 -13,-178 -10,-181Z', c2, { lw: 1 });
}
function lanternier() { // buste, origine centre bas
  const skin = lg(-34, 0, 34, 0, [[0, '#a8683e'], [0.5, '#d99a66'], [1, '#eebd8c']]);
  shape('M-80,0 C-78,-42 -52,-60 -22,-66 L22,-66 C52,-60 78,-42 80,0Z', '#27365e', { lw: 1.8, shade: () => { wash(-80, 0, 80, 0, [[0, 'rgba(0,0,20,.5)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(255,190,120,.3)']]); } });
  sk('M-56,-40 L-48,0 M56,-40 L50,0', 1, INK, 0.5);
  shape('M-14,-88 L14,-88 L16,-62 L0,-42 L-16,-62Z', '#b87648', { lw: 1.4 });
  shape('M-24,-66 L0,-26 L24,-66 L15,-72 L0,-44 L-15,-72Z', '#ece4d0', { lw: 1.5 });
  shape('M-36,-112 C-42,-116 -42,-98 -34,-96Z', '#c98a58', { lw: 1.2 }); shape('M36,-112 C42,-116 42,-98 34,-96Z', '#e0a878', { lw: 1.2 });
  shape('M-32,-130 C-36,-100 -27,-80 -11,-71 C-4,-67 4,-67 11,-71 C27,-80 36,-100 32,-130 C30,-156 -30,-156 -32,-130Z', skin, { lw: 1.8 });
  shape('M-33,-120 C-40,-124 -42,-140 -34,-146 C-34,-136 -32,-128 -30,-122Z', '#c9c4bc', { lw: 1.1 }); shape('M33,-120 C40,-124 42,-140 34,-146 C34,-136 32,-128 30,-122Z', '#e4e0d8', { lw: 1.1 });
  shape('M-33,-134 C-12,-143 12,-143 33,-134 L33,-123 C12,-132 -12,-132 -33,-123Z', '#f6efdc', { lw: 1.4 }); sk('M-30,-128 C-10,-137 10,-137 30,-128', 2.2, '#27365e');
  shape('M32,-132 L50,-142 L46,-128 L56,-116 L40,-122Z', '#f6efdc', { lw: 1.3 });
  ink([[-25, -117], [-17, -121], [-7, -116]], 4.2, '#d8d4cc'); ink([[25, -117], [17, -121], [7, -116]], 4.2, '#e8e4dc');
  ink([[-23, -108], [-16, -111], [-9, -108]], 2.2); ink([[23, -108], [16, -111], [9, -108]], 2.2);
  sk('M-27,-104 l-5,-2 M-27,-102 l-5,2 M27,-104 l5,-2 M27,-102 l5,2 M-14,-100 q-6,6 -8,14 M14,-100 q6,6 8,14', 0.9, '#7a4a28', 0.8);
  ink([[-2, -108], [-4, -96], [0, -92], [5, -95]], 1.8, '#7a4a28');
  shape('M-17,-88 C-8,-93 -2,-90 0,-88 C2,-90 8,-93 17,-88 C10,-82 4,-84 0,-85 C-4,-84 -10,-82 -17,-88Z', '#e4e0d8', { lw: 1.2 });
  ink([[-8, -81], [0, -78], [8, -81]], 1.8, '#5a2a1a');
  shape('M-7,-76 C-6,-66 6,-66 7,-76 C4,-73 -4,-73 -7,-76Z', '#d8d4cc', { lw: 1.1 });
  fl(circ(-22, -96, 6, 4), 'rgba(220,90,60,.25)'); fl(circ(22, -96, 6, 4), 'rgba(220,90,60,.25)');
}
function motifVagues(x, y, w, h, col) { X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); X.strokeStyle = col; X.lineWidth = 1; for (let r = 0; r * 13 < h + 26; r++) for (let c = -1; c * 26 < w + 26; c++) { const cx = x + c * 26 + (r % 2 ? 13 : 0), cy = y + r * 13; [12, 8, 4].forEach(q => { X.beginPath(); X.arc(cx, cy + 13, q, Math.PI, 0); X.stroke(); }); } X.restore(); }
function fondMenu() { X.fillStyle = lg(0, 0, 844, 390, [[0, '#231a3a'], [0.6, '#17112a'], [1, '#0d0919']]); X.fillRect(0, 0, 844, 390); motifVagues(0, 0, 844, 390, 'rgba(160,130,230,0.06)'); blob(700, 60, 300, '200,90,255', 0.1); blob(120, 360, 300, '255,180,80', 0.08); }
function panneau(x, y, w, h, t, o = {}) {
  const p = rrect(x, y, w, h, 6); X.save(); X.shadowColor = 'rgba(0,0,0,0.5)'; X.shadowBlur = 10; X.shadowOffsetY = 3; fl(p, lg(x, y, x, y + h, [[0, '#2b2140'], [1, '#161022']])); X.restore();
  X.save(); X.clip(p); motifVagues(x, y, w, h, 'rgba(255,220,150,0.035)'); X.fillStyle = lg(x, y, x, y + 30, [[0, 'rgba(255,230,170,0.1)'], [1, 'rgba(255,230,170,0)']]); X.fillRect(x, y, w, 30); X.restore();
  sk(p, 1.4, o.col || GOLD); sk(rrect(x + 3.5, y + 3.5, w - 7, h - 7, 4), 0.6, 'rgba(226,178,74,0.4)');
  [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(q => fl(poly([[q[0], q[1] - 5], [q[0] + 5, q[1]], [q[0], q[1] + 5], [q[0] - 5, q[1]]]), o.col || GOLD));
  if (t) { const s = o.ts || 11; T(t, x + 14, y + 8 + s, s, CREME, { f: TITRE, w: 700, ls: 1.5 }); sk(`M${x + 12},${y + 14 + s} h${w - 24}`, 0.7, 'rgba(226,178,74,0.5)'); }
}
function onglets(act, k = 1) { const n = ['ÉQUIPEMENT', 'PERSONNAGE', 'QUÊTES', 'CARTE', 'SAUVEGARDE']; X.fillStyle = 'rgba(8,5,16,0.75)'; X.fillRect(0, 0, 844, 30 * k); sk(`M0,${30 * k} h844`, 1, GOLD, 0.7);
  let x = 16; n.forEach((t, i) => { const w = T(t, x + 12, 20 * k, 11.5 * k, i === act ? '#1a1024' : 'rgba(255,241,207,0.6)', { w: 700, ls: 1.2 }) + 24; if (i === act) { fl(P(`M${x},${30 * k} L${x + 7},${5 * k} L${x + w - 7},${5 * k} L${x + w},${30 * k}Z`), lg(0, 5, 0, 30 * k, [[0, '#ffe7a0'], [1, '#d9982a']])); T(t, x + 12, 20 * k, 11.5 * k, '#1a1024', { w: 700, ls: 1.2 }); } x += w + 4; });
  fl(circ(822, 15 * k, 10 * k), 'rgba(195,39,28,0.9)'); sk(circ(822, 15 * k, 10 * k), 1, CREME); sk(`M${822 - 4 * k},${11 * k} l${8 * k},${8 * k} M${822 + 4 * k},${11 * k} l${-8 * k},${8 * k}`, 1.8, '#fff'); }
const RC = { c: '#8d8f96', r: '#3f84f0', e: '#a85cf5', l: '#f0b02a', m: '#e0443a' };
function caseObjet(x, y, s, rar, f, sel) { const p = rrect(x, y, s, s, 5); fl(p, rar ? lg(x, y, x, y + s, [[0, '#2e2640'], [1, '#120d1c']]) : 'rgba(10,7,18,0.6)');
  if (rar) { X.save(); X.clip(p); blob(x + s / 2, y + s * 0.9, s * 0.8, { c: '141,143,150', r: '63,132,240', e: '168,92,245', l: '240,176,42', m: '224,68,58' }[rar], 0.5); if (f) { LW = 2.2; f(x + s / 2, y + s / 2, s); LW = 1; } X.restore(); }
  sk(p, rar ? 1.5 : 0.8, rar ? RC[rar] : 'rgba(255,241,207,0.2)'); if (sel) { sk(rrect(x - 3, y - 3, s + 6, s + 6, 7), 1.6, '#fff'); glow(x + s / 2, y + s / 2, s, '255,255,255', 0.18); } }
const icF = i => (x, y, s) => at(x - s * 0.03, y - s * 0.02, s / 250, 0, () => fouet(i)), icL = i => (x, y, s) => at(x, y - s * 0.02, s / 150, 0, () => lancer(i)), icB = i => (x, y, s) => at(x, y, s / 105, 0, () => bonus(i));
function bouton(x, y, w, h, t, prim, ts = 11.5) { const p = rrect(x, y, w, h, h / 2); fl(p, prim ? lg(0, y, 0, y + h, [[0, '#ffe7a0'], [1, '#d08a1c']]) : 'rgba(20,14,30,0.9)'); sk(p, 1.2, prim ? '#fff6d8' : GOLD); T(t, x + w / 2, y + h / 2 + ts * 0.36, ts, prim ? '#22140a' : CREME, { al: 'center', w: 700, ls: 1 }); }

function ecranInventaire() {
  fondMenu(); onglets(0);
  panneau(12, 40, 286, 340, 'KAGÉ — TENUE DU JOUR');
  blob(155, 210, 120, '255,200,90', 0.16); sk(circ(155, 215, 92), 1, 'rgba(226,178,74,0.25)'); sk(circ(155, 215, 74), 0.6, 'rgba(226,178,74,0.2)');
  at(155, 352, 1.36, 0, () => herosDebout('jour'));
  const eq = [[24, 76, 'e', icB(5), 'MASQUE'], [24, 150, 'r', null, 'TENUE'], [24, 224, 'c', null, 'GANTS'], [244, 76, 'l', icF(3), 'CHAÎNE'], [244, 150, 'r', icL(2), 'LANCER'], [244, 224, 'e', icB(4), 'TALISMAN']];
  eq.forEach(e => { caseObjet(e[0], e[1], 42, e[2], e[3]); T(e[4], e[0] + 21, e[1] + 53, 8, 'rgba(255,241,207,0.75)', { al: 'center', w: 700, ls: 0.8 }); });
  // icônes simples tenue / gants
  at(45, 171, 1, 0, () => { shape('M-11,-12 L-4,-14 L0,-9 L4,-14 L11,-12 L15,-2 L10,1 L9,13 L-9,13 L-10,1 L-15,-2Z', '#f4ecd6', { lw: 1.1 }); sk('M0,-9 L0,13', 1, '#e9a520'); });
  at(45, 245, 1, 0, () => { shape('M-8,13 L-9,-2 C-10,-12 -4,-13 -3,-6 L-2,-13 C0,-16 3,-14 3,-9 L5,-12 C8,-13 9,-9 8,-5 L10,-6 C13,-5 12,0 10,4 L8,13Z', '#b9a67a', { lw: 1.1 }); sk('M-8,7 h16', 1.6, '#e9a520'); });
  [['ATQ', '128'], ['DÉF', '64'], ['VIT', '112']].forEach((s, i) => { T(s[0], 30 + i * 86, 366, 9, 'rgba(255,241,207,0.65)', { w: 700, ls: 1 }); T(s[1], 54 + i * 86, 367, 13, '#ffe27a', { w: 700 }); });
  X.fillStyle = 'rgba(8,5,16,0.55)'; X.fillRect(18, 351, 274, 0);
  panneau(306, 40, 314, 340, 'SAC   17 / 24');
  const it = [['l', icF(3)], ['e', icF(2)], ['m', icF(4)], ['r', icF(1)], ['c', icF(0)], ['e', icF(5)], ['r', icL(2)], ['c', icL(0)], ['c', icL(1)], ['e', icL(4)], ['r', icL(5)], ['m', icL(3)], ['r', icB(1)], ['c', icB(0)], ['e', icB(4)], ['l', icB(11)], ['c', icB(8)], ['r', icB(9)]];
  for (let i = 0; i < 24; i++) { const x = 320 + (i % 6) * 48.5, y = 76 + Math.floor(i / 6) * 48.5; const e = it[i]; caseObjet(x, y, 43, e && e[0], e && e[1], i === 0); if (i === 12) T('3', x + 39, y + 40, 10, '#fff', { al: 'right', w: 700, sh: '#000' }); if (i === 13) T('5', x + 39, y + 40, 10, '#fff', { al: 'right', w: 700, sh: '#000' }); }
  ['TOUT', 'CHAÎNES', 'LANCER', 'TENUES', 'OBJETS'].forEach((t, i) => { const x = 320 + i * 58; fl(rrect(x, 276, 54, 17, 8), i ? 'rgba(10,7,18,0.6)' : GOLD); T(t, x + 27, 288, 8.5, i ? 'rgba(255,241,207,0.75)' : '#1a1024', { al: 'center', w: 700, ls: 0.6 }); });
  T('Raretés', 322, 318, 10, 'rgba(255,241,207,0.7)', { w: 600 });
  [['c', 'Commun'], ['r', 'Rare'], ['e', 'Épique'], ['l', 'Légendaire'], ['m', 'Maudit']].forEach((r, i) => { const x = 322 + [0, 58, 104, 156, 228][i]; fl(poly([[x + 5, 328], [x + 10, 333], [x + 5, 338], [x, 333]]), RC[r[0]]); T(r[1], x + 14, 337, 10, RC[r[0]], { w: 700 }); });
  medaille(330, 361, 7, 2); T('1 280', 342, 365, 12, CREME, { w: 700 }); T('Éclats de sceau  ', 520, 365, 10, 'rgba(255,241,207,0.7)', { w: 600 }); fl(star(600, 361, 4, 7, 2.6, 0.78), '#c44dff'); T('14', 610, 365, 12, CREME, { w: 700 });
  panneau(628, 40, 204, 340, null, { col: RC.l });
  caseObjet(640, 52, 60, 'l', icF(3)); T('Fil de Lune', 708, 70, 15, '#ffe27a', { f: TITRE, w: 700, st: 'italic' }); T('LÉGENDAIRE', 708, 84, 9, RC.l, { w: 700, ls: 1.2 }); T('Chaîne-fouet · Nv 7', 708, 98, 9.5, 'rgba(255,241,207,0.7)', { w: 500 });
  [['Dégâts', '86', '+24', 1], ['Portée', '5,5 m', '+1,5', 1], ['Cadence', '1,4 /s', '−0,2', 0], ['Chance de critique', '12 %', '+4', 1]].forEach((s, i) => { const y = 132 + i * 20; T(s[0], 642, y, 10.5, 'rgba(255,241,207,0.8)', { w: 500 }); T(s[1], 772, y, 11, CREME, { w: 700, al: 'right' }); T((s[3] ? '▲ ' : '▼ ') + s[2], 820, y, 9.5, s[3] ? '#7be08a' : '#ff7a6a', { w: 700, al: 'right' }); sk(`M642,${y + 6} h178`, 0.5, 'rgba(255,241,207,0.15)'); });
  soleil(650, 222, 7, '#ffd45a'); T('Jour : tranche les tirs clairs', 662, 226, 10, '#ffe7a0', { w: 600 });
  lune(650, 242, 6.5, '#d58bff'); T('Ombre : ×2 sur les démons clairs', 662, 246, 10, '#e2bcff', { w: 600 });
  ['« Un fil tendu entre deux toits,', 'la nuit où le sceau s\'est rompu. »'].forEach((l, i) => T(l, 642, 276 + i * 14, 10, 'rgba(255,241,207,0.6)', { f: TITRE, st: 'italic', w: 400 }));
  T('Emplacements de gemme', 642, 318, 9, 'rgba(255,241,207,0.65)', { w: 600 }); [0, 1, 2].forEach(i => { fl(poly([[770 + i * 20, 308], [777 + i * 20, 315], [770 + i * 20, 322], [763 + i * 20, 315]]), i === 0 ? '#3f84f0' : 'rgba(10,7,18,0.8)'); sk(poly([[770 + i * 20, 308], [777 + i * 20, 315], [770 + i * 20, 322], [763 + i * 20, 315]]), 1, GOLD); });
  bouton(640, 344, 92, 26, 'ÉQUIPER', 1); bouton(738, 344, 84, 26, 'AMÉLIORER', 0, 10.5);
}

function ecranFiche() {
  fondMenu(); onglets(1);
  panneau(12, 40, 236, 340, null);
  X.save(); X.clip(rrect(20, 48, 220, 150, 4)); X.fillStyle = lg(0, 48, 0, 198, [[0, '#3a2a5a'], [1, '#1a1230']]); X.fillRect(20, 48, 220, 150); blob(130, 100, 110, '255,200,90', 0.3); sk(circ(130, 120, 70), 1, 'rgba(226,178,74,0.3)'); at(126, 472, 2.05, 0, () => herosDebout('jour')); X.fillStyle = lg(0, 160, 0, 198, [[0, 'rgba(22,16,34,0)'], [1, 'rgba(22,16,34,0.95)']]); X.fillRect(20, 160, 220, 38); X.restore(); sk(rrect(20, 48, 220, 150, 4), 1, GOLD, 0.7);
  T('KAGÉ', 30, 190, 20, '#ffe27a', { f: TITRE, w: 700, ls: 2 }); T('Veilleur des toits', 232, 189, 10.5, CREME, { al: 'right', f: TITRE, st: 'italic', w: 400 });
  T('NIVEAU 7', 24, 216, 10, CREME, { w: 700, ls: 1.2 }); T('640 / 900', 236, 216, 9.5, 'rgba(255,241,207,0.7)', { al: 'right', w: 600 }); jauge(24, 221, 216, 7, 0.71, '#3f84f0', '#7be0ff');
  [['Vie', '5 éclats', '#f0452e'], ['Attaque', '128', '#ffb347'], ['Défense', '64', '#aab4c2'], ['Vitesse', '112', '#7be0ff'], ['Frôlement', '+15 % furie', '#d58bff'], ['Chaîne maximale', '×57', '#ffe27a'], ['Chance', '8 %', '#7be08a']].forEach((s, i) => { const y = 250 + i * 18.5; fl(poly([[28, y - 8], [32, y - 4], [28, y], [24, y - 4]]), s[2]); T(s[0], 38, y, 10.5, 'rgba(255,241,207,0.85)', { w: 500 }); T(s[1], 236, y, 11, CREME, { al: 'right', w: 700 }); sk(`M24,${y + 5.5} h212`, 0.5, 'rgba(255,241,207,0.13)'); });
  panneau(256, 40, 576, 340, 'ARBRE DE POUVOIRS');
  T('Points à dépenser', 760, 60, 10, 'rgba(255,241,207,0.75)', { al: 'right', w: 600 }); fl(circ(778, 56, 10), GOLD); T('3', 778, 60.5, 13, '#1a1024', { al: 'center', w: 800 });
  // trois branches
  const br = [{ c: '255,200,90', h: '#ffd45a', x: 372, n: 'JOUR' }, { c: '240,80,60', h: '#ff6a4c', x: 544, n: 'CHAÎNE' }, { c: '190,80,255', h: '#d58bff', x: 716, n: 'OMBRE' }];
  const ys = [326, 268, 210, 152], top = [544, 92];
  const nodes = []; br.forEach((b, bi) => ys.forEach((y, k) => { const dx = (k === 1 ? -34 : k === 2 ? 34 : 0) * (bi === 2 ? -1 : 1) * (bi === 1 ? 0 : 1); nodes.push({ x: b.x + dx, y, b: bi, k, on: (bi === 0 && k < 3) || (bi === 1 && k < 2) || (bi === 2 && k < 1) }); if (k === 1 || k === 2) nodes.push({ x: b.x - dx + (bi === 1 ? (k === 1 ? -46 : 46) : 0), y: y, b: bi, k, alt: 1, on: bi === 0 && k === 1 }); }));
  // liens
  const link = (a, b, on, c) => { const m = [(a.x + b.x) / 2 + (b.y - a.y) * 0.08, (a.y + b.y) / 2]; if (on) { X.save(); X.globalCompositeOperation = 'lighter'; ink([[a.x, a.y], m, [b.x, b.y]], 7, rgba(c, 0.3)); X.restore(); } ink([[a.x, a.y], m, [b.x, b.y]], on ? 3 : 2, on ? rgba(c, 1) : 'rgba(150,140,170,0.45)', 1, 0); };
  br.forEach((b, bi) => { const mine = nodes.filter(n => n.b === bi); for (let k = 0; k < 3; k++) mine.filter(n => n.k === k).forEach(a => mine.filter(n => n.k === k + 1).forEach(z => { if (a.alt && z.alt && bi !== 1) return; link(a, z, a.on && z.on, b.c); })); mine.filter(n => n.k === 3).forEach(a => link(a, { x: top[0], y: top[1] }, false, b.c)); });
  const sym = (n, col) => { const x = n.x, y = n.y; if (n.b === 0) soleil(x, y, n.alt ? 7 : 9, col); else if (n.b === 2) lune(x, y, n.alt ? 6.5 : 8.5, col); else { if (n.alt) fl(star(x, y, 4, 8, 3, 0.78), col); else { sk(circ(x - 3, y, 4.5, 3), 2, col); sk(circ(x + 3.5, y, 4.5, 3), 2, col); } } };
  nodes.forEach(n => { const b = br[n.b], r = n.alt ? 13 : 16.5; if (n.on) glow(n.x, n.y, r * 2.2, b.c, 0.55);
    fl(circ(n.x, n.y, r), n.on ? rg(n.x, n.y, r, [[0, rgba(b.c, 1)], [1, rgba(b.c, 0.55)]], n.x - 4, n.y - 5) : '#1c1528'); sk(circ(n.x, n.y, r), n.on ? 2 : 1.3, n.on ? '#fff6d8' : rgba(b.c, 0.55)); sym(n, n.on ? '#2a1408' : rgba(b.c, 0.6)); });
  br.forEach(b => { T(b.n, b.x, 364, 11, b.h, { al: 'center', w: 700, ls: 2 }); });
  fl(circ(544, 364, 0), '#000');
  // nœud final
  glow(top[0], top[1], 44, '255,255,255', 0.25); const tp = star(top[0], top[1], 8, 23, 18, 0); fl(tp, '#1c1528'); sk(tp, 1.6, CREME);
  X.save(); X.clip(circ(top[0], top[1], 14)); X.fillStyle = '#ffd45a'; X.fillRect(top[0] - 14, top[1] - 14, 14, 28); X.fillStyle = '#b060ff'; X.fillRect(top[0], top[1] - 14, 14, 28); X.restore(); sk(circ(top[0], top[1], 14), 1.2, '#1c1528');
  T('ÉCLIPSE', top[0], top[1] - 28, 10.5, CREME, { al: 'center', w: 700, ls: 2 }); 
  // nœud choisi + bulle
  const sel = nodes.find(n => n.b === 0 && n.k === 3); sk(circ(sel.x, sel.y, 21), 1.6, '#fff'); sk(circ(sel.x, sel.y, 25), 0.8, 'rgba(255,255,255,0.5)');
  const bx = 268, by = 70; fl(rrect(bx, by, 196, 62, 5), 'rgba(10,7,18,0.94)'); sk(rrect(bx, by, 196, 62, 5), 1.1, '#ffd45a'); sk(`M${sel.x - 8},${sel.y - 22} L${bx + 120},${by + 62}`, 1, '#ffd45a');
  T('Midi plein', bx + 10, by + 17, 12.5, '#ffe27a', { f: TITRE, w: 700, st: 'italic' }); T('coût : 2 points', bx + 186, by + 17, 9, 'rgba(255,241,207,0.7)', { al: 'right', w: 600 });
  T('En état Jour, chaque tir clair traversé', bx + 10, by + 34, 9.5, CREME, { w: 500 }); T('recharge la chaîne-fouet de 2 %.', bx + 10, by + 47, 9.5, CREME, { w: 500 });
  bouton(726, 74, 96, 24, 'APPRENDRE', 1, 10.5);
}

function ecranQuetes() { // grandes lettres : écran montré en petit
  fondMenu(); onglets(2, 1.5);
  panneau(12, 56, 330, 324, null);
  const q = [['◆', 'Le sceau du vieux quartier', 'Principale', 1, 0], ['◇', 'Les lanternes de Gen', 'Habitant · 2 / 5', 0, 0], ['◇', 'Un chat sur les toits', 'Habitant', 0, 0], ['◆', 'La nuit du sceau', 'Terminée', 0, 1]];
  q.forEach((e, i) => { const y = 68 + i * 76; if (e[3]) { fl(rrect(20, y, 314, 68, 5), 'rgba(226,178,74,0.2)'); sk(rrect(20, y, 314, 68, 5), 1.4, GOLD); }
    T(e[0], 32, y + 32, 24, e[0] === '◆' ? '#ffd45a' : '#9fd0ff', { w: 700 }); T(e[1], 62, y + 30, 19, e[4] ? 'rgba(255,241,207,0.45)' : CREME, { w: 700 }); T(e[2], 62, y + 54, 15.5, e[4] ? '#7be08a' : 'rgba(255,241,207,0.65)', { w: 500 }); if (e[4]) sk(`M296,${y + 30} l9,10 l16,-20`, 4, '#7be08a'); if (i < 3) sk(`M24,${y + 72} h306`, 0.6, 'rgba(255,241,207,0.15)'); });
  panneau(352, 56, 480, 324, null);
  T('Le sceau du vieux quartier', 372, 94, 25, '#ffe27a', { f: TITRE, w: 700, st: 'italic' });
  T('Un portail s\'est ouvert sous la ruelle des Lanternes.', 372, 126, 16.5, CREME, { w: 500 }); T('Ferme-le avant l\'aube.', 372, 148, 16.5, CREME, { w: 500 });
  [['Trouver les trois clés du portail', '2 / 3', 0], ['Entrer dans le donjon', '', 0], ['Vaincre le Porte-Lanternes', '', 0]].forEach((o, i) => { const y = 186 + i * 36; sk(rrect(372, y - 17, 20, 20, 3), 1.5, GOLD); if (i === 0) { fl(rrect(376, y - 13, 12, 12, 2), 'rgba(226,178,74,0.5)'); } T(o[0], 404, y, 18, i === 0 ? CREME : 'rgba(255,241,207,0.6)', { w: 600 }); if (o[1]) T(o[1], 812, y, 18, '#ffe27a', { al: 'right', w: 700 }); });
  sk('M372,290 h440', 0.7, 'rgba(226,178,74,0.5)'); T('RÉCOMPENSES', 372, 314, 13, 'rgba(255,241,207,0.7)', { w: 700, ls: 2 });
  caseObjet(372, 324, 46, 'e', icF(1)); caseObjet(426, 324, 46, 'r', icB(11)); medaille(496, 347, 12, 2); T('500', 514, 354, 19, CREME, { w: 700 }); T('+ 900 XP', 576, 354, 19, '#7be0ff', { w: 700 });
  bouton(680, 330, 134, 36, 'SUIVRE', 1, 16);
}

function ecranDialogue() {
  rue(); X.fillStyle = 'rgba(10,6,22,0.5)'; X.fillRect(0, 0, 844, 390);
  glow(170, 150, 200, '255,150,60', 0.35);
  at(168, 300, 1.55, 0, lanternier);
  X.save(); X.globalAlpha = 0.92; at(748, 336, 1.38, 0, () => { X.scale(-1, 1); herosDebout('jour'); }); X.restore();
  X.fillStyle = lg(0, 215, 0, 390, [[0, 'rgba(8,5,16,0)'], [0.3, 'rgba(8,5,16,0.9)'], [1, 'rgba(8,5,16,0.98)']]); X.fillRect(0, 215, 844, 175);
  panneau(24, 262, 796, 116, null);
  fl(P('M40,244 L262,244 L276,276 L40,276Z'), lg(0, 244, 0, 276, [[0, '#ffe7a0'], [1, '#d9982a']])); sk(P('M40,244 L262,244 L276,276 L40,276Z'), 1.2, '#fff6d8'); T('Gen, le lanternier', 54, 267, 19, '#22140a', { f: TITRE, w: 700, st: 'italic' });
  T('« Mes lanternes s\'éteignent une à une, masque blanc.', 46, 308, 20, CREME, { w: 500 }); T('Rallume-les, et la ruelle redeviendra sûre. »', 46, 336, 20, CREME, { w: 500 });
  fl(poly([[792, 352], [808, 352], [800, 364]]), GOLD);
  bouton(300, 212, 170, 38, '▸ J\'y vais.', 1, 17); bouton(480, 212, 160, 38, 'Plus tard.', 0, 17);
}

function ecranSauvegarde() {
  X.fillStyle = lg(0, 0, 0, 390, [[0, '#141034'], [0.6, '#3a2356'], [1, '#7a3550']]); X.fillRect(0, 0, 844, 390);
  glow(690, 90, 150, '255,230,190', 0.35); fl(circ(690, 90, 56), '#fff3d8'); fl(circ(672, 78, 12), 'rgba(200,170,150,0.3)'); fl(circ(706, 108, 8), 'rgba(200,170,150,0.3)');
  seed = 12; for (let i = 0; i < 70; i++) fl(circ(rr(0, 844), rr(0, 200), rr(0.5, 1.5)), 'rgba(255,255,255,' + rr(0.3, 0.9) + ')');
  for (let L = 0; L < 2; L++) { let x = -10; while (x < 850) { const w = rr(30, 70), h = rr(50, 150) * (L ? 0.7 : 1); X.fillStyle = L ? '#150f26' : '#2a1d44'; X.fillRect(x, 390 - h - (L ? 0 : 40), w, h + 40); if (R() < 0.5) { fl(P(`M${x - 5},${390 - h - (L ? 0 : 40)} L${x + w / 2},${390 - h - (L ? 14 : 54)} L${x + w + 5},${390 - h - (L ? 0 : 40)}Z`), L ? '#150f26' : '#2a1d44'); } for (let k = 0; k < 5; k++) if (R() < 0.5) { X.fillStyle = 'rgba(255,190,100,0.75)'; X.fillRect(x + rr(4, w - 8), 390 - h - (L ? 0 : 40) + rr(10, h), 3, 4); } x += w + rr(-4, 6); } }
  X.fillStyle = 'rgba(8,5,16,0.45)'; X.fillRect(0, 0, 844, 390);
  T('REPRENDRE LA VEILLE', 422, 44, 26, CREME, { f: TITRE, w: 700, al: 'center', ls: 4, sh: '#000' }); sk('M250,56 h344', 1, GOLD);
  const S = [['1', 'Vieux quartier', 'Niveau 7', '3 h 42', 1, 'jour'], ['2', 'Centre aux néons', 'Niveau 23', '14 h 05', 3, 'ombre'], ['3', null]];
  S.forEach((s, i) => { const x = 34 + i * 266, y = 74, w = 246, h = 300; panneau(x, y, w, h, null, { col: i === 0 ? '#ffe7a0' : GOLD });
    if (i === 0) { sk(rrect(x - 4, y - 4, w + 8, h + 8, 9), 2, '#fff'); }
    fl(circ(x + 30, y + 30, 17), i === 0 ? GOLD : 'rgba(20,14,30,0.9)'); sk(circ(x + 30, y + 30, 17), 1.2, GOLD); T(s[0], x + 30, y + 38, 22, i === 0 ? '#1a1024' : CREME, { al: 'center', f: TITRE, w: 700 });
    if (!s[1]) { X.save(); X.setLineDash([7, 6]); sk(circ(x + w / 2, y + 150, 46), 1.6, 'rgba(255,241,207,0.6)'); X.restore(); sk(`M${x + w / 2 - 18},${y + 150} h36 M${x + w / 2},${y + 132} v36`, 4, CREME); T('Nouvelle partie', x + w / 2, y + 236, 20, CREME, { al: 'center', f: TITRE, st: 'italic', w: 700 }); return; }
    portraitMasque(x + w / 2, y + 96, 48, s[5]);
    T(s[1], x + w / 2, y + 178, 21, '#ffe27a', { al: 'center', f: TITRE, w: 700, st: 'italic' }); T(s[2] + '  ·  ' + s[3], x + w / 2, y + 206, 17, CREME, { al: 'center', w: 600 });
    T('SCEAUX REFERMÉS', x + w / 2, y + 236, 11.5, 'rgba(255,241,207,0.7)', { al: 'center', w: 700, ls: 2 });
    for (let k = 0; k < 5; k++) { const cx = x + w / 2 - 80 + k * 40, cy = y + 264, on = k < s[4]; if (on) glow(cx, cy, 20, '255,200,90', 0.6); const p = star(cx, cy, 8, 14, 11, 0); fl(p, on ? '#ffd45a' : '#1c1528'); sk(p, 1.3, on ? '#fff6d8' : 'rgba(226,178,74,0.5)'); sk(circ(cx, cy, 6), 1.2, on ? '#7a4a08' : 'rgba(226,178,74,0.4)'); } });
}

// --- trois styles de cadre ---
function carteStyle(x, y, k) {
  const w = 318, h = 176;
  if (k === 0) { X.save(); X.translate(x, y); panneau(0, 0, w, h, null); X.restore(); }
  else if (k === 1) { shape(rrect(x, y, w, h, 3), '#f3e8cc', { lw: 2.4, shade: () => { blob(x + 60, y + 30, 160, '255,250,235', 0.7); for (let i = 0; i < 120; i++) fl(circ(rr(x, x + w), rr(y, y + h), rr(0.4, 1.2)), 'rgba(120,90,50,0.2)'); } }); ink([[x + 8, y + 9], [x + w / 2, y + 6], [x + w - 8, y + 9]], 4, '#1c1512', 0.9); ink([[x + 8, y + h - 8], [x + w / 2, y + h - 6], [x + w - 8, y + h - 9]], 3, '#1c1512', 0.9); }
  else { fl(rrect(x, y, w, h, 12), 'rgba(12,10,26,0.96)'); X.save(); X.shadowColor = '#35e0ff'; X.shadowBlur = 12; sk(rrect(x, y, w, h, 12), 2, '#35e0ff'); X.restore(); X.save(); X.shadowColor = '#ff3ea5'; X.shadowBlur = 10; sk(`M${x + 14},${y + 46} h${w - 28}`, 1.6, '#ff3ea5'); X.restore(); }
  const txt = k === 1 ? '#1c1512' : CREME, sub = k === 1 ? '#5a4a3c' : 'rgba(255,241,207,0.75)', acc = k === 0 ? '#ffe27a' : k === 1 ? '#b3261e' : '#35e0ff';
  X.save(); if (k !== 1) { caseObjet(x + 14, y + 58, 56, 'l', icF(3)); } else { shape(rrect(x + 14, y + 58, 56, 56, 3), '#fff8e6', { lw: 1.6 }); X.save(); X.clip(rrect(x + 14, y + 58, 56, 56, 3)); LW = 2.2; icF(3)(x + 42, y + 86, 56); LW = 1; X.restore(); }
  X.restore();
  T('Fil de Lune', x + 16, y + 34, 21, acc, { f: k === 2 ? UI : TITRE, w: 700, st: k === 2 ? '' : 'italic', ls: k === 2 ? 2 : 0 });
  T(k === 2 ? 'LÉGENDAIRE //' : 'Légendaire', x + w - 16, y + 33, 12, k === 1 ? '#b3261e' : RC.l, { al: 'right', w: 700, ls: 1 });
  [['Dégâts', '86'], ['Portée', '5,5 m'], ['Cadence', '1,4 /s']].forEach((s, i) => { T(s[0], x + 84, y + 76 + i * 20, 13, sub, { w: 500 }); T(s[1], x + 220, y + 76 + i * 20, 13.5, txt, { w: 700, al: 'right' }); });
  if (k === 0) bouton(x + 206, y + 134, 98, 28, 'ÉQUIPER', 1, 12);
  else if (k === 1) { shape(rrect(x + 232, y + 62, 62, 62, 4), '#c3271c', { lw: 1.6 }); T('ÉQUI', x + 263, y + 90, 16, '#fff4dc', { al: 'center', f: TITRE, w: 700 }); T('PER', x + 263, y + 110, 16, '#fff4dc', { al: 'center', f: TITRE, w: 700 }); note('papier, pinceau, tampon rouge', x + 16, y + 150, 17, { col: '#5a4a3c', rot: 0 }); }
  else { X.save(); X.shadowColor = '#ff3ea5'; X.shadowBlur = 10; sk(rrect(x + 206, y + 134, 98, 28, 4), 1.6, '#ff3ea5'); X.restore(); T('ÉQUIPER', x + 255, y + 153, 12, '#ff9ad0', { al: 'center', w: 700, ls: 2 }); }
}

papier(); titre('KAGÉ — les écrans du jeu de rôle', 'planche 2 / 3');
ecran(42, 76, 0.895, ecranInventaire); ecran(822, 76, 0.895, ecranFiche);
note('1. Inventaire et équipement : le héros au centre, six emplacements, le sac, la fiche de l\'objet choisi', 44, 462, 19.5, { rot: 0 });
note('2. Fiche du personnage et arbre de pouvoirs : trois branches qui se rejoignent', 824, 462, 19.5, { rot: 0 });
ecran(42, 486, 0.583, ecranQuetes); ecran(554, 486, 0.583, ecranDialogue); ecran(1066, 486, 0.583, ecranSauvegarde);
note('3. Journal de quêtes', 44, 748, 19.5, { rot: 0 }); note('4. Dialogue avec un habitant (deux réponses, jamais plus)', 556, 748, 19.5, { rot: 0 }); note('5. Sauvegarde : trois emplacements', 1068, 748, 19.5, { rot: 0 });
soustitre('Style des cadres — trois propositions', 42, 786);
seed = 90; [0, 1, 2].forEach(k => { carteStyle(60 + k * 352, 806, k); tag('ABC'[k], 60 + k * 352, 806, 14); });
note('A — laque sombre et filets d\'or\n     (celui des maquettes ci-dessus)', 1124, 826, 19); note('B — papier, encre et tampon rouge', 1124, 884, 19); note('C — verre noir et néons, pour le centre-ville', 1124, 914, 19);
note('→ mon choix : A partout, B pour les lettres et la carte,\n     C seulement dans le quartier des néons.', 1124, 950, 19, { col: '#b3261e' });
