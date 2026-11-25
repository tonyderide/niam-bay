'use strict';
// ───────── Décor « beaubourg » (mission 4, « Les tuyaux ») : la Piazza de nuit, la façade du musée et ses conduites de couleur,
// le grand escalier en tube, puis les toits de zinc du Marais. ─────────
// Le décor MONTE avec le héros : tout le fond est peint dans `anime` avec mes propres tampons (comme la gare du Nord), chacun avec
// son décalage vertical selon l'altitude. Un changement visible par séquence :
//   1. piazza  : immeubles du Marais, manches à air blanches, lampadaires — sol de pierre mouillée
//   2. tuyaux  : la façade de verre et d'acier clair, collée au monde (parallaxe 1), gaines bleues et vertes, cage d'ascenseur rouge
//   3. chenille: le tube de verre à ventre rouge (peint AVEC les marches : il tombe avec elles), la ville qui descend
//   4. zinc    : plus de façade — la mer des toits, la ligne de Paris, la lune et le quadrillage des lucioles de la Régie
// La mission règle : Beaubourg.X0 / X1 (étendue monde de la façade), XT0 / XT1 (travées à gaines), TOP (ordonnée monde du toit).
const Beaubourg = { X0: 1e9, X1: 1e9, XT0: 0, XT1: 0, TOP: -812, T: null };
(function () {
  const D = Dessin, B = Beaubourg, AIR = '#4b5590';
  const BLEU = '#2f78e0', VERT = '#2fa56c', JAUNE = '#e2b32c', ROUGE = '#d8453a', ACIER = '#b9c6de', ACIER_O = '#7c8aab';
  function brume(c, larg, y0, y1, col, a) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, a)); c.fillStyle = g; c.fillRect(0, y0, larg, y1 - y0 + 160); }
  function P(c, pts, col) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function lueur(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.alpha(col, a)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function plus(c, f) { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); }

  // ── très loin : la ligne de Paris (Notre-Dame, tour Saint-Jacques, Panthéon, la tour et son phare) ──
  const EIFFEL = 1085;
  function peintLoin(c, r, l, h) {
    const b = 236, col = '#343c78', cl = '#4d5796';
    let x = -10; c.fillStyle = col;
    while (x < l + 10) { const w = 22 + r() * 54, hh = 6 + r() * 18; c.fillRect(x, b - hh, w, h); if (r() < .4) c.fillRect(x + 3 + r() * (w - 8), b - hh - 3 - r() * 4, 2.4, 8); x += w; }
    // Notre-Dame : deux tours, la nef, la flèche neuve
    let o = 250; c.fillStyle = col; c.fillRect(o, b - 46, 13, 50); c.fillRect(o + 18, b - 46, 13, 50); c.fillRect(o + 31, b - 30, 62, 34);
    P(c, [o + 31, b - 30, o + 62, b - 39, o + 93, b - 30], col); P(c, [o + 60, b - 38, o + 62.4, b - 74, o + 64.8, b - 38], cl);
    c.fillStyle = cl; c.fillRect(o + 11.6, b - 46, 1.4, 50); c.fillRect(o + 29.6, b - 46, 1.4, 50); for (let i = 0; i < 5; i++) c.fillRect(o + 38 + i * 11, b - 24, 1.2, 18);
    // tour Saint-Jacques
    o = 640; c.fillStyle = col; c.fillRect(o, b - 58, 13, 62); P(c, [o - 1.5, b - 58, o + 1, b - 67, o + 3.5, b - 58], col); P(c, [o + 9.5, b - 58, o + 12, b - 69, o + 14.5, b - 58], col); c.fillStyle = cl; c.fillRect(o + 11.6, b - 58, 1.4, 62);
    // Panthéon
    o = 860; c.fillStyle = col; c.fillRect(o, b - 20, 54, 24); c.fillRect(o + 17, b - 32, 20, 14); P(c, [o + 17, b - 32, o + 20, b - 42, o + 27, b - 47, o + 34, b - 42, o + 37, b - 32], cl); c.fillRect(o + 26.3, b - 53, 1.4, 7);
    // la tour
    o = EIFFEL; P(c, [o - 13, b + 4, o - 4.6, b - 44, o - 1.4, b - 92, o + 1.4, b - 92, o + 4.6, b - 44, o + 13, b + 4, o + 7, b + 4, o + 3, b - 26, o - 3, b - 26, o - 7, b + 4], col);
    c.fillStyle = cl; c.fillRect(o - 6.4, b - 28, 12.8, 1.6); c.fillRect(o - 3.4, b - 56, 6.8, 1.3); c.fillStyle = '#ffe2a8'; c.fillRect(o - .9, b - 95, 1.8, 3);
    for (let i = 0; i < 46; i++) { c.fillStyle = r() < .5 ? 'rgba(255,214,150,.75)' : 'rgba(191,248,255,.6)'; c.fillRect(r() * l, b - 2 - r() * 14, 1.2, 1.2); }
    plus(c, () => { lueur(c, o, b - 93, 16, '#ffd9a0', .7); });
    brume(c, l, b - 70, b + 20, AIR, .86);
  }
  // ── la mer des toits : trois rangs de zinc, souches et mitrons, lucarnes allumées ──
  function peintMer(c, r, l, h) {
    const rangs = [[214, '#3d4682', '#5863a2'], [232, '#353d74', '#4d5894'], [252, '#2c3364', '#434d86']];
    for (const [y, col, cl] of rangs) {
      let x = -30;
      while (x < l + 30) {
        const w = 60 + r() * 110, top = y - r() * 16;
        P(c, [x, top + 15, x + 7, top, x + w - 7, top, x + w, top + 15, x + w, h, x, h], col);
        c.fillStyle = cl; c.fillRect(x + 7, top, w - 14, 1.1);
        for (let k = (w / 34) | 0; k > 0; k--) { const cx = x + 10 + r() * (w - 26), cw = 5 + r() * 10, ch = 5 + r() * 9; c.fillStyle = col; c.fillRect(cx, top - ch, cw, ch + 1); c.fillStyle = '#8a5a56'; for (let q = cx + 1; q < cx + cw - 1.5; q += 3) c.fillRect(q, top - ch - 2.6, 1.6, 2.6); c.fillStyle = cl; c.fillRect(cx + cw - .9, top - ch, .9, ch); }
        for (let q = x + 12; q < x + w - 12; q += 13) if (r() < .32) { c.fillStyle = r() < .5 ? '#ffd592' : '#8fa8e0'; c.fillRect(q, top + 5, 3.4, 5); }
        // brisis mouillé : une nappe de lune sur le zinc, biseautée ; parfois une verrière d'atelier ou une enseigne
        P(c, [x + 9, top + 1.2, x + w * .46, top + 1.2, x + w * .4, top + 4.4, x + 8, top + 4.4], 'rgba(170,190,255,.16)');
        const q = r();
        if (q < .16) { const vx = x + w * .5, vw = 16 + r() * 12; P(c, [vx, top + 14, vx + 3, top + 3, vx + vw - 3, top + 3, vx + vw, top + 14], '#e8b06a'); c.fillStyle = col; for (let k = vx + 4; k < vx + vw - 2; k += 4.5) c.fillRect(k, top + 3, .9, 11); plus(c, () => lueur(c, vx + vw / 2, top + 8, 26, '#ffb060', .3)); }
        else if (q < .26) { const ex = x + w * .3, cc = r() < .5 ? '#ff5a8a' : '#5cecff'; c.fillStyle = col; c.fillRect(ex, top - 12, 1.2, 12); c.fillRect(ex + 16, top - 12, 1.2, 12); c.fillStyle = cc; c.fillRect(ex - 2, top - 16, 21, 5); plus(c, () => lueur(c, ex + 8, top - 13, 22, cc, .32)); }
        else if (q < .32) { const dx = x + w * .62; c.fillStyle = col; D.disque(c, dx, top + 1, 11); c.fill(); c.fillRect(dx - .8, top - 17, 1.6, 8); c.fillStyle = cl; c.beginPath(); c.arc(dx, top + 1, 11, -U.PI * .5, -U.PI * .12); c.lineTo(dx, top + 1); c.fill(); }
        x += w + 2;
      }
      brume(c, l, y - 30, y + 30, AIR, .34);
    }
    c.fillStyle = '#272d5a'; c.fillRect(0, 270, l, h);
  }
  // ── les immeubles du Marais autour de la Piazza : pierre bleuie par la nuit, boutiques allumées ──
  function peintImm(c, r, l, h) {
    let x = -20;
    while (x < l + 20) {
      const w = 84 + r() * 80, top = 62 + r() * 46, mur = r() < .5 ? '#4f5488' : '#585c92', n = Math.floor((w - 10) / 15);
      c.fillStyle = mur; c.fillRect(x, top + 18, w, h);
      P(c, [x - 2, top + 18, x + 5, top, x + w - 5, top, x + w + 2, top + 18], '#3f477c'); c.fillStyle = '#7f8cc4'; c.fillRect(x + 5, top, w - 10, 1.1);
      for (let k = 0; k < 3; k++) { const cx = x + 8 + r() * (w - 24), cw = 6 + r() * 9, ch = 7 + r() * 10; c.fillStyle = '#434a80'; c.fillRect(cx, top - ch, cw, ch + 2); c.fillStyle = '#8a5a56'; c.fillRect(cx + 1, top - ch - 3, 2, 3); c.fillRect(cx + cw - 3, top - ch - 3, 2, 3); }
      for (let i = 0; i < n; i++) if (r() < .5) { c.fillStyle = r() < .3 ? '#ffd592' : '#343a6c'; c.fillRect(x + 7 + i * 15, top + 6, 5, 8); }      // lucarnes
      c.fillStyle = '#737ab0'; c.fillRect(x - 1, top + 17, w + 2, 2);
      let et = 0;
      for (let fy = top + 27; fy < 214; fy += 24, et++) {
        for (let i = 0; i < n; i++) { const on = r() < .2; c.fillStyle = on ? (r() < .7 ? '#ffd592' : '#ffb27a') : '#363b6e'; c.fillRect(x + 6 + i * 15, fy, 7, 14); if (!on) { c.fillStyle = 'rgba(150,170,255,.12)'; c.fillRect(x + 6 + i * 15, fy, 7, 4); } }
        if (et === 1) { c.fillStyle = '#2c315e'; c.fillRect(x, fy + 15, w, 1.6); for (let q = x + 2; q < x + w; q += 3) c.fillRect(q, fy + 9, .8, 6); }
      }
      // rez-de-chaussée : boutique, store de couleur, vitrine chaude
      const st = U.choix(r, ['#a8453e', '#3a7a66', '#b8902e', '#3d5fa8']);
      c.fillStyle = '#2c315e'; c.fillRect(x, 214, w, h); c.fillStyle = 'rgba(255,200,130,.8)'; c.fillRect(x + 6, 226, w - 12, 30);
      c.fillStyle = '#2c315e'; for (let q = x + 6 + (w - 12) / 3; q < x + w - 8; q += (w - 12) / 3) c.fillRect(q, 226, 1.6, 30);
      P(c, [x + 3, 218, x + w - 3, 218, x + w + 1, 228, x - 1, 228], st); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 3, 218, w - 6, 1);
      plus(c, () => lueur(c, x + w / 2, 244, w * .7, '#ffb060', .2));
      c.fillStyle = '#8f9ad0'; c.fillRect(x + w - 1.2, top + 18, 1.2, 200);
      x += w + (r() < .22 ? 10 + r() * 20 : 0);
    }
    brume(c, l, 60, 262, AIR, .5);
  }
  // ── la Piazza, près : dalle en pente, manches à air blanches, lampadaires boule, barrières ──
  function manche(c, x, y, s, col, om) {       // manche à air : fût, coude, pavillon tourné vers la place
    P(c, [x - 7 * s, y, x - 7 * s, y - 44 * s, x - 3 * s, y - 56 * s, x + 12 * s, y - 62 * s, x + 20 * s, y - 70 * s, x + 26 * s, y - 50 * s, x + 26 * s, y - 34 * s, x + 14 * s, y - 40 * s, x + 7 * s, y - 36 * s, x + 7 * s, y], col);
    P(c, [x + 2 * s, y, x + 2 * s, y - 38 * s, x + 7 * s, y - 36 * s, x + 7 * s, y], om); P(c, [x + 20 * s, y - 70 * s, x + 26 * s, y - 50 * s, x + 26 * s, y - 34 * s, x + 21 * s, y - 37 * s, x + 21 * s, y - 52 * s], om);
    c.fillStyle = '#1b2040'; D.ovale(c, x + 24.6 * s, y - 51 * s, 3 * s, 15 * s, .1); c.fill();
  }
  function peintPres(c, r, l, h) {
    const y = 250;
    c.fillStyle = '#343a70'; c.fillRect(0, y, l, h); c.fillStyle = '#6672b0'; c.fillRect(0, y, l, 1.2);
    c.fillStyle = 'rgba(20,24,56,.45)'; for (let x = 0; x < l; x += 38) c.fillRect(x, y + 1.2, .9, 30);
    for (let k = 0; k < 3; k++) manche(c, 110 + k * (l / 3) + r() * 50, y + 2, .95 + r() * .25, '#9aa6cf', '#6f7aa8');
    for (let k = 0; k < 4; k++) {
      const x = 40 + k * (l / 4) + r() * 40;
      c.fillStyle = '#262b58'; c.fillRect(x - 1, y - 62, 2, 64); c.fillRect(x - 4, y - 2, 8, 3); c.fillStyle = '#ffe9c0'; D.disque(c, x, y - 66, 4.6); c.fill();
      plus(c, () => { lueur(c, x, y - 66, 46, '#ffc98a', .42); lueur(c, x, y + 6, 40, '#ffc98a', .12); });
    }
    for (let x = 230; x < l; x += 310) { c.strokeStyle = '#262b58'; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < 4; i++) { const q = x + i * 22; c.rect(q, y - 13, 20, 11); for (let b = 4; b < 20; b += 4) { c.moveTo(q + b, y - 13); c.lineTo(q + b, y - 2); } } c.stroke(); }
    brume(c, l, y - 40, y + 40, AIR, .2);
  }
  // ── la façade, collée au monde : mur-rideau sombre, ossature d'acier clair, gerberettes, croix de Saint-André ──
  // Tuile de 480 × 256 unités monde : deux travées de 240, deux étages de 128. `gaines` : variante de la face aux conduites.
  function peintFacade(c, r, gaines) {
    const l = 480, h = 256;
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#22335a'); g.addColorStop(1, '#1b2a4c'); c.fillStyle = g; c.fillRect(0, 0, l, h);
    for (let e = 0; e < 2; e++) {
      const y = e * 128;
      for (let x = 0; x < l; x += 40) {       // vitrage : salles éteintes, quelques cimaises éclairées, une œuvre de couleur ici ou là
        const t = r();
        if (t < .2) { c.fillStyle = 'rgba(255,214,160,' + (.1 + r() * .12).toFixed(3) + ')'; c.fillRect(x + 2, y + 12, 36, 104); if (r() < .6) { c.fillStyle = 'rgba(20,26,52,.5)'; const ox = x + 8 + r() * 14; c.fillRect(ox, y + 68 + r() * 16, 8 + r() * 10, 48); } }
        else if (t < .3) { c.fillStyle = U.alpha(U.choix(r, [ROUGE, BLEU, JAUNE]), .16); c.fillRect(x + 8, y + 40, 24, 30); }
        else if (t < .5) { c.fillStyle = 'rgba(120,150,230,.07)'; P(c, [x + 2, y + 116, x + 2, y + 60, x + 30, y + 12, x + 38, y + 12, x + 38, y + 30], c.fillStyle); }
        c.fillStyle = '#152140'; c.fillRect(x, y + 10, 1.3, 118);
      }
      c.fillStyle = '#152140'; c.fillRect(0, y + 64, l, 1);
      c.fillStyle = '#2d3f68'; c.fillRect(0, y, l, 10); c.fillStyle = '#6d82b4'; c.fillRect(0, y, l, 1.3); c.fillStyle = '#131d3a'; c.fillRect(0, y + 10, l, 2);      // nez de plancher
    }
    if (gaines) {
      // grandes gaines verticales : air (bleu), eau (vert), chemins de câbles (jaune), cage d'ascenseur (rouge) — assombries : on se bat devant
      const gaine = (x, w, col) => { c.fillStyle = U.teinte(col, '#131c3c', .42); c.fillRect(x, 0, w, h); c.fillStyle = U.teinte(col, '#131c3c', .18); c.fillRect(x, 0, w * .3, h); c.fillStyle = U.teinte(col, '#0c1228', .66); c.fillRect(x + w * .78, 0, w * .22, h); c.fillStyle = U.teinte(col, '#0c1228', .5); for (let y = 20; y < h; y += 64) c.fillRect(x - 2, y, w + 4, 5); };
      gaine(54, 30, BLEU); gaine(92, 18, BLEU); gaine(150, 20, VERT); gaine(300, 34, BLEU); gaine(398, 16, VERT);
      c.fillStyle = U.teinte(JAUNE, '#131c3c', .4); c.fillRect(180, 0, 5, h); c.fillRect(190, 0, 3, h); c.fillRect(426, 0, 5, h);
      c.fillStyle = U.teinte(ROUGE, '#131c3c', .45); c.fillRect(346, 0, 3, h); c.fillRect(380, 0, 3, h);
      const cy = 40 + r() * 120; P(c, [342, cy + 48, 342, cy + 5, 347, cy, 382, cy, 387, cy + 5, 387, cy + 48], U.teinte(ROUGE, '#131c3c', .22)); c.fillStyle = 'rgba(255,220,170,.5)'; c.fillRect(348, cy + 9, 33, 20); c.fillStyle = U.teinte(ROUGE, '#0c1228', .6); c.fillRect(342, cy + 34, 45, 3);
    }
    // ossature : poteaux, gerberettes, lisses jumelées, tirants croisés
    c.strokeStyle = U.alpha(ACIER_O, .62); c.lineWidth = 1.5; c.beginPath();
    for (let x = 0; x < l; x += 240) for (let y = 0; y < h; y += 128) { c.moveTo(x + 8, y + 12); c.lineTo(x + 232, y + 126); c.moveTo(x + 232, y + 12); c.lineTo(x + 8, y + 126); }
    c.stroke();
    for (let y = 0; y < h; y += 128) { c.fillStyle = ACIER_O; c.fillRect(0, y + 14, l, 2.6); c.fillRect(0, y + 21, l, 1.6); c.fillStyle = U.alpha(ACIER, .8); c.fillRect(0, y + 14, l, .9); }
    for (let x = 0; x < l; x += 240) {
      c.fillStyle = ACIER_O; c.fillRect(x - 5, 0, 10, h); c.fillRect(x + 235, 0, 10, h); c.fillStyle = ACIER; c.fillRect(x - 5, 0, 3, h); c.fillRect(x + 235, 0, 3, h);
      for (let y = 0; y < h; y += 128) { P(c, [x + 5, y + 2, x + 38, y + 8, x + 44, y + 14, x + 38, y + 17, x + 5, y + 26], ACIER_O); P(c, [x + 235, y + 2, x + 202, y + 8, x + 196, y + 14, x + 202, y + 17, x + 235, y + 26], ACIER_O); c.fillStyle = ACIER; c.fillRect(x + 5, y + 2, 30, 1.2); c.fillRect(x + 205, y + 2, 30, 1.2); c.fillStyle = '#1b2748'; D.disque(c, x + 12, y + 14, 2.6); c.fill(); D.disque(c, x + 228, y + 14, 2.6); c.fill(); }
    }
    c.fillStyle = 'rgba(40,54,100,.2)'; c.fillRect(0, 0, l, h);        // voile d'air : la façade reste un ton moyen et calme
  }
  // couronnement de la façade : poutre de rive, garde-corps, tourelles de refroidissement bleues
  function peintCrete(c, r) {
    const l = 480;
    for (let x = 30; x < l; x += 160) { const w = 34 + r() * 16, hh = 26 + r() * 16; P(c, [x, 60, x + 3, 60 - hh, x + w - 3, 60 - hh, x + w, 60], U.teinte(BLEU, '#131c3c', .4)); c.fillStyle = U.teinte(BLEU, '#131c3c', .15); c.fillRect(x + 3, 60 - hh, w * .28, hh); c.fillStyle = '#16203e'; for (let q = x + 5; q < x + w - 4; q += 5) c.fillRect(q, 60 - hh + 4, 2.4, 9); }
    manche(c, 120, 60, .7, '#aab6da', '#7885b0'); manche(c, 372, 60, .8, '#aab6da', '#7885b0');
    c.strokeStyle = ACIER_O; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= l; x += 20) { c.moveTo(x, 44); c.lineTo(x, 60); } c.moveTo(0, 44.5); c.lineTo(l, 44.5); c.moveTo(0, 52); c.lineTo(l, 52); c.stroke();
    c.fillStyle = ACIER_O; c.fillRect(0, 60, l, 6); c.fillStyle = ACIER; c.fillRect(0, 60, l, 1.4);
  }
  // le haut du ciel, révélé par l'altitude : lune, étoiles, quadrillage des lucioles (très discret : rien ne doit brouiller un drone)
  function peintHaut(c, L, H) {
    const r = U.hasard(23);
    for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(220,230,255,' + (.25 + r() * .5).toFixed(2) + ')'; const s = r() < .15 ? 1.5 : .9; c.fillRect(r() * L, r() * 150, s, s); }
    const mx = L * .76, my = 74;
    plus(c, () => { lueur(c, mx, my, 120, '#9fb4ff', .22); lueur(c, mx, my, 34, '#eaf0ff', .5); });
    c.fillStyle = '#f2f4ff'; D.disque(c, mx, my, 15); c.fill(); c.fillStyle = '#18214e'; D.disque(c, mx + 7, my - 4, 14); c.fill();
    c.fillStyle = 'rgba(191,248,255,.5)';
    for (let k = 0; k < 9; k++) { const y = 26 + k * k * 1.5, pas = 30 + k * 7; for (let x = (k * 13) % pas; x < L; x += pas) c.fillRect(x, y, 1.2, 1.2); }
    // la ville éclaire son ciel par en dessous : halo chaud sur l'horizon, deux foyers (les Halles, la Seine)
    plus(c, () => {
      const g = c.createLinearGradient(0, 96, 0, 246); g.addColorStop(0, 'rgba(120,70,150,0)'); g.addColorStop(.45, 'rgba(150,80,150,.2)'); g.addColorStop(.8, 'rgba(232,128,96,.42)'); g.addColorStop(1, 'rgba(255,176,120,.5)'); c.fillStyle = g; c.fillRect(0, 96, L, 150);
      lueur(c, L * .3, 246, 300, '#ff8a5a', .3); lueur(c, L * .82, 250, 220, '#ff6a8a', .2);
    });
    // bancs de nuages anguleux : ventre rougi par la ville, dos argenté du côté de la lune
    for (let i = 0; i < 9; i++) {
      const x = r() * L, y = 92 + r() * 96, w = 150 + r() * 250, hh = 5 + r() * 11, k = (y - 92) / 96;
      P(c, [x - w / 2, y + hh * .7, x - w * .34, y + hh * .1, x - w * .1, y, x + w * .22, y + hh * .15, x + w * .38, y - hh * .1, x + w / 2, y + hh * .5, x + w * .3, y + hh, x - w * .2, y + hh], 'rgba(' + (20 + k * 44 | 0) + ',' + (24 + k * 16 | 0) + ',' + (70 + k * 20 | 0) + ',.72)');
      c.fillStyle = 'rgba(255,' + (150 + k * 30 | 0) + ',120,' + (.18 + k * .34).toFixed(2) + ')'; c.fillRect(x - w * .2, y + hh - 1.2, w * .5, 1.2);
      const pm = Math.max(0, 1 - Math.abs(x - mx) / 260); if (pm > 0) { c.fillStyle = 'rgba(200,214,255,' + (pm * .5).toFixed(2) + ')'; c.fillRect(x - w * .1, y, w * .32, 1); }
    }
  }
  function construit(L, H) {
    const T = B.T = {}, Z = Ecran.ZM, mk = (l, f, k, g) => { const t = Ecran.tampon(l, H + 240, k); t.c.translate(0, 60); f(t.c, U.hasard(g), l, H + 180); return t; };
    T.loin = mk(1400, peintLoin, .6, 31); T.mer = mk(1100, peintMer, .75, 47); T.imm = mk(1000, peintImm, .8, 59); T.pres = mk(900, peintPres, 1, 71);
    T.fac = Ecran.tampon(480, 256, Z); peintFacade(T.fac.c, U.hasard(83), false);
    T.gai = Ecran.tampon(480, 256, Z); peintFacade(T.gai.c, U.hasard(97), true);
    T.crete = Ecran.tampon(480, 66, Z); peintCrete(T.crete.c, U.hasard(101));
    T.haut = Ecran.tampon(L, H, 1); peintHaut(T.haut.c, L, H);
  }
  function pose(c, t, off, y, L) { if (y > Ecran.H + 40) return; let x = -(((off % t.l) + t.l) % t.l); for (; x < L; x += t.l) c.drawImage(t.cv, x, y - 60, t.l, t.h); }
  const LUC = [0, 1, 2, 3, 4];

  Decors.def('beaubourg', {
    ambiance: { pluie: .55, vent: -.22, reflets: .3, bande: 13, voileBas: '#070a22', voileForce: .6 },
    etat: B,
    ciel(c, L, H) {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0a0e2c'); g.addColorStop(.3, '#162050'); g.addColorStop(.55, '#2d3476'); g.addColorStop(.7, '#5a4a8c'); g.addColorStop(.8, '#b46a72'); g.addColorStop(.88, '#e89a6a'); g.addColorStop(1, '#4b5590');
      c.fillStyle = g; c.fillRect(0, 0, L, H);
      const r = U.hasard(5);
      for (let i = 0; i < 8; i++) { const x = r() * L, y = 96 + r() * 110, w = 140 + r() * 260, hh = 4 + r() * 8; P(c, [x - w / 2, y + hh, x - w * .3, y, x + w * .4, y - 1, x + w / 2, y + hh * .6], 'rgba(18,24,66,.5)'); c.fillStyle = 'rgba(232,150,110,.3)'; c.fillRect(x - w * .4, y + hh - 1, w * .8, 1); }
      plus(c, () => lueur(c, L * .4, 262, 300, '#e88a5a', .22));
      construit(L, H);
    },
    plans: [],
    anime(c, t, camX, L, H) {
      const T = B.T; if (!T) return;
      const C = Monde.cam, Z = Ecran.ZM, dS = Ecran.SOL - Ecran.SOL_FOND, cx = camX * Z, alt = (Monde.SOL - C.sol) * Z, u = U.borne(alt / 1200, 0, 1);
      // façade : étendue écran (dans ce repère décalé de dS)
      const vx = C.x - Monde.sx, vy = C.y - Monde.sy, fx0 = (B.X0 - vx) * Z, fx1 = (B.X1 - vx) * Z, ftop = (B.TOP - vy) * Z - dS;
      const plein = fx0 <= 0 && fx1 >= L && ftop <= -dS;
      if (!plein) {
        if (u > .02) { c.globalAlpha = u; c.drawImage(T.haut.cv, 0, -dS, L, H); c.globalAlpha = 1; }
        pose(c, T.loin, cx * .02, 0, L);
        // le phare de la tour balaie la nuit
        { const ex = -(((cx * .02) % 1400) + 1400) % 1400 + EIFFEL, a = t * .7; for (let x = ex; x < L + 300; x += 1400) plus(c, () => { Decors.faisceau(c, x, 143, Math.sin(a) * .5 - .12, 380, .05, '#ffe9c0', .16 + .1 * Math.cos(a)); Decors.faisceau(c, x, 143, U.PI - Math.sin(a + 1.3) * .5 + .12, 380, .05, '#ffe9c0', .16); }); }
        pose(c, T.mer, cx * .08, (1 - u) * 60 - u * 6, L);
        if (u > .3) {
          // fumées des cheminées, couchées par le vent
          for (let i = 0; i < 5; i++) {
            const x = (((i * 277 + 90 - cx * .08) % (L + 160)) + L + 160) % (L + 160) - 80, y0 = 204 + (i % 3) * 15 - u * 6;
            for (let k = 0; k < 5; k++) { const a = (t * .16 + k * .2 + i * .37) % 1, sz = 3 + a * 11; c.globalAlpha = (1 - a) * (a < .1 ? a * 10 : 1) * .2 * u; c.fillStyle = '#c4cdf0'; c.save(); c.translate(x - a * a * 46 - a * 8, y0 - a * 30); c.rotate(.6 + a + i); c.fillRect(-sz / 2, -sz / 2, sz, sz); c.restore(); }
          }
          c.globalAlpha = 1;
          // feux de balisage
          plus(c, () => { for (let i = 0; i < 3; i++) { const x = (((i * 419 + 240 - cx * .08) % (L + 100)) + L + 100) % (L + 100) - 50, k = Math.max(0, Math.sin(t * 2.2 + i * 2)); if (k > .2) lueur(c, x, 196 + i * 9 - u * 6, 7, '#ff3a3a', k * .8 * u); } });
        }
        if (alt < 900) pose(c, T.imm, cx * .26, alt * .3, L);
        if (alt < 420) pose(c, T.pres, cx * .55, alt * .62, L);
        // lucioles de la Régie : cinq points nacrés qui dérivent
        plus(c, () => { for (const i of LUC) { const x = ((i * 233 + t * (9 + i * 3) - cx * .12) % (L + 80) + L + 80) % (L + 80) - 40, y = 60 + i * 23 + Math.sin(t * .8 + i * 2.1) * 9; c.fillStyle = 'rgba(191,248,255,.2)'; c.fillRect(x - 7, y - .5, 14, 1); c.fillStyle = 'rgba(191,248,255,.8)'; c.fillRect(x - 1, y - 1, 2, 2); } });
      }
      if (fx1 > 0 && fx0 < L) {
        const x0 = Math.max(fx0, 0), x1 = Math.min(fx1, L), tl = 480 * Z, th = 256 * Z;
        c.save(); c.beginPath(); c.rect(x0, Math.max(ftop, -dS - 2), x1 - x0, H + 4); c.clip();
        for (let wx = B.X0 + Math.floor((vx - B.X0) / 480) * 480; (wx - vx) * Z < x1; wx += 480) {
          if (wx + 480 < B.X0) continue;
          const sx = (wx - vx) * Z, tu = wx + 240 > B.XT0 && wx + 240 < B.XT1 ? T.gai : T.fac;
          for (let wy = B.TOP + Math.floor((vy - B.TOP) / 256) * 256; (wy - vy) * Z - dS < H; wy += 256) { if (wy < B.TOP) continue; c.drawImage(tu.cv, sx, (wy - vy) * Z - dS, tl, th); }
        }
        c.restore();
        if (ftop > -70 * Z - dS) for (let wx = B.X0 + Math.floor((vx - B.X0) / 480) * 480; (wx - vx) * Z < x1; wx += 480) { c.save(); c.beginPath(); c.rect(x0, ftop - 70 * Z, x1 - x0, 70 * Z); c.clip(); c.drawImage(T.crete.cv, (wx - vx) * Z, ftop - 60 * Z, tl, 66 * Z); c.restore(); }
        // rives : poteau d'angle clair ; gaine rouge au pignon
        c.fillStyle = ACIER_O; if (fx0 > -12) c.fillRect(fx0 - 5, Math.max(ftop, -dS), 10, H); if (fx1 < L + 12) { c.fillRect(fx1 - 5, Math.max(ftop, -dS), 10, H); c.fillStyle = U.teinte(ROUGE, '#131c3c', .3); c.fillRect(fx1 + 5, Math.max(ftop + 30, -dS), 9, H); }
        c.fillStyle = ACIER; if (fx0 > -12) c.fillRect(fx0 - 5, Math.max(ftop, -dS), 3, H);
      }
    },
    avant: {
      parallaxe: 1.4, largeur: 1700,
      peint(c, r, l, H) {
        // en haut : un tirant d'acier et une guirlande de chantier ; tout en bas : une grosse conduite floue et ses brides
        c.strokeStyle = 'rgba(10,14,36,.85)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-10, 4); c.quadraticCurveTo(420, 30, 860, 6); c.quadraticCurveTo(1280, 26, l + 10, 4); c.stroke();
        for (let x = 60; x < l; x += 96) { const y = 6 + 12 * Math.sin((x % 860) / 860 * U.PI) + 2; c.fillStyle = U.choix(r, ['#ffcf8a', '#ff8a6a', '#8fd0ff', '#ffe06a']); c.fillRect(x - 1.5, y, 3, 4); c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x, y + 2, 10, '#ffcf8a', .35); c.restore(); }
        const tuyau = (x, w, col) => {
          const y = H - 22; c.fillStyle = U.teinte(col, '#060818', .62); c.fillRect(x, y, w, 30); c.fillStyle = U.teinte(col, '#060818', .42); c.fillRect(x, y, w, 5); c.fillStyle = U.teinte(col, '#060818', .22); c.fillRect(x, y + 1.6, w, 1.3);
          c.fillStyle = U.teinte(col, '#060818', .74); for (let q = x + 30; q < x + w - 10; q += 120) c.fillRect(q, y - 4, 12, 34);
        };
        tuyau(120, 420, BLEU); tuyau(900, 300, VERT); tuyau(1360, 240, BLEU);
        c.fillStyle = 'rgba(6,8,24,.9)'; P(c, [600, H, 612, H - 34, 622, H - 34, 634, H], c.fillStyle); P(c, [1250, H, 1258, H - 26, 1266, H - 26, 1274, H], c.fillStyle);
      }
    },
    plateforme(c, p, r, prof) {
      const l = p.l, s = p.style || (p.fine ? 'tuyau-b' : 'piazza');
      if (s.startsWith('tuyau')) {
        // conduite horizontale : on marche sur sa génératrice haute. Colliers, brides, consoles vers la façade.
        const col = { b: BLEU, v: VERT, j: JAUNE, r: ROUGE }[s.slice(6)] || BLEU;
        c.fillStyle = 'rgba(12,18,42,.55)'; for (let x = 14; x < l; x += 46) { c.fillRect(x, 10, 3, 26); P(c, [x - 5, 36, x + 8, 36, x + 3, 30, x, 30], c.fillStyle); }
        c.fillStyle = U.teinte(col, '#0c1230', .5); c.fillRect(-6, 0, l + 12, 13);
        c.fillStyle = col; c.fillRect(-6, 0, l + 12, 7); c.fillStyle = U.teinte(col, '#ffffff', .55); c.fillRect(-6, 0, l + 12, 1.5); c.fillStyle = U.teinte(col, '#ffffff', .22); c.fillRect(-6, 1.5, l + 12, 1.6);
        c.fillStyle = U.teinte(col, '#0c1230', .3); for (let x = 20; x < l - 6; x += 46) { c.fillRect(x - 2.5, -1.4, 5, 16); }
        c.fillStyle = U.teinte(col, '#0c1230', .62); c.fillRect(-9, -1.6, 4, 16.4); c.fillRect(l + 5, -1.6, 4, 16.4);
        c.fillStyle = 'rgba(200,225,255,.5)'; for (let k = 0; k < 3; k++) c.fillRect(8 + r() * (l - 16), 13, .9, 3 + r() * 5);       // gouttes
      } else if (s === 'echaf') {      // platelage d'échafaudage (Piazza, toits)
        c.fillStyle = '#c9a36a'; c.fillRect(-4, 0, l + 8, 4); c.fillStyle = '#f0d6a0'; c.fillRect(-4, 0, l + 8, 1.2); c.fillStyle = '#7a6040'; for (let x = 20; x < l; x += 30) c.fillRect(x, 1.2, .9, 2.8);
        c.fillStyle = '#8a94b8'; c.fillRect(-4, 4, l + 8, 1.6); c.fillStyle = '#5a6488';
        const hh = Math.min(120, Math.max(20, Monde.SOL - p.y - 2)); c.fillRect(0, 5, 2.4, hh); c.fillRect(l - 2.4, 5, 2.4, hh);
        c.strokeStyle = '#5a6488'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(1, 6); c.lineTo(l - 1, Math.min(hh, 60)); c.moveTo(l - 1, 6); c.lineTo(1, Math.min(hh, 60)); c.stroke();
      } else if (s === 'caisse') {     // caisse d'œuvre : contreplaqué, pochoirs
        const hh = Math.max(20, Monde.SOL - p.y);
        c.fillStyle = '#b08a58'; c.fillRect(0, 0, l, hh); c.fillStyle = '#d8b680'; c.fillRect(0, 0, l, 3); c.fillStyle = '#f0d6a0'; c.fillRect(0, 0, l, 1.2);
        c.fillStyle = '#8a6a42'; c.fillRect(0, 3, 5, hh); c.fillRect(l - 5, 3, 5, hh); c.fillRect(0, hh - 5, l, 5); c.fillStyle = '#7a5c38'; c.fillRect(l * .5 - 2, 3, 4, hh);
        c.fillStyle = '#3a2c28'; P(c, [12, 26, 17, 14, 22, 26], c.fillStyle); c.fillRect(15.6, 20, 2.8, 9); c.fillStyle = ROUGE; c.fillRect(l - 26, 10, 14, 9);
      } else if (s === 'coursive') {
        // plancher de galerie : caillebotis, poutre claire ; dessous, un étage vitré plus proche et plus sombre que la façade
        c.fillStyle = '#17223f'; c.fillRect(0, 9, l, prof - 9);
        for (let x = 0; x < l; x += 40) { const t = r(); if (t < .3) { c.fillStyle = 'rgba(255,214,160,' + (.16 + r() * .14).toFixed(3) + ')'; c.fillRect(x + 2, 22, 36, 96); if (r() < .7) { c.fillStyle = U.alpha(U.choix(r, [ROUGE, BLEU, JAUNE]), .5); c.fillRect(x + 10 + r() * 8, 48, 12, 16); } } c.fillStyle = '#0f1830'; c.fillRect(x, 20, 1.6, prof); }
        c.fillStyle = '#0f1830'; c.fillRect(0, 118, l, 4); c.fillStyle = '#24335a'; c.fillRect(0, 122, l, 9);
        c.fillStyle = ACIER_O; c.fillRect(-10, 0, l + 20, 9); c.fillStyle = '#dfe8fa'; c.fillRect(-10, 0, l + 20, 1.5); c.fillStyle = ACIER; c.fillRect(-10, 1.5, l + 20, 1.6);
        c.fillStyle = '#49567a'; for (let x = -6; x < l + 8; x += 7) c.fillRect(x, 4, 3.4, 3.4);
        c.fillStyle = ACIER_O; c.fillRect(-4, 9, 8, prof); c.fillRect(l - 4, 9, 8, prof); c.fillStyle = ACIER; c.fillRect(-4, 9, 2.4, prof); c.fillRect(l - 4, 9, 2.4, prof);
        P(c, [4, 9, 34, 13, 40, 19, 4, 30], ACIER_O); P(c, [l - 4, 9, l - 34, 13, l - 40, 19, l - 4, 30], ACIER_O);
        // garde-corps arrière
        c.strokeStyle = 'rgba(185,198,222,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -30); c.lineTo(l, -30); c.moveTo(0, -16); c.lineTo(l, -16); for (let x = 0; x <= l; x += 34) { c.moveTo(x, -30); c.lineTo(x, 0); } c.stroke();
      } else if (s === 'marche' || s === 'palier') {
        // tronçon du grand escalier : tube de verre (arceaux, verrière) AU-DESSUS, ventre rouge et bracons dessous
        const hT = 104;
        c.fillStyle = 'rgba(150,196,255,.07)'; c.fillRect(0, -hT, l, hT);
        c.fillStyle = 'rgba(214,232,255,.16)'; P(c, [0, -hT, l, -hT, l, -hT + 5, 0, -hT + 5], c.fillStyle); P(c, [0, -hT + 22, l, -hT + 10, l, -hT + 13, 0, -hT + 25], 'rgba(214,232,255,.08)');
        c.strokeStyle = 'rgba(200,216,242,.6)'; c.lineWidth = 1.5; c.beginPath();
        for (let x = 1; x <= l; x += (l - 2) / Math.max(1, Math.round(l / 44))) { c.moveTo(x, 0); c.lineTo(x, -hT + 12); c.quadraticCurveTo(x, -hT, x + 9, -hT); }
        c.moveTo(0, -hT); c.lineTo(l, -hT); c.stroke();
        c.strokeStyle = 'rgba(200,216,242,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -34); c.lineTo(l, -34); c.stroke();        // main courante
        c.fillStyle = '#8fa0c4'; c.fillRect(0, 0, l, 5); c.fillStyle = '#e6eeff'; c.fillRect(0, 0, l, 1.4); c.fillStyle = '#55628a'; for (let x = 4; x < l; x += 9) c.fillRect(x, 1.8, 5, 1.2);
        P(c, [0, 5, l, 5, l, 22, l - 8, 30, 8, 30, 0, 22], ROUGE); P(c, [0, 16, l, 16, l, 22, l - 8, 30, 8, 30, 0, 22], '#9a2c2a'); c.fillStyle = '#ff8a70'; c.fillRect(0, 5, l, 1.2);
        c.fillStyle = '#6b1f20'; for (let x = 14; x < l; x += 30) c.fillRect(x, 8, 1.2, 20);
        // bracons vers la façade (ajourés : le tronçon est suspendu)
        c.strokeStyle = ACIER_O; c.lineWidth = 3; c.beginPath(); c.moveTo(10, 30); c.lineTo(l * .5, 92); c.lineTo(l - 10, 30); c.moveTo(l * .5, 92); c.lineTo(l * .5, prof); c.stroke();
        c.strokeStyle = ACIER; c.lineWidth = 1; c.beginPath(); c.moveTo(9, 30); c.lineTo(l * .5 - 1, 92); c.stroke();
        if (s === 'palier') { c.fillStyle = 'rgba(10,16,40,.72)'; c.fillRect(l * .5 - 30, -hT + 16, 60, 13); c.fillStyle = '#bff8ff'; c.fillRect(l * .5 - 25, -hT + 20, 22, 2); c.fillRect(l * .5 - 25, -hT + 24, 34, 1.4); c.fillStyle = JAUNE; P(c, [l * .5 + 16, -hT + 26, l * .5 + 21, -hT + 19, l * .5 + 26, -hT + 26], JAUNE); }
      } else if (s === 'zinc' || s === 'verriere') {
        // toit du Marais : zinc à joints debout, brisis à lucarnes, corniche, pierre blonde
        const g = c.createLinearGradient(0, 62, 0, prof); g.addColorStop(0, '#8d7d66'); g.addColorStop(.5, '#5b5360'); g.addColorStop(1, '#2a2a4a'); c.fillStyle = g; c.fillRect(0, 62, l, prof - 62);
        c.fillStyle = '#4b5878'; c.fillRect(-3, 0, l + 6, 58); c.fillStyle = '#5b6a8e'; c.fillRect(-3, 0, l + 6, 7);
        c.fillStyle = '#d4e0f6'; c.fillRect(-3, 0, l + 6, 1.4); c.fillStyle = 'rgba(232,154,106,.35)'; c.fillRect(-3, 1.4, l + 6, .9);
        c.fillStyle = '#3c4764'; for (let x = 10; x < l; x += 19) c.fillRect(x, 7, 1.1, 51);
        for (let x = 34; x < l - 30; x += 96) {        // lucarnes
          const on = r() < .45; P(c, [x - 3, 22, x + 11, 12, x + 25, 22], '#6a7898'); c.fillStyle = '#39445f'; c.fillRect(x, 22, 22, 30);
          c.fillStyle = on ? '#ffd592' : '#232c48'; c.fillRect(x + 3, 25, 16, 24); c.fillStyle = '#39445f'; c.fillRect(x + 10.3, 25, 1.4, 24); c.fillRect(x + 3, 36, 16, 1.2);
          if (on) { c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x + 11, 37, 30, '#ffc070', .3); c.restore(); }
        }
        c.fillStyle = '#c9b792'; c.fillRect(-5, 58, l + 10, 5); c.fillStyle = '#efe0bc'; c.fillRect(-5, 58, l + 10, 1.2); c.fillStyle = '#6a5e52'; c.fillRect(-3, 63, l + 6, 2);
        for (let x = 12; x < l - 14; x += 32) { const on = r() < .22; c.fillStyle = on ? '#ffc98a' : '#2c2c4c'; c.fillRect(x, 76, 12, 34); c.fillStyle = '#4a4458'; c.fillRect(x - 2, 110, 16, 2); c.fillRect(x + 5.4, 76, 1.2, 34); c.fillStyle = '#1e1e38'; c.fillRect(x - 3, 100, 18, 1.2); for (let q = x - 2; q < x + 15; q += 3) c.fillRect(q, 101, .8, 9); }
        c.fillStyle = '#7a6c5c'; c.fillRect(-3, 122, l + 6, 2.4);
        for (let x = 12; x < l - 14; x += 32) { c.fillStyle = r() < .15 ? '#ffc98a' : '#262642'; c.fillRect(x, 134, 12, 38); }
        if (s === 'verriere') {        // verrière d'atelier, fragile : petits bois, verre clair
          c.fillStyle = '#243046'; c.fillRect(2, -1, l - 4, 9); c.fillStyle = 'rgba(190,228,255,.6)'; c.fillRect(4, 0, l - 8, 6); c.fillStyle = 'rgba(255,214,150,.5)'; c.fillRect(4, 3, l - 8, 3);
          c.fillStyle = '#243046'; for (let x = 4; x < l; x += 14) c.fillRect(x, 0, 1.6, 7); c.fillStyle = '#e8f2ff'; c.fillRect(2, -1, l - 4, 1.2);
        }
      } else if (s === 'terrasse') {   // toit-terrasse du musée : platelage clair, relevé, façade dessous
        c.fillStyle = '#1b2a4c'; c.fillRect(0, 12, l, prof - 12);
        for (let x = 0; x < l; x += 40) { c.fillStyle = '#152140'; c.fillRect(x, 22, 1.3, prof); if (r() < .22) { c.fillStyle = 'rgba(255,214,160,.14)'; c.fillRect(x + 2, 26, 36, 96); } }
        c.fillStyle = ACIER_O; c.fillRect(-6, 0, l + 12, 12); c.fillStyle = '#e6eeff'; c.fillRect(-6, 0, l + 12, 1.5); c.fillStyle = ACIER; c.fillRect(-6, 1.5, l + 12, 2.2);
        c.fillStyle = '#5c6a90'; for (let x = 0; x < l; x += 26) c.fillRect(x, 5, 1, 7); c.fillStyle = ACIER_O; c.fillRect(0, 24, l, 2.6); c.fillRect(0, 31, l, 1.6);
        c.fillStyle = ACIER_O; c.fillRect(l - 5, 12, 10, prof); c.fillStyle = U.teinte(ROUGE, '#131c3c', .3); c.fillRect(l + 5, 30, 9, prof);
      } else {
        // dalle de la Piazza : grandes pierres claires, joints, film d'eau
        const g = c.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, '#6a70a2'); g.addColorStop(.13, '#3f4478'); g.addColorStop(1, '#141a3c'); c.fillStyle = g; c.fillRect(-2, 0, l + 4, prof);
        c.fillStyle = '#c6d0f0'; c.fillRect(-2, 0, l + 4, 1.4);
        c.fillStyle = 'rgba(14,18,44,.5)'; for (let x = 0; x < l; x += 52) c.fillRect(x, 1.4, 1, 11); c.fillStyle = '#20264e'; c.fillRect(-2, 13, l + 4, 1.2);
        c.fillStyle = 'rgba(255,200,140,.16)'; for (let k = (l / 150) | 0; k > 0; k--) { const x = r() * (l - 60); c.fillRect(x, 2.4, 30 + r() * 40, 1); }
        c.fillStyle = 'rgba(14,18,44,.35)'; for (let x = 26; x < l; x += 104) c.fillRect(x, 14, 1, 30);
      }
    },
    objets: {
      manche(c, r, o) { const s = (o && o.s) || 1.25; manche(c, 0, 0, s, '#dfe6f6', '#9aa6c8'); c.fillStyle = '#f6f9ff'; c.fillRect(-7 * s, -44 * s, 1.4, 44 * s); c.fillStyle = '#6f7aa0'; c.fillRect(-9 * s, -3, 18 * s, 3); },
      lampadaire(c) {
        c.fillStyle = '#20264e'; c.fillRect(-1.5, -96, 3, 96); c.fillRect(-5, -3, 10, 3); c.fillStyle = '#39406e'; c.fillRect(.4, -96, 1.1, 96); c.fillStyle = '#fff0cf'; D.disque(c, 0, -102, 7); c.fill();
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -102, 62, '#ffcf8a', .36); lueur(c, 0, -102, 16, '#fff4dc', .7); c.restore();
      },
      banc(c) { c.fillStyle = '#39406e'; c.fillRect(-22, -10, 44, 3.4); c.fillRect(-19, -7, 3, 7); c.fillRect(16, -7, 3, 7); c.fillStyle = '#7f8cc4'; c.fillRect(-22, -10, 44, 1); },
      barriere(c, r, o) { const n = (o && o.n) || 2; c.strokeStyle = '#8f9ad0'; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < n; i++) { const x = (i - n / 2) * 30; c.rect(x, -24, 28, 19); for (let b = 5; b < 28; b += 5) { c.moveTo(x + b, -24); c.lineTo(x + b, -5); } c.moveTo(x + 3, -5); c.lineTo(x + 1, 0); c.moveTo(x + 25, -5); c.lineTo(x + 27, 0); } c.stroke(); },
      totem(c, r, o) {       // totem d'exposition
        P(c, [-13, 0, -13, -84, -9, -88, 13, -88, 13, 0], '#141a3c'); P(c, [8, -88, 13, -88, 13, 0, 8, 0], '#0c1230'); c.fillStyle = (o && o.couleur) || ROUGE; c.fillRect(-13, -84, 21, 24); c.fillStyle = '#eef2ff'; c.fillRect(-10, -54, 15, 2); c.fillRect(-10, -49, 11, 1.4); c.fillRect(-10, -45, 13, 1.4);
        D.texte(c, (o && o.texte) || 'EXPO', -2.5, -72, { taille: 5, graisse: 700, esp: 1, couleur: '#ffffff' });
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, -2, -70, 30, (o && o.couleur) || ROUGE, .3); c.restore();
      },
      cheminee(c, r, o) {
        const l = (o && o.l) || 26, h = (o && o.h) || 34;
        c.fillStyle = '#7a4c48'; c.fillRect(-l / 2, -h, l, h); c.fillStyle = '#a06a5c'; c.fillRect(-l / 2, -h, l * .32, h); c.fillStyle = '#4c3038'; c.fillRect(l * .22, -h, l * .28, h);
        c.fillStyle = '#c9b792'; c.fillRect(-l / 2 - 2, -h - 3, l + 4, 3.4); c.fillStyle = '#b0624a'; for (let x = -l / 2 + 2; x < l / 2 - 4; x += 6.5) { c.fillRect(x, -h - 12 - r() * 5, 4, 14); } c.fillStyle = '#5c3038'; c.fillRect(-l / 2, -h * .5, l, 1);
      },
      antenne(c, r, o) { const h = (o && o.h) || 58; c.fillStyle = '#39445f'; c.fillRect(-.8, -h, 1.6, h); for (let i = 0; i < 4; i++) c.fillRect(-11 + i * 2, -h + 3 + i * 5, 22 - i * 4, 1.1); c.fillStyle = '#ff5a36'; c.fillRect(-1, -h - 2, 2, 2); },
      tourelle(c) {          // tourelle de refroidissement bleue du toit-terrasse
        P(c, [-22, 0, -19, -46, 19, -46, 22, 0], U.teinte(BLEU, '#131c3c', .25)); P(c, [-19, -46, -8, -46, -10, 0, -22, 0], U.teinte(BLEU, '#ffffff', .12)); P(c, [10, -46, 19, -46, 22, 0, 12, 0], U.teinte(BLEU, '#0c1228', .55));
        c.fillStyle = '#16203e'; for (let x = -15; x < 16; x += 6) c.fillRect(x, -40, 3, 12); c.fillStyle = U.teinte(BLEU, '#ffffff', .5); c.fillRect(-19, -46, 38, 1.3);
      },
      girouette(c) { c.fillStyle = '#39445f'; c.fillRect(-.7, -30, 1.4, 30); P(c, [-9, -27, 4, -30, 9, -27, 4, -24], '#c9b792'); c.fillRect(-5, -18, 10, 1); }
    }
  });
})();
