'use strict';
// ───────── Décor « denoyez » : Belleville, de la rue Dénoyez aux toits puis au belvédère, sous la pluie, au crépuscule. ─────────
// Cinq plans de parallaxe désaturés (horizon, toits lointains, métro aérien, immeubles, immeubles proches + boulevard),
// un plan de jeu plus franc (rue, zinc, ardoise, terrasse, belvédère, caisses, échafaudages) et un avant-plan.
// Éléments vivants : linge, enseignes, fumées, pigeons, fenêtres, réverbères, rame de métro, circulation, lucioles de la Régie.
// Le décor ajoute au format de base un crochet « vivant(c, t) » (repère monde, après les plateformes) : voir la greffe en fin de fichier.
(function () {
  const D = Dessin;
  const NACRE = '#bff8ff';

  // ── outils de peinture ──
  function lueur(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.alpha(col, a)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function plus(c, f) { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); }
  function brume(c, larg, y0, y1, col, a) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, a)); c.fillStyle = g; c.fillRect(0, y0, larg, y1 - y0 + 200); }
  function nuages(c, r, L, y, n, col, a, bord) {
    for (let i = 0; i < n; i++) {
      const x = r() * L, w = 120 + r() * 260, h = 6 + r() * 12, yy = y + (r() - .5) * 36;
      c.globalAlpha = a; c.fillStyle = col;
      D.rrect(c, x - w / 2, yy, w, h, h / 2); c.fill();
      D.rrect(c, x - w * .32, yy - h * .6, w * .5, h, h / 2); c.fill();
      D.rrect(c, x - w * .05, yy + h * .5, w * .45, h * .7, h * .35); c.fill();
      if (bord) { c.globalAlpha = a * .6; c.fillStyle = bord; D.rrect(c, x - w / 2 + 8, yy + h - 1.5, w - 16, 1.5, .7); c.fill(); D.rrect(c, x - w * .02, yy + h * 1.2 - 1.2, w * .38, 1.2, .6); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  // immeuble parisien simplifié. pal : {mur, toit, corn, vitre, lum[], lisere, jour} ; s = échelle ; det = détail 0…3 ; note = liste où ranger quelques fenêtres allumées
  function immeuble(c, r, x, w, haut, base, pal, s, det, note) {
    const rh = 22 * s, fy0 = haut + rh, bw = (15 + r() * 5) * s, n = Math.max(1, Math.floor((w - 8 * s) / bw)), m = (w - n * bw) / 2;
    let k = 1 + (r() * 3 | 0);
    while (k--) {            // souches et mitrons
      const cw = (6 + r() * 14) * s, ch = (8 + r() * 12) * s, cx = x + 5 * s + r() * Math.max(1, w - cw - 10 * s);
      c.fillStyle = pal.corn; c.fillRect(cx, haut - ch, cw, ch + 2);
      c.fillStyle = pal.toit; c.fillRect(cx - s, haut - ch - 1.5 * s, cw + 2 * s, 1.8 * s);
      const np = Math.max(1, Math.floor(cw / (4 * s)));
      for (let i = 0; i < np; i++) { const ph = (3 + r() * 4) * s; c.fillStyle = pal.corn; c.fillRect(cx + (i + .5) * cw / np - 1.1 * s, haut - ch - 1.5 * s - ph, 2.2 * s, ph); }
      if (pal.lisere) { c.fillStyle = pal.lisere; c.fillRect(cx + cw - s, haut - ch, s, ch); }
    }
    if (det >= 2 && r() < .5) { const ax = x + 8 * s + r() * (w - 16 * s), ah = (18 + r() * 16) * s; c.fillStyle = pal.corn; c.fillRect(ax, haut - ah, s, ah); for (let i = 0; i < 3; i++) c.fillRect(ax - (6 - i) * s, haut - ah + i * 3 * s, (12 - 2 * i) * s, .8 * s); }
    if (det >= 2 && r() < .22) {      // château d'eau sur le toit
      const ax = x + 14 * s + r() * Math.max(1, w - 28 * s); c.fillStyle = pal.corn;
      c.fillRect(ax - 7 * s, haut - 12 * s, 1.4 * s, 12 * s); c.fillRect(ax + 5.6 * s, haut - 12 * s, 1.4 * s, 12 * s);
      c.fillRect(ax - 9 * s, haut - 28 * s, 18 * s, 17 * s); D.poly(c, [ax - 10 * s, haut - 28 * s, ax, haut - 35 * s, ax + 10 * s, haut - 28 * s]); c.fill();
      if (pal.lisere) { c.fillStyle = pal.lisere; c.fillRect(ax + 8 * s, haut - 28 * s, s, 17 * s); }
    }
    c.fillStyle = pal.mur; c.fillRect(x, fy0, w, base - fy0);
    c.fillStyle = pal.toit; c.beginPath(); c.moveTo(x - 1.5 * s, fy0); c.lineTo(x + 3.5 * s, haut); c.lineTo(x + w - 3.5 * s, haut); c.lineTo(x + w + 1.5 * s, fy0); c.closePath(); c.fill();
    if (pal.lisere) { c.fillStyle = pal.lisere; c.fillRect(x + 3.5 * s, haut, w - 7 * s, 1.1 * s); }
    if (det >= 1) for (let i = 0; i < n; i++) {     // lucarnes
      const bx = x + m + (i + .5) * bw, lw = 6.5 * s, lh = rh - 9 * s;
      c.fillStyle = pal.corn; c.fillRect(bx - lw / 2 - s, haut + 6 * s, lw + 2 * s, lh + 2 * s);
      c.fillStyle = r() < pal.jour ? U.choix(r, pal.lum) : pal.vitre; c.fillRect(bx - lw / 2, haut + 7.2 * s, lw, lh);
    }
    c.fillStyle = pal.corn; c.fillRect(x - 2 * s, fy0 - s, w + 4 * s, 2.4 * s);
    const fh = 25 * s, ww = 7.5 * s, wh = 15 * s; let et = 0;
    for (let fy = fy0 + 7 * s; fy < base; fy += fh, et++) {
      for (let i = 0; i < n; i++) {
        const bx = x + m + (i + .5) * bw, allume = r() < pal.jour;
        c.fillStyle = allume ? U.choix(r, pal.lum) : pal.vitre; c.fillRect(bx - ww / 2, fy, ww, wh);
        if (det >= 3) { c.fillStyle = pal.mur; c.fillRect(bx - .4 * s, fy, .8 * s, wh); c.fillRect(bx - ww / 2, fy + 5 * s, ww, .8 * s); }
        if (note && fy < 330 && note.length < 22 && (allume ? r() < .7 : r() < .12)) note.push({ x: bx - ww / 2, y: fy, w: ww, h: wh, on: allume, s: r() });
      }
      if (det >= 2 && (et === 1 || et === 4)) { c.fillStyle = pal.corn; c.fillRect(x - s, fy + wh + .5 * s, w + 2 * s, 1.6 * s); for (let bx = x + 2; det >= 3 && bx < x + w; bx += 3 * s) c.fillRect(bx, fy + wh - 3 * s, .7 * s, 4 * s); }
    }
    if (pal.lisere) { c.fillStyle = pal.lisere; c.fillRect(x + w - 1.3 * s, fy0 + 1.4 * s, 1.3 * s, base - fy0); }
  }
  function rangee(c, r, larg, y0, y1, base, wMin, wMax, pal, s, det, note) {
    let x = -20;
    while (x < larg + 20) { const w = wMin + r() * (wMax - wMin); immeuble(c, r, x, w, y0 + r() * (y1 - y0), base, pal, s, det, note); x += w + (r() < .25 ? 4 + r() * 10 : 0); }
  }
  function grue(c, x, y, h, col) {
    c.fillStyle = col; c.fillRect(x - 1, y - h, 2, h); c.fillRect(x - 22, y - h, 78, 1.6); c.fillRect(x - 22, y - h, 1.6, 7);
    c.strokeStyle = col; c.lineWidth = .7; c.beginPath(); c.moveTo(x, y - h - 9); c.lineTo(x + 56, y - h); c.moveTo(x, y - h - 9); c.lineTo(x - 22, y - h); c.moveTo(x, y - h - 9); c.lineTo(x, y - h); c.moveTo(x + 34, y - h); c.lineTo(x + 34, y - h + 16); c.stroke();
  }
  // fenêtre du plan de jeu (cadre d'encre, croisillons)
  function fenetre(c, x, y, w, h, allumee, chaud) {
    c.fillStyle = '#161228'; c.fillRect(x - 1.6, y - 1.6, w + 3.2, h + 3.2);
    if (allumee) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, chaud ? '#ffe2a0' : '#d8f4ff'); g.addColorStop(1, chaud ? '#f79a58' : '#7cc6e6'); c.fillStyle = g; } else c.fillStyle = '#1d2348';
    c.fillRect(x, y, w, h);
    if (!allumee) { c.fillStyle = 'rgba(170,190,255,.14)'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * .5); c.lineTo(x + w * .6, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h * .2); c.closePath(); c.fill(); }
    else { c.fillStyle = 'rgba(60,30,50,.35)'; c.fillRect(x, y + h * .62, w, h * .38); }      // rideau bas
    c.fillStyle = '#161228'; c.fillRect(x + w / 2 - .6, y, 1.2, h); c.fillRect(x, y + h * .36, w, 1.1);
  }
  function plante(c, r, x, y, s) {
    for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#2f7a5c' : '#235f52'; D.ovale(c, x + (r() - .5) * 12 * s, y - 3 * s - r() * 8 * s, (3 + r() * 3) * s, (4 + r() * 4) * s, (r() - .5)); c.fill(); }
    c.fillStyle = '#5fd29a'; for (let i = 0; i < 3; i++) c.fillRect(x + (r() - .5) * 10 * s, y - 6 * s - r() * 8 * s, 1.2, 1.2);
  }
  // bande où l'on court : aplat mouillé + flaques + filet clair. B = épaisseur
  function bandeMouillee(c, r, l, B, haut, bas, filet) {
    const g = c.createLinearGradient(0, 0, 0, B); g.addColorStop(0, haut); g.addColorStop(1, bas); c.fillStyle = g;
    D.rrect(c, -5, 0, l + 10, B + 4, 2); c.fill();
    c.save(); c.beginPath(); c.rect(-5, 0, l + 10, B); c.clip();
    for (let i = 0; i < l / 20; i++) { const x = r() * l, w = 5 + r() * 24, chaud = r() < .5; c.fillStyle = chaud ? 'rgba(255,180,140,.16)' : 'rgba(160,220,255,.13)'; c.fillRect(x, 0, w, B); }
    for (let i = 0; i < l / 55; i++) { const x = r() * l, w = 12 + r() * 26, y = 5 + r() * 7; c.fillStyle = 'rgba(20,22,54,.5)'; D.ovale(c, x, y, w, 2.2 + r() * 1.5, 0); c.fill(); c.strokeStyle = 'rgba(205,225,255,.34)'; c.lineWidth = .7; c.beginPath(); c.ellipse(x, y, w, 2.6, 0, 3.4, 6); c.stroke(); }
    c.restore();
    c.fillStyle = filet; c.fillRect(-5, B - .6, l + 10, 1.3); c.fillStyle = 'rgba(200,215,255,.6)'; c.fillRect(-4, 0, l + 8, .9);
  }
  function fonduBas(c, l, y0, prof, a) { const g = c.createLinearGradient(0, y0, 0, prof); g.addColorStop(0, 'rgba(10,7,26,0)'); g.addColorStop(1, 'rgba(10,7,26,' + a + ')'); c.fillStyle = g; c.fillRect(-8, y0, l + 16, prof); }

  // ── listes des éléments vivants des plans lointains (remplies à la peinture) ──
  const FEN = [[], [], [], [], []];
  let p; // (réservé)

  // ═════════ plateformes ═════════
  const PALETTES = [
    { zincH: '#5a67a0', zincB: '#3b4478', brisH: '#3d4680', brisB: '#2a3060', joint: '#222750', mur: '#4a3b62', mur2: '#584670', filet: '#c8d6ff' },     // zinc bleu
    { zincH: '#5f5c98', zincB: '#40396f', brisH: '#463a72', brisB: '#30285a', joint: '#261f48', mur: '#553c5c', mur2: '#66486a', filet: '#d8ccff' },     // ardoise violette
    { zincH: '#4f7390', zincB: '#31506e', brisH: '#34526e', brisB: '#253b58', joint: '#1c2c48', mur: '#3f4666', mur2: '#4c5478', filet: '#c4ecff' }      // zinc vert-de-gris
  ];
  function facade(c, p, r, prof, pal, y0) {
    const l = p.l;
    c.fillStyle = pal.mur; c.fillRect(0, y0, l, prof - y0);
    c.fillStyle = 'rgba(18,12,38,.28)'; for (let y = y0 + 12; y < prof; y += 13) c.fillRect(0, y, l, 1);
    const pas = 40, nf = Math.max(1, Math.floor((l - 16) / pas)), mf = (l - nf * pas) / 2;
    for (let i = 0; i < nf; i++) {
      const x = mf + i * pas + 13, al = r() < .36, chaud = r() < .8;
      c.fillStyle = pal.mur2; c.fillRect(x - 3, y0 + 11, 20, 3);
      fenetre(c, x, y0 + 16, 14, 30, al, chaud);
      if (al) { plus(c, () => lueur(c, x + 7, y0 + 31, 34, chaud ? '#ff9a50' : '#7fd0ff', .22)); p.vif.push({ g: 'fen', x: p.x + x, y: p.y + y0 + 16, w: 14, h: 30, s: r(), o: null, m: 0 }); }
      if (r() < .4) { c.fillStyle = '#2a2440'; c.fillRect(x - 5, y0 + 16, 4, 30); c.fillRect(x + 15, y0 + 16, 4, 30); c.fillStyle = 'rgba(255,255,255,.06)'; for (let y = y0 + 18; y < y0 + 46; y += 3) { c.fillRect(x - 5, y, 4, .7); c.fillRect(x + 15, y, 4, .7); } }
      if (r() < .3) { c.fillStyle = '#7a3d38'; c.fillRect(x - 2, y0 + 44, 18, 5); plante(c, r, x + 7, y0 + 45, .8); }      // jardinière
      fenetre(c, x, y0 + 70, 14, 30, r() < .2, true);
    }
    // balcon filant
    c.fillStyle = '#17132a'; c.fillRect(-2, y0 + 48, l + 4, 2.5); c.fillRect(0, y0 + 40, l, 1); for (let x = 2; x < l; x += 4) c.fillRect(x, y0 + 40, .9, 9);
    // descente d'eau
    const gx = r() < .5 ? 5 : l - 7; c.fillStyle = '#2b2948'; c.fillRect(gx, y0 - 2, 2.6, prof); c.fillStyle = 'rgba(190,210,255,.25)'; c.fillRect(gx, y0 - 2, .8, prof);
  }
  // ═════════ la rue : palettes et motifs de façade ═════════
  const MURS = [['#4c3448', '#3a2738', '#62465c'], ['#353b64', '#282c4e', '#474e7c'], ['#2e4852', '#22363e', '#3e5c66'], ['#4e4359', '#3a3144', '#62566f'], ['#56393d', '#412a2f', '#6c4a4c'], ['#3b3260', '#2b2448', '#4e4374']];
  const TAGS = ['#ff5a8a', '#4fe3ff', '#ffc94a', '#7dffb0', '#b58cff', '#ff8a4a', '#f2f0ff'];
  const NEONS = [['BAR', '#ff4f9a'], ['PHO', '#4fe3ff'], ['TATOO', '#ffb347'], ['24H', '#7dffb0'], ['DISQUES', '#b58cff'], ['THÉ', '#ff8a4a'], ['CLUB', '#4fe3ff'], ['PIZZA', '#ff5a5a']];
  // signature à la bombe : une ligne nerveuse d'un seul geste
  function griffe(c, r, x, y, col, a) {
    c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = 1.2; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + 8);
    let px = x; for (let k = 0; k < 4; k++) { const w = 5 + r() * 5, h = 6 + r() * 7; c.bezierCurveTo(px + w * .2, y + 8 - h * 1.6, px + w * 1.2, y + 8 - h, px + w * .7, y + 8 + r() * 3); c.quadraticCurveTo(px + w * .4, y + 12, px + w * 1.3, y + 8); px += w * 1.3; }
    c.moveTo(x - 3, y + 13 + r() * 2); c.quadraticCurveTo((x + px) / 2, y + 10, px + 6, y + 12.5); c.stroke();
    c.fillStyle = col; c.fillRect(px + 4, y + 2, 1.6, 1.6); c.restore();
  }
  // lettrage en blocs anguleux (remplissage, ombre portée, filet clair, coulures)
  function lettrage(c, r, x, y, w, h, a) {
    const n = Math.max(3, Math.min(6, Math.round(w / 15))), lw = w / n, c1 = U.choix(r, TAGS), c2 = U.choix(r, TAGS);
    c.save(); c.globalAlpha = a;
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < n; k++) {
      const bx = x + k * lw + (pass ? 0 : 2.2), by = y + (k % 2) * h * .12 + (pass ? 0 : 2.2), bw = lw * 1.08, bh = h * (.78 + (k * 37 % 5) * .04), pen = (k % 3 - 1) * 2.4;
      D.poly(c, [bx + pen, by, bx + bw + pen, by + 1.6, bx + bw, by + bh, bx + bw * .62, by + bh - 1, bx + bw * .5, by + bh * .55, bx + bw * .38, by + bh, bx, by + bh - 1.4]);
      c.fillStyle = pass ? (k % 2 ? c1 : U.teinte(c1, c2, .5)) : '#120e26'; c.fill();
      if (pass) { c.strokeStyle = '#120e26'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(bx + pen + 2, by + 2.6, bw * .5, 1.1); if (r() < .4) { c.fillStyle = c1; c.fillRect(bx + bw * .3, by + bh - 1, 1.3, 3 + r() * 7); } }
    }
    c.restore();
  }
  // pochoir : le moineau (la marque du quartier, et le nom du pistolet de Solal)
  function moineau(c, x, y, s, col, a) {
    c.save(); c.globalAlpha = a; c.fillStyle = col; c.translate(x, y); c.scale(s, s);
    D.poly(c, [-7, 0, -2, -5, 4, -5.5, 7, -8, 8.5, -6.5, 11.5, -6, 8.6, -4.6, 6, 0, 1, 2.5, -4, 2, -11, 5]); c.fill(); c.fillRect(-.5, 2, .9, 4); c.fillRect(2.4, 2, .9, 4);
    c.restore();
  }
  // rideau de fer : lames, coffre, serrure — et ce que la rue a peint dessus
  function rideau(c, r, x, y, w, h, tag) {
    c.fillStyle = '#15122a'; c.fillRect(x - 2.4, y - 6, w + 4.8, h + 6);
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#4a4a6c'); g.addColorStop(1, '#34334f'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = '#585a80'; c.fillRect(x - 2.4, y - 6, w + 4.8, 5); c.fillStyle = 'rgba(210,220,255,.35)'; c.fillRect(x - 2.4, y - 6, w + 4.8, .8);
    if (tag) {
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
      const k = r();
      if (k < .55) { lettrage(c, r, x + 4, y + h * .2, w - 8, h * .55, .86); griffe(c, r, x + 4 + r() * (w - 44), y + 3, U.choix(r, TAGS), .6); }
      else if (k < .8) { const col = U.choix(r, TAGS), col2 = U.choix(r, TAGS); c.globalAlpha = .7; c.fillStyle = col2; D.poly(c, [x, y + h, x + w * .35, y + h * .3, x + w * .6, y + h]); c.fill(); c.fillStyle = col; D.disque(c, x + w * .62, y + h * .42, h * .24); c.fill(); c.fillStyle = '#120e26'; D.disque(c, x + w * .62, y + h * .42, h * .1); c.fill(); c.globalAlpha = 1; moineau(c, x + w * .25, y + h * .3, 1.5, '#f2f0ff', .8); }
      else { for (let i = 0; i < 3; i++) griffe(c, r, x + 3 + r() * (w - 40), y + 5 + i * h * .28, U.choix(r, TAGS), .7); moineau(c, x + w * .7, y + h * .6, 1.3, U.choix(r, TAGS), .75); }
      c.restore();
    }
    c.fillStyle = 'rgba(10,8,26,.34)'; for (let yy = y + 2.6; yy < y + h; yy += 3.4) c.fillRect(x, yy, w, .9);          // les lames passent par-dessus la peinture
    c.fillStyle = 'rgba(220,228,255,.1)'; for (let yy = y + 1.2; yy < y + h; yy += 3.4) c.fillRect(x, yy, w, .7);
    c.fillStyle = '#15122a'; c.fillRect(x, y + h - 3, w, 3); c.fillRect(x + w / 2 - 2.4, y + h - 7, 4.8, 5); c.fillStyle = '#c9a24a'; c.fillRect(x + w / 2 - 1.2, y + h - 5.6, 2.4, 2.4);
  }
  // porte d'immeuble : imposte éclairée, digicode, plaque de numéro
  function porte(c, r, x, pal, n) {
    const col = ['#2c4a52', '#5a2f36', '#2f3a66', '#3c4a3a'][n % 4];
    c.fillStyle = '#15122a'; c.fillRect(x - 1.6, -50, 19.2, 50);
    c.fillStyle = col; c.fillRect(x, -40, 16, 40); c.fillStyle = U.teinte(col, '#ffffff', .16); c.fillRect(x, -40, 5, 40);
    c.fillStyle = 'rgba(10,8,26,.4)'; c.fillRect(x + 2.4, -36, 11.2, 14); c.fillRect(x + 2.4, -19, 11.2, 15); c.fillStyle = '#c9a24a'; c.fillRect(x + 12.4, -21, 1.6, 3);
    const al = r() < .5; c.fillStyle = al ? '#f2b468' : '#1d2348'; c.fillRect(x, -48.4, 16, 7); c.fillStyle = '#15122a'; c.fillRect(x + 7.4, -48.4, 1.2, 7);
    if (al) plus(c, () => lueur(c, x + 8, -45, 16, '#ff9a50', .3));
    c.fillStyle = '#15122a'; c.fillRect(x + 19.5, -32, 4, 6.4); c.fillStyle = '#7dffb0'; c.fillRect(x + 20.6, -31, 1.2, 1.2);
    c.fillStyle = '#3b6ad8'; c.fillRect(x + 4.4, -56.5, 7.2, 5); c.fillStyle = '#f2f0ff'; c.fillRect(x + 6.4, -55.2, 3.2, 2.4);
    c.fillStyle = '#4b4468'; c.fillRect(x - 3, -2, 22, 2);
  }
  // porte cochère : deux vantaux sous un linteau à pans coupés
  function cochere(c, r, x, pal, n) {
    const col = ['#3a2f56', '#2c4a52', '#4a2f3a'][n % 3], w = 38;
    c.fillStyle = '#15122a'; D.poly(c, [x - 2, 0, x - 2, -50, x + 6, -60, x + w - 6, -60, x + w + 2, -50, x + w + 2, 0]); c.fill();
    c.fillStyle = col; D.poly(c, [x, 0, x, -49, x + 7, -57.6, x + w - 7, -57.6, x + w, -49, x + w, 0]); c.fill();
    c.fillStyle = U.teinte(col, '#ffffff', .14); D.poly(c, [x, 0, x, -49, x + 7, -57.6, x + w / 2 - .6, -57.6, x + w / 2 - .6, 0]); c.fill();
    c.fillStyle = 'rgba(10,8,26,.38)'; for (const dx of [3.4, w / 2 + 2]) { c.fillRect(x + dx, -44, w / 2 - 5.6, 17); c.fillRect(x + dx, -23, w / 2 - 5.6, 19); }
    c.fillStyle = '#15122a'; c.fillRect(x + w / 2 - .8, -57.6, 1.6, 57.6); c.fillStyle = '#c9a24a'; c.fillRect(x + w / 2 - 3.6, -25, 1.6, 3.4); c.fillRect(x + w / 2 + 2, -25, 1.6, 3.4);
    c.fillStyle = '#3b6ad8'; c.fillRect(x + w / 2 - 4, -68, 8, 5.4); c.fillStyle = '#f2f0ff'; c.fillRect(x + w / 2 - 1.8, -66.6, 3.6, 2.6);
    c.fillStyle = '#4b4468'; c.fillRect(x - 3, -2, w + 6, 2);
  }
  // fresque : grands aplats anguleux à demi effacés, affiches collées, signatures
  function fresque(c, r, x, y, w, h) {
    if (w < 30) return;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const c1 = TAGS[(r() * 6) | 0], c2 = TAGS[(r() * 6) | 0], c3 = TAGS[(r() * 6) | 0], k = r();
    c.globalAlpha = .42;
    if (k < .4) { c.fillStyle = c1; D.poly(c, [x, y + h, x + w * .3, y + h * .15, x + w * .5, y + h]); c.fill(); c.fillStyle = c2; D.poly(c, [x + w * .35, y + h, x + w * .7, y, x + w, y + h * .6, x + w, y + h]); c.fill(); c.fillStyle = c3; D.disque(c, x + w * .58, y + h * .34, h * .2); c.fill(); }
    else if (k < .7) { for (let i = 0; i < 5; i++) { c.fillStyle = [c1, c2, c3][i % 3]; D.poly(c, [x + i * w / 5, y + h, x + i * w / 5 + w * .12, y + h * (.1 + (i % 2) * .25), x + (i + 1) * w / 5 + w * .12, y + h * (.1 + ((i + 1) % 2) * .25), x + (i + 1) * w / 5, y + h]); c.fill(); } }
    else { c.fillStyle = c1; c.fillRect(x, y + h * .2, w, h * .16); c.fillStyle = c2; c.fillRect(x, y + h * .42, w, h * .1); c.fillStyle = c3; D.poly(c, [x + w * .2, y + h, x + w * .5, y + h * .05, x + w * .8, y + h]); c.fill(); c.fillStyle = '#120e26'; D.poly(c, [x + w * .36, y + h, x + w * .5, y + h * .42, x + w * .64, y + h]); c.fill(); }
    c.globalAlpha = 1; c.restore();
    lettrage(c, r, x + 4 + r() * Math.max(1, w - 70), y + h * .35, Math.min(60, w - 8), h * .5, .8);
    if (r() < .7) moineau(c, x + w - 16, y + 10, 1.3, '#f2f0ff', .7);
    for (let i = 0; i < 2; i++) if (r() < .6) { const ax = x + r() * Math.max(1, w - 14), ay = y - 22 + r() * 6; c.fillStyle = i ? 'rgba(214,200,176,.5)' : 'rgba(170,205,214,.45)'; c.fillRect(ax, ay, 12, 16); c.fillStyle = 'rgba(20,14,40,.45)'; c.fillRect(ax + 2, ay + 3, 8, 1.3); c.fillRect(ax + 2, ay + 7, 5, 1); }
    griffe(c, r, x + r() * Math.max(1, w - 40), y + h - 12, U.choix(r, TAGS), .55);
  }
  // deux-roues garés au premier plan (sombres, un liseré de pluie sur le dessus)
  function scooterGare(c, r, x, y, s, dir) {
    const cl = U.choix(r, ['#2f5466', '#6a3044', '#3e3e74', '#50505c', '#6a5630', '#2f5c4a']), col = U.teinte(cl, '#0c0a1c', .45);
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    c.fillStyle = 'rgba(6,5,20,.55)'; D.ovale(c, 0, 1.4, 31, 3.6, 0); c.fill();
    for (const wx of [-19, 19]) { D.disque(c, wx, -7, 7.4); c.fillStyle = '#0c0a1c'; c.fill(); c.strokeStyle = 'rgba(160,185,255,.4)'; c.lineWidth = .8; c.beginPath(); c.arc(wx, -7, 7.4, 3.5, 5.6); c.stroke(); D.disque(c, wx, -7, 2.6); c.fillStyle = '#4c4c70'; c.fill(); }
    D.forme(c, q => { q.beginPath(); q.moveTo(-27, -12); q.lineTo(-23, -23); q.lineTo(2, -23); q.lineTo(8, -12); q.lineTo(19, -14); q.lineTo(15, -35); q.lineTo(20, -37); q.lineTo(27, -10); q.lineTo(-25, -8); q.closePath(); }, cl, col, 0, 3, 0);
    c.fillStyle = '#12101f'; D.poly(c, [-24, -23, -22, -27, 0, -27, 3, -23]); c.fill();                                   // selle
    if (r() < .55) { c.fillStyle = col; D.poly(c, [-33, -27, -32, -43, -14, -43, -13, -27]); c.fill(); c.fillStyle = cl; D.poly(c, [-33, -27, -32, -43, -26, -43, -27, -27]); c.fill(); c.fillStyle = 'rgba(200,220,255,.4)'; c.fillRect(-32, -43, 18, .9); }      // coffre
    c.fillStyle = '#12101f'; c.fillRect(13, -41, 10, 2); c.fillRect(21.4, -45, 1.2, 5); D.disque(c, 22, -46, 2); c.fill();          // guidon, rétroviseur
    c.fillStyle = 'rgba(190,215,255,.5)'; c.fillRect(-22, -23.6, 23, .8); c.fillRect(15.4, -36, 4, .8);
    c.fillStyle = '#ff4838'; c.fillRect(-28.4, -15, 2, 2.6); c.fillStyle = '#ffe9b8'; D.disque(c, 22.6, -30, 1.8); c.fill();
    c.restore();
    plus(c, () => lueur(c, x - dir * 37 * s, y - 18 * s, 9, '#ff4838', .35));
  }
  function veloGare(c, r, x, y, s) {
    const col = U.choix(r, ['#3fb8a8', '#e0563f', '#f2c14e', '#c8cce0']);
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = 'rgba(6,5,20,.5)'; D.ovale(c, 0, 1, 24, 2.8, 0); c.fill();
    c.fillStyle = '#12101f'; c.fillRect(-1.4, -30, 2.8, 30); c.fillRect(-9, -30, 18, 2.4);                                 // arceau
    c.strokeStyle = '#0c0a1c'; c.lineWidth = 1.6; D.disque(c, -14, -9, 9); c.stroke(); D.disque(c, 14, -9, 9); c.stroke();
    c.strokeStyle = 'rgba(160,185,255,.4)'; c.lineWidth = .7; c.beginPath(); c.arc(-14, -9, 9, 3.5, 5.6); c.stroke(); c.beginPath(); c.arc(14, -9, 9, 3.5, 5.6); c.stroke();
    c.strokeStyle = col; c.lineWidth = 1.9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-14, -9); c.lineTo(-4, -23); c.lineTo(10, -23); c.lineTo(14, -9); c.moveTo(-4, -23); c.lineTo(1, -9); c.lineTo(10, -23); c.moveTo(10, -23); c.lineTo(9, -30); c.lineTo(13.5, -31); c.stroke();
    c.fillStyle = '#12101f'; c.fillRect(-9, -26.4, 9, 2.2);
    c.restore();
  }

  const STYLES = {
    // toit parisien : bande mouillée, chéneau, brisis à lucarnes, façade
    toit(c, p, r, prof, ip) {
      const l = p.l, B = 15, pal = PALETTES[ip == null ? (r() * 3 | 0) : ip];
      facade(c, p, r, prof, pal, 80);
      let g = c.createLinearGradient(0, B + 5, 0, 80); g.addColorStop(0, pal.brisH); g.addColorStop(1, pal.brisB); c.fillStyle = g;
      c.beginPath(); c.moveTo(-3, 80); c.lineTo(2, B + 4); c.lineTo(l - 2, B + 4); c.lineTo(l + 3, 80); c.closePath(); c.fill();
      if (pal === PALETTES[1]) {       // ardoises en écailles
        c.strokeStyle = 'rgba(20,14,48,.5)'; c.lineWidth = .8;
        for (let y = B + 10, k = 0; y < 78; y += 7, k++) { c.beginPath(); for (let x = (k % 2) * 5 - 2; x < l; x += 10) { c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + 5, x + 10, y); } c.stroke(); }
      } else for (let x = 9; x < l - 4; x += 12) { c.fillStyle = pal.joint; c.fillRect(x, B + 5, 1.1, 75 - B); c.fillStyle = 'rgba(150,170,240,.2)'; c.fillRect(x + 1.1, B + 5, .9, 75 - B); }
      const nl = Math.max(1, Math.floor((l - 30) / 82)), ml = (l - nl * 82) / 2;
      for (let i = 0; i < nl; i++) {
        const x = ml + i * 82 + 30, al = r() < .5, rond = pal === PALETTES[1] && r() < .6;
        if (rond) {      // œil-de-bœuf
          D.disque(c, x + 11, 52, 13); c.fillStyle = '#1b1838'; c.fill(); D.disque(c, x + 11, 52, 9.5);
          if (al) { const gg = c.createLinearGradient(0, 42, 0, 62); gg.addColorStop(0, '#ffe2a0'); gg.addColorStop(1, '#f79a58'); c.fillStyle = gg; } else c.fillStyle = '#1d2348'; c.fill();
          c.fillStyle = '#1b1838'; c.fillRect(x + 10.4, 42, 1.2, 20); c.fillRect(x + 1, 51.4, 20, 1.2);
          c.strokeStyle = pal.filet; c.globalAlpha = .5; c.lineWidth = 1; c.beginPath(); c.arc(x + 11, 52, 13, 3.6, 5.6); c.stroke(); c.globalAlpha = 1;
        } else {
          c.fillStyle = '#1c1f42'; c.fillRect(x - 3, 33, 28, 44); D.poly(c, [x - 6, 34, x + 11, 24, x + 28, 34]); c.fill();
          c.fillStyle = pal.zincH; c.fillRect(x - 6, 33, 34, 1.6);
          fenetre(c, x + 2, 40, 18, 32, al, true);
        }
        if (al) { plus(c, () => lueur(c, x + 11, 56, 46, '#ff9a50', .3)); if (!rond) p.vif.push({ g: 'fen', x: p.x + x + 2, y: p.y + 40, w: 18, h: 32, s: r(), o: null, m: 0 }); }
      }
      c.fillStyle = '#16172f'; c.fillRect(-4, 77, l + 8, 4.5); c.fillStyle = pal.zincH; c.fillRect(-4, 77, l + 8, 1.1);
      bandeMouillee(c, r, l, B, pal.zincH, pal.zincB, pal.filet);
      c.fillStyle = '#191a36'; c.fillRect(-5, B + .7, l + 10, 3.6);
      c.fillStyle = 'rgba(12,8,30,.5)'; c.fillRect(0, B + 4, 4, prof); c.fillStyle = 'rgba(255,170,130,.45)'; c.fillRect(l - 1.6, B + 4, 1.6, prof);
      fonduBas(c, l, 60, prof, .8);
    },
    zinc(c, p, r, prof) { STYLES.toit(c, p, r, prof, 0); },
    ardoise(c, p, r, prof) { STYLES.toit(c, p, r, prof, 1); },
    cuivre(c, p, r, prof) { STYLES.toit(c, p, r, prof, 2); },
    // toit plat d'atelier : acrotère de brique, façade à grandes baies
    terrasse(c, p, r, prof) {
      const l = p.l, B = 15;
      c.fillStyle = '#5a3a4c'; c.fillRect(0, B, l, prof - B);
      c.fillStyle = 'rgba(30,14,34,.3)'; for (let y = B + 8, k = 0; y < prof; y += 7, k++) { c.fillRect(0, y, l, .9); for (let x = (k % 2) * 9; x < l; x += 18) c.fillRect(x, y - 7, .9, 7); }
      const nb = Math.max(1, Math.floor((l - 20) / 74)), mb = (l - nb * 74) / 2;
      for (let i = 0; i < nb; i++) {
        const x = mb + i * 74 + 8, al = r() < .45;
        c.fillStyle = '#161228'; c.fillRect(x - 2, 40, 62, 56);
        if (al) { const g = c.createLinearGradient(0, 42, 0, 94); g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#e98a52'); c.fillStyle = g; } else c.fillStyle = '#1d2348';
        c.fillRect(x, 42, 58, 52);
        c.fillStyle = '#161228'; for (let k = 1; k < 4; k++) c.fillRect(x + k * 14.5 - .6, 42, 1.2, 52); c.fillRect(x, 58, 58, 1.2); c.fillRect(x, 76, 58, 1.2);
        if (al) { plus(c, () => lueur(c, x + 29, 68, 70, '#ff9a50', .26)); p.vif.push({ g: 'fen', x: p.x + x, y: p.y + 42, w: 58, h: 52, s: r(), o: null, m: 0 }); }
        else { c.fillStyle = 'rgba(170,190,255,.1)'; D.poly(c, [x, 94, x + 30, 42, x + 46, 42, x + 16, 94]); c.fill(); }
      }
      c.fillStyle = '#3f2a3c'; c.fillRect(-3, B + 2, l + 6, 9); c.fillStyle = '#7b5262'; c.fillRect(-3, B + 2, l + 6, 1.2);
      bandeMouillee(c, r, l, B, '#66607f', '#463f62', '#d9d2f0');
      c.fillStyle = '#211a34'; c.fillRect(-5, B + .7, l + 10, 3);
      c.fillStyle = 'rgba(12,8,30,.5)'; c.fillRect(0, B + 4, 4, prof); c.fillStyle = 'rgba(255,170,130,.45)'; c.fillRect(l - 1.6, B + 4, 1.6, prof);
      fonduBas(c, l, 70, prof, .82);
    },
    // rue Dénoyez : immeubles mitoyens tous différents (rideaux de fer tagués, portes cochères, fresques, vitrines éteintes, néons en drapeau),
    // trottoir mouillé, bordure, caniveau, puis la chaussée où s'étirent les reflets des vitrines et des néons, et les deux-roues garés au premier plan.
    rue(c, p, r, prof) {
      const l = p.l, B = 15, lum = [];
      // emprises réservées par la mission (devantures, fourgon, conteneur…) : le rez-de-chaussée y reste nu
      const pris = [];
      if (p.deco) for (const o of p.deco) {
        const w = o[0] === 'devanture' ? ((o[2] && o[2].l) || 110) + 14 : o[0] === 'fourgon' ? 116 : o[0] === 'colonne' ? 34 : o[0] === 'arbre' ? 30 : 0;
        if (w) pris.push(o[1] - w / 2, o[1] + w / 2);
        if (o[0] === 'devanture' && !(o[2] && o[2].ferme)) lum.push(o[1], '#ffb070', ((o[2] && o[2].l) || 110) * .8, .34);
        else if (o[0] === 'reverbere') lum.push(o[1] + 18, '#ffd9a0', 30, .26);
        else if (o[0] === 'fourgon') lum.push(o[1], '#ff8a2a', 60, .16);
      }
      const libre = (a, b) => { for (let i = 0; i < pris.length; i += 2) if (b > pris[i] && a < pris[i + 1]) return false; return true; };
      // ── les immeubles ──
      for (let x = 0, n = 0; x < l; n++) {
        let w = 96 + r() * 96; if (l - x - w < 70) w = l - x;
        const pal = MURS[(n * 3 + ((r() * 3) | 0) + (p.graine | 0)) % MURS.length], bas = r() < .34, top = bas ? -104 - ((r() * 3) | 0) * 4 : -130;
        // mur : deux tons (étage, rez-de-chaussée), soubassement, corniche
        c.fillStyle = pal[0]; c.fillRect(x, top, w, -top);
        c.fillStyle = pal[1]; c.fillRect(x, -66, w, 66);
        c.fillStyle = 'rgba(12,8,28,.2)'; for (let y = top + 9; y < -66; y += 9) c.fillRect(x, y, w, .8);                       // lits de pierre ou de brique
        if (n % 3 === 1) { c.fillStyle = 'rgba(12,8,28,.16)'; for (let y = top + 9, k = 0; y < -66; y += 9, k++) for (let bx = x + (k % 2) * 7; bx < x + w; bx += 14) c.fillRect(bx, y - 9, .8, 9); }
        c.fillStyle = pal[2]; c.fillRect(x, -69, w, 3); c.fillRect(x - 1, top, w + 2, 3.4);                                    // bandeau et corniche
        c.fillStyle = 'rgba(12,8,28,.4)'; c.fillRect(x, -66, w, 1.2); c.fillRect(x, top + 3.4, w, 1.4);
        if (bas) {           // immeuble bas : chéneau de zinc et souche de cheminée, le fond respire au-dessus
          c.fillStyle = '#4b5688'; c.fillRect(x - 1, top - 3, w + 2, 3); c.fillStyle = 'rgba(200,215,255,.5)'; c.fillRect(x - 1, top - 3, w + 2, .8);
          const sx = x + 14 + r() * (w - 40); c.fillStyle = '#3a2c40'; c.fillRect(sx, top - 17, 15, 14); c.fillStyle = '#5a4258'; c.fillRect(sx - 1.5, top - 19, 18, 3); c.fillStyle = '#7a4a40'; c.fillRect(sx + 2, top - 24, 3.6, 6); c.fillRect(sx + 9, top - 23, 3.6, 5);
        } else for (let mx = x + 5; mx < x + w - 4; mx += 9) { c.fillStyle = 'rgba(12,8,28,.3)'; c.fillRect(mx, top + 3.4, 3, 2.6); }      // modillons
        // étage : fenêtres, persiennes, garde-corps, jardinières, climatiseur
        const fh = bas ? 22 : 30, fy = bas ? top + 9 : -116, nf = Math.max(1, Math.floor((w - 18) / 36)), mf = (w - nf * 36) / 2, genre = (r() * 3) | 0;
        for (let i = 0; i < nf; i++) {
          const fx = x + mf + i * 36 + 11, al = r() < .42, chaud = r() < .78;
          c.fillStyle = pal[2]; c.fillRect(fx - 3, fy - 4.5, 20, 2.6);                                                         // linteau
          fenetre(c, fx, fy, 14, fh, al, chaud);
          if (al) { plus(c, () => lueur(c, fx + 7, fy + fh / 2, 30, chaud ? '#ff9a50' : '#7fd0ff', .2)); p.vif.push({ g: 'fen', x: p.x + fx, y: p.y + fy, w: 14, h: fh, s: r(), o: null, m: 0 }); }
          if (genre === 0) { const vc = U.teinte(pal[2], '#8fb0c0', .25); c.fillStyle = vc; c.fillRect(fx - 6.5, fy, 5, fh); c.fillRect(fx + 15.5, fy, 5, fh); c.fillStyle = 'rgba(12,8,28,.35)'; for (let y = fy + 2; y < fy + fh; y += 2.6) { c.fillRect(fx - 6.5, y, 5, .7); c.fillRect(fx + 15.5, y, 5, .7); } }       // persiennes
          else if (genre === 1) { c.fillStyle = '#15122a'; c.fillRect(fx - 4, fy + fh - 9, 22, 1.2); c.fillRect(fx - 4, fy + fh + 1, 22, 1.6); for (let k = 0; k < 7; k++) c.fillRect(fx - 3.5 + k * 3.5, fy + fh - 9, .8, 10); }       // garde-corps
          if (r() < .28) { c.fillStyle = '#6a3a36'; c.fillRect(fx - 2, fy + fh - 1, 18, 4); plante(c, r, fx + 7, fy + fh, .8); }
          else if (r() < .14) { c.fillStyle = '#c9c4d6'; c.fillRect(fx + 1, fy + fh + 3, 13, 8); c.fillStyle = '#55506e'; c.fillRect(fx + 2.5, fy + fh + 4.5, 10, 5); c.fillStyle = 'rgba(12,8,28,.4)'; c.fillRect(fx + 1, fy + fh + 11, 13, 1.4); }
        }
        // rez-de-chaussée : un motif par travée libre
        const g0 = x + 8, g1 = x + w - 8;
        if (libre(g0, g1) && w > 84) {
          const sorte = (n + ((r() * 2) | 0)) % 5;
          if (sorte === 0 || sorte === 3) {                       // rideau de fer tagué, parfois deux
            const rw = Math.min(w - 36, 62 + r() * 30), rx = x + 10 + r() * (w - rw - 34);
            rideau(c, r, rx, -56, rw, 56, true);
            porte(c, r, rx + rw + 5 + r() * 3, pal, n);
          } else if (sorte === 1) {                               // porte cochère et fresque
            const px = x + 12 + r() * 10; cochere(c, r, px, pal, n);
            if (w > 110) fresque(c, r, px + 50, -60, x + w - 12 - (px + 50), 52);
          } else if (sorte === 2) {                               // vitrine éteinte, néon « OUVERT » à l'intérieur
            const vw = Math.min(w - 44, 70), vx = x + 10 + r() * (w - vw - 40), col = NEONS[(n * 5 + 2) % NEONS.length][1];
            c.fillStyle = '#15122a'; c.fillRect(vx - 2, -52, vw + 4, 52); c.fillStyle = '#1b2148'; c.fillRect(vx, -50, vw, 44);
            c.fillStyle = 'rgba(150,180,255,.09)'; D.poly(c, [vx, -6, vx, -30, vx + vw * .5, -50, vx + vw * .8, -50]); c.fill(); D.poly(c, [vx + vw * .55, -6, vx + vw, -34, vx + vw, -22, vx + vw * .72, -6]); c.fill();
            c.fillStyle = 'rgba(10,8,26,.55)'; for (let k = 0; k < 4; k++) c.fillRect(vx + 5 + k * (vw - 10) / 4, -18 - r() * 9, (vw - 10) / 4 - 3, 12 + r() * 9);       // étalage dans l'ombre
            D.texte(c, U.choix(r, ['OUVERT', 'FERMÉ', 'RETOUCHES', 'CLÉS']), vx + vw / 2, -40, { taille: 6.5, graisse: 700, esp: 1.4, couleur: U.teinte(col, '#ffffff', .55) });
            plus(c, () => lueur(c, vx + vw / 2, -40, 26, col, .4)); lum.push(vx + vw / 2, col, 34, .2);
            p.vif.push({ g: 'neon', x: p.x + vx + vw / 2, y: p.y - 40, o: { couleur: col, l: 30, h: 9 }, s: r() * 100, m: 0 });
            c.fillStyle = pal[2]; c.fillRect(vx - 4, -57, vw + 8, 5);
            porte(c, r, vx + vw + 6, pal, n);
          } else {                                                // mur d'affiches et de tags, soupirail
            fresque(c, r, x + 12, -58, w - 24, 44);
            c.fillStyle = '#15122a'; const sx = x + 16 + r() * (w - 50); c.fillRect(sx, -9, 18, 6); c.fillStyle = 'rgba(255,255,255,.1)'; for (let k = 0; k < 5; k++) c.fillRect(sx + 1.5 + k * 3.4, -8, 1, 4);
          }
        } else {                                                  // travée occupée par une devanture de la mission : juste des tags hauts et une applique
          if (r() < .5) griffe(c, r, x + 10 + r() * (w - 50), -88 + r() * 6, U.choix(r, TAGS), .4);
        }
        // néon en drapeau au coin de l'immeuble (un sur deux environ)
        if (n % 2 === 0 || r() < .25) {
          const ne = NEONS[(n * 7 + ((r() * 8) | 0)) % NEONS.length], nh = ne[0].length * 8.4 + 7, nx = x + (r() < .5 ? 7 : w - 7), ny = Math.max(top + 8, -124);
          c.fillStyle = '#15122a'; c.fillRect(nx - 6, ny, 12, nh); c.fillRect(nx - 1, ny - 3, 2, 3); c.fillRect(nx - 1, ny + nh, 2, 3);
          c.strokeStyle = U.alpha(ne[1], .85); c.lineWidth = .9; c.strokeRect(nx - 4.6, ny + 1.4, 9.2, nh - 2.8);
          for (let k = 0; k < ne[0].length; k++) D.texte(c, ne[0][k], nx, ny + 7.6 + k * 8.4, { taille: 7.4, graisse: 800, esp: 0, couleur: U.teinte(ne[1], '#ffffff', .6) });
          plus(c, () => { lueur(c, nx, ny + nh / 2, nh * .9, ne[1], .3); lueur(c, nx, ny + nh / 2, 14, ne[1], .3); });
          lum.push(nx, ne[1], 20, .3);
          p.vif.push({ g: 'neon', x: p.x + nx, y: p.y + ny + nh / 2, o: { couleur: ne[1], l: 12, h: nh }, s: r() * 100, m: 0 });
        }
        // descente d'eau au mitoyen, numéro de rue, câble
        c.fillStyle = 'rgba(10,7,26,.55)'; c.fillRect(x + w - 1.2, top, 1.6, -top);
        if (r() < .7) { const gx = x + w - 5; c.fillStyle = '#23203c'; c.fillRect(gx, top, 2.6, -top); c.fillStyle = 'rgba(190,210,255,.22)'; c.fillRect(gx, top, .8, -top); c.fillStyle = '#23203c'; for (let y = top + 20; y < -6; y += 34) c.fillRect(gx - 1, y, 4.6, 1.6); }
        if (r() < .5) { c.strokeStyle = 'rgba(10,7,26,.6)'; c.lineWidth = .8; c.beginPath(); c.moveTo(x, -72 - r() * 20); c.quadraticCurveTo(x + w / 2, -64 - r() * 8, x + w, -74 - r() * 20); c.stroke(); }
        x += w;
      }
      // pied de mur : ombre douce (la bande où l'on court reste calme), plinthe, seuil du trottoir
      let g = c.createLinearGradient(0, -40, 0, 0); g.addColorStop(0, 'rgba(14,10,32,0)'); g.addColorStop(1, 'rgba(14,10,32,.42)'); c.fillStyle = g; c.fillRect(0, -40, l, 40);
      c.fillStyle = '#211c38'; c.fillRect(0, -5, l, 5); c.fillStyle = '#4b4468'; c.fillRect(0, -5, l, .9);
      // ── la chaussée ──
      const y0 = B + 7, bas = 104;
      g = c.createLinearGradient(0, y0, 0, prof); g.addColorStop(0, '#2b2c52'); g.addColorStop(.3, '#22224a'); g.addColorStop(.62, '#1a1a3c'); g.addColorStop(1, '#141230'); c.fillStyle = g; c.fillRect(-5, B, l + 10, prof - B);
      c.fillStyle = 'rgba(130,150,225,.07)'; for (let i = 0; i < l / 9; i++) { const yy = y0 + 2 + r() * (bas - y0); c.fillRect(r() * l, yy, 14 + r() * 50, .7 + r() * .5); }     // luisances de l'asphalte mouillé
      c.fillStyle = 'rgba(8,6,24,.3)'; for (let i = 0; i < l / 14; i++) c.fillRect(r() * l, y0 + 2 + r() * (bas - y0), 8 + r() * 30, .8);
      // reflets étirés des vitrines, des néons et des réverbères
      plus(c, () => {
        for (let i = 0; i < lum.length; i += 4) {
          const lx = lum[i], col = lum[i + 1], lw = lum[i + 2], la = lum[i + 3];
          for (let k = 0; k < 3; k++) {
            const ww = lw * (1 - k * .3), gr = c.createLinearGradient(0, y0, 0, y0 + 84 - k * 10); gr.addColorStop(0, U.alpha(col, la * (.5 + k * .25))); gr.addColorStop(.5, U.alpha(col, la * .22)); gr.addColorStop(1, U.alpha(col, 0));
            c.fillStyle = gr; c.fillRect(lx - ww / 2, y0, ww, 86);
          }
        }
      });
      c.fillStyle = 'rgba(16,14,40,.5)';       // rides : le reflet se casse en traits horizontaux
      for (let i = 0; i < lum.length; i += 4) { const lx = lum[i], lw = lum[i + 2]; for (let k = 0; k < 9 + lw / 6; k++) c.fillRect(lx - lw * .6 + r() * lw * 1.2 - 6, y0 + 3 + r() * 74, 5 + r() * (lw * .4), .7 + r() * .7); }
      // marquage : ligne de rive, pointillés, un passage piéton par grande dalle, plaques d'égout, flaques
      c.fillStyle = 'rgba(225,232,255,.13)'; for (let x = 12; x < l - 20; x += 62) D.poly(c, [x, 56, x + 30, 56, x + 31.5, 58.2, x + 1.5, 58.2]), c.fill();
      if (l > 600) { const zx = 180 + r() * (l - 420); c.fillStyle = 'rgba(225,232,255,.15)'; for (let k = 0; k < 7; k++) { const bx = zx + k * 15; D.poly(c, [bx, y0 + 4, bx + 8.5, y0 + 4, bx + 13, 86, bx + 2, 86]); c.fill(); } c.fillStyle = 'rgba(16,14,40,.35)'; for (let k = 0; k < 26; k++) c.fillRect(zx + r() * 104, y0 + 6 + r() * 78, 4 + r() * 12, .8); }
      for (let i = 0; i < l / 330; i++) { const ex = 60 + r() * (l - 120), ey = 36 + r() * 12; c.fillStyle = '#12112a'; D.ovale(c, ex, ey, 11, 3.3, 0); c.fill(); c.strokeStyle = 'rgba(170,190,255,.3)'; c.lineWidth = .7; c.beginPath(); c.ellipse(ex, ey, 11, 3.3, 0, 3.3, 6.1); c.stroke(); c.fillStyle = 'rgba(170,190,255,.12)'; c.fillRect(ex - 6, ey - .4, 12, .8); }
      for (let i = 0; i < l / 120; i++) { const fx = r() * l, fy = y0 + 8 + r() * 62, fw = 16 + r() * 30; c.fillStyle = 'rgba(12,12,40,.55)'; D.ovale(c, fx, fy, fw, 2.6 + r() * 2, 0); c.fill(); c.strokeStyle = 'rgba(190,215,255,.3)'; c.lineWidth = .7; c.beginPath(); c.ellipse(fx, fy, fw, 3, 0, 3.4, 6); c.stroke(); }
      // trottoir mouillé, dalles, bordure de granit et caniveau
      bandeMouillee(c, r, l, B, '#5a6090', '#3a3d68', '#c6d2fa');
      c.fillStyle = 'rgba(20,16,44,.3)'; for (let x = 8; x < l; x += 22) c.fillRect(x, 1, .8, B - 2);
      c.fillStyle = '#6e7299'; c.fillRect(-5, B, l + 10, 2.6); c.fillStyle = 'rgba(215,225,255,.55)'; c.fillRect(-5, B, l + 10, .8);
      c.fillStyle = '#2a2b4e'; c.fillRect(-5, B + 2.6, l + 10, 3.4); c.fillStyle = 'rgba(12,10,30,.5)'; for (let x = 20; x < l; x += 44) c.fillRect(x, B, .8, 6);
      c.fillStyle = '#10102a'; c.fillRect(-5, B + 6, l + 10, 2.2); c.fillStyle = 'rgba(160,200,255,.3)'; for (let i = 0; i < l / 26; i++) c.fillRect(r() * l, B + 6.6, 5 + r() * 12, .7);
      // premier plan : deux-roues garés le long du trottoir d'en face du regard (sous la ligne de marche : rien ne s'y bat)
      for (let x = 150 + r() * 160; x < l - 70; x += 250 + r() * 240) {
        const k = r(); if (k < .62) scooterGare(c, r, x, 80 + r() * 5, 1.34, r() < .5 ? 1 : -1); else if (k < .86) veloGare(c, r, x, 78 + r() * 4, 1.3); else { scooterGare(c, r, x - 34, 79, 1.3, 1); scooterGare(c, r, x + 34, 83, 1.36, -1); }
      }
      fonduBas(c, l, 62, prof, .78);
    },
    // belvédère du parc : dalle de pierre claire, mur de soutènement et lierre
    belvedere(c, p, r, prof) {
      const l = p.l, B = 15;
      c.fillStyle = '#4a4664'; c.fillRect(0, B, l, prof - B);
      for (let y = B + 6, k = 0; y < prof; y += 16, k++) { c.fillStyle = 'rgba(18,14,40,.32)'; c.fillRect(0, y, l, 1.1); for (let x = (k % 2) * 17 + 4; x < l; x += 34) c.fillRect(x, y, 1.1, 16); c.fillStyle = 'rgba(200,200,255,.06)'; c.fillRect(0, y + 1.1, l, .8); }
      for (let i = 0; i < l / 46; i++) {      // lierre qui pend
        const x = r() * l, h = 18 + r() * 46; c.fillStyle = r() < .5 ? '#2c6a58' : '#1f5148';
        for (let y = 0; y < h; y += 5) { D.ovale(c, x + Math.sin(y * .3 + i) * 4, B + 6 + y, 4.5 - y / h * 2, 3.6, 0); c.fill(); }
      }
      bandeMouillee(c, r, l, B, '#7d7aa2', '#55527c', '#e6e2ff');
      c.fillStyle = 'rgba(30,26,60,.3)'; for (let x = 10; x < l; x += 26) c.fillRect(x, 1, .9, B - 2);            // joints des dalles
      c.fillStyle = '#2a2748'; c.fillRect(-5, B + .7, l + 10, 4); c.fillStyle = '#8f8cb8'; c.fillRect(-5, B + 4.2, l + 10, .9);
      c.fillStyle = 'rgba(12,8,30,.5)'; c.fillRect(0, B + 5, 4, prof); c.fillStyle = 'rgba(255,170,130,.45)'; c.fillRect(l - 1.6, B + 5, 1.6, prof);
      fonduBas(c, l, 50, prof, .85);
    },
    // marche d'escalier du parc (bloc de pierre)
    marche(c, p, r, prof) {
      const l = p.l;
      STYLES.belvedere(c, p, r, prof);
      // volée de marches vers le palier d'en dessous (dans le débord de gauche) et borne lumineuse
      for (let k = 0; k < 4; k++) { const x = -4.5 * (k + 1), y = 7 * (k + 1); c.fillStyle = '#4a4664'; c.fillRect(x, y, 4.6, prof - y); c.fillStyle = '#8f8cb8'; c.fillRect(x, y, 4.6, 1.2); c.fillStyle = 'rgba(18,14,40,.4)'; c.fillRect(x, y + 1.2, .8, prof); }
      c.fillStyle = '#26223e'; c.fillRect(l - 9, -15, 3, 15); c.fillRect(l - 11, -17, 7, 2.4);
      c.fillStyle = '#ffd9a0'; c.fillRect(l - 9.6, -13.5, 4.2, 3.2);
      plus(c, () => { lueur(c, l - 7.5, -12, 20, '#ffcf90', .5); lueur(c, l - 7.5, 4, 26, '#ffb070', .2); });
    },
    // caisses : blocs pleins posés sur un toit ou dans la rue. Hauteurs : caisse 34, caisse2 68, conteneur 52
    caisse(c, p, r, prof) { caisses(c, p, r, 34); },
    caisse2(c, p, r, prof) { caisses(c, p, r, 68); },
    conteneur(c, p, r, prof) {
      const l = p.l, h = 52;
      D.forme(c, q => D.rrect(q, 0, 0, l, h, 2), '#3f6f86', '#2c4f68', 1.6, 4, 0);
      c.fillStyle = 'rgba(14,20,44,.35)'; for (let x = 6; x < l - 2; x += 7) c.fillRect(x, 5, 1.6, h - 9);
      c.fillStyle = '#a8e6ff'; c.fillRect(1, .8, l - 2, 1.2); c.fillStyle = 'rgba(255,170,130,.5)'; c.fillRect(l - 2.4, 2, 1.2, h - 4);
      D.rrect(c, l / 2 - 17, 18, 34, 14, 1.5); c.fillStyle = '#16203a'; c.fill();
      D.texte(c, 'HÉLIANTHE', l / 2, 25.5, { taille: 5.4, graisse: 700, esp: 1.2, couleur: '#ffb07a' });
      c.fillStyle = 'rgba(10,7,26,.4)'; c.fillRect(-4, h, l + 8, 3);
    },
    // ── passerelles (fines) ──
    passerelle(c, p, r, prof) {
      const l = p.l;
      c.fillStyle = '#1d1c36'; for (let x = 8; x < l; x += Math.max(30, l - 16)) c.fillRect(x - 1.5, 4, 3, prof);
      c.strokeStyle = '#2a2c52'; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x < l; x += 14) { c.moveTo(x, 5); c.lineTo(x + 7, 13); c.lineTo(x + 14, 5); } c.stroke();
      c.fillStyle = '#2a2c52'; c.fillRect(0, 12, l, 2);
      D.rrect(c, -3, 0, l + 6, 6, 1.5); c.fillStyle = '#566094'; c.fill(); D.trait(c, 1.4); c.fillStyle = '#b8c6f6'; c.fillRect(-1, .8, l + 2, 1.1);
    },
    // échafaudage : planches, tubes, filet de chantier
    echafaudage(c, p, r, prof) {
      const l = p.l;
      c.fillStyle = '#23223f'; for (let x = 5; x <= l - 5 + .1; x += (l - 10) / Math.max(1, Math.round(l / 70))) { c.fillRect(x - 1.6, -46, 3.2, prof + 46); c.fillStyle = 'rgba(170,190,255,.3)'; c.fillRect(x - 1.6, -46, .9, prof + 46); c.fillStyle = '#23223f'; }
      c.fillRect(0, -30, l, 2); c.fillRect(0, -44, l, 2);
      c.strokeStyle = '#23223f'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(4, 8); c.lineTo(l - 4, 60); c.moveTo(l - 4, 8); c.lineTo(4, 60); c.stroke();
      c.fillStyle = 'rgba(70,170,160,.16)'; c.fillRect(2, -44, l - 4, 44);                       // filet
      c.strokeStyle = 'rgba(120,220,210,.12)'; c.lineWidth = .6; c.beginPath(); for (let x = 2; x < l; x += 6) { c.moveTo(x, -44); c.lineTo(x, 0); } c.stroke();
      for (let x = -2; x < l; x += 22) { D.rrect(c, x, 0, Math.min(21, l + 2 - x), 5.5, 1); D.aplat(c, r() < .5 ? '#8a6a4e' : '#7a5c46', 1.2); }
      c.fillStyle = '#e2c79c'; c.fillRect(-1, .7, l + 2, 1);
    },
    // balcon de fer forgé
    balcon(c, p, r, prof) {
      const l = p.l;
      c.strokeStyle = '#17132a'; c.lineWidth = 2; c.beginPath(); c.moveTo(6, 5); c.quadraticCurveTo(8, 22, 0, 24); c.moveTo(l - 6, 5); c.quadraticCurveTo(l - 8, 22, l, 24); c.stroke();
      c.fillStyle = '#17132a'; c.fillRect(-2, -24, l + 4, 2); c.fillRect(-2, -13, l + 4, 1);
      for (let x = 0; x <= l; x += 6) c.fillRect(x - .6, -24, 1.2, 24);
      c.strokeStyle = '#17132a'; c.lineWidth = .9; c.beginPath(); for (let x = 3; x < l; x += 12) c.ellipse(x + 3, -18, 3, 4, 0, 0, U.TAU); c.stroke();
      D.rrect(c, -3, 0, l + 6, 5.5, 1.2); c.fillStyle = '#4a4470'; c.fill(); D.trait(c, 1.3); c.fillStyle = '#c0b8ee'; c.fillRect(-1, .7, l + 2, 1);
      plante(c, r, 12, 0, 1); plante(c, r, l - 12, 0, .9);
    },
    // dessus d'une enseigne au néon (on marche sur son caisson)
    neon(c, p, r, prof) {
      const l = p.l;
      c.fillStyle = '#17132a'; c.fillRect(8, 6, 2.4, 40); c.fillRect(l - 10, 6, 2.4, 40);
      D.rrect(c, -2, 0, l + 4, 30, 2); D.aplat(c, '#1c1836', 1.5);
      plus(c, () => lueur(c, l / 2, 16, l * .8, '#ff5a8a', .3));
      D.texte(c, 'HÔTEL DU PARC', l / 2, 16, { taille: 11, graisse: 700, esp: 2.2, couleur: '#ffd0e0', ombre: 'rgba(255,90,138,.7)', epOmbre: 3 });
      c.fillStyle = '#d8ccff'; c.fillRect(-1, .7, l + 2, 1);
    },
    // bâche de chantier tendue entre deux tubes : elle renvoie (le rebond est géré par la mission)
    bache(c, p, r, prof) {
      const l = p.l;
      c.fillStyle = '#23223f'; c.fillRect(-3, -16, 3.4, prof + 16); c.fillRect(l - .4, -16, 3.4, prof + 16); c.fillStyle = 'rgba(170,190,255,.3)'; c.fillRect(-3, -16, .9, prof + 16); c.fillRect(l - .4, -16, .9, prof + 16);
      c.fillStyle = '#23223f'; c.fillRect(-6, -17, 9, 2.4); c.fillRect(l - 3, -17, 9, 2.4);
      // toile : dessus tendu, ventre qui pend, bandes de chantier
      c.beginPath(); c.moveTo(-1, -1); c.lineTo(l + 1, -1); c.lineTo(l + 1, 3); c.quadraticCurveTo(l / 2, 26, -1, 3); c.closePath(); c.fillStyle = '#2b6660'; c.fill();
      c.save(); c.clip(); c.fillStyle = '#3f8a7c'; c.fillRect(-1, -1, l + 2, 6); c.fillStyle = 'rgba(232,228,244,.5)'; for (let x = 10; x < l; x += 30) { D.poly(c, [x, -1, x + 9, -1, x + 5, 26, x - 4, 26]); c.fill(); } c.restore();
      c.fillStyle = '#bff8ff'; c.fillRect(0, -1, l, 1.3);
      c.strokeStyle = '#17132a'; c.lineWidth = .8; c.beginPath(); for (let x = 6; x < l; x += 18) { c.moveTo(x, 0); c.lineTo(x + (x < l / 2 ? -5 : 5), -15); } c.stroke();
      // chevrons : « ça renvoie »
      c.fillStyle = 'rgba(191,248,255,.85)'; for (let k = 0; k < 3; k++) { const x = l / 2 - 22 + k * 22; D.poly(c, [x - 5, 12, x, 6, x + 5, 12, x + 3, 12, x, 8.6, x - 3, 12]); c.fill(); }
    },
    // pergola de bois du belvédère
    pergola(c, p, r, prof) {
      const l = p.l;
      c.fillStyle = '#2a2240'; c.fillRect(6, 4, 3.4, prof); c.fillRect(l - 9.4, 4, 3.4, prof); c.fillStyle = 'rgba(255,190,150,.3)'; c.fillRect(8.6, 4, .8, prof); c.fillRect(l - 6.8, 4, .8, prof);
      for (let x = -4; x < l + 2; x += 12) { D.rrect(c, x, -3, 4, 9, 1); D.aplat(c, '#6d5060', 1.1); }
      D.rrect(c, -6, 0, l + 12, 5.5, 1.5); D.aplat(c, '#80607a', 1.4); c.fillStyle = '#f0c8c0'; c.fillRect(-4, .7, l + 8, 1);
      for (let i = 0; i < l / 20; i++) { const x = r() * l; c.fillStyle = r() < .5 ? '#2c6a58' : '#3b8468'; for (let y = 5; y < 10 + r() * 16; y += 4) { D.ovale(c, x + Math.sin(y) * 2, y, 3.4, 2.8, 0); c.fill(); } }
    }
  };
  function caisses(c, p, r, h) {
    const l = p.l, n = Math.max(1, Math.round(l / 44)), w = l / n;
    for (let j = 0; j < h / 34; j++) for (let i = 0; i < n; i++) {
      const x = i * w, y = j * 34, bache = j === 0 && r() < .45;
      D.forme(c, q => D.rrect(q, x + .5, y + .5, w - 1, 33, 1.5), bache ? '#3f8a7c' : '#8a6248', bache ? '#2b6660' : '#6a4638', 1.6, 4, 0);
      if (!bache) { c.strokeStyle = 'rgba(30,14,24,.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 5, y + 6); c.lineTo(x + w - 5, y + 29); c.moveTo(x + w - 5, y + 6); c.lineTo(x + 5, y + 29); c.stroke(); c.strokeRect(x + 4, y + 5, w - 8, 25); }
      else { c.strokeStyle = 'rgba(10,30,34,.5)'; c.lineWidth = 1; c.beginPath(); for (let k = 1; k < 4; k++) { c.moveTo(x + k * w / 4, y + 3); c.quadraticCurveTo(x + k * w / 4 + 3, y + 18, x + k * w / 4 - 1, y + 32); } c.stroke(); }
      c.fillStyle = bache ? '#a8f0dc' : '#e8c09a'; c.fillRect(x + 1.5, y + 1.2, w - 3, 1.1);
      c.fillStyle = 'rgba(255,170,130,.45)'; c.fillRect(x + w - 2.6, y + 3, 1.1, 29);
    }
    c.fillStyle = 'rgba(10,7,26,.4)'; c.fillRect(-4, h, l + 8, 3);
  }

  // ═════════ objets posés (derrière les personnages). Origine : au sol, au centre de l'objet. ═════════
  const OBJETS = {
    cheminee(c, r, o) {
      const w = o.l || 28, h = o.h || 40;
      c.fillStyle = D.ENCRE; c.fillRect(-w / 2 - 1.5, -h - 1.5, w + 3, h + 1.5);
      c.fillStyle = '#6a4458'; c.fillRect(-w / 2, -h, w, h); c.fillStyle = '#4c3248'; c.fillRect(-w / 2, -h, w * .42, h);
      c.fillStyle = 'rgba(20,12,36,.28)'; for (let y = -h + 6, k = 0; y < 0; y += 6, k++) { c.fillRect(-w / 2, y, w, .9); for (let x = -w / 2 + (k % 2) * 5; x < w / 2; x += 10) c.fillRect(x, y - 6, .8, 6); }
      c.fillStyle = '#f0a488'; c.fillRect(w / 2 - 1.5, -h, 1.5, h);
      D.rrect(c, -w / 2 - 3, -h - 5, w + 6, 6, 1); D.aplat(c, '#2e2742', 1.4);
      const n = Math.max(2, Math.round(w / 9));
      for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n, ph = 8 + r() * 6; D.rrect(c, x - 2.6, -h - 5 - ph, 5.2, ph + 1, 1); D.aplat(c, '#8c5a62', 1.3); c.fillStyle = '#f2ac8c'; c.fillRect(x + 1.2, -h - 4 - ph, 1, ph - 1); }
    },
    antenne(c, r, o) {
      const h = o.h || 62; c.fillStyle = '#1b1830'; c.fillRect(-1, -h, 2, h); for (let i = 0; i < 4; i++) c.fillRect(-10 + i * 1.5, -h + 3 + i * 5, 20 - i * 3, 1.3);
      c.strokeStyle = '#1b1830'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, -h * .6); c.lineTo(-12, 0); c.moveTo(0, -h * .6); c.lineTo(12, 0); c.stroke();
      c.fillStyle = '#7a2a34'; c.fillRect(-1.2, -h - 2.4, 2.4, 2.4);
    },
    parabole(c, r, o) {
      c.fillStyle = '#1b1830'; c.fillRect(-1, -20, 2, 20);
      c.save(); c.translate(0, -22); c.rotate(-.5); D.ovale(c, 0, 0, 11, 5, 0); D.aplat(c, '#8a8fb4', 1.3); c.fillStyle = '#5c6088'; D.ovale(c, -2, 1, 7, 2.6, 0); c.fill(); c.fillStyle = '#1b1830'; c.fillRect(-.6, -9, 1.2, 9); c.restore();
    },
    lanterneau(c, r, o) {
      const w = o.l || 46;
      D.poly(c, [-w / 2, 0, -w / 2 + 7, -15, w / 2 - 7, -15, w / 2, 0]); D.aplat(c, '#262a4e', 1.4);
      const g = c.createLinearGradient(0, -13, 0, 0); g.addColorStop(0, '#ffe2a0'); g.addColorStop(1, '#f08e58'); c.fillStyle = g; D.poly(c, [-w / 2 + 4, -2, -w / 2 + 9, -13, w / 2 - 9, -13, w / 2 - 4, -2]); c.fill();
      c.fillStyle = '#262a4e'; for (let x = -w / 2 + 14; x < w / 2 - 8; x += 9) c.fillRect(x, -13, 1.2, 11);
      plus(c, () => lueur(c, 0, -10, w * .9, '#ff9a50', .3));
    },
    // verrière d'atelier : dents de scie éclairées
    verriere(c, r, o) {
      const w = o.l || 90, n = Math.max(2, Math.round(w / 30)), d = w / n;
      for (let i = 0; i < n; i++) {
        const x = -w / 2 + i * d;
        D.poly(c, [x, 0, x, -26, x + d, 0]); D.aplat(c, '#2a2e56', 1.4);
        const g = c.createLinearGradient(0, -24, 0, 0); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, '#f39a5c'); c.fillStyle = g; D.poly(c, [x + 2.5, -2, x + 2.5, -20, x + d - 7, -2]); c.fill();
        c.fillStyle = '#2a2e56'; c.fillRect(x + 2.5, -11, d * .4, 1);
      }
      plus(c, () => lueur(c, 0, -12, w * .8, '#ff9a50', .32));
    },
    clim(c, r, o) {
      D.rrect(c, -16, -22, 32, 22, 2); D.aplat(c, '#55557c', 1.4); c.fillStyle = '#3b3b62'; c.fillRect(-16, -22, 12, 22);
      D.disque(c, 4, -11, 7.5); D.aplat(c, '#2a2a4a', 1.2); c.strokeStyle = '#6a6a98'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -11); c.lineTo(11, -11); c.moveTo(4, -18); c.lineTo(4, -4); c.stroke();
      c.fillStyle = '#a0a0cc'; c.fillRect(-15, -22, 30, 1.1);
    },
    citerne(c, r, o) {
      c.fillStyle = '#1d1a33'; for (const x of [-15, 13]) c.fillRect(x, -22, 2.4, 22);
      c.strokeStyle = '#1d1a33'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-15, -2); c.lineTo(15, -20); c.moveTo(15, -2); c.lineTo(-15, -20); c.stroke();
      D.forme(c, q => D.rrect(q, -20, -58, 40, 38, 5), '#665070', '#463852', 1.5, 3, 0);
      c.fillStyle = 'rgba(20,12,36,.3)'; c.fillRect(-20, -47, 40, 1.4); c.fillRect(-20, -33, 40, 1.4);
      D.poly(c, [-22, -57, 0, -68, 22, -57]); D.aplat(c, '#35293f', 1.4);
    },
    // château d'eau en bois, haut sur pattes
    chateau(c, r, o) {
      c.fillStyle = '#1d1a33'; for (const x of [-20, -7, 5, 18]) c.fillRect(x, -52, 2.4, 52);
      c.strokeStyle = '#1d1a33'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-20, -4); c.lineTo(20, -48); c.moveTo(20, -4); c.lineTo(-20, -48); c.moveTo(-20, -26); c.lineTo(20, -26); c.stroke();
      D.forme(c, q => D.rrect(q, -26, -100, 52, 50, 3), '#7a5560', '#553a4a', 1.6, 4, 0);
      c.fillStyle = 'rgba(20,12,36,.3)'; for (let x = -20; x < 26; x += 7) c.fillRect(x, -100, 1, 50); c.fillStyle = '#2a2238'; c.fillRect(-26, -88, 52, 2); c.fillRect(-26, -64, 52, 2);
      D.poly(c, [-29, -99, 0, -118, 29, -99]); D.aplat(c, '#3b2c44', 1.5); c.fillStyle = '#f2ac8c'; c.fillRect(23.5, -98, 1.3, 46);
    },
    // enseigne au néon : o.texte, o.couleur (le scintillement est vivant)
    enseigne(c, r, o) {
      const txt = o.texte || 'TABAC', col = o.couleur || '#ff5a8a', w = D.largeurTexte(c, txt, { taille: 15, graisse: 700, esp: 3 }) + 18;
      c.fillStyle = '#1b1830'; c.fillRect(-w / 2 + 6, -28, 2, 28); c.fillRect(w / 2 - 8, -28, 2, 28);
      c.strokeStyle = '#1b1830'; c.lineWidth = 1; c.beginPath(); c.moveTo(-w / 2 + 7, -26); c.lineTo(w / 2 - 7, -4); c.stroke();
      D.rrect(c, -w / 2, -52, w, 26, 2); D.aplat(c, '#1e1a36', 1.4);
      plus(c, () => lueur(c, 0, -39, w * .8, col, .3));
      D.texte(c, txt, 1.5, -38.5, { taille: 15, graisse: 700, esp: 3, couleur: U.teinte(col, '#ffffff', .6), ombre: U.alpha(col, .7), epOmbre: 3 });
    },
    // grand panneau de la Régie (lumière nacrée)
    panneau(c, r, o) {
      c.fillStyle = '#17132a'; c.fillRect(-40, -56, 3, 56); c.fillRect(37, -56, 3, 56);
      c.strokeStyle = '#17132a'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-38, -4); c.lineTo(38, -52); c.moveTo(38, -4); c.lineTo(-38, -52); c.stroke();
      D.rrect(c, -62, -112, 124, 58, 2); D.aplat(c, '#161a34', 1.6); c.fillStyle = '#1f2c50'; c.fillRect(-58, -108, 116, 50);
      plus(c, () => lueur(c, 0, -84, 90, '#9fe8ff', .22));
      c.strokeStyle = '#d6f6ff'; c.lineWidth = 1.3; D.disque(c, -40, -86, 9); c.stroke(); D.disque(c, -40, -86, 4.6); c.stroke(); D.disque(c, -40, -86, 1.8); c.fillStyle = '#d6f6ff'; c.fill();
      D.texte(c, o.texte || 'LA RÉGIE', 12, -91, { taille: 14, graisse: 700, esp: 3, couleur: '#d6f6ff' });
      D.texte(c, o.sous || 'QUATRE MINUTES. TOUJOURS.', 12, -75, { taille: 5.6, graisse: 600, esp: 1.6, couleur: '#8fd0e6' });
    },
    gardecorps(c, r, o) {
      const w = o.l || 80; c.fillStyle = '#1b1830'; c.fillRect(-w / 2, -17, w, 1.6); c.fillRect(-w / 2, -9, w, 1); for (let x = -w / 2; x <= w / 2; x += 8) c.fillRect(x - .6, -17, 1.2, 17);
    },
    // corde à linge : les deux poteaux (le linge qui bouge est vivant). o.l
    linge(c, r, o) {
      const w = o.l || 90; c.fillStyle = '#1b1830';
      for (const x of [-w / 2, w / 2]) { c.fillRect(x - 1, -50, 2, 50); c.fillRect(x - 5, -50, 10, 1.4); }
    },
    // bacs du jardin partagé
    jardin(c, r, o) {
      const w = o.l || 70;
      for (let x = -w / 2; x < w / 2 - 10; x += 24) { plante(c, r, x + 10, -9, 1.3); if (r() < .5) { c.fillStyle = '#e06a6a'; for (let k = 0; k < 3; k++) { D.disque(c, x + 5 + k * 5, -18 - r() * 6, 1.6); c.fill(); } } D.rrect(c, x, -10, 21, 10, 1.2); D.aplat(c, '#7a4e44', 1.3); c.fillStyle = '#b07a62'; c.fillRect(x + 1, -9.4, 19, 1); }
    },
    // repère des pigeons (ils sont vivants) : un petit perchoir
    pigeons(c, r, o) { c.fillStyle = '#1b1830'; c.fillRect(-18, -1.4, 36, 1.4); },
    echelle(c, r, o) {
      const h = o.h || 60; c.fillStyle = '#23223f'; c.fillRect(-7, -h, 1.8, h); c.fillRect(5.2, -h, 1.8, h); for (let y = -h + 5; y < 0; y += 8) c.fillRect(-7, y, 14, 1.4);
    },
    // projecteur de la Brigade sur trépied (le faisceau est vivant)
    projecteur(c, r, o) {
      c.strokeStyle = '#17132a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -30); c.lineTo(-9, 0); c.moveTo(0, -30); c.lineTo(9, 0); c.moveTo(0, -30); c.lineTo(0, 0); c.stroke();
      D.rrect(c, -8, -42, 16, 13, 2); D.aplat(c, '#3a3350', 1.4); c.fillStyle = '#ffd9a0'; c.fillRect(-6, -40, 12, 9); c.fillStyle = '#ff8a2a'; c.fillRect(-8, -29.6, 16, 1.4);
      plus(c, () => lueur(c, 0, -36, 26, '#ffb060', .5));
    },
    // ── rue ──
    // devanture : o.l, o.texte, o.couleur (store), o.ferme (rideau baissé)
    devanture(c, r, o) {
      const w = o.l || 110, col = o.couleur || '#b0483e', x0 = -w / 2;
      c.fillStyle = '#17132a'; c.fillRect(x0 - 2, -64, w + 4, 64);
      if (o.ferme) rideau(c, r, x0 + 4, -44, w - 8, 44, true);
      else {
        const g = c.createLinearGradient(0, -46, 0, 0); g.addColorStop(0, '#ffe6a8'); g.addColorStop(1, '#e58a52'); c.fillStyle = g; c.fillRect(x0 + 3, -45, w - 6, 40);
        c.fillStyle = 'rgba(70,34,40,.5)'; for (let x = x0 + 8; x < w / 2 - 34; x += 13) { c.fillRect(x, -22 - r() * 12, 9, 22); }          // étalage en ombre
        c.fillStyle = '#17132a'; c.fillRect(w / 2 - 28, -45, 2, 45); c.fillRect(x0 + 3, -31, w - 32, 1.2); c.fillRect(x0 + 3, -6, w - 6, 6);
        c.fillStyle = 'rgba(60,30,40,.55)'; c.fillRect(w / 2 - 24, -43, 19, 38);                                                    // porte
        plus(c, () => lueur(c, 0, -24, w * .7, '#ff9a50', .3));
      }
      D.rrect(c, x0 - 3, -64, w + 6, 16, 1.5); D.aplat(c, U.teinte(col, '#17132a', .45), 1.4);
      D.texte(c, o.texte || 'ÉPICERIE', 0, -55.5, { taille: 8.5, graisse: 700, esp: 1.8, couleur: U.teinte(col, '#ffffff', .75) });
    },
    reverbere(c, r, o) {
      c.fillStyle = '#17132a'; c.fillRect(-1.6, -96, 3.2, 96); c.fillRect(-3.4, -8, 6.8, 8); c.fillRect(-1.6, -96, 20, 2.2);
      D.rrect(c, 11, -95, 14, 6, 2); D.aplat(c, '#2a2644', 1.2); c.fillStyle = '#ffe9b8'; c.fillRect(13, -90.5, 10, 2);
      c.fillStyle = 'rgba(190,210,255,.3)'; c.fillRect(-1.6, -96, .9, 96);
    },
    poubelle(c, r, o) {
      for (const k of [-1, 1]) { const x = k * 10 - 8; D.forme(c, q => D.rrect(q, x, -24, 16, 24, 2), k < 0 ? '#3f7a5c' : '#8a7a3a', k < 0 ? '#2c5a4a' : '#665a2c', 1.4, 3, 0); D.rrect(c, x - 1, -27, 18, 4, 1.5); D.aplat(c, '#23223f', 1.2); c.fillStyle = '#17132a'; c.fillRect(x + 2, -2, 3, 2.6); c.fillRect(x + 11, -2, 3, 2.6); }
    },
    // le scooter-cargo de livraison de Solal
    scooter(c, r, o) {
      D.disque(c, -19, -7, 7); D.aplat(c, '#17132a', 1.3); D.disque(c, 19, -7, 7); D.aplat(c, '#17132a', 1.3); c.fillStyle = '#6a6a90'; D.disque(c, -19, -7, 2.6); c.fill(); D.disque(c, 19, -7, 2.6); c.fill();
      D.forme(c, q => { q.beginPath(); q.moveTo(-26, -12); q.lineTo(-22, -22); q.lineTo(2, -22); q.lineTo(8, -12); q.lineTo(20, -14); q.lineTo(16, -34); q.lineTo(20, -36); q.lineTo(27, -10); q.lineTo(-24, -8); q.closePath(); }, '#d8dcec', '#8a90b0', 1.5, 3, 0);
      D.rrect(c, -30, -42, 24, 20, 2); D.aplat(c, '#e0563f', 1.5); c.fillStyle = '#ffd9c8'; c.fillRect(-29, -41, 22, 1.2); c.fillStyle = '#a03a30'; c.fillRect(-30, -42, 8, 20);
      D.texte(c, 'ZINC', -15, -31, { taille: 6.5, graisse: 700, esp: 1, couleur: '#fff0e0' });
      c.fillStyle = '#17132a'; c.fillRect(-4, -25, 12, 3.2); c.fillRect(15, -40, 9, 2);
      D.disque(c, 23, -30, 2.4); c.fillStyle = '#ffe9b8'; c.fill();
    },
    arbre(c, r, o) {
      const h = o.h || 96; c.fillStyle = '#231a34';
      D.poly(c, [-3, 0, -2, -h * .55, -9, -h * .75, -1.4, -h * .62, 0, -h * .9, 1.6, -h * .6, 8, -h * .8, 2.4, -h * .5, 3.4, 0]); c.fill();
      for (let i = 0; i < 9; i++) { c.fillStyle = U.choix(r, ['#2d5c58', '#27504f', '#356a5c', '#234449']); D.ovale(c, (r() - .5) * 46, -h * .72 - r() * h * .34, 13 + r() * 9, 9 + r() * 6, r()); c.fill(); }
      c.fillStyle = 'rgba(255,180,140,.22)'; for (let i = 0; i < 5; i++) { D.ovale(c, 8 + r() * 18, -h * .8 - r() * h * .2, 6, 2, -.4); c.fill(); }
      D.rrect(c, -9, -3, 18, 3, 1); c.fillStyle = '#17132a'; c.fill();
    },
    // colonne d'affichage
    colonne(c, r, o) {
      D.forme(c, q => D.rrect(q, -11, -62, 22, 62, 2), '#3f5a56', '#2b4244', 1.5, 3, 0);
      D.poly(c, [-13, -61, -8, -72, 8, -72, 13, -61]); D.aplat(c, '#2b4244', 1.4); D.disque(c, 0, -74, 3); D.aplat(c, '#2b4244', 1.2);
      c.fillStyle = '#d8c8a8'; c.fillRect(-8, -54, 16, 20); c.fillStyle = '#9fd8e6'; c.fillRect(-8, -30, 16, 18);
      c.fillStyle = 'rgba(20,14,40,.5)'; c.fillRect(-6, -50, 12, 1.6); c.fillRect(-6, -46, 8, 1.2); c.fillRect(-6, -26, 12, 1.6); D.disque(c, 0, -18, 3); c.fill();
    },
    velo(c, r, o) {
      c.strokeStyle = '#17132a'; c.lineWidth = 1.5; D.disque(c, -13, -9, 8.5); c.stroke(); D.disque(c, 13, -9, 8.5); c.stroke();
      c.strokeStyle = '#3fb8a8'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-13, -9); c.lineTo(-4, -22); c.lineTo(9, -22); c.lineTo(13, -9); c.moveTo(-4, -22); c.lineTo(1, -9); c.lineTo(9, -22); c.moveTo(9, -22); c.lineTo(8, -28); c.lineTo(12, -29); c.stroke();
      c.fillStyle = '#17132a'; c.fillRect(-8, -25, 8, 2);
    },
    // barrière de la Brigade (gyrophare vivant)
    barriere(c, r, o) {
      c.fillStyle = '#17132a'; c.fillRect(-24, -24, 2.4, 24); c.fillRect(21.6, -24, 2.4, 24);
      D.rrect(c, -27, -26, 54, 11, 1.5); D.aplat(c, '#e8e2d8', 1.4); c.fillStyle = '#ff7a2a'; for (let x = -24; x < 24; x += 12) D.poly(c, [x, -15.6, x + 5, -25.4, x + 10, -25.4, x + 5, -15.6]), c.fill();
      D.rrect(c, -3, -32, 6, 6, 1.5); D.aplat(c, '#ff8a2a', 1.2);
    },
    // fourgon de la Brigade Hélianthe (rampe lumineuse vivante)
    fourgon(c, r, o) {
      D.disque(c, -30, -8, 8); D.aplat(c, '#17132a', 1.4); D.disque(c, 30, -8, 8); D.aplat(c, '#17132a', 1.4);
      D.forme(c, q => { q.beginPath(); q.moveTo(-50, -10); q.lineTo(-50, -52); q.lineTo(22, -52); q.lineTo(38, -36); q.lineTo(50, -32); q.lineTo(50, -10); q.closePath(); }, '#2f3350', '#20233c', 1.6, 4, 0);
      c.fillStyle = '#16203a'; D.poly(c, [20, -48, 34, -35, 20, -35]); c.fill(); c.fillStyle = 'rgba(170,220,255,.25)'; D.poly(c, [22, -45, 30, -37, 22, -37]); c.fill();
      c.fillStyle = '#ff8a2a'; c.fillRect(-50, -30, 100, 2.4); D.texte(c, 'HÉLIANTHE', -16, -40, { taille: 7, graisse: 700, esp: 1.6, couleur: '#ffb07a' });
      D.rrect(c, -14, -56, 26, 4.4, 1.5); D.aplat(c, '#3a3350', 1.2);
      c.fillStyle = '#ffe9b8'; c.fillRect(46, -26, 4, 5);
    },
    // ── belvédère ──
    balustrade(c, r, o) {
      const w = o.l || 120; c.fillStyle = '#26223e';
      for (let x = -w / 2 + 4; x < w / 2; x += 9) { D.rrect(c, x - 1.6, -19, 3.2, 17, 1.4); c.fill(); }
      D.rrect(c, -w / 2 - 2, -23, w + 4, 5, 1.5); c.fill(); c.fillRect(-w / 2, -3, w, 3);
      for (const x of [-w / 2, w / 2]) { c.fillRect(x - 3.5, -27, 7, 27); D.disque(c, x, -29, 3.6); c.fill(); }
      c.fillStyle = 'rgba(255,190,150,.35)'; c.fillRect(-w / 2 - 2, -23, w + 4, 1);
    },
    banc(c, r, o) {
      c.fillStyle = '#17132a'; c.fillRect(-17, -11, 2.2, 11); c.fillRect(14.8, -11, 2.2, 11); c.fillRect(-18, -24, 2, 14); c.fillRect(16, -24, 2, 14);
      for (let k = 0; k < 3; k++) { D.rrect(c, -20, -24 + k * 4.6, 40, 3.4, 1); D.aplat(c, '#3f7a5c', 1.1); } D.rrect(c, -21, -12, 42, 3.6, 1); D.aplat(c, '#4a8a66', 1.1);
    },
    // longue-vue du belvédère
    lunette(c, r, o) {
      c.fillStyle = '#17132a'; c.fillRect(-1.8, -30, 3.6, 30); c.fillRect(-6, -3, 12, 3);
      c.save(); c.translate(0, -33); c.rotate(-.22); D.rrect(c, -9, -5, 20, 10, 3); D.aplat(c, '#5a6088', 1.4); D.rrect(c, 10, -3.5, 6, 7, 1.5); D.aplat(c, '#2a2644', 1.2); c.fillStyle = '#b8c6f6'; c.fillRect(-7, -4, 15, 1); c.restore();
    }
  };

  // ═════════ éléments vivants du plan de jeu (repère monde) ═════════
  const VIVANTS = { linge: 1, enseigne: 1, cheminee: 1, clim: 1, antenne: 1, reverbere: 1, pigeons: 1, projecteur: 1, devanture: 1, fourgon: 1, barriere: 1, lanterneau: 0, verriere: 0 };
  const LINGE = ['#e8e4f4', '#e0563f', '#f2c14e', '#62c8c0', '#e8e4f4', '#d77aa0', '#7f9cf0'];
  function vivant(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue(), L = Lumiere, J = Joueur;
    for (const p of Monde.plateformes) {
      const V = p.vif; if (!V || !p.tampon || p.x + p.l < C.x - 60 || p.x > C.x + lv + 60) continue;
      for (let i = 0; i < V.length; i++) {
        const v = V[i], x = v.x, y = v.y; if (x < C.x - 90 || x > C.x + lv + 90) continue;
        switch (v.g) {
          case 'fen': {           // fenêtre vivante : télé qui tremble, ombre qui passe, lumière qui s'éteint
            const k = (v.s * 4) | 0;
            if (k === 0) { const f = .5 + .5 * Math.sin(t * 9 + v.s * 40) * Math.sin(t * 3.1 + v.s * 9); c.fillStyle = 'rgba(120,190,255,' + (.16 + .26 * f) + ')'; c.fillRect(x, y, v.w, v.h * .62); }
            else if (k === 1) { const u = ((t * .11 + v.s * 7) % 1) * 3 - 1; if (u > -.3 && u < 1.1) { c.save(); c.beginPath(); c.rect(x, y, v.w, v.h); c.clip(); c.fillStyle = 'rgba(40,20,44,.72)'; const sx = x + u * v.w; D.rrect(c, sx - 3.4, y + v.h * .34, 6.8, v.h, 2.5); c.fill(); D.disque(c, sx, y + v.h * .26, 2.7); c.fill(); c.restore(); } }
            else if (k === 2) { if (((t * .05 + v.s * 3) % 1) > .62) { c.fillStyle = 'rgba(22,24,58,.86)'; c.fillRect(x, y, v.w, v.h); } }
            break;
          }
          case 'linge': {
            const w = v.o.l || 90, n = Math.max(3, Math.round(w / 15)), y0 = y - 48, vent = Math.sin(t * 1.3 + v.s) * .5 + Math.sin(t * 2.9 + v.s * 2) * .25;
            c.strokeStyle = '#1b1830'; c.lineWidth = .9; c.beginPath(); c.moveTo(x - w / 2, y0); c.quadraticCurveTo(x, y0 + 9, x + w / 2, y0); c.stroke();
            for (let k = 0; k < n; k++) {
              const u = (k + .7) / (n + .4), gx = x - w / 2 + u * w, gy = y0 + 18 * u * (1 - u) + .5, sorte = (k + (v.s | 0)) % 4, col = LINGE[(k * 3 + (v.s | 0)) % LINGE.length];
              const bal = (-.16 + vent * .16 + Math.sin(t * 3.3 + k * 1.7) * .05) * (sorte === 3 ? 1.5 : 1), h = sorte === 0 ? 17 : sorte === 1 ? 13 : sorte === 2 ? 20 : 9, l2 = sorte === 2 ? 5 : sorte === 3 ? 4 : 6.5, dx = Math.sin(bal) * h;
              c.beginPath();
              if (sorte === 1) { c.moveTo(gx - l2 - 3, gy); c.lineTo(gx + l2 + 3, gy); c.lineTo(gx + l2 + 3 + dx * .4, gy + 5); c.lineTo(gx + l2 + dx * .5, gy + 5); c.lineTo(gx + l2 - 1 + dx, gy + h); c.lineTo(gx - l2 + 1 + dx, gy + h); c.lineTo(gx - l2 + dx * .5, gy + 5); c.lineTo(gx - l2 - 3 + dx * .4, gy + 5); }     // maillot
              else { c.moveTo(gx - l2, gy); c.lineTo(gx + l2, gy); c.lineTo(gx + l2 + dx, gy + h); c.lineTo(gx - l2 + dx * 1.15, gy + h + (sorte === 0 ? 1.5 : 0)); }
              c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#17132a'; c.lineWidth = 1.1; c.stroke();
              c.fillStyle = 'rgba(40,20,60,.22)'; c.beginPath(); c.moveTo(gx - l2, gy); c.lineTo(gx - l2 * .2, gy); c.lineTo(gx - l2 * .2 + dx, gy + h); c.lineTo(gx - l2 + dx * 1.15, gy + h); c.closePath(); c.fill();
              c.fillStyle = '#17132a'; c.fillRect(gx - l2 + 1, gy - 1.4, 1.2, 2.6); c.fillRect(gx + l2 - 2.2, gy - 1.4, 1.2, 2.6);
            }
            break;
          }
          case 'enseigne': {       // néon qui grésille
            const col = v.o.couleur || '#ff5a8a', gr = Math.sin(t * 17 + v.s * 5) + Math.sin(t * 7.3 + v.s * 11) + Math.sin(t * 1.3 + v.s);
            if (gr > 1.9) { c.fillStyle = 'rgba(22,18,44,.62)'; c.fillRect(x - 40, y - 50, 80, 22); }
            else { L.halo(x, y - 39, 46, col, .34 + .08 * Math.sin(t * 31 + v.s)); Decors.refletLumiere(x, y - 30, 30, col, .5); }
            break;
          }
          case 'neon': {           // néon de façade : il grésille, s'éteint une fraction de seconde, et se reflète sur la chaussée
            const col = v.o.couleur, gr = Math.sin(t * 19 + v.s * 5) + Math.sin(t * 6.7 + v.s * 11) + Math.sin(t * 1.1 + v.s);
            if (gr > 2.1) { c.fillStyle = 'rgba(18,14,38,.7)'; c.fillRect(x - v.o.l / 2, y - v.o.h / 2, v.o.l, v.o.h); }
            else { L.halo(x, y, 20 + v.o.h * .3, col, .26 + .06 * Math.sin(t * 29 + v.s)); L.halo(x, p.y + 44, 26, col, .1, 30); Decors.refletLumiere(x, p.y - 24, 22, col, .6); }
            break;
          }
          case 'devanture': if (!v.o.ferme) { L.halo(x, y - 26, 60, '#ff9a50', .22); Decors.refletLumiere(x, y - 20, 44, '#ffb070', .7); } break;
          case 'cheminee': {       // fumée qui file dans le vent
            if (v.s > 62) break;
            const h = (v.o.h || 40) + 14, s = Particules.flou('#9a8aa8');
            for (let k = 0; k < 5; k++) { const u = (t * .22 + k / 5 + v.s) % 1, r = 5 + u * 13; c.globalAlpha = (1 - u) * u * 4 * .3; c.drawImage(s, x - u * u * 44 - r + Math.sin(t * 1.4 + k * 2) * 3, y - h - u * 46 - r, r * 2, r * 2); }
            c.globalAlpha = 1; break;
          }
          case 'clim': {
            const s = Particules.flou('#b8c4e0');
            for (let k = 0; k < 3; k++) { const u = (t * .5 + k / 3 + v.s) % 1, r = 3 + u * 7; c.globalAlpha = (1 - u) * .22; c.drawImage(s, x + 4 - r + u * 8, y - 24 - u * 20 - r, r * 2, r * 2); }
            c.globalAlpha = 1; break;
          }
          case 'antenne': { const b = Math.max(0, Math.sin(t * 2.2 + v.s)); L.halo(x, y - (v.o.h || 62) - 1, 5 + 8 * b, '#ff4040', .3 + .6 * b); break; }
          case 'reverbere': {
            const sc = .9 + .1 * Math.sin(t * 23 + v.s) * Math.sin(t * 5.1 + v.s * 3);
            c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, y - 90, 0, y); g.addColorStop(0, 'rgba(255,214,150,' + .24 * sc + ')'); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g;
            c.beginPath(); c.moveTo(x + 13, y - 89); c.lineTo(x + 23, y - 89); c.lineTo(x + 58, y); c.lineTo(x - 22, y); c.closePath(); c.fill(); c.restore();
            L.halo(x + 18, y - 89, 20, '#ffd9a0', .8 * sc); Decors.refletLumiere(x + 18, y - 14, 34, '#ffd9a0', .9);
            break;
          }
          case 'projecteur': {     // faisceau de recherche qui balaie
            const a = (v.o.angle == null ? -2.2 : v.o.angle) + Math.sin(t * .7 + v.s) * .5, lon = 260, ox = x, oy = y - 36;
            c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(ox, oy, ox + Math.cos(a) * lon, oy + Math.sin(a) * lon); g.addColorStop(0, 'rgba(255,190,120,.3)'); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g;
            c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + Math.cos(a - .1) * lon, oy + Math.sin(a - .1) * lon); c.lineTo(ox + Math.cos(a + .1) * lon, oy + Math.sin(a + .1) * lon); c.closePath(); c.fill(); c.restore();
            L.halo(ox, oy, 16, '#ffc890', .8); break;
          }
          case 'fourgon': { const k = ((t * 3.2) | 0) % 2; L.halo(x - 8 + k * 14, y - 56, 22, k ? '#5a9cff' : '#ff8a2a', .8); L.halo(x + 50, y - 24, 16, '#ffe9b8', .5); Decors.refletLumiere(x, y - 10, 46, k ? '#5a9cff' : '#ff8a2a', .6); break; }
          case 'barriere': { const b = Math.max(0, Math.sin(t * 5 + v.s)); L.halo(x, y - 30, 6 + 12 * b, '#ff8a2a', .3 + .6 * b); break; }
          case 'pigeons': {        // perchés ; ils s'envolent quand on approche
            const n = v.o.n || 3;
            if (!v.m && Math.abs(J.x - x) < 70 && Math.abs(J.y - y) < 80) v.m = t; else if (v.m && t - v.m > 9 && Math.abs(J.x - x) > 500) v.m = 0;
            for (let k = 0; k < n; k++) {
              const px = x - 13 + k * 26 / Math.max(1, n - 1) + ((k * 7) % 5) - 2;
              if (!v.m) { const pic = Math.sin(t * 2.3 + k * 2 + v.s) > .82 ? 2 : 0; pigeon(c, px, y - 1.5, k % 2 ? 1 : -1, 0, pic); }
              else { const d = t - v.m - k * .09; if (d < 0) { pigeon(c, px, y - 1.5, 1, 0, 0); continue; } if (d > 3.2) continue; const dir = k % 2 ? 1 : -1; pigeon(c, px + dir * d * (60 + k * 14) + d * d * 22, y - 2 - d * (62 + k * 9) - Math.sin(d * 5) * 4, dir, 1 + d * 13 + k, 0); }
            }
            break;
          }
        }
      }
    }
  }
  function pigeon(c, x, y, dir, vol, pic) {
    c.save(); c.translate(x, y); c.scale(dir, 1);
    if (vol) { const a = Math.sin(vol) * 1; c.fillStyle = '#8a8fb0'; D.poly(c, [-2, -3, 1, -3 - 7 * a, 4, -3]); c.fill(); D.ovale(c, 0, -3, 4.4, 2.2, -.2); c.fillStyle = '#6a6f92'; c.fill(); c.fillStyle = '#a8adcc'; D.poly(c, [-3, -3, 0, -3 + 6 * a, 3, -3]); c.fill(); D.disque(c, 4, -4.4, 1.5); c.fillStyle = '#6a6f92'; c.fill(); }
    else { D.ovale(c, 0, -3.4, 4.2, 2.8, -.25); c.fillStyle = '#6a6f92'; c.fill(); c.strokeStyle = '#17132a'; c.lineWidth = .7; c.stroke(); D.disque(c, 3.2, -6.4 + pic, 1.7); c.fillStyle = '#7a80a6'; c.fill(); c.stroke(); c.fillStyle = '#5fd2c0'; c.fillRect(1.6, -5 + pic * .6, 2, .9); c.fillStyle = '#e8a060'; c.fillRect(4.6, -6.2 + pic, 1.4, .8); c.fillStyle = '#17132a'; c.fillRect(-.6, -.8, .7, 1.4); c.fillRect(1, -.8, .7, 1.4); }
    c.restore();
  }

  // ═════════ le décor ═════════
  const ETAT = { tamis: 0, cible: 0, t0: 0, kc: 1 };
  Decors.def('denoyez', {
    etat: ETAT,           // etat.cible (0…1) : part des lucioles qui dessinent le quadrillage du Tamis (réglée par la mission)
    ambiance: { pluie: 1, vent: -.3, reflets: .36, bande: 15, voileBas: '#0a0720', voileForce: .5 },
    ciel(c, L, H, r) {
      let g = c.createLinearGradient(0, 0, 0, 300);
      g.addColorStop(0, '#0f1130'); g.addColorStop(.22, '#1c1e46'); g.addColorStop(.44, '#34295a'); g.addColorStop(.6, '#573a66'); g.addColorStop(.74, '#875168'); g.addColorStop(.86, '#b87162'); g.addColorStop(.95, '#d99464'); g.addColorStop(1, '#e8ad72');
      c.fillStyle = g; c.fillRect(0, 0, L, H);
      for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(225,232,255,' + (.2 + r() * .5) + ')'; const s = r() < .15 ? 1.3 : .8; c.fillRect(r() * L, r() * r() * 130, s, s); }
      lueur(c, L * .6, 268, 340, '#ffae78', .5); lueur(c, L * .6, 270, 130, '#fff0c8', .55);
      plus(c, () => { for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * .32 + (r() - .5) * .1, lon = 300, w = .05 + r() * .04; const gg = c.createLinearGradient(L * .6, 268, L * .6 + Math.cos(a) * lon, 268 + Math.sin(a) * lon); gg.addColorStop(0, 'rgba(255,200,150,.12)'); gg.addColorStop(1, 'rgba(255,200,150,0)'); c.fillStyle = gg; c.beginPath(); c.moveTo(L * .6, 268); c.lineTo(L * .6 + Math.cos(a - w) * lon, 268 + Math.sin(a - w) * lon); c.lineTo(L * .6 + Math.cos(a + w) * lon, 268 + Math.sin(a + w) * lon); c.closePath(); c.fill(); } });
      nuages(c, r, L, 48, 7, '#191a3c', .55, null); nuages(c, r, L, 112, 8, '#2a2549', .6, '#9a6078'); nuages(c, r, L, 168, 8, '#3d2e54', .62, '#e0937a'); nuages(c, r, L, 210, 6, '#5c3e5c', .5, '#ffc08a'); nuages(c, r, L, 240, 4, '#8a5466', .4, '#ffd9a0');
    },
    plans: [
      { parallaxe: .03, largeur: 980, finesse: .6, peint(c, r, l, h) {            // 1 : l'horizon — butte, dôme, tours et l'Antenne
        c.fillStyle = '#8a6276'; c.beginPath(); c.moveTo(0, 268);
        for (let x = 0; x <= l; x += 14) c.lineTo(x, 252 - 24 * Math.exp(-Math.pow((x - 290) / 130, 2)) - r() * 3);
        c.lineTo(l, 268); c.lineTo(l, h); c.lineTo(0, h); c.closePath(); c.fill();
        D.ovale(c, 290, 224, 7, 11, 0); c.fill(); c.fillRect(284, 224, 12, 12); c.fillRect(276, 230, 28, 8); D.ovale(c, 277, 231, 3.4, 5, 0); c.fill(); D.ovale(c, 303, 231, 3.4, 5, 0); c.fill(); c.fillRect(306, 212, 3, 24);
        // l'Antenne (mission 12) : mât effilé à anneaux
        c.beginPath(); c.moveTo(684, 256); c.quadraticCurveTo(694, 214, 696.2, 138); c.lineTo(697.8, 138); c.quadraticCurveTo(700, 214, 710, 256); c.closePath(); c.fill();
        c.fillRect(690, 206, 14, 2); c.fillRect(692, 182, 10, 1.6); c.fillRect(694, 160, 6, 1.4);
        for (const [tx, tw, th] of [[470, 16, 44], [490, 11, 30], [520, 20, 36], [846, 14, 40], [866, 22, 28], [120, 12, 26]]) { c.fillRect(tx, 256 - th, tw, th + 20); }
        let x = 0; while (x < l) { const w = 12 + r() * 30, hh = 5 + r() * 18; c.fillRect(x, 256 - hh, w, hh + 30); x += w + r() * 5; }
        c.fillStyle = 'rgba(255,214,160,.5)'; for (let i = 0; i < 70; i++) c.fillRect(r() * l, 240 + r() * 20, 1, 1);
        brume(c, l, 236, 284, '#c48a72', .6);
      } },
      { parallaxe: .07, largeur: 1180, finesse: .7, peint(c, r, l, h) {           // 2 : toits lointains et grues
        grue(c, 260, 244, 62, '#6b4e6c'); grue(c, 880, 240, 50, '#6b4e6c');
        rangee(c, r, l, 224, 250, h, 40, 90, { mur: '#6a4f6c', toit: '#5e4868', corn: '#574264', vitre: '#5e4868', lum: ['#e8b080', '#dc9c74'], jour: .12 }, .55, 0, FEN[1]);
        brume(c, l, 246, 304, '#9a6a76', .62);
      } },
      { parallaxe: .13, largeur: 1400, finesse: .8, peint(c, r, l, h) {           // 3 : le métro aérien (viaduc) et des immeubles moyens
        FEN[2].length = 0;
        c.fillStyle = '#54406a';
        for (let x = 0; x < l; x += 70) { c.fillRect(x + 31, 218, 8, h); c.beginPath(); c.moveTo(x, 218); c.lineTo(x + 70, 218); c.lineTo(x + 70, 226); c.quadraticCurveTo(x + 35, 196 + 26, x, 226); c.closePath(); c.fill(); }
        c.fillRect(0, 211, l, 5); c.fillStyle = '#7c5c7c'; c.fillRect(0, 211, l, 1);
        c.fillStyle = '#54406a'; for (let x = 4; x < l; x += 9) c.fillRect(x, 206, 1, 5); c.fillRect(0, 205.4, l, 1);
        for (let x = 60; x < l; x += 175) { c.fillRect(x, 190, 1.4, 21); c.fillRect(x - 5, 190, 11, 1.2); }
        rangee(c, r, l, 222, 252, h, 70, 150, { mur: '#523f62', toit: '#48385c', corn: '#3f3154', vitre: '#44355a', lum: ['#e0aa7c', '#d49670', '#e6bc8e'], lisere: '#9a6c7c', jour: .12 }, .8, 2, null);
        brume(c, l, 238, 330, '#80586e', .7);
      } },
      { parallaxe: .24, largeur: 1500, finesse: .9, peint(c, r, l, h) {           // 4 : immeubles de quartier
        FEN[3].length = 0;
        rangee(c, r, l, 200, 244, h, 90, 170, { mur: '#43344f', toit: '#3a2e4c', corn: '#322744', vitre: '#372b48', lum: ['#dda77a', '#d2936e', '#e6ba8c'], lisere: '#86607a', jour: .13 }, 1, 3, FEN[3]);
        // panneau de la Régie : lumière nacrée
        c.fillStyle = '#17132a'; c.fillRect(884, 156, 2.5, 56); c.fillRect(968, 156, 2.5, 56); c.fillRect(870, 132, 114, 40);
        c.fillStyle = '#1f2a4a'; c.fillRect(873, 135, 108, 34);
        lueur(c, 927, 152, 70, '#9fe8ff', .2);
        D.texte(c, 'LA RÉGIE', 938, 147, { taille: 13, graisse: 700, esp: 3, couleur: '#cdefff' }); D.texte(c, 'VEILLE SUR VOUS', 938, 161, { taille: 6, graisse: 600, esp: 2.4, couleur: '#84c4dc' });
        c.strokeStyle = '#cdefff'; c.lineWidth = 1.2; D.disque(c, 886, 152, 5); c.stroke(); D.disque(c, 886, 152, 1.8); c.fillStyle = '#cdefff'; c.fill();
        brume(c, l, 250, 350, '#5a3f5e', .78);
      } },
      { parallaxe: .42, largeur: 1620, finesse: 1, peint(c, r, l, h) {            // 5 : immeubles proches, sombres ; en bas, le boulevard
        FEN[4].length = 0;
        rangee(c, r, l, 214, 268, 318, 120, 230, { mur: '#30263f', toit: '#2b223c', corn: '#241c34', vitre: '#271f38', lum: ['#d9a878', '#cf9068', '#e6bb8c'], lisere: '#73536a', jour: .1 }, 1.2, 3, FEN[4]);
        // boulevard en contrebas : chaussée mouillée, réverbères, arbres
        let g = c.createLinearGradient(0, 314, 0, 372); g.addColorStop(0, '#1a1530'); g.addColorStop(.4, '#2a2444'); g.addColorStop(1, '#141026'); c.fillStyle = g; c.fillRect(0, 314, l, h);
        c.fillStyle = 'rgba(255,200,150,.07)'; for (let x = 0; x < l; x += 36) c.fillRect(x, 341, 18, 1.2);
        for (let x = 40; x < l; x += 135) {
          c.fillStyle = '#120e24'; c.fillRect(x, 296, 1.6, 34); c.fillRect(x, 296, 8, 1.4);
          plus(c, () => { lueur(c, x + 8, 299, 26, '#ffcf90', .5); lueur(c, x + 8, 334, 30, '#ffb070', .16); });
          c.fillStyle = '#ffe9b8'; c.fillRect(x + 6, 297.6, 4, 1.6);
          c.fillStyle = '#1c2a34'; for (let k = 0; k < 4; k++) { D.ovale(c, x + 62 + (r() - .5) * 18, 312 - r() * 12, 9 + r() * 5, 7, 0); c.fill(); } c.fillStyle = '#120e24'; c.fillRect(x + 61, 312, 2, 16);
        }
        brume(c, l, 286, 420, '#1c1530', .82);
      } }
    ],
    // ce qui bouge entre les plans (appelé après le plan de même rang) : antenne, rame de métro, fenêtres, circulation
    entre: [
      function (c, t, ox, L, H) {         // l'Antenne clignote, nacrée
        const dy = decalY(.03), x = pos(696, ox, 980), b = .5 + .5 * Math.sin(t * 1.6);
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .5 * b; const s = Lumiere.sprite(NACRE);
        for (let xx = x; xx < L + 20; xx += 980) c.drawImage(s, xx - 9, 138 + dy - 9, 18, 18);
        c.restore();
      },
      function (c, t, ox, L, H) {         // feux rouges des grues
        const dy = decalY(.07), b = Math.max(0, Math.sin(t * 2.4)); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .25 + .6 * b; const s = Lumiere.sprite('#ff4040');
        for (const g of [[260, 173], [880, 181]]) for (let xx = pos(g[0], ox, 1180); xx < L + 20; xx += 1180) c.drawImage(s, xx - 6, g[1] + dy - 6, 12, 12);
        c.restore();
      },
      function (c, t, ox, L, H) {         // la rame du métro aérien, toutes les 24 s environ
        const dy = decalY(.13), l = 1400, u = (t * 62) % (l * 1.5), tx = l + 160 - u, lon = 148;
        for (let xx = pos(tx, ox, l) - l; xx < L + lon; xx += l) {
          if (xx + lon < -20 || xx > L + 20) continue;
          const y = 198 + dy;
          c.fillStyle = '#3a2d4e'; D.rrect(c, xx, y, lon, 8.5, 2.5); c.fill(); c.fillStyle = '#9a7088'; c.fillRect(xx + 2, y, lon - 4, .9);
          c.fillStyle = '#ffdc9c'; for (let k = 0; k < 4; k++) { const vx = xx + 4 + k * 36.5; c.fillRect(vx, y + 2, 31, 3.2); c.fillStyle = '#3a2d4e'; for (let q = 1; q < 5; q++) c.fillRect(vx + q * 6.2, y + 2, 1, 3.2); c.fillStyle = '#ffdc9c'; }
          c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .7; c.drawImage(Lumiere.sprite('#ffe9b8'), xx - 12, y - 6, 22, 22); c.globalAlpha = .16; c.fillStyle = '#ffdc9c'; c.fillRect(xx, y + 9, lon, 3); c.restore();
        }
      },
      function (c, t, ox, L, H) { fenetresVivantes(c, t, ox, L, 3, 1500, .24); },
      function (c, t, ox, L, H) {         // fenêtres proches + circulation sur le boulevard
        fenetresVivantes(c, t, ox, L, 4, 1620, .42);
        const dy = decalY(.42), l = 1620; if (318 + dy > H) return;
        c.save(); c.globalCompositeOperation = 'lighter';
        const blanc = Lumiere.sprite('#fff2d0'), rouge = Lumiere.sprite('#ff3838');
        for (let i = 0; i < 9; i++) {
          const sens = i % 2 ? 1 : -1, v = 64 + (i * 37 % 50), y = (sens > 0 ? 337 : 328) + dy, larg = L + 240;
          let x = ((i * 211 + t * v * sens - ox) % larg + larg) % larg - 120;
          const s = sens > 0 ? blanc : rouge;
          c.globalAlpha = sens > 0 ? .9 : .75; c.drawImage(s, x - 7, y - 7, 14, 14); c.drawImage(s, x - 7 + sens * 2.5, y - 5, 14, 14);
          c.globalAlpha = .22; c.drawImage(s, x - 18, y + 3, 36, 16);                        // reflet sur la chaussée
          if (sens > 0) { c.globalAlpha = 1; Decors.faisceau(c, x, y + 1, 0, 50, .12, '#fff0c8', .26); }
        }
        c.restore();
      }
    ],
    // ciel vivant : faisceaux de recherche, dirigeable de la Régie, vol d'oiseaux, lucioles — et le quadrillage du Tamis
    anime(c, t, camX, L, H) {
      const E = ETAT, dt = U.borne(t - E.t0, 0, .1); E.t0 = t; E.tamis = U.vers(E.tamis, E.cible, .5, dt); if (Jeu.fige) E.tamis = E.cible;      // capture figée : le temps ne passe plus
      const dy = decalY(.1);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const bx = ((i * 430 + 200 - camX * .08) % (L + 300) + L + 300) % (L + 300) - 150, a = -1.57 + Math.sin(t * .21 + i * 2.4) * .6, lon = 340, y0 = 244 + dy;
        Decors.faisceau(c, bx, y0, a, lon, .045, '#bee4ff', .2);
      }
      const s = Lumiere.sprite('#bfefff'), T = E.tamis;
      // en plein combat de boss le Tamis s'efface (jury : il brouillait les tirs) ; il revient quand le boss tombe
      let enBoss = false; for (let i = 0; i < Ennemis.actifs.length; i++) if (Ennemis.actifs[i].boss && !Ennemis.actifs[i].mort) enBoss = true;
      E.kc = Jeu.fige ? (enBoss ? .3 : 1) : U.vers(E.kc, enBoss ? .3 : 1, 1.5, dt); const KC = E.kc;
      // le Tamis : des milliers de lucioles rangées en quadrillage fuyant au-dessus de la ville (point de fuite : le couchant)
      if (T > .01) {
        const hz = 240 + dy, fx = L * .6, gl = camX * .05, PAS = 92, NR = 11;
        // fils du quadrillage : les colonnes fuient vers l'horizon, les rangs sont horizontaux
        if (T > .35) {
          const af = Math.min(1, (T - .35) * 2.2), z1 = 1 + (NR - 1) * .55, yLoin = hz - 236 / Math.pow(z1, 1.2), yPres = hz - 236;
          c.strokeStyle = '#bfefff'; c.lineWidth = .7; c.globalAlpha = .13 * af * KC; c.beginPath();
          const nc = Math.ceil(L / PAS) + 4, d0 = -(gl % PAS);
          for (let k = -nc; k <= nc; k++) { const u = d0 + k * PAS; c.moveTo(fx + u / z1, yLoin); c.lineTo(fx + u, yPres); }
          c.stroke();
          for (let r2 = 0; r2 < NR; r2++) { const z = 1 + r2 * .55, y = hz - 236 / Math.pow(z, 1.2); c.globalAlpha = af * .3 / z * KC; c.fillStyle = '#bfefff'; c.fillRect(0, y - .4, L, .8); }
        }
        for (let r2 = 0; r2 < NR; r2++) {
          const z = 1 + r2 * .55, y = hz - 236 / Math.pow(z, 1.2), pas = PAS / z, k0 = Math.floor(gl / PAS), d0 = -(gl % PAS) / z;
          const n = Math.ceil(L / pas / 2) + 2, cote = 1.1 + 2.2 / z, rh = 3 + 9 / z;
          for (let k = -n; k <= n; k++) {
            const id = (k + k0) * 7.13 + r2 * 3.71, h = Math.sin(id * 12.9898) * 43758.5453, se = h - Math.floor(h);
            if (se > T) continue;
            const pl = Math.min(1, (T - se) * 5), der = (1 - pl) * 26 * Math.sin(id * 3.3), x = fx + d0 + k * pas + der, yy = y + (1 - pl) * 14 * Math.cos(id * 2.1) + Math.sin(t * 1.3 + id) * .5;
            if (x < -8 || x > L + 8) continue;
            const sc = .72 + .28 * Math.sin(t * 2.3 + id * 5);
            c.globalAlpha = pl * sc * (.55 + .45 / z) * KC; c.fillStyle = '#eafcff'; c.fillRect(x - cote / 2, yy - cote / 2, cote, cote);
            if (r2 < 4 && KC > .6) { c.globalAlpha = pl * sc * .55 * KC; c.drawImage(s, x - rh, yy - rh, rh * 2, rh * 2); }
          }
        }
        // la nappe éclaire les nuages par-dessous
        c.globalAlpha = T * .1; c.drawImage(nappe(), 0, hz - 236, L, 236);
      }
      // lucioles isolées
      for (let i = 0; i < 9; i++) {
        const x = ((i * 173 + t * (8 + i * 2) - camX * .15) % (L + 60) + L + 60) % (L + 60) - 30, y = 60 + (i * 53 % 130) + Math.sin(t * .7 + i) * 8, r = 4.5 + (i % 3) * 2;
        c.globalAlpha = (.5 + .3 * Math.sin(t * 2 + i * 1.9)) * (1 - T * .6); c.drawImage(s, x - r, y - r, r * 2, r * 2);
      }
      c.restore();
      // dirigeable de la Régie, lent, avec sa bande lumineuse
      const zx = ((t * 7 - camX * .05 + 500) % (L + 500) + L + 500) % (L + 500) - 250, zy = 86 + Math.sin(t * .3) * 5 + dy * .5;
      c.fillStyle = '#2c2748'; D.ovale(c, zx, zy, 34, 9, 0); c.fill(); D.poly(c, [zx - 30, zy, zx - 42, zy - 8, zx - 38, zy, zx - 42, zy + 8]); c.fill(); c.fillRect(zx - 7, zy + 8, 14, 3.4);
      c.fillStyle = 'rgba(255,170,130,.35)'; c.beginPath(); c.ellipse(zx, zy, 34, 9, 0, .25, 2.2); c.lineTo(zx + 22, zy + 4); c.fill();
      c.fillStyle = 'rgba(191,248,255,' + (.5 + .3 * Math.sin(t * 3)) + ')'; c.fillRect(zx - 18, zy - 1, 36, 1.6);
      // vol d'oiseaux en chevron
      const ux = L + 80 - ((t * 34 + 300) % (L + 900)), uy = 120 + Math.sin(t * .4) * 14 + dy * .6;
      if (ux > -80) { c.strokeStyle = 'rgba(22,16,44,.75)'; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < 9; i++) { const k = (i + 1) >> 1, sd = i % 2 ? 1 : -1, x = ux + k * 11, y = uy + sd * k * 5.5, a = Math.sin(t * 9 + i * 1.3) * 2.4; c.moveTo(x - 3.6, y - a); c.lineTo(x, y); c.lineTo(x + 3.6, y - a); } c.stroke(); }
    },
    avant: { parallaxe: 1.4, largeur: 1500, peint(c, r, l, h) {        // câbles en haut (et une paire de baskets), souches sombres tout en bas
      c.strokeStyle = 'rgba(10,8,24,.82)'; c.lineWidth = 1.2;
      for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(0, 6 + i * 9); c.quadraticCurveTo(l * .25, 30 + i * 12, l * .5, 8 + i * 8); c.quadraticCurveTo(l * .75, 34 + i * 6, l, 6 + i * 9); c.stroke(); }
      c.fillStyle = 'rgba(10,8,24,.85)'; c.strokeStyle = 'rgba(10,8,24,.85)'; c.lineWidth = .8;
      c.beginPath(); c.moveTo(1120, 22); c.lineTo(1116, 38); c.moveTo(1122, 22); c.lineTo(1127, 34); c.stroke(); D.rrect(c, 1110, 37, 10, 5, 2); c.fill(); D.rrect(c, 1123, 33, 10, 5, 2); c.fill();
      c.fillStyle = '#0c0920';
      for (const x of [260, 980]) { c.fillRect(x, h - 24, 54, 30); c.fillRect(x - 3, h - 28, 60, 5); for (let i = 0; i < 4; i++) c.fillRect(x + 5 + i * 12, h - 28 - 8 - (i % 2) * 5, 6, 14); }
    } },
    plateforme(c, pf, r, prof) {
      p = pf; pf.vif = [];
      const st = STYLES[pf.style] || (pf.fine ? STYLES.passerelle : STYLES.toit);
      st(c, pf, r, prof);
      if (pf.deco) for (const o of pf.deco) if (VIVANTS[o[0]]) pf.vif.push({ g: o[0], x: pf.x + o[1], y: pf.y, o: o[2] || {}, s: r() * 100, m: 0 });
    },
    objets: OBJETS,
    vivant
  });

  // lueur de la nappe du Tamis sous les nuages : un dégradé vertical peint une fois
  let NAPPE = null;
  function nappe() { if (!NAPPE) { NAPPE = document.createElement('canvas'); NAPPE.width = 2; NAPPE.height = 118; const g = NAPPE.getContext('2d'), gn = g.createLinearGradient(0, 0, 0, 118); gn.addColorStop(0, 'rgba(191,239,255,0)'); gn.addColorStop(.7, 'rgba(191,239,255,1)'); gn.addColorStop(1, 'rgba(191,239,255,0)'); g.fillStyle = gn; g.fillRect(0, 0, 2, 118); } return NAPPE; }
  // décalage vertical d'un plan (le moteur le calcule de la même façon dans Decors.fond)
  function decalY(par) { return -(Monde.cam.sol - Monde.SOL) * Ecran.ZM * par * .6; }
  // abscisse écran de la première occurrence visible d'un point de tuile
  function pos(x, ox, l) { let v = (x - ox) % l; if (v < -40) v += l; if (v > l - 40) v -= l; return v; }
  function fenetresVivantes(c, t, ox, L, i, l, par) {
    const F = FEN[i], dy = decalY(par);
    for (let k = 0; k < F.length; k++) {
      const f = F[k]; let x = (f.x - ox) % l; if (x < -20) x += l; if (x > L) continue;
      const y = f.y + dy, m = (f.s * 3) | 0;
      if (f.on) {
        if (m === 0) { c.fillStyle = 'rgba(120,190,255,' + (.2 + .3 * (.5 + .5 * Math.sin(t * 8 + f.s * 50) * Math.sin(t * 2.7 + f.s * 9))) + ')'; c.fillRect(x, y, f.w, f.h); }
        else if (m === 1 && ((t * .04 + f.s * 5) % 1) > .7) { c.fillStyle = '#271f38'; c.fillRect(x, y, f.w, f.h); }
      } else if (((t * .03 + f.s * 7) % 1) > .55) { c.fillStyle = '#d9a878'; c.fillRect(x, y, f.w, f.h); }
    }
  }

})();
