'use strict';
const Q = new URLSearchParams(location.search), PAGE = Q.get('p') || 'heros';
const cv = document.getElementById('cv'), cx = cv.getContext('2d');
function txt(c, s, x, y, size, col, w = 700, al = 'left', font = 'Georgia, serif') { c.font = `${w} ${size}px ${font}`; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y) }

/* fond de vignette « portrait » : Jour doré à contre-jour, Ombre chair et sang */
function panneau(c, x, y, w, h, st, sd = 1) {
  seed(sd * 97 + (st == 'jour' ? 1 : 2));
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  if (st == 'jour') {
    let g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#eab66a'); g.addColorStop(.55, '#cf8a48'); g.addColorStop(1, '#8a4e32'); c.fillStyle = g; c.fillRect(x, y, w, h);
    glow(c, x + w * .66, y + h * .36, w * .7, '#ffe8a8', .75);
    // toits et poutres lointains en aplats pâles
    c.fillStyle = 'rgba(160,96,60,.28)'; c.beginPath(); c.moveTo(x, y + h * .55); c.lineTo(x + w * .2, y + h * .42); c.lineTo(x + w * .45, y + h * .5); c.lineTo(x + w * .45, y + h); c.lineTo(x, y + h); c.fill();
    c.fillStyle = 'rgba(140,80,52,.22)'; c.fillRect(x + w * .78, y + h * .25, w * .05, h); c.fillRect(x + w * .1, y + h * .3, w * .03, h);
    grain(c, x, y, w, h, 140, ['#fff4d0', '#c88a4a', '#f0c070'], .1, 26);
    for (let i = 0; i < 26; i++) { const px = x + rnd() * w, py = y + rnd() * h * .8; c.fillStyle = `rgba(255,250,220,${rr(.3, .8)})`; c.save(); c.translate(px, py); c.rotate(rr(0, 3)); c.fillRect(-2, -1, rr(3, 6), 2); c.restore() }
    g = c.createLinearGradient(x, y + h * .78, x, y + h); g.addColorStop(0, 'rgba(120,70,40,0)'); g.addColorStop(1, 'rgba(110,60,40,.55)'); c.fillStyle = g; c.fillRect(x, y + h * .7, w, h * .3);
  } else {
    let g = c.createLinearGradient(x, y, x, y + h); g.addColorStop(0, '#1a0810'); g.addColorStop(.6, '#3a0e16'); g.addColorStop(1, '#170408'); c.fillStyle = g; c.fillRect(x, y, w, h);
    glow(c, x + w * .7, y + h * .55, w * .8, '#c0201a', .75);
    glow(c, x + w * .5, y + h * .95, w * .6, '#ff3a1a', .35);
    // chair : veines et lambeaux en arrière-plan
    for (let i = 0; i < 14; i++) { c.save(); c.globalAlpha = .25; brush(c, [[x + rnd() * w, y + rnd() * h], [x + rnd() * w, y + rnd() * h], [x + rnd() * w, y + rnd() * h]], rr(3, 9), '#120206'); c.restore() }
    grain(c, x, y, w, h, 140, ['#5a1420', '#0a0206', '#8a2a2a'], .14, 28);
    for (let i = 0; i < 30; i++) { const px = x + rnd() * w, py = y + rnd() * h; c.fillStyle = `rgba(255,${Math.round(rr(60, 140))},60,${rr(.4, .9)})`; c.fillRect(px, py, 2, 2) }
  }
  c.restore();
}
function sol(c, x, y, st, rx = 90) { shadowBlob(c, x, y, rx, rx * .16, st == 'jour' ? .5 : .7, st == 'jour' ? '#3a1a10' : '#000') }
function fumee(c, x, y, w, h) { // volutes d'ombre qui montent du corps
  c.save(); for (let i = 0; i < 18; i++) { const px = x + rr(-w / 2, w / 2), py = y - rnd() * h; c.globalAlpha = rr(.25, .55); brush(c, [[px, py], [px + rr(-14, 14), py - rr(15, 30)], [px + rr(-20, 20), py - rr(35, 60)]], rr(4, 9), '#0a0208') } c.restore();
}

