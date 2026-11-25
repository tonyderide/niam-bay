'use strict';
// ───────── Décor « canal » : le canal Saint-Martin vu depuis l'eau, un soir de novembre après la pluie. ─────────
// On roule sur le quai de Jemmapes : chaussée mouillée, margelle, mur de quai, puis l'eau qui occupe tout le bas de l'écran
// (reflets des lampadaires, clapot). Derrière : platanes roux, réverbères, façades du faubourg, toits lointains.
// La mission range dans Decors.liste.canal.eau.trous les coupures du quai ({x, l, genre}) : le décor y peint l'eau
// (bassin, écluse avec ses portes de bois qui fuient, passe du pont tournant).
(function () {
  const D = Dessin, ETAT = { trous: [] };
  const plus = (c, f) => { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); };
  function lueur(c, x, y, r, col, a, ry) {
    const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.alpha(col, a)); g.addColorStop(.35, U.alpha(col, a * .4)); g.addColorStop(1, U.alpha(col, 0));
    c.save(); if (ry) { c.translate(x, y); c.scale(1, ry / r); c.translate(-x, -y); } c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
  }
  function brume(c, l, y0, y1, col, a, bas) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, a)); c.fillStyle = g; c.fillRect(0, y0, l, (bas || y1) - y0); }
  function nuages(c, r, L, y, n, col, a, bord) {
    for (let i = 0; i < n; i++) {
      const w = 70 + r() * 230, h = 4 + r() * 7, x = r() * (L + 200) - 100, yy = y + (r() - .5) * 26;
      c.fillStyle = U.alpha(col, a); D.rrect(c, x, yy, w, h, h / 2); c.fill();
      D.rrect(c, x + w * .2, yy - h * .7, w * .5, h, h / 2); c.fill();
      if (bord) { c.fillStyle = U.alpha(bord, a * .5); c.fillRect(x + h, yy + h - 1, w - 2 * h, 1); }
    }
  }
  const MURS = ['#3a3562', '#433c6c', '#37345c', '#4a4170', '#3f3a66'], BANNES = ['#7c3b4c', '#33585e', '#7a6238', '#5a3f70'];
  // un immeuble du faubourg : toit de zinc à lucarnes, étages à fenêtres hautes, boutique au rez-de-chaussée
  function immeuble(c, r, x, w, top, base, ef, lum, o) {
    const mur = U.choix(r, MURS), ht = ef * .75;
    // toit brisé + cheminées
    c.fillStyle = o.toit; c.beginPath(); c.moveTo(x, top + ht); c.lineTo(x + 3, top); c.lineTo(x + w - 3, top); c.lineTo(x + w, top + ht); c.closePath(); c.fill();
    c.fillStyle = o.toit2; c.fillRect(x + 3, top, w - 6, 1.2);
    for (let i = 0, n = 1 + ((r() * 3) | 0); i < n; i++) { const cx = x + 6 + r() * (w - 18), ch = 5 + r() * 7; c.fillStyle = o.toit; c.fillRect(cx, top - ch, 8, ch + 1); c.fillStyle = '#6a4a5a'; for (let k = 0; k < 3; k++) c.fillRect(cx + .6 + k * 2.6, top - ch - 2.4, 1.6, 2.6); }
    c.fillStyle = mur; c.fillRect(x, top + ht, w, base - top - ht);
    c.fillStyle = U.teinte(mur, '#a090d0', .16); c.fillRect(x, top + ht, 2.2, base - top - ht);      // arête éclairée
    c.fillStyle = 'rgba(14,12,40,.3)'; c.fillRect(x + w - 2.6, top + ht, 2.6, base - top - ht);
    const pas = ef * .68, n = Math.max(2, Math.floor((w - 6) / pas)), x0 = x + (w - n * pas) / 2 + pas * .22, fw = pas * .5, fh = ef * .58;
    // lucarnes
    for (let i = 0; i < n; i += 2) { c.fillStyle = o.toit2; c.fillRect(x0 + i * pas - 1, top + ht * .22, fw + 2, ht * .7); c.fillStyle = r() < .2 ? '#ffd9a0' : '#1e1c44'; c.fillRect(x0 + i * pas, top + ht * .34, fw, ht * .5); }
    let et = 0;
    for (let y = top + ht + ef * .3; y + fh < base - ef * 1.5; y += ef, et++) {
      for (let i = 0; i < n; i++) {
        const fx = x0 + i * pas, allume = r() < o.jour;
        c.fillStyle = allume ? U.choix(r, o.lum) : '#25224c'; c.fillRect(fx, y, fw, fh);
        if (allume) lum.push(fx + fw / 2, y + fh / 2, fw * 2.4);
        else if (r() < .3) { c.fillStyle = 'rgba(120,130,200,.16)'; c.fillRect(fx, y, fw * .5, fh); }       // reflet de ciel dans la vitre
        c.fillStyle = 'rgba(14,12,40,.4)'; c.fillRect(fx + fw / 2 - .3, y, .6, fh);
      }
      if (et === 1 || r() < .25) { c.fillStyle = 'rgba(16,14,44,.75)'; c.fillRect(x + 2, y + fh + .6, w - 4, 1.2); c.fillRect(x + 2, y + fh - 3, w - 4, .5); }       // balcon filant
      c.fillStyle = 'rgba(160,150,210,.1)'; c.fillRect(x, y - ef * .22, w, .8);
    }
    // rez-de-chaussée : boutique sombre, banne, vitrine tiède
    const yb = base - ef * 1.45;
    c.fillStyle = U.teinte(mur, '#141236', .5); c.fillRect(x, yb, w, base - yb + 60);
    c.fillStyle = 'rgba(170,160,220,.14)'; c.fillRect(x, yb, w, 1);
    if (r() < .62) {
      const vw = w * (.5 + r() * .3), vx = x + (w - vw) / 2, ouvert = r() < .55;
      c.fillStyle = ouvert ? U.alpha('#e9a66c', .5) : '#1c1a40'; c.fillRect(vx, yb + ef * .5, vw, ef * .8);
      if (ouvert) lum.push(vx + vw / 2, yb + ef * .9, vw * .8);
      c.fillStyle = U.choix(r, BANNES); c.beginPath(); c.moveTo(vx - 3, yb + ef * .26); c.lineTo(vx + vw + 3, yb + ef * .26); c.lineTo(vx + vw + 6, yb + ef * .52); c.lineTo(vx - 6, yb + ef * .52); c.closePath(); c.fill();
    } else { c.fillStyle = '#1a183c'; c.fillRect(x + w * .4, yb + ef * .4, w * .2, ef * 1.1); }
  }
  // un platane d'automne : tronc clair tacheté, houppier en facettes rousses éclairées par-dessous
  const ROUX = ['#3a2b46', '#4d3346', '#6b4142', '#8a5438', '#a86c36', '#c08440'];
  function platane(c, r, x, sol, ht, k) {
    const yh = sol - ht;
    c.fillStyle = '#2a2648'; c.beginPath(); c.moveTo(x - 5 * k, sol + 14); c.lineTo(x - 3 * k, yh + 40 * k); c.lineTo(x - 13 * k, yh + 14 * k); c.lineTo(x - 11 * k, yh + 12 * k); c.lineTo(x - 1 * k, yh + 30 * k); c.lineTo(x + 1 * k, yh + 10 * k); c.lineTo(x + 3 * k, yh + 10 * k); c.lineTo(x + 3 * k, yh + 34 * k); c.lineTo(x + 14 * k, yh + 20 * k); c.lineTo(x + 15.5 * k, yh + 22 * k); c.lineTo(x + 4.4 * k, yh + 44 * k); c.lineTo(x + 5.4 * k, sol + 14); c.closePath(); c.fill();
    c.fillStyle = '#5d5884'; c.beginPath(); c.moveTo(x - 5 * k, sol + 14); c.lineTo(x - 3 * k, yh + 40 * k); c.lineTo(x - 1.2 * k, yh + 40 * k); c.lineTo(x - 2.4 * k, sol + 14); c.closePath(); c.fill();
    c.fillStyle = '#7d78a6'; for (let i = 0; i < 5; i++) { const ty = sol - 6 - r() * (ht - 60 * k), tx = x - 3 * k + r() * 5 * k; D.poly(c, [tx, ty, tx + 2.6 * k, ty - 2, tx + 3 * k, ty + 4, tx + .6 * k, ty + 5]); c.fill(); }
    // houppier : facettes du fond (sombres) vers le dessus (rousses)
    const n = 15;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), a = r() * 6.28, d = (.25 + r() * .75), fx = x + Math.cos(a) * d * 44 * k, fy = yh + 4 * k + Math.sin(a) * d * 24 * k - u * 8 * k, fr = (11 + r() * 12) * k;
      const haut = U.borne(1 - (fy - (yh - 26 * k)) / (58 * k), 0, 1), ci = Math.min(ROUX.length - 1, ((u * .55 + haut * .6) * ROUX.length) | 0);
      c.fillStyle = ROUX[ci]; c.beginPath();
      for (let q = 0; q < 6; q++) { const b = q * 1.047 + a, rr = fr * (.75 + r() * .4); if (q) c.lineTo(fx + Math.cos(b) * rr, fy + Math.sin(b) * rr * .72); else c.moveTo(fx + Math.cos(b) * rr, fy + Math.sin(b) * rr * .72); }
      c.closePath(); c.fill();
    }
  }
  function reverbere(c, x, sol, ht, k, allume) {
    c.fillStyle = '#15142e'; c.fillRect(x - 1.1 * k, sol - ht, 2.2 * k, ht + 8); c.fillRect(x - 2.4 * k, sol - 9 * k, 4.8 * k, 9 * k + 8); c.fillRect(x - 3.4 * k, sol - ht + 1, 6.8 * k, 1.2 * k);
    D.poly(c, [x - 3.6 * k, sol - ht, x - 2.4 * k, sol - ht - 8 * k, x + 2.4 * k, sol - ht - 8 * k, x + 3.6 * k, sol - ht]); c.fillStyle = allume ? '#ffe6b0' : '#2a2850'; c.fill();
    c.fillStyle = '#15142e'; D.poly(c, [x - 3.4 * k, sol - ht - 8 * k, x, sol - ht - 11.5 * k, x + 3.4 * k, sol - ht - 8 * k]); c.fill();
    c.fillStyle = 'rgba(150,145,205,.5)'; c.fillRect(x - 1.1 * k, sol - ht, .7 * k, ht);
  }
  // l'eau : fond en dégradé, ombre du quai, reflets tremblés des lampadaires (xs = abscisses), paillettes
  function eau(c, r, x0, l, y0, y1, xs) {
    const g = c.createLinearGradient(0, y0, 0, y0 + 90); g.addColorStop(0, '#2c4486'); g.addColorStop(.3, '#22336c'); g.addColorStop(1, '#131d48'); c.fillStyle = g; c.fillRect(x0, y0, l, y1 - y0);
    c.fillStyle = 'rgba(8,8,30,.55)'; c.fillRect(x0, y0, l, 5); c.fillStyle = 'rgba(8,8,30,.28)'; c.fillRect(x0, y0 + 5, l, 5);
    c.fillStyle = 'rgba(130,120,200,.13)'; for (let i = 0, n = l / 14; i < n; i++) { const w = 12 + r() * 46; c.fillRect(x0 + r() * l - w / 2, y0 + 8 + r() * r() * 80, w, .8); }
    plus(c, () => { for (let i = 0, n = l / 9; i < n; i++) { const w = 3 + r() * 9, yy = y0 + 10 + r() * 70; c.fillStyle = U.alpha(r() < .5 ? '#ffb46a' : '#ffd9a0', .1 + r() * .22 * (1 - (yy - y0) / 90)); c.fillRect(x0 + r() * l - w / 2, yy, w, 1.1); } });
    if (xs) plus(c, () => {
      for (const lx of xs) {
        for (let y = y0 + 2; y < y0 + 78; y += 2.6) { const u = (y - y0) / 78, w = (9 * (1 - u) + 2) * (.6 + r() * .8); c.fillStyle = U.alpha('#ffb868', .5 * (1 - u * .8) * (.5 + r() * .5)); c.fillRect(lx - w / 2 + Math.sin(y * .8 + lx) * (1 + u * 4), y, w, 1.5); }
        lueur(c, lx, y0 + 10, 60, '#ff9a50', .16, 30);
      }
    });
  }
  // passerelle de fer vert (plateforme fine) : tablier, treillis, garde-corps, colonnettes jusqu'au quai
  function passerelle(c, p, r) {
    const l = p.l;
    c.fillStyle = '#17383a'; for (let x = 20; x < l - 10; x += 172) { c.fillRect(x - 2, 12, 4, 54); c.fillStyle = '#3b8a78'; c.fillRect(x - 2, 12, 1.1, 54); c.fillStyle = '#17383a'; D.poly(c, [x - 12, 12, x + 12, 12, x + 2, 24, x - 2, 24]); c.fill(); c.fillRect(x - 5, 62, 10, 4); }
    c.strokeStyle = '#1f514c'; c.lineWidth = 1.1; c.beginPath(); for (let x = 0; x < l; x += 12) { c.moveTo(x, 5); c.lineTo(x + 6, 12); c.lineTo(x + 12, 5); } c.stroke();
    c.fillStyle = '#1f514c'; c.fillRect(0, 11, l, 1.6);
    c.fillStyle = '#2c6e62'; c.fillRect(-2, 0, l + 4, 5.5); c.fillStyle = '#86dcbc'; c.fillRect(-2, 0, l + 4, 1.1); c.fillStyle = '#143432'; c.fillRect(-2, 4.6, l + 4, 1);
    c.fillStyle = 'rgba(52,128,112,.75)'; for (let x = 2; x < l; x += 6.5) c.fillRect(x, -15, .8, 15); c.fillStyle = '#3f9a84'; c.fillRect(-2, -16, l + 4, 1.5);
    for (let x = 0; x <= l; x += 86) { c.fillStyle = '#245a52'; c.fillRect(x - 1.2, -19, 2.4, 19); c.fillStyle = '#86dcbc'; c.fillRect(x - 1.6, -20.4, 3.2, 1.6); }
  }

  Decors.def('canal', {
    eau: ETAT,
    ambiance: { pluie: .42, vent: -.62, reflets: .34, bande: 15, voileBas: '#060920', voileForce: .3 },
    ciel(c, L, H, r) {
      const g = c.createLinearGradient(0, 0, 0, 236);
      g.addColorStop(0, '#080d2c'); g.addColorStop(.24, '#111a48'); g.addColorStop(.46, '#252a62'); g.addColorStop(.64, '#4c356c'); g.addColorStop(.8, '#8a506c'); g.addColorStop(.92, '#c9785e'); g.addColorStop(1, '#eba768');
      c.fillStyle = g; c.fillRect(0, 0, L, H);
      for (let i = 0; i < 60; i++) { c.fillStyle = 'rgba(225,232,255,' + (.2 + r() * .55) + ')'; const s = r() < .15 ? 1.3 : .8; c.fillRect(r() * L, r() * r() * 110, s, s); }
      // croissant de lune, voilé
      plus(c, () => lueur(c, L * .8, 44, 70, '#9fb0ff', .22));
      c.fillStyle = '#e9ecff'; D.disque(c, L * .8, 44, 8.5); c.fill(); c.fillStyle = '#131c4a'; D.disque(c, L * .8 + 4.4, 41.6, 8); c.fill();
      plus(c, () => { lueur(c, L * .34, 232, 380, '#ff9a62', .4, 150); lueur(c, L * .34, 236, 150, '#ffe0b0', .4, 60); });
      nuages(c, r, L, 30, 6, '#141a44', .55, null); nuages(c, r, L, 78, 8, '#272a5c', .6, '#8a6088'); nuages(c, r, L, 122, 8, '#3f3264', .6, '#d98a78'); nuages(c, r, L, 158, 6, '#674468', .5, '#ffc08a');
    },
    plans: [
      { parallaxe: .03, largeur: 1000, finesse: .6, peint(c, r, l, h) {            // 1 : l'horizon — la Butte, le dôme, les toits fondus
        c.fillStyle = '#8e6278'; c.beginPath(); c.moveTo(0, 190);
        for (let x = 0; x <= l; x += 12) c.lineTo(x, 172 - 30 * Math.exp(-Math.pow((x - 620) / 150, 2)) - r() * 3);
        c.lineTo(l, h); c.lineTo(0, h); c.closePath(); c.fill();
        D.ovale(c, 620, 134, 7, 11, 0); c.fill(); c.fillRect(613.5, 134, 13, 12); c.fillRect(604, 140, 32, 8); D.ovale(c, 606, 141, 3.4, 5, 0); c.fill(); D.ovale(c, 634, 141, 3.4, 5, 0); c.fill(); c.fillRect(640, 120, 3.2, 26);
        let x = 0; while (x < l) { const w = 10 + r() * 28, hh = 4 + r() * 20; c.fillRect(x, 172 - hh, w, hh + 20); x += w + r() * 4; }
        for (const [tx, tw, th] of [[150, 14, 46], [172, 9, 30], [330, 18, 40], [860, 12, 52], [884, 20, 30]]) c.fillRect(tx, 172 - th, tw, th + 10);
        c.fillStyle = 'rgba(255,220,170,.55)'; for (let i = 0; i < 80; i++) c.fillRect(r() * l, 150 + r() * 26, 1, 1);
        brume(c, l, 140, 200, '#d48a6c', .55, h);
      } },
      { parallaxe: .075, largeur: 1240, finesse: .7, peint(c, r, l, h) {           // 2 : toits de zinc lointains, clocher, cheminées
        const lum = []; let x = 0;
        while (x < l - 30) { const w = Math.min(l - x, 44 + r() * 70), top = 128 + r() * 34; immeuble(c, r, x, w, top, 300, 13, lum, { toit: '#4c3c66', toit2: '#6d5884', lum: ['#f0b888', '#e2a47c'], jour: .1 }); x += w; }
        c.fillStyle = '#4c3c66'; D.poly(c, [420, 150, 426, 96, 428, 82, 430, 96, 436, 150]); c.fill(); c.fillRect(422, 112, 12, 2);
        c.fillStyle = 'rgba(110,84,128,.34)'; c.fillRect(0, 120, l, 190);            // voile d'air : ce plan reste pâle
        plus(c, () => { for (let i = 0; i < lum.length; i += 3) lueur(c, lum[i], lum[i + 1], lum[i + 2] * 1.4, '#ffb070', .3); });
        brume(c, l, 170, 250, '#8e6484', .6, h);
      } },
      { parallaxe: .2, largeur: 1560, finesse: .9, peint(c, r, l, h) {             // 3 : les façades du quai de Jemmapes
        const lum = []; let x = 0, k = 0;
        while (x < l - 60) {
          let w = 96 + r() * 84; if (l - x - w < 70) w = l - x;
          if (k % 4 === 3) { x += 30 + r() * 26; k++; continue; }                     // une rue qui s'ouvre : on voit le fond
          const top = 86 + r() * 44;
          immeuble(c, r, x, w, top, 290, 23, lum, { toit: '#2a2852', toit2: '#4f4a80', lum: ['#ffcf8a', '#ffe2b0', '#ffb877'], jour: .17 });
          if (k === 1) {                                                              // l'enseigne que tout le monde connaît
            c.fillStyle = '#e8e2d6'; c.fillRect(x + 8, top + 62, w - 16, 12);
            D.texte(c, 'HÔTEL DU NORD', x + w / 2, top + 68.4, { taille: 8.4, graisse: 700, esp: 1.5, couleur: '#2a2852' });
          }
          x += w; k++;
        }
        plus(c, () => { for (let i = 0; i < lum.length; i += 3) lueur(c, lum[i], lum[i + 1], lum[i + 2] * 1.7, '#ffa860', .34); });
        brume(c, l, 150, 262, '#665488', .42, h);                                    // la bande où l'on roule : calme et moyenne
      } },
      { parallaxe: .46, largeur: 1680, peint(c, r, l, h) {                          // 4 : platanes roux, réverbères, bancs, colonne Morris
        const sol = 262;
        // muret bas et trottoir du fond
        c.fillStyle = '#39355f'; c.fillRect(0, sol - 10, l, 60); c.fillStyle = '#5d588a'; c.fillRect(0, sol - 10, l, 1.2);
        c.fillStyle = 'rgba(20,18,50,.4)'; for (let x = 0; x < l; x += 21) c.fillRect(x, sol - 9, .8, 9);
        for (let i = 0; i < 4; i++) {
          const x = 130 + i * 420;
          plus(c, () => { lueur(c, x, sol - 96, 62, '#ffa85a', .5); lueur(c, x, sol - 8, 70, '#ff9a50', .26, 9); });
        }
        for (let i = 0; i < 7; i++) platane(c, r, 40 + i * 240 + (r() - .5) * 50, sol - 8, 124 + r() * 26, .92 + r() * .2);
        for (let i = 0; i < 4; i++) { const x = 130 + i * 420; reverbere(c, x, sol - 8, 84, 1, true); plus(c, () => lueur(c, x, sol - 96, 16, '#fff0c8', .9)); }
        // colonne Morris et bancs
        c.fillStyle = '#1d2a44'; c.fillRect(700, sol - 50, 15, 44); D.poly(c, [697, sol - 50, 707.5, sol - 61, 718, sol - 50]); c.fill(); c.fillStyle = '#3d5878'; c.fillRect(700, sol - 50, 2, 44);
        c.fillStyle = '#d6c8a8'; c.fillRect(703, sol - 44, 9.5, 14); c.fillStyle = '#b5553e'; c.fillRect(703, sol - 28, 9.5, 12);
        for (const bx of [300, 1130, 1500]) { c.fillStyle = '#1b1a3a'; c.fillRect(bx, sol - 18, 30, 2); c.fillRect(bx, sol - 24, 30, 1.6); c.fillRect(bx + 2, sol - 18, 1.6, 9); c.fillRect(bx + 26.4, sol - 18, 1.6, 9); }
      } }
    ],
    // feuilles mortes emportées par le vent de la course (espace écran)
    anime(c, t, camX, L, H) {
      c.save();
      for (let i = 0; i < 14; i++) {
        const s = (i * 0.6180339) % 1, v = .6 + s * .8;
        let x = (s * 1900 + i * 131 - camX * 1.15 * v - t * 70 * v) % (L + 80); if (x < 0) x += L + 80; x -= 40;
        const y = ((s * 977 + t * (26 + 30 * s)) % 250) + 8 + Math.sin(t * 2 + i) * 6, a = t * (3 + s * 4) + i;
        c.fillStyle = i % 3 ? '#c8843c' : '#8a4a34'; c.globalAlpha = .75;
        const ca = Math.cos(a) * (2.4 + s * 2), sa = Math.sin(a) * (2.4 + s * 2);
        c.beginPath(); c.moveTo(x - ca, y - sa); c.lineTo(x + sa * .5, y - ca * .5); c.lineTo(x + ca, y + sa); c.lineTo(x - sa * .5, y + ca * .5); c.closePath(); c.fill();
      }
      c.restore();
    },
    avant: { parallaxe: 1.5, largeur: 2100, peint(c, r, l, H) {
      // branches basses de platane tout en haut, pieux d'amarrage tout en bas
      for (const bx of [260, 1320]) {
        c.strokeStyle = '#070919'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx - 160, -6); c.quadraticCurveTo(bx - 40, 26, bx + 110, 18); c.stroke();
        c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx - 20, 20); c.lineTo(bx + 30, 40); c.moveTo(bx + 50, 20); c.lineTo(bx + 96, 34); c.stroke();
        for (let i = 0; i < 26; i++) { const fx = bx - 150 + r() * 290, fy = 4 + r() * 34, fr = 7 + r() * 9, a = r() * 6.28; c.fillStyle = r() < .3 ? '#3a2430' : '#0b0d22'; c.beginPath(); for (let q = 0; q < 5; q++) { const b = a + q * 1.257; if (q) c.lineTo(fx + Math.cos(b) * fr, fy + Math.sin(b) * fr * .7); else c.moveTo(fx + Math.cos(b) * fr, fy + Math.sin(b) * fr * .7); } c.closePath(); c.fill(); }
      }
      for (const px of [820, 1780]) {
        c.fillStyle = '#060818'; D.poly(c, [px - 9, H, px - 7, H - 34, px + 7, H - 36, px + 9, H]); c.fill(); c.fillStyle = '#1c2450'; c.fillRect(px - 7, H - 35, 14, 2.4);
        c.strokeStyle = '#060818'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(px + 6, H - 24); c.quadraticCurveTo(px + 70, H - 6, px + 150, H + 2); c.stroke();
      }
    } },
    plateforme(c, p, r, prof) {
      if (p.fine) return passerelle(c, p, r);
      const l = p.l, xs = [];
      if (p.deco) for (const o of p.deco) if (o[0] === 'lampadaire') xs.push(o[1]);
      // chaussée mouillée
      let g = c.createLinearGradient(0, 0, 0, 15); g.addColorStop(0, '#6a6aa0'); g.addColorStop(.2, '#46467a'); g.addColorStop(1, '#2c2b56'); c.fillStyle = g; c.fillRect(0, 0, l, 15);
      c.fillStyle = 'rgba(16,14,44,.3)'; for (let y = 3; y < 15; y += 4) for (let x = (y % 8) * 1.5; x < l; x += 12) c.fillRect(x, y, .7, 3.4);
      c.fillStyle = 'rgba(16,14,44,.22)'; for (let y = 3; y < 15; y += 4) c.fillRect(0, y - .4, l, .6);
      plus(c, () => { for (const lx of xs) { lueur(c, lx, 6, 70, '#ff9c54', .4, 9); } for (let i = 0, n = l / 110; i < n; i++) lueur(c, r() * l, 4 + r() * 9, 26 + r() * 30, '#8f96e0', .16, 3.4); });
      c.fillStyle = '#b3b0e2'; c.fillRect(0, 0, l, 1.1);
      // margelle de pierre
      c.fillStyle = '#75709e'; c.fillRect(0, 15, l, 5.4); c.fillStyle = '#a19cca'; c.fillRect(0, 15, l, 1); c.fillStyle = 'rgba(16,14,44,.45)'; c.fillRect(0, 19.6, l, .8);
      for (let x = (r() * 30) | 0; x < l; x += 38) { c.fillStyle = 'rgba(16,14,44,.4)'; c.fillRect(x, 15.6, .8, 4.4); }
      // mur de quai : grands blocs, ligne de mousse, anneaux, échelle
      g = c.createLinearGradient(0, 20, 0, 36); g.addColorStop(0, '#46426e'); g.addColorStop(1, '#2a2852'); c.fillStyle = g; c.fillRect(0, 20, l, 16);
      c.fillStyle = 'rgba(14,12,40,.42)'; c.fillRect(0, 27.4, l, .7); for (let x = 0, k = 0; x < l; x += 23, k++) { c.fillRect(x, 20.4, .7, 7); c.fillRect(x + 11, 28, .7, 6); }
      c.fillStyle = '#28504a'; c.fillRect(0, 32.4, l, 3.6); c.fillStyle = '#3a6c5c'; for (let x = 0; x < l; x += 5 + r() * 9) c.fillRect(x, 31.4 + r() * 1.4, 2 + r() * 4, 1.4);
      for (let x = 60 + r() * 60; x < l - 20; x += 150 + r() * 60) { c.strokeStyle = '#9a8f78'; c.lineWidth = 1.1; c.beginPath(); c.arc(x, 26.4, 2.4, 0, U.TAU); c.stroke(); c.fillStyle = '#1c1a3c'; c.fillRect(x - 1.4, 22.6, 2.8, 2); }
      if (l > 300 && r() < .6) { const ex = 120 + r() * (l - 240); c.fillStyle = '#16152f'; c.fillRect(ex, 16, 1.4, 20); c.fillRect(ex + 8, 16, 1.4, 20); for (let y = 19; y < 36; y += 3.6) c.fillRect(ex, y, 9, 1); }
      eau(c, r, 0, l, 36, prof, xs);
      // une péniche amarrée devant le quai : coque sombre, liston de couleur, timonerie éclairée, reflet
      if (l > 520 && r() < .45) {
        const L2 = 170 + r() * 90, bx = 60 + r() * (l - L2 - 120), col = U.choix(r, ['#b5553e', '#2f7d6c', '#c9a24a']);
        c.fillStyle = 'rgba(6,8,28,.5)'; c.fillRect(bx + 4, 40, L2 - 10, 9);
        c.fillStyle = '#15173a'; D.poly(c, [bx, 26, bx + L2 - 16, 26, bx + L2, 30, bx + L2 - 9, 41, bx + 7, 41, bx, 37]); c.fill();
        c.fillStyle = col; D.poly(c, [bx, 26, bx + L2 - 16, 26, bx + L2, 30, bx + L2 - 1.4, 31.6, bx + L2 - 16, 28, bx, 28]); c.fill();
        c.fillStyle = '#2a2e5c'; for (let k = 0; k < 3; k++) { const hx = bx + 46 + k * (L2 - 80) / 3, hw = (L2 - 80) / 3 - 5; D.poly(c, [hx, 26, hx + 3, 22, hx + hw - 3, 22, hx + hw, 26]); c.fill(); }
        c.fillStyle = '#23265a'; c.fillRect(bx + 10, 16.5, 28, 9.5); c.fillStyle = '#4a4f8c'; c.fillRect(bx + 8.5, 15.6, 31, 1.4);
        c.fillStyle = '#ffd9a0'; c.fillRect(bx + 13, 19, 6, 4); c.fillRect(bx + 21.5, 19, 6, 4); c.fillStyle = '#15173a'; c.fillRect(bx + 31, 19, 4, 7);
        c.strokeStyle = '#0c0d24'; c.lineWidth = .8; c.beginPath(); c.moveTo(bx + L2 - 20, 26); c.lineTo(bx + L2 + 14, 16); c.moveTo(bx + 4, 26); c.lineTo(bx - 14, 16); c.stroke();
        plus(c, () => { lueur(c, bx + 20, 21, 16, '#ffb060', .5); for (let y = 43; y < 70; y += 2.6) { c.fillStyle = U.alpha('#ffb868', .3 * (1 - (y - 43) / 27)); c.fillRect(bx + 13 + Math.sin(y) * 1.5, y, 14, 1.2); } });
      }
      // bornes de pierre le long du bord (elles battent la mesure de la vitesse) et chaîne
      c.strokeStyle = 'rgba(20,18,46,.8)'; c.lineWidth = .9; c.beginPath();
      for (let x = 14; x < l - 40; x += 62) { c.moveTo(x, -9); c.quadraticCurveTo(x + 31, -2, x + 62, -9); } c.stroke();
      for (let x = 14; x < l; x += 62) { c.fillStyle = '#211f42'; D.poly(c, [x - 3, 0, x - 2.2, -10, x, -12, x + 2.2, -10, x + 3, 0]); c.fill(); c.fillStyle = '#6c68a0'; c.fillRect(x - 2.2, -10, 1.1, 10); }
    },
    objets: {
      lampadaire(c, r, o) {
        plus(c, () => lueur(c, 0, -104, 46, '#ffa85a', .42));
        c.fillStyle = '#14132c'; c.fillRect(-1.3, -98, 2.6, 98); D.poly(c, [-3.6, 0, -2.6, -13, 2.6, -13, 3.6, 0]); c.fill(); c.fillRect(-2.2, -52, 4.4, 1.6);
        c.fillStyle = 'rgba(170,165,225,.6)'; c.fillRect(-1.3, -98, .8, 98);
        c.fillStyle = '#14132c'; c.fillRect(-4.4, -99.4, 8.8, 1.6); D.poly(c, [-4.2, -108.6, 0, -113, 4.2, -108.6]); c.fill();
        D.poly(c, [-4.4, -99.4, -3, -108.6, 3, -108.6, 4.4, -99.4]); c.fillStyle = '#ffe9b8'; c.fill();
        plus(c, () => lueur(c, 0, -104, 13, '#fff4d6', .95));
      },
      panneau(c, r, o) {
        c.fillStyle = '#14132c'; c.fillRect(-1, -46, 2, 46); c.fillStyle = o.couleur || '#2b4a9a'; D.rrect(c, -22, -62, 44, 17, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-22, -62, 44, 1);
        D.texte(c, o.texte || 'QUAI DE JEMMAPES', 0, -53.2, { taille: 5.2, graisse: 700, esp: .6, couleur: '#eef2ff' });
      }
    },
    // dans le repère monde, après les plateformes : l'eau des coupures du quai, le clapot, les halos des lampadaires
    vivant(c, t) {
      const C = Monde.cam, lv = Monde.largeurVue(), x0 = C.x - 30, x1 = C.x + lv + 30, S = Monde.SOL;
      for (const q of ETAT.trous) {
        if (q.x + q.l < x0 || q.x > x1) continue;
        // la passe : eau du fond plus claire, parois en biais, puis la même eau que devant le quai
        const noir = q.genre === 'pont';                    // sous le pont tournant, l'eau est noire : les projecteurs y dessinent leurs cercles
        c.fillStyle = noir ? '#141d48' : '#34498a'; c.fillRect(q.x - 1, S, q.l + 2, 36); c.fillStyle = noir ? '#2c3a74' : '#4a60a0'; c.fillRect(q.x - 1, S, q.l + 2, 1.4);
        c.fillStyle = noir ? '#0c1232' : '#22336c'; c.fillRect(q.x - 1, S + 36, q.l + 2, 130);
        c.fillStyle = noir ? 'rgba(12,18,50,.5)' : 'rgba(34,51,108,.5)'; c.fillRect(q.x - 1, S + 24, q.l + 2, 12);
        c.fillStyle = '#211f46'; D.poly(c, [q.x, S, q.x + 9, S + 3, q.x + 9, S + 30, q.x, S + 36]); c.fill(); D.poly(c, [q.x + q.l, S, q.x + q.l - 9, S + 3, q.x + q.l - 9, S + 30, q.x + q.l, S + 36]); c.fill();
        c.fillStyle = '#5b5788'; c.fillRect(q.x, S, 9, 1.2); c.fillRect(q.x + q.l - 9, S, 9, 1.2);
        c.fillStyle = 'rgba(190,210,255,.3)'; for (let i = 0; i < 5; i++) { const u = ((i * .37 + q.x * .013) % 1), w = (q.l - 30) * (.25 + .5 * ((i * .61) % 1)) * (.6 + .4 * Math.sin(t * 1.7 + i * 2 + q.x)); c.fillRect(q.x + q.l / 2 - w / 2 + Math.sin(t + i) * 4, S + 5 + u * 28, w, .9); }
        if (q.genre === 'ecluse') {
          // portes busquées en bois, passerelle de l'éclusier, fuites qui tombent
          c.fillStyle = '#2a2140'; c.fillRect(q.x + 9, S - 6, q.l - 18, 34); c.fillStyle = '#463456'; for (let x = q.x + 12; x < q.x + q.l - 12; x += 7) c.fillRect(x, S - 5, 1, 32);
          c.fillStyle = '#17142c'; c.fillRect(q.x + 4, S - 9, q.l - 8, 3.4); c.fillStyle = '#7d78a6'; c.fillRect(q.x + 4, S - 9, q.l - 8, .9);
          c.fillStyle = '#17142c'; for (let x = q.x + 8; x < q.x + q.l - 6; x += 12) c.fillRect(x, S - 20, 1, 11); c.fillRect(q.x + 6, S - 20.6, q.l - 12, 1.2);
          c.fillStyle = 'rgba(210,235,255,.5)';
          for (let i = 0; i < 4; i++) { const fx = q.x + 18 + i * (q.l - 36) / 3; for (let k = 0; k < 5; k++) { const u = ((t * 2.2 + k * .2 + i * .37) % 1); c.fillRect(fx + Math.sin(i * 7 + k) * 1.4, S + 2 + u * 30, 1.2, 4); } c.fillRect(fx - 4, S + 34, 8, 1.2); }
        }
      }
      // clapot : paillettes ancrées au monde, deux tons
      c.fillStyle = 'rgba(160,190,255,.26)';
      for (let k = Math.floor(x0 / 44), k1 = Math.floor(x1 / 44); k <= k1; k++) {
        const h = ((k * 2654435761) >>> 0) / 4294967296, h2 = ((k * 40503 + 977) % 997) / 997, a = Math.sin(t * (1.4 + h * 2) + h * 40);
        if (a > 0) c.fillRect(k * 44 + h * 30, S + 42 + h2 * 58, 6 + a * 16, 1);
        const b = Math.sin(t * (1.1 + h2 * 2) + h2 * 31); if (b > .2) c.fillRect(k * 44 + h2 * 36, S + 40 + h * 30, 4 + b * 9, .8);
      }
      // lampadaires du quai : halo vivant et reflet qui danse sur l'eau
      for (const p of Monde.plateformes) {
        if (!p.deco || p.fine || p.x + p.l < x0 - 60 || p.x > x1 + 60) continue;
        for (const o of p.deco) {
          if (o[0] !== 'lampadaire') continue; const lx = p.x + o[1]; if (lx < x0 - 60 || lx > x1 + 60) continue;
          const sc = .92 + .08 * Math.sin(t * 9 + lx);
          Lumiere.halo(lx, p.y - 104, 30 * sc, '#ffb460', .5); Lumiere.halo(lx + Math.sin(t * 2.3 + lx) * 2.4, p.y + 54, 9, '#ffb460', .34 * sc, 20);
        }
      }
    }
  });
})();
