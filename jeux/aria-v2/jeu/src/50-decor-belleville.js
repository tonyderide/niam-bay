'use strict';
// ───────── Décor « belleville » : toits de Paris sous la pluie, au crépuscule. Fond désaturé, plan de jeu plus franc. ─────────
(function () {
  const D = Dessin;
  // immeuble haussmannien simplifié. pal : {mur, toit, corn, vitre, lum[], lisere, jour (proportion de fenêtres allumées)} ; s = échelle ; det = niveau de détail 0…3
  function immeuble(c, r, x, w, haut, base, pal, s, det) {
    const rh = 22 * s, fy0 = haut + rh, bw = (15 + r() * 5) * s, n = Math.max(1, Math.floor((w - 8 * s) / bw)), m = (w - n * bw) / 2;
    let k = 1 + (r() * 3 | 0);
    while (k--) {            // souches de cheminée et mitrons
      const cw = (6 + r() * 14) * s, ch = (8 + r() * 12) * s, cx = x + 5 * s + r() * Math.max(1, w - cw - 10 * s);
      c.fillStyle = pal.corn; c.fillRect(cx, haut - ch, cw, ch + 2);
      c.fillStyle = pal.toit; c.fillRect(cx - s, haut - ch - 1.5 * s, cw + 2 * s, 1.8 * s);
      const np = Math.max(1, Math.floor(cw / (4 * s)));
      for (let i = 0; i < np; i++) { const ph = (3 + r() * 4) * s; c.fillStyle = pal.corn; c.fillRect(cx + (i + .5) * cw / np - 1.1 * s, haut - ch - 1.5 * s - ph, 2.2 * s, ph); }
      if (pal.lisere) { c.fillStyle = pal.lisere; c.fillRect(cx + cw - s, haut - ch, s, ch); }
    }
    if (det >= 2 && r() < .5) { const ax = x + 8 * s + r() * (w - 16 * s), ah = (20 + r() * 16) * s; c.fillStyle = pal.corn; c.fillRect(ax, haut - ah, s, ah); for (let i = 0; i < 3; i++) c.fillRect(ax - (6 - i) * s, haut - ah + i * 3 * s, (12 - 2 * i) * s, .8 * s); }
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
      }
      if (det >= 2 && (et === 1 || et === 4)) { c.fillStyle = pal.corn; c.fillRect(x - s, fy + wh + .5 * s, w + 2 * s, 1.6 * s); }
    }
    if (pal.lisere) { c.fillStyle = pal.lisere; c.fillRect(x + w - 1.3 * s, fy0 + 1.4 * s, 1.3 * s, base - fy0); }
  }
  function rangee(c, r, larg, y0, y1, base, wMin, wMax, pal, s, det) {
    let x = -20;
    while (x < larg + 20) { const w = wMin + r() * (wMax - wMin); immeuble(c, r, x, w, y0 + r() * (y1 - y0), base, pal, s, det); x += w + (r() < .25 ? 4 + r() * 10 : 0); }
  }
  function brume(c, larg, y0, y1, col, a) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, a)); c.fillStyle = g; c.fillRect(0, y0, larg, y1 - y0 + 60); }
  function nuages(c, r, L, y, n, col, a, bord) {
    for (let i = 0; i < n; i++) {
      const x = r() * L, w = 110 + r() * 240, h = 7 + r() * 13, yy = y + (r() - .5) * 40;
      c.globalAlpha = a; c.fillStyle = col; D.rrect(c, x - w / 2, yy, w, h, h / 2); c.fill();
      D.rrect(c, x - w * .3, yy - h * .55, w * .5, h, h / 2); c.fill();
      if (bord) { c.globalAlpha = a * .55; c.fillStyle = bord; D.rrect(c, x - w / 2 + 8, yy + h - 1.6, w - 16, 1.6, .8); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  function lueur(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.alpha(col, a)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function fenetre(c, r, x, y, w, h, allumee) {
    c.fillStyle = '#1a1730'; c.fillRect(x - 1.6, y - 1.6, w + 3.2, h + 3.2);
    if (allumee) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#ffd992'); g.addColorStop(1, '#f59a5e'); c.fillStyle = g; } else c.fillStyle = '#20264a';
    c.fillRect(x, y, w, h);
    if (!allumee) { c.fillStyle = 'rgba(160,180,255,.13)'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * .5); c.lineTo(x + w * .6, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h * .2); c.closePath(); c.fill(); }
    c.fillStyle = '#1a1730'; c.fillRect(x + w / 2 - .6, y, 1.2, h); c.fillRect(x, y + h * .36, w, 1.1);
  }

  Decors.def('belleville', {
    ambiance: { pluie: 1, vent: -.3, reflets: .34, bande: 15, voileBas: '#0a0720', voileForce: .62 },
    ciel(c, L, H, r) {
      let g = c.createLinearGradient(0, 0, 0, 262);
      g.addColorStop(0, '#131430'); g.addColorStop(.3, '#232246'); g.addColorStop(.58, '#43345a'); g.addColorStop(.8, '#7b4c62'); g.addColorStop(.94, '#b46f62'); g.addColorStop(1, '#cf8c66');
      c.fillStyle = g; c.fillRect(0, 0, L, H);
      lueur(c, L * .66, 246, 300, '#ffb07a', .5); lueur(c, L * .66, 250, 120, '#ffe0b0', .5);
      nuages(c, r, L, 56, 7, '#1b1c3b', .5, null); nuages(c, r, L, 120, 8, '#2a2547', .6, '#a5687a'); nuages(c, r, L, 178, 8, '#3b2d50', .6, '#e79a78'); nuages(c, r, L, 214, 6, '#5a3d58', .5, '#ffc08a');
    },
    plans: [
      { parallaxe: .035, largeur: 960, finesse: .6, peint(c, r, l, h) {         // 1 : horizon, butte et tour lointaines
        c.fillStyle = '#6a4f6c'; c.beginPath(); c.moveTo(0, 262);
        for (let x = 0; x <= l; x += 16) c.lineTo(x, 246 - 20 * Math.exp(-Math.pow((x - 300) / 120, 2)) - r() * 4);
        c.lineTo(l, 262); c.lineTo(l, h); c.lineTo(0, h); c.closePath(); c.fill();
        D.ovale(c, 300, 226, 7, 11, 0); c.fill(); c.fillRect(294, 226, 12, 12); c.fillRect(286, 232, 28, 8); c.fillRect(312, 216, 3, 22);
        c.beginPath(); c.moveTo(672, 250); c.quadraticCurveTo(684, 210, 686.4, 150); c.lineTo(687.6, 150); c.quadraticCurveTo(690, 210, 702, 250); c.closePath(); c.fill();
        let x = 0; while (x < l) { const w = 12 + r() * 30, hh = 6 + r() * 20; c.fillRect(x, 250 - hh, w, hh + 20); x += w + r() * 5; }
        brume(c, l, 232, 275, '#b77a70', .55);
      } },
      { parallaxe: .09, largeur: 1180, finesse: .7, peint(c, r, l, h) {          // 2 : toits lointains
        rangee(c, r, l, 222, 248, h, 40, 90, { mur: '#57425f', toit: '#4d3d5c', corn: '#473858', vitre: '#4d3d5c', lum: ['#e3a878', '#d99672'], jour: .1 }, .55, 0);
        brume(c, l, 244, 300, '#8f6272', .6);
      } },
      { parallaxe: .2, largeur: 1360, finesse: .85, peint(c, r, l, h) {          // 3 : immeubles moyens
        rangee(c, r, l, 196, 238, h, 70, 150, { mur: '#4a3a58', toit: '#403352', corn: '#372c4a', vitre: '#3b304e', lum: ['#dba77c', '#cf9370', '#e3b98c'], lisere: '#96697a', jour: .12 }, .8, 2);
        brume(c, l, 236, 330, '#7a566c', .7);
      } },
      { parallaxe: .4, largeur: 1560, finesse: 1, peint(c, r, l, h) {            // 4 : immeubles proches, sombres
        rangee(c, r, l, 206, 262, h, 110, 220, { mur: '#352b49', toit: '#2f2746', corn: '#27203c', vitre: '#2b2341', lum: ['#d9a878', '#cf9068', '#e6bb8c'], lisere: '#7a586e', jour: .09 }, 1.15, 3);
        // panneau de la Régie : lumière nacrée
        c.fillStyle = '#17132a'; c.fillRect(604, 150, 2.5, 60); c.fillRect(688, 150, 2.5, 60); c.fillRect(590, 128, 114, 40);
        c.fillStyle = '#1f2a4a'; c.fillRect(593, 131, 108, 34);
        lueur(c, 647, 148, 70, '#9fe8ff', .22);
        D.texte(c, 'LA RÉGIE', 658, 143, { taille: 13, graisse: 700, esp: 3, couleur: '#d6f6ff' }); D.texte(c, 'VEILLE SUR VOUS', 658, 157, { taille: 6, graisse: 600, esp: 2.4, couleur: '#8fd0e6' });
        c.strokeStyle = '#d6f6ff'; c.lineWidth = 1.2; D.disque(c, 606, 148, 5); c.stroke(); D.disque(c, 606, 148, 1.8); c.fillStyle = '#d6f6ff'; c.fill();
        brume(c, l, 262, 370, '#231a38', .85);
      } }
    ],
    // lumières vivantes du fond : faisceaux de recherche, lucioles de la Régie
    anime(c, t, camX, L, H) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const bx = ((i * 520 + 260 - camX * .09) % (L + 300) + L + 300) % (L + 300) - 150, a = -1.57 + Math.sin(t * .23 + i * 2.4) * .55, lon = 330;
        const g = c.createLinearGradient(bx, 240, bx + Math.cos(a) * lon, 240 + Math.sin(a) * lon); g.addColorStop(0, 'rgba(190,225,255,.2)'); g.addColorStop(1, 'rgba(190,225,255,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(bx, 240); c.lineTo(bx + Math.cos(a - .05) * lon, 240 + Math.sin(a - .05) * lon); c.lineTo(bx + Math.cos(a + .05) * lon, 240 + Math.sin(a + .05) * lon); c.closePath(); c.fill();
      }
      const s = Lumiere.sprite('#bfefff');
      for (let i = 0; i < 7; i++) {
        const x = ((i * 173 + t * (8 + i * 2) - camX * .15) % (L + 60) + L + 60) % (L + 60) - 30, y = 70 + (i * 53 % 120) + Math.sin(t * .7 + i) * 8, r = 5 + (i % 3) * 2;
        c.globalAlpha = .5 + .3 * Math.sin(t * 2 + i * 1.9); c.drawImage(s, x - r, y - r, r * 2, r * 2);
      }
      c.restore();
    },
    avant: { parallaxe: 1.4, largeur: 1500, peint(c, r, l, h) {        // câbles en haut, souches sombres tout en bas
      c.strokeStyle = 'rgba(10,8,24,.8)'; c.lineWidth = 1.2;
      for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(0, 6 + i * 9); c.quadraticCurveTo(l * .25, 30 + i * 12, l * .5, 8 + i * 8); c.quadraticCurveTo(l * .75, 34 + i * 6, l, 6 + i * 9); c.stroke(); }
      c.fillStyle = '#0c0920';
      for (const x of [260, 980]) { c.fillRect(x, h - 26, 54, 30); c.fillRect(x - 3, h - 30, 60, 5); for (let i = 0; i < 4; i++) c.fillRect(x + 5 + i * 12, h - 30 - 8 - (i % 2) * 5, 6, 14); }
    } },

    // toit de zinc : bande mouillée où l'on court, corniche, brisis à lucarnes, façade de pierre
    plateforme(c, p, r, prof) {
      const l = p.l, B = 15;
      if (p.fine) {                               // passerelle métallique
        c.fillStyle = '#1d1c36'; for (let x = 8; x < l; x += Math.max(30, l - 16)) c.fillRect(x - 1.5, 4, 3, prof);
        c.strokeStyle = '#26274a'; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x < l; x += 14) { c.moveTo(x, 5); c.lineTo(x + 7, 13); c.lineTo(x + 14, 5); } c.stroke();
        c.fillStyle = '#26274a'; c.fillRect(0, 12, l, 2);
        D.rrect(c, -3, 0, l + 6, 6, 1.5); c.fillStyle = '#4d5684'; c.fill(); D.trait(c, 1.4); c.fillStyle = '#aebcf0'; c.fillRect(-1, .8, l + 2, 1.1);
        return;
      }
      // façade
      c.fillStyle = '#3b3050'; c.fillRect(0, 80, l, prof - 80);
      c.fillStyle = 'rgba(20,14,40,.3)'; for (let y = 92; y < prof; y += 13) c.fillRect(0, y, l, 1);
      const nf = Math.max(1, Math.floor((l - 16) / 40)), mf = (l - nf * 40) / 2;
      for (let i = 0; i < nf; i++) {
        const x = mf + i * 40 + 13, al = r() < .34;
        c.fillStyle = '#4a3e63'; c.fillRect(x - 3, 91, 20, 3); fenetre(c, r, x, 96, 14, 30, al);
        if (al) { c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x + 7, 111, 34, '#ff9a50', .22); c.restore(); }
        if (r() < .4) { c.fillStyle = '#2a2440'; c.fillRect(x - 5, 96, 4, 30); c.fillRect(x + 15, 96, 4, 30); }
        fenetre(c, r, x, 150, 14, 30, r() < .2);
      }
      c.fillStyle = '#1c1830'; c.fillRect(-2, 128, l + 4, 2.5); c.fillRect(0, 120, l, 1); for (let x = 2; x < l; x += 4) c.fillRect(x, 120, .9, 9);
      // brisis
      let g = c.createLinearGradient(0, B + 5, 0, 80); g.addColorStop(0, '#3a4273'); g.addColorStop(1, '#2a2f58'); c.fillStyle = g;
      c.beginPath(); c.moveTo(-3, 80); c.lineTo(2, B + 4); c.lineTo(l - 2, B + 4); c.lineTo(l + 3, 80); c.closePath(); c.fill();
      for (let x = 9; x < l - 4; x += 12) { c.fillStyle = '#232749'; c.fillRect(x, B + 5, 1.1, 75 - B); c.fillStyle = 'rgba(140,160,230,.18)'; c.fillRect(x + 1.1, B + 5, .9, 75 - B); }
      const nl = Math.max(1, Math.floor((l - 30) / 82)), ml = (l - nl * 82) / 2;
      for (let i = 0; i < nl; i++) {
        const x = ml + i * 82 + 30, al = r() < .5;
        c.fillStyle = '#1f2243'; c.fillRect(x - 3, 33, 28, 44); D.poly(c, [x - 6, 34, x + 11, 24, x + 28, 34]); c.fill();
        c.fillStyle = '#4b5488'; c.fillRect(x - 6, 33, 34, 1.6);
        fenetre(c, r, x + 2, 40, 18, 32, al);
        if (al) { c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x + 11, 56, 46, '#ff9a50', .3); c.restore(); }
      }
      c.fillStyle = '#191a35'; c.fillRect(-4, 77, l + 8, 4.5); c.fillStyle = '#566098'; c.fillRect(-4, 77, l + 8, 1.1);
      // bande mouillée
      g = c.createLinearGradient(0, 0, 0, B); g.addColorStop(0, '#56608f'); g.addColorStop(1, '#3a4272'); c.fillStyle = g;
      D.rrect(c, -5, 0, l + 10, B + 4, 2); c.fill();
      c.save(); c.beginPath(); c.rect(-5, 0, l + 10, B); c.clip();
      for (let i = 0; i < l / 22; i++) { const x = r() * l, w = 5 + r() * 22, chaud = r() < .45; c.fillStyle = chaud ? 'rgba(255,190,150,.13)' : 'rgba(170,215,255,.12)'; c.fillRect(x, 0, w, B); }
      for (let i = 0; i < l / 60; i++) { const x = r() * l, w = 14 + r() * 26; c.fillStyle = 'rgba(24,26,58,.45)'; D.ovale(c, x, 5 + r() * 7, w, 2.2 + r() * 1.5, 0); c.fill(); c.strokeStyle = 'rgba(200,220,255,.3)'; c.lineWidth = .7; c.beginPath(); c.ellipse(x, 5 + r() * 7, w, 2.6, 0, 3.4, 6); c.stroke(); }
      c.restore();
      c.fillStyle = '#c3d0fa'; c.fillRect(-5, B - .6, l + 10, 1.3); c.fillStyle = 'rgba(190,205,255,.55)'; c.fillRect(-4, 0, l + 8, .9);
      c.fillStyle = '#1b1c38'; c.fillRect(-5, B + .7, l + 10, 3.6);
      // bords : ombre à gauche, lueur du couchant à droite
      c.fillStyle = 'rgba(14,10,32,.5)'; c.fillRect(0, B + 4, 4, prof); c.fillStyle = 'rgba(255,170,130,.4)'; c.fillRect(l - 1.6, B + 4, 1.6, prof);
      g = c.createLinearGradient(0, 50, 0, prof); g.addColorStop(0, 'rgba(11,8,28,0)'); g.addColorStop(1, 'rgba(11,8,28,.78)'); c.fillStyle = g; c.fillRect(-6, 50, l + 12, prof);
    },
    // objets posés au fond du toit (derrière les personnages). Origine : point au sol, au centre de l'objet.
    objets: {
      cheminee(c, r, o) {
        const w = o.l || 28, h = o.h || 40;
        c.fillStyle = D.ENCRE; c.fillRect(-w / 2 - 1.5, -h - 1.5, w + 3, h + 1.5);
        c.fillStyle = '#5b4058'; c.fillRect(-w / 2, -h, w, h); c.fillStyle = '#463149'; c.fillRect(-w / 2, -h, w * .4, h);
        c.fillStyle = 'rgba(20,12,36,.25)'; for (let y = -h + 6; y < 0; y += 6) c.fillRect(-w / 2, y, w, .9);
        c.fillStyle = '#e09a80'; c.fillRect(w / 2 - 1.5, -h, 1.5, h);
        D.rrect(c, -w / 2 - 3, -h - 5, w + 6, 6, 1); D.aplat(c, '#2e2742', 1.4);
        const n = Math.max(2, Math.round(w / 9));
        for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n, ph = 8 + r() * 6; D.rrect(c, x - 2.6, -h - 5 - ph, 5.2, ph + 1, 1); D.aplat(c, '#7c5663', 1.3); c.fillStyle = '#e8a488'; c.fillRect(x + 1.2, -h - 4 - ph, 1, ph - 1); }
      },
      antenne(c, r, o) {
        const h = o.h || 62; c.fillStyle = '#1b1830'; c.fillRect(-1, -h, 2, h); for (let i = 0; i < 4; i++) c.fillRect(-10 + i * 1.5, -h + 3 + i * 5, 20 - i * 3, 1.3);
        c.fillStyle = '#ff5a5a'; c.fillRect(-1.2, -h - 2.4, 2.4, 2.4); c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -h - 1, 12, '#ff4040', .5); c.restore();
      },
      lanterneau(c, r, o) {
        const w = o.l || 46;
        D.poly(c, [-w / 2, 0, -w / 2 + 7, -15, w / 2 - 7, -15, w / 2, 0]); D.aplat(c, '#262a4e', 1.4);
        const g = c.createLinearGradient(0, -13, 0, 0); g.addColorStop(0, '#ffd992'); g.addColorStop(1, '#f08e58'); c.fillStyle = g; D.poly(c, [-w / 2 + 4, -2, -w / 2 + 9, -13, w / 2 - 9, -13, w / 2 - 4, -2]); c.fill();
        c.fillStyle = '#262a4e'; for (let x = -w / 2 + 14; x < w / 2 - 8; x += 9) c.fillRect(x, -13, 1.2, 11);
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -10, w * .9, '#ff9a50', .3); c.restore();
      },
      clim(c, r, o) {
        D.rrect(c, -16, -22, 32, 22, 2); D.aplat(c, '#4a4a6c', 1.4); c.fillStyle = '#35355a'; c.fillRect(-16, -22, 12, 22);
        D.disque(c, 4, -11, 7.5); D.aplat(c, '#2a2a4a', 1.2); c.strokeStyle = '#5c5c86'; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -11); c.lineTo(11, -11); c.moveTo(4, -18); c.lineTo(4, -4); c.stroke();
        c.fillStyle = '#8e8eb8'; c.fillRect(-15, -22, 30, 1.1);
      },
      citerne(c, r, o) {
        c.fillStyle = '#1d1a33'; for (const x of [-15, 13]) c.fillRect(x, -22, 2.4, 22);
        c.strokeStyle = '#1d1a33'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-15, -2); c.lineTo(15, -20); c.moveTo(15, -2); c.lineTo(-15, -20); c.stroke();
        D.forme(c, q => D.rrect(q, -20, -58, 40, 38, 5), '#5a4a66', '#42364f', 1.5, 3, 0);
        c.fillStyle = 'rgba(20,12,36,.3)'; c.fillRect(-20, -47, 40, 1.4); c.fillRect(-20, -33, 40, 1.4);
        D.poly(c, [-22, -57, 0, -68, 22, -57]); D.aplat(c, '#35293f', 1.4);
      },
      // enseigne au néon : o.texte, o.couleur
      enseigne(c, r, o) {
        const txt = o.texte || 'TABAC', col = o.couleur || '#ff5a8a', w = D.largeurTexte(c, txt, { taille: 15, graisse: 700, esp: 3 }) + 18;
        c.fillStyle = '#1b1830'; c.fillRect(-w / 2 + 6, -28, 2, 28); c.fillRect(w / 2 - 8, -28, 2, 28);
        D.rrect(c, -w / 2, -52, w, 26, 2); D.aplat(c, '#1e1a36', 1.4);
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -39, w * .8, col, .3); c.restore();
        D.texte(c, txt, 1.5, -38.5, { taille: 15, graisse: 700, esp: 3, couleur: U.teinte(col, '#ffffff', .6), ombre: U.alpha(col, .7), epOmbre: 3 });
      },
      gardecorps(c, r, o) {
        const w = o.l || 80; c.fillStyle = '#1b1830'; c.fillRect(-w / 2, -17, w, 1.6); c.fillRect(-w / 2, -9, w, 1); for (let x = -w / 2; x <= w / 2; x += 8) c.fillRect(x - .6, -17, 1.2, 17);
      }
    }
  });
})();