function planteHeros() {
  const W = 2000, H = 1010; cv.width = W; cv.height = H; const c = cx;
  c.fillStyle = '#140d12'; c.fillRect(0, 0, W, H);
  txt(c, 'KAGÉ — planche de style « illustré peint » · quatre héros, Jour et Ombre, en grand et à la taille du jeu', 30, 38, 24, '#f3e2c0');
  const PW = 360, PH = 400;
  HEROS.forEach((h, i) => {
    const bx = 30 + (i % 2) * 990, by = 64 + Math.floor(i / 2) * 470;
    txt(c, `${h.id} — ${h.nom}`, bx, by + 26, 28, '#ffd27a');
    c.font = '700 28px Georgia, serif'; const tw = c.measureText(`${h.id} — ${h.nom}`).width;
    txt(c, h.desc, bx + tw + 16, by + 24, 15, '#d8c6b0', 400, 'left', 'system-ui, sans-serif');
    ['jour', 'ombre'].forEach((st, j) => {
      const px = bx + j * (PW + 8), py = by + 40;
      panneau(c, px, py, PW, PH, st, i + 1);
      c.save(); c.beginPath(); c.rect(px, py, PW, PH); c.clip();
      const ox = px + PW * ({ A: .6, B: .52, C: .55, D: .36 }[h.id]), oy = py + PH - 34;
      sol(c, ox, oy, st);
      c.translate(ox, oy); const k = { A: .98, B: .9, C: 1.12, D: .94 }[h.id]; c.scale(k, k);
      setAmb(st, 1 / k);
      if (st == 'ombre') fumee(c, 0, -40, 120, 200);
      figure(c, cc => h.fn(cc, PAL[h.id][st], st), st == 'jour' ? ['rgba(255,236,170,.55)', 28] : ['rgba(255,40,20,.6)', 30]);
      c.restore();
      txt(c, st == 'jour' ? 'JOUR' : 'OMBRE', px + 12, py + PH - 12, 14, st == 'jour' ? '#5a3418' : '#ff8a7a', 800, 'left', 'system-ui, sans-serif');
    });
    miniPanneau(c, bx + 2 * (PW + 8), by + 40, 224, PH, h);
  });
}
function niveauxDeGris(c, x, y, w, h) { const im = c.getImageData(x, y, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const g = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; d[i] = d[i + 1] = d[i + 2] = g } c.putImageData(im, x, y) }
function planteDemon() {
  const W = 1800, H = 1080; cv.width = W; cv.height = H; const c = cx;
  c.fillStyle = '#140d12'; c.fillRect(0, 0, W, H);
  txt(c, 'KAGÉ — le démon « Panse-Gueule » et les deux familles de tirs ennemis', 30, 38, 24, '#f3e2c0');
  // grand démon
  panneau(c, 30, 60, 560, 560, 'ombre', 7);
  c.save(); c.beginPath(); c.rect(30, 60, 560, 560); c.clip();
  sol(c, 290, 580, 'ombre', 150);
  c.translate(330, 590); c.scale(-1.18, 1.18); setAmb('ombre', 1 / 1.18); seed(3);
  figure(c, cc => demonGrand(cc, DPAL.chair), ['rgba(255,40,20,.5)', 30]); c.restore();
  txt(c, 'Panse-Gueule', 44, 92, 26, '#ffd27a');
  txt(c, 'Un ventre-bouche sur pattes ; la jambe du livreur dépasse encore.', 44, 114, 14, '#e8cfc0', 400, 'left', 'system-ui, sans-serif');
  // minis : trois variantes, sur Jour et Ombre
  const mx = 610, mw = 400;
  ['jour', 'ombre'].forEach((st, j) => {
    const ty = 60 + j * 284; rue(c, mx, ty, mw, 276, st, 40 + j, { facade: false });
    c.save(); c.beginPath(); c.rect(mx, ty, mw, 276); c.clip();
    ['chair', 'clair', 'sombre'].forEach((v, i) => { dessineDemon(c, v, st, mx + 50 + i * 60, ty + 110, 1); dessineDemon(c, v, st, mx + 70 + i * 118, ty + 240, 2) });
    dessineMini(c, 'A', st, mx + 250, ty + 110, 1, -1);
    c.restore();
    txt(c, `${st == 'jour' ? 'JOUR' : 'OMBRE'} · ×1 (héros A pour l'échelle) · ×2 dessous · chair / clair / sombre`, mx + 8, ty + 16, 11, 'rgba(255,240,220,.9)', 600, 'left', 'system-ui, sans-serif');
  });
  // les tirs en grand
  const bx = 1030; c.fillStyle = '#1e141a'; c.fillRect(bx, 60, 740, 560);
  txt(c, 'Les deux tirs ennemis', bx + 20, 96, 24, '#ffd27a');
  const L = [
    ['jour', 'Tir CLAIR', 'cyan électrique, cœur blanc, plein, cerné de bleu nuit', 'traverse le héros en Jour, blesse en Ombre'],
    ['ombre', 'Tir SOMBRE', 'vert acide en anneau, pupille noire, halo', 'traverse le héros en Ombre, blesse en Jour'],
  ];
  L.forEach(([t, n, d1, d2], i) => {
    const y = 180 + i * 150; c.fillStyle = i ? '#2a0c12' : '#c9a072'; c.fillRect(bx + 20, y - 60, 160, 120);
    tir(c, bx + 100, y, 34, t);
    txt(c, n, bx + 200, y - 20, 22, i ? '#c8ff5a' : '#5aeaff', 800, 'left', 'system-ui, sans-serif');
    txt(c, d1, bx + 200, y + 6, 15, '#e8d8c8', 400, 'left', 'system-ui, sans-serif'); txt(c, d2, bx + 200, y + 28, 15, '#e8d8c8', 400, 'left', 'system-ui, sans-serif');
  });
  txt(c, 'Règle de palette : ces deux teintes n\'existent nulle part ailleurs (ni décor, ni héros, ni démons).', bx + 20, 500, 14, '#e8d8c8', 400, 'left', 'system-ui, sans-serif');
  txt(c, 'Formes différentes (plein / anneau) pour les daltoniens. Tir du joueur : trait fin, pâle, translucide.', bx + 20, 522, 14, '#e8d8c8', 400, 'left', 'system-ui, sans-serif');
  for (let i = 0; i < 6; i++) tirJoueur(c, bx + 60 + i * 26, 570 - i * 4, -.15, 18);
  for (let i = 0; i < 3; i++) { tir(c, bx + 260 + i * 34, 570, 7, 'jour'); tir(c, bx + 380 + i * 34, 570, 7, 'ombre') }
  // rues + rideau de tirs, couleur puis niveaux de gris
  ['jour', 'ombre'].forEach((st, j) => {
    const x = 30 + j * 880, y = 650, w = 860, h = 400; rue(c, x, y, w, h, st, 77);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); seed(5);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, R = 70 + k * 60; tir(c, x + 300 + Math.cos(a) * R, y + 240 + Math.sin(a) * R * .8, 6.5, (i + k) % 2 ? 'jour' : 'ombre') }
    for (let i = 0; i < 14; i++) tir(c, x + 560 + i * 18, y + 150 + Math.sin(i * .7) * 40, 6.5, 'jour');
    for (let i = 0; i < 14; i++) tir(c, x + 560 + i * 18, y + 300 + Math.cos(i * .7) * 40, 6.5, 'ombre');
    dessineMini(c, 'A', st, x + 300, y + 262, 1, 1);
    c.restore();
    niveauxDeGris(c, x + w - 260, y + h - 130, 260, 130);
    c.strokeStyle = '#fff'; c.lineWidth = 1; c.strokeRect(x + w - 260.5, y + h - 130.5, 260, 130);
    txt(c, `${st == 'jour' ? 'RUE DE JOUR' : "RUE D'OMBRE"} · tirs à la taille du jeu · coin bas-droit en niveaux de gris`, x + 10, y + 20, 13, '#fff', 700, 'left', 'system-ui, sans-serif');
  });
}
function scene(st) {
  const W = 844, H = 390; cv.width = W; cv.height = H; const c = cx;
  rue(c, 0, 0, W, H, st, 123);
  seed(31);
  // restes et sang séché (teinte du sol), quelques gouttes vives à ramasser
  for (let i = 0; i < 5; i++) { const x = rr(60, 780), y = rr(130, 370); c.fillStyle = st == 'jour' ? 'rgba(120,40,40,.28)' : 'rgba(30,0,4,.5)'; c.beginPath(); c.ellipse(x, y, rr(18, 34), rr(8, 14), rr(-.5, .5), 0, TAU); c.fill() }
  for (let i = 0; i < 4; i++) { const x = rr(100, 760), y = rr(150, 360); c.fillStyle = '#d0122a'; trace(c, [[x, y - 6, 1], [x + 4, y + 1], [x, y + 4], [x - 4, y + 1]]); c.fill(); c.strokeStyle = '#2a0408'; c.lineWidth = 1.5; c.stroke() }
  const hx = 300, hy = 268;
  // démons
  const D = [['clair', 520, 170, 1.2], ['sombre', 640, 250, 1], ['chair', 700, 150, 1], ['sombre', 560, 330, 1.1], ['clair', 150, 170, 1]];
  D.forEach(([v, x, y, g]) => dessineDemon(c, v, st, x, y, 1, x > hx ? -1 : 1, g));
  // tirs du joueur (discrets)
  for (let i = 0; i < 7; i++) tirJoueur(c, hx + 40 + i * 30, hy - 30 - i * 14, -.44, 16);
  // rideau de tirs : anneau du gros clair, spirale du sombre, éventail du chair
  seed(8);
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, R = 62; tir(c, 520 + Math.cos(a) * R, 150 + Math.sin(a) * R * .85, 6, 'jour') }
  for (let i = 0; i < 16; i++) { const a = i * .55, R = 20 + i * 7; tir(c, 640 + Math.cos(a) * R, 230 + Math.sin(a) * R * .8, 6, 'ombre') }
  for (let i = 0; i < 7; i++) { const a = Math.PI * .7 + i * .12; for (let k = 1; k < 4; k++) tir(c, 700 + Math.cos(a) * k * 46, 130 + Math.sin(a) * k * 40, 6, k % 2 ? 'jour' : 'ombre') }
  for (let i = 0; i < 6; i++) tir(c, 560 - i * 34, 316 - i * 6, 6, 'ombre');
  for (let i = 0; i < 5; i++) tir(c, 180 + i * 26, 190 + i * 10, 6, 'jour');
  dessineMini(c, 'A', st, hx, hy, 1.1, 1);
  // interface minimale aux bords
  for (let i = 0; i < 3; i++) { c.fillStyle = '#d0122a'; c.strokeStyle = '#1a0408'; c.lineWidth = 2; const x = 18 + i * 22, y = 18; trace(c, [[x, y + 4], [x + 5, y - 2], [x + 9, y + 2], [x + 13, y - 2], [x + 18, y + 4], [x + 9, y + 14, 1]]); c.fill(); c.stroke() }
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(W - 110, 12, 96, 10); c.fillStyle = st == 'jour' ? '#f0c040' : '#a040ff'; c.fillRect(W - 110, 12, 60, 10);
  c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.arc(70, H - 64, 40, 0, TAU); c.stroke(); c.beginPath(); c.arc(W - 70, H - 64, 40, 0, TAU); c.stroke();
}
if (PAGE == 'heros') planteHeros();
if (PAGE == 'demon') planteDemon();
if (PAGE == 'jour' || PAGE == 'ombre') scene(PAGE);
window.__fini = true;
