'use strict';
// ───────── Décor « canal » : le canal Saint-Martin vu depuis l'eau, un soir de novembre après la pluie. ─────────
// On roule sur le quai de Jemmapes : chaussée mouillée, margelle, mur de quai, puis l'eau qui occupe tout le bas de l'écran
// (reflets des lampadaires, clapot). Derrière : platanes roux, réverbères, façades du faubourg, toits lointains.
// La mission range dans Decors.liste.canal.eau.trous les coupures du quai ({x, l, genre}) : le décor y peint l'eau
// (bassin, écluse avec ses portes de bois qui fuient, passe du pont tournant).
// Tour 3 — UN DÉCOR PAR SÉQUENCE. La mission range aussi dans `eau.zones` les bornes de ses séquences ({x0, x1, genre}) :
//   quai     : platanes roux, réverbères, colonne Morris (le décor d'origine) ;
//   ecluses  : passé un pont de pierre, peupliers bleu-vert, passerelles de fer en arc, maison d'éclusier, crémaillères ;
//   voute    : le canal passe sous la ville — voûte de pierre, lampes au sodium qui défilent, arcs doubleaux, puits de lumière ;
//   pont     : barrage de la Brigade — pylônes du pont, mâts de projecteurs, fourgons garés, gyrophares.
// Le quatrième plan (parallaxe 0,46) n'est donc plus un plan du moteur : trois tuiles peintes ici, posées par `entre[2]` et
// raccordées derrière une pile de pont (bord d'ancrage monde). `eau.dedans` (0…1, sous la voûte), `eau.v` (vitesse) et `eau.gaz`
// sont écrits par la mission à chaque pas.
(function () {
  const D = Dessin, ETAT = { trous: [], zones: [], dedans: 0, v: 430, gaz: 0, roulis: 0 };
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

  // ───────── les trois tuiles du quatrième plan (parallaxe 0,46 ; sol peint à 262) ─────────
  const PAR4 = .46, L4 = 1680;
  function peintQuai(c, r, l, h) {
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
  }
  // peuplier : fuseau de facettes bleu-vert (rien de roux : on a changé de bief)
  const VERTS = ['#1b3442', '#234a54', '#2d6064', '#3a7872', '#4c9080'];
  function peuplier(c, r, x, sol, ht, k) {
    c.fillStyle = '#16233a'; c.fillRect(x - 1.6 * k, sol - ht * .5, 3.2 * k, ht * .5 + 14);
    for (let i = 0; i < 11; i++) {
      const u = i / 10, y = sol - 26 - u * (ht - 30), w = (15 - 10 * Math.abs(u - .35)) * k * (.8 + r() * .4), dx = (r() - .5) * 7 * k, hh = (ht / 9) * (1 + r() * .5);
      c.fillStyle = VERTS[Math.min(4, (u * 3 + r() * 2.4) | 0)]; D.poly(c, [x + dx, y - hh, x + dx + w, y - hh * .3, x + dx + w * .5, y + hh * .5, x + dx - w * .6, y + hh * .4, x + dx - w, y - hh * .4]); c.fill();
    }
  }
  // passerelle de fer en arc, vue de biais : tablier, arc porteur, treillis, garde-corps, escaliers, globes
  function arche(c, x, sol, w, hh) {
    const n = 14, yt = u => sol - 20 - hh * 4 * u * (1 - u), yb = u => sol - 8 - hh * 3.1 * u * (1 - u);
    c.strokeStyle = '#1f514c'; c.lineWidth = 1.2; c.beginPath();
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; c.moveTo(x + w * u0, yb(u0)); c.lineTo(x + w * u1, yt(u1) + 5); c.moveTo(x + w * u0, yt(u0) + 5); c.lineTo(x + w * u1, yb(u1)); } c.stroke();
    c.strokeStyle = '#245a52'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; if (i) c.lineTo(x + w * u, yb(u)); else c.moveTo(x, yb(0)); } c.stroke();
    c.fillStyle = '#2c6e62'; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; if (i) c.lineTo(x + w * u, yt(u)); else c.moveTo(x, yt(0)); } for (let i = n; i >= 0; i--) { const u = i / n; c.lineTo(x + w * u, yt(u) + 5.4); } c.closePath(); c.fill();
    c.strokeStyle = '#86dcbc'; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; if (i) c.lineTo(x + w * u, yt(u)); else c.moveTo(x, yt(0)); } c.stroke();
    c.fillStyle = 'rgba(63,154,132,.8)'; for (let i = 0; i <= n * 4; i++) { const u = i / (n * 4); c.fillRect(x + w * u - .4, yt(u) - 11, .8, 11); }
    c.strokeStyle = '#3f9a84'; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n; if (i) c.lineTo(x + w * u, yt(u) - 11.6); else c.moveTo(x, yt(0) - 11.6); } c.stroke();
    for (const k of [0, 1]) {            // escaliers et culées
      const ex = x + w * k, d = k ? 1 : -1;
      c.fillStyle = '#17383a'; D.poly(c, [ex, sol - 20, ex + d * 34, sol + 4, ex + d * 34, sol + 14, ex - d * 6, sol + 14, ex - d * 6, sol - 20]); c.fill();
      c.fillStyle = '#3b8a78'; for (let q = 0; q < 5; q++) c.fillRect(ex + d * q * 6.6 - (k ? 0 : 6.6), sol - 20 + q * 4.6, 6.6, 1);
      c.fillStyle = '#15142e'; c.fillRect(ex - .9, sol - 60, 1.8, 40); c.fillStyle = '#eafff0'; D.poly(c, [ex - 3, sol - 60, ex - 2, sol - 67, ex + 2, sol - 67, ex + 3, sol - 60]); c.fill();
      plus(c, () => { lueur(c, ex, sol - 63, 40, '#9fffd0', .42); lueur(c, ex, sol - 63, 11, '#f0fff6', .9); });
    }
    c.fillStyle = '#15142e'; c.fillRect(x + w / 2 - .9, yt(.5) - 34, 1.8, 24); c.fillStyle = '#eafff0'; D.poly(c, [x + w / 2 - 3, yt(.5) - 34, x + w / 2 - 2, yt(.5) - 41, x + w / 2 + 2, yt(.5) - 41, x + w / 2 + 3, yt(.5) - 34]); c.fill();
    plus(c, () => { lueur(c, x + w / 2, yt(.5) - 37, 46, '#9fffd0', .42); lueur(c, x + w / 2, yt(.5) - 37, 11, '#f0fff6', .9); });
  }
  function peintEcluses(c, r, l, h) {
    const sol = 262;
    c.fillStyle = '#2b3f5c'; c.fillRect(0, sol - 10, l, 60); c.fillStyle = '#5f8ca6'; c.fillRect(0, sol - 10, l, 1.2);
    c.fillStyle = 'rgba(14,20,46,.4)'; for (let x = 0; x < l; x += 21) c.fillRect(x, sol - 9, .8, 9);
    for (let i = 0; i < 9; i++) peuplier(c, r, 60 + i * 190 + (r() - .5) * 60, sol - 8, 118 + r() * 46, .9 + r() * .3);
    // maison d'éclusier : pignon, toit d'ardoise, une fenêtre allumée
    { const x = 1210, y = sol - 10;
      c.fillStyle = '#3a4468'; c.fillRect(x, y - 44, 62, 44); c.fillStyle = '#56648e'; c.fillRect(x, y - 44, 2.4, 44);
      c.fillStyle = '#1e2644'; D.poly(c, [x - 5, y - 44, x + 31, y - 68, x + 67, y - 44]); c.fill(); c.fillStyle = '#44507c'; D.poly(c, [x - 5, y - 44, x + 31, y - 68, x + 33, y - 65, x, y - 44]); c.fill();
      c.fillStyle = '#1e2644'; c.fillRect(x + 44, y - 70, 7, 16); c.fillStyle = '#ffd9a0'; c.fillRect(x + 10, y - 32, 11, 14); c.fillStyle = '#17203c'; c.fillRect(x + 15, y - 32, 1, 14); c.fillRect(x + 36, y - 26, 12, 26);
      c.fillStyle = '#e8e2d6'; c.fillRect(x + 6, y - 42, 50, 6); D.texte(c, 'ÉCLUSE N° 5', x + 31, y - 38.8, { taille: 4.6, graisse: 700, esp: .8, couleur: '#1e2644' });
      plus(c, () => lueur(c, x + 15, y - 25, 34, '#ffb060', .5)); }
    arche(c, 120, sol - 8, 560, 34); arche(c, 800, sol - 8, 330, 26);
    // crémaillères des vannes : montants, volant, tige
    for (const x of [86, 742, 1160, 1480, 1540]) {
      c.fillStyle = '#17203c'; c.fillRect(x - 1.2, sol - 46, 2.4, 38); c.fillRect(x - 7, sol - 12, 14, 4); c.fillStyle = '#3f9a84'; c.fillRect(x - 1.2, sol - 46, .8, 38);
      c.strokeStyle = '#2c6e62'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, sol - 48, 6, 0, U.TAU); c.moveTo(x - 6, sol - 48); c.lineTo(x + 6, sol - 48); c.moveTo(x, sol - 54); c.lineTo(x, sol - 42); c.stroke();
    }
    // balanciers des portes (grandes poutres blanches)
    for (const x of [400, 1010]) { c.fillStyle = '#c9d2dc'; D.poly(c, [x, sol - 22, x + 96, sol - 27, x + 96, sol - 22.4, x, sol - 16]); c.fill(); c.fillStyle = '#7e8aa2'; D.poly(c, [x, sol - 18, x + 96, sol - 24, x + 96, sol - 22.4, x, sol - 16]); c.fill(); c.fillStyle = '#17203c'; c.fillRect(x + 70, sol - 22, 3, 14); }
    brume(c, l, 200, 300, '#2f6a6c', .3, h);
  }
  // barrage de la Brigade : hangars, pylônes du pont, mâts de projecteurs, fourgons garés (leurs gyrophares battent dans `anime`)
  const GYRO = [];
  function peintPont(c, r, l, h) {
    const sol = 262; GYRO.length = 0;
    // hangars en dents de scie : ils masquent le bas des façades
    c.fillStyle = '#23223f'; c.beginPath(); c.moveTo(0, sol);
    for (let x = 0; x < l; x += 70) { c.lineTo(x, sol - 62); c.lineTo(x + 52, sol - 84); c.lineTo(x + 52, sol - 62); c.lineTo(x + 70, sol - 62); } c.lineTo(l, sol); c.closePath(); c.fill();
    c.fillStyle = '#3a3966'; for (let x = 0; x < l; x += 70) { D.poly(c, [x, sol - 62, x + 52, sol - 84, x + 52, sol - 81.6, x + 6, sol - 62]); c.fill(); }
    c.fillStyle = 'rgba(190,210,255,.5)'; for (let x = 0; x < l; x += 70) if (r() < .45) c.fillRect(x + 12 + r() * 20, sol - 52, 14, 5);
    c.fillStyle = '#2a2a4c'; c.fillRect(0, sol - 10, l, 60); c.fillStyle = '#57578a'; c.fillRect(0, sol - 10, l, 1.2);
    // pylônes du pont (treillis, contrepoids, feu rouge)
    for (const x of [300, 1140]) {
      c.strokeStyle = '#1b1a36'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 13, sol - 8); c.lineTo(x - 7, sol - 176); c.moveTo(x + 13, sol - 8); c.lineTo(x + 7, sol - 176); c.stroke();
      c.lineWidth = 1.1; c.beginPath(); for (let k = 0; k < 9; k++) { const y0 = sol - 8 - k * 18.6, y1 = y0 - 18.6, w0 = 13 - k * .66, w1 = 13 - (k + 1) * .66; c.moveTo(x - w0, y0); c.lineTo(x + w1, y1); c.moveTo(x + w0, y0); c.lineTo(x - w1, y1); c.moveTo(x - w1, y1); c.lineTo(x + w1, y1); } c.stroke();
      c.fillStyle = '#1b1a36'; c.fillRect(x - 12, sol - 184, 24, 9); c.fillRect(x + 12, sol - 182, 66, 3); c.fillRect(x + 62, sol - 180, 16, 26); c.fillStyle = '#45446e'; c.fillRect(x + 62, sol - 180, 2, 26); c.fillRect(x - 12, sol - 184, 24, 1.2);
      c.strokeStyle = 'rgba(27,26,54,.9)'; c.lineWidth = .9; c.beginPath(); c.moveTo(x - 8, sol - 180); c.lineTo(x - 150, sol - 12); c.moveTo(x - 4, sol - 180); c.lineTo(x - 96, sol - 12); c.stroke();
      c.fillStyle = '#ff5040'; c.fillRect(x - 1.6, sol - 189, 3.2, 3.2); plus(c, () => lueur(c, x, sol - 187.4, 16, '#ff3a2b', .8));
    }
    // mâts de projecteurs
    for (const x of [90, 560, 880, 1420]) {
      c.fillStyle = '#17162e'; c.fillRect(x - 1.2, sol - 132, 2.4, 124); c.fillRect(x - 13, sol - 137, 26, 5);
      c.fillStyle = '#eef4ff'; for (let k = 0; k < 3; k++) c.fillRect(x - 11 + k * 8, sol - 136, 6, 3);
      plus(c, () => { lueur(c, x, sol - 134, 70, '#bfd0ff', .4); lueur(c, x, sol - 134, 20, '#ffffff', .9); c.fillStyle = 'rgba(190,208,255,.07)'; D.poly(c, [x - 11, sol - 133, x + 11, sol - 133, x + 70, sol - 8, x - 70, sol - 8]); c.fill(); });
    }
    // fourgons garés, blocs, barrières
    for (const x of [170, 420, 700, 1000, 1290, 1540]) {
      c.fillStyle = '#1c1b30'; D.poly(c, [x, sol - 10, x, sol - 40, x + 4, sol - 44, x + 44, sol - 44, x + 48, sol - 40, x + 60, sol - 30, x + 64, sol - 26, x + 64, sol - 10]); c.fill();
      c.fillStyle = '#33324e'; D.poly(c, [x, sol - 40, x + 4, sol - 44, x + 44, sol - 44, x + 48, sol - 40, x + 46, sol - 38, x + 2, sol - 38]); c.fill();
      c.fillStyle = '#ff5a36'; D.poly(c, [x + 50, sol - 37, x + 58, sol - 30, x + 58, sol - 28.4, x + 49, sol - 35.4]); c.fill(); c.fillStyle = '#b8842b'; c.fillRect(x, sol - 22, 48, 1.4);
      c.fillStyle = '#0d0c18'; c.beginPath(); c.arc(x + 13, sol - 10, 6, 0, U.TAU); c.arc(x + 50, sol - 10, 6, 0, U.TAU); c.fill();
      GYRO.push(x + 40, sol - 46);
    }
    for (let x = 30; x < l; x += 118) { c.fillStyle = '#d8d2c4'; c.fillRect(x, sol - 19, 34, 7); c.fillStyle = '#ff5a36'; for (let k = 0; k < 4; k++) D.poly(c, [x + k * 9, sol - 12, x + 4 + k * 9, sol - 19, x + 8 + k * 9, sol - 19, x + 4 + k * 9, sol - 12]), c.fill(); c.fillStyle = '#17162e'; c.fillRect(x + 2, sol - 12, 1.6, 4); c.fillRect(x + 30, sol - 12, 1.6, 4); }
    brume(c, l, 190, 300, '#2a2f6a', .34, h);
  }
  // voûte : une travée de 320 (mur de pierre, pilastre, câbles, lampe au sodium et sa flaque de lumière sur le mur). Parallaxe 0,8.
  const PARV = .8, LV = 320;
  function peintVoute(c, r, l, h) {
    const g = c.createLinearGradient(0, 0, 0, 268); g.addColorStop(0, '#0b1624'); g.addColorStop(.3, '#1a3642'); g.addColorStop(.62, '#2a505a'); g.addColorStop(.9, '#2c5560'); g.addColorStop(1, '#213f4a'); c.fillStyle = g; c.fillRect(0, -2, l, h + 4);
    // assises de pierre, joints décalés
    c.fillStyle = 'rgba(8,16,28,.3)'; for (let y = 50, k = 0; y < 262; y += 15, k++) { c.fillRect(0, y, l, .9); for (let x = (k % 2) * 20; x < l; x += 40) c.fillRect(x, y, .9, 15); }
    c.fillStyle = 'rgba(150,210,220,.06)'; for (let i = 0; i < 16; i++) c.fillRect(r() * l, 50 + ((r() * 14) | 0) * 15 + 1, 38, 13);
    // traînées d'humidité
    for (let i = 0; i < 6; i++) { const x = 30 + r() * (l - 60), y = 40 + r() * 60; c.fillStyle = 'rgba(8,16,28,.18)'; D.poly(c, [x, y, x + 5 + r() * 6, y, x + 3, y + 70 + r() * 90, x + 1, y + 70 + r() * 90]); c.fill(); }
    // naissance de la voûte : bandeau, puis l'ombre qui monte
    c.fillStyle = '#3a6670'; c.fillRect(0, 44, l, 5); c.fillStyle = '#5c929a'; c.fillRect(0, 44, l, 1.1); c.fillStyle = 'rgba(6,12,22,.5)'; c.fillRect(0, 49, l, 2.4);
    c.fillStyle = 'rgba(6,12,22,.4)'; c.fillRect(0, -2, l, 22);
    // câbles (ils filent d'une travée à l'autre) et colliers
    for (const [y, e, col] of [[122, 2.2, '#0e1a26'], [127, 1.4, '#13232e'], [146, 3, '#0e1a26']]) { c.fillStyle = col; c.fillRect(0, y, l, e); c.fillStyle = 'rgba(140,200,210,.2)'; c.fillRect(0, y, l, .6); }
    c.fillStyle = '#44747c'; for (let x = 40; x < l; x += 80) { c.fillRect(x, 120, 2, 10); c.fillRect(x, 144.6, 2, 6); }
    // pilastre (arc doubleau) au bord de la travée
    c.fillStyle = '#1a3440'; c.fillRect(0, -2, 20, h + 4); c.fillStyle = '#4a808a'; c.fillRect(0, -2, 2.4, h + 4); c.fillStyle = 'rgba(6,12,22,.45)'; c.fillRect(20, -2, 4, h + 4);
    c.fillStyle = '#2c5560'; for (let y = 60; y < 262; y += 30) c.fillRect(2.4, y, 17.6, 1);
    // lampe au sodium : potence, cage, flaque sur le mur
    const lx = 170, ly = 92;
    plus(c, () => { lueur(c, lx, ly + 16, 150, '#ff9a40', .34, 110); lueur(c, lx, ly + 6, 58, '#ffc070', .5); c.fillStyle = 'rgba(255,170,90,.06)'; D.poly(c, [lx - 9, ly + 6, lx + 9, ly + 6, lx + 96, 262, lx - 96, 262]); c.fill(); });
    c.fillStyle = '#0e1a26'; c.fillRect(lx - 1.2, 49, 2.4, ly - 51); c.fillRect(lx - 10, ly - 3, 20, 3); D.poly(c, [lx - 9, ly, lx + 9, ly, lx + 6, ly + 8, lx - 6, ly + 8]); c.fillStyle = '#ffe9b8'; c.fill();
    plus(c, () => lueur(c, lx, ly + 4, 15, '#fff4d6', .95));
    // plaque de repère
    c.fillStyle = '#d8e6e2'; c.fillRect(250, 160, 26, 11); c.fillStyle = '#1a3440'; c.fillRect(250, 160, 26, 1); D.texte(c, 'PK ' + (2 + ((r() * 7) | 0)) + ',' + ((r() * 9) | 0), 263, 165.8, { taille: 5.6, graisse: 800, esp: .6, couleur: '#1a3440' });
    // pied du mur : banquette sombre
    c.fillStyle = '#1b3640'; c.fillRect(0, 244, l, h); c.fillStyle = '#44747c'; c.fillRect(0, 244, l, 1.1); c.fillStyle = 'rgba(6,12,22,.35)'; c.fillRect(0, 252, l, h);
  }
  const T4 = { ref: null, quai: null, ecluses: null, pont: null, voute: null };
  function tuiles() {
    const P0 = Decors.plans[0]; if (T4.ref === P0 && T4.quai) return T4;       // le moteur a refait ses tampons (écran redimensionné) : on refait les nôtres
    T4.ref = P0; const H = Ecran.H, f = (l, peint, g, k) => { const t = Ecran.tampon(l, H + 40, k); peint(t.c, U.hasard(g), l, H + 40); return t; };
    T4.quai = f(L4, peintQuai, 151, .85); T4.ecluses = f(L4, peintEcluses, 163, .85); T4.pont = f(L4, peintPont, 177, .85); T4.voute = f(LV, peintVoute, 191, .8);
    return T4;
  }
  function bande(c, t, l, par, L, H) { let x = -(((Monde.cam.x * par * Ecran.ZM) % l) + l) % l; const y = Decors.decalY(par); for (; x < L; x += l) c.drawImage(t.cv, x, y, l, H + 40); }
  function bandeEntre(c, t, l, par, L, H, a, b) {        // la tuile, seulement entre les abscisses écran a et b
    a = Math.max(0, a); b = Math.min(L, b); if (b <= a) return;
    if (a <= 0 && b >= L) return bande(c, t, l, par, L, H);
    c.save(); c.beginPath(); c.rect(a, -80, b - a, H + 200); c.clip(); bande(c, t, l, par, L, H); c.restore();
  }
  // bornes du décor en abscisses écran : B = pont de pierre (quai | écluses), V0 et V1 = bouches de la voûte
  const BORD = { b: -1e9, v0: 1e9, v1: 1e9, ok: false };
  function bornes() {
    const Z = ETAT.zones, cx = Monde.cam.x, k = Ecran.ZM; BORD.ok = Z.length >= 4;
    if (!BORD.ok) { BORD.b = 1e9; BORD.v0 = 1e9; BORD.v1 = 1e9; return BORD; }
    BORD.b = (Z[1].x0 + 60 - cx) * k; BORD.v0 = (Z[2].x0 + 150 - cx) * k; BORD.v1 = (Z[2].x1 - 150 - cx) * k; return BORD;
  }
  // tache de lumière additive : une image par couleur, peinte une fois (aucun dégradé par image)
  const TACHES = {};
  function tache(c, x, y, r, col, a, ry) {
    let t = TACHES[col]; if (!t) { t = TACHES[col] = document.createElement('canvas'); t.width = t.height = 64; lueur(t.getContext('2d'), 32, 32, 32, col, 1); }
    const ga = c.globalAlpha, op = c.globalCompositeOperation; c.globalAlpha = ga * a; c.globalCompositeOperation = 'lighter'; c.drawImage(t, x - r, y - (ry || r), 2 * r, 2 * (ry || r)); c.globalAlpha = ga; c.globalCompositeOperation = op;
  }
  // bouche de la voûte : parement de pierre, claveaux, corniche. cote = +1 : la voûte est à droite de sx (entrée) ; −1 : à gauche (sortie)
  function bouche(c, sx, cote, H) {
    const x0 = cote > 0 ? sx - 96 : sx, l = 96;
    c.fillStyle = '#2b2952'; c.fillRect(x0, -80, l, H + 80); c.fillStyle = '#4a467c'; c.fillRect(cote > 0 ? x0 : x0 + l - 3, -80, 3, H + 80);
    c.fillStyle = 'rgba(10,8,34,.4)'; for (let y = 20; y < 262; y += 19) c.fillRect(x0, y, l, 1); c.fillStyle = 'rgba(10,8,34,.3)'; for (let y = 20, k = 0; y < 262; y += 19, k++) c.fillRect(x0 + 22 + (k % 2) * 30, y, 1, 19);
    c.fillStyle = '#5d588a'; for (let y = -8, k = 0; y < 262; y += 19, k++) { const w = k % 2 ? 20 : 30; c.fillRect(cote > 0 ? sx - w : sx, y + 1, w, 17); }       // claveaux en harpe
    c.fillStyle = '#7a76a8'; for (let y = -8, k = 0; y < 262; y += 19, k++) { const w = k % 2 ? 20 : 30; c.fillRect(cote > 0 ? sx - w : sx, y + 1, w, 1.2); }
    c.fillStyle = '#0a1420'; c.fillRect(cote > 0 ? sx - 1 : sx - 5, -80, 6, H + 80);
    c.fillStyle = '#1c2a44'; c.fillRect(x0 + 30, 96, 40, 17); c.fillStyle = '#eef2ff'; c.fillRect(x0 + 30, 96, 40, 1); D.texte(c, 'VOÛTE', x0 + 50, 102, O_V1); D.texte(c, 'DU TEMPLE', x0 + 50, 108.6, O_V2);
  }
  const O_V1 = { taille: 6, graisse: 800, esp: 1, couleur: '#eef2ff' }, O_V2 = { taille: 4.6, graisse: 700, esp: .6, couleur: '#bfd0ff' };
  // pont de pierre (une pile, deux arches) : il cache le raccord entre deux tuiles — et il passe au-dessus de nos têtes
  function pontPierre(c, sx, H) {
    c.fillStyle = '#25234a'; c.beginPath(); c.moveTo(sx - 520, 58); c.lineTo(sx + 520, 58); c.lineTo(sx + 520, 96);
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = sx + 484 - u * 448, y = 96 + 24 * (1 - Math.sin(u * U.PI)) + (u > .96 ? 40 : 0); c.lineTo(x, Math.min(y, 124)); }
    c.lineTo(sx + 36, 300); c.lineTo(sx - 36, 300);
    for (let i = 0; i <= 12; i++) { const u = i / 12, x = sx - 36 - u * 448, y = 96 + 24 * (1 - Math.sin(u * U.PI)); c.lineTo(x, Math.min(y, 124)); }
    c.lineTo(sx - 520, 96); c.closePath(); c.fill();
    c.fillStyle = '#5d588a'; c.fillRect(sx - 520, 58, 1040, 1.4); c.fillStyle = '#3a376a'; c.fillRect(sx - 520, 70, 1040, 2.4); c.fillRect(sx - 36, 120, 5, 180);
    c.fillStyle = 'rgba(10,8,34,.45)'; c.fillRect(sx + 22, 120, 14, 180);
    c.fillStyle = '#25234a'; for (let x = sx - 510; x < sx + 510; x += 13) c.fillRect(x, 46, 2.6, 12); c.fillStyle = '#4a467c'; c.fillRect(sx - 520, 44, 1040, 2.4);
    c.fillStyle = 'rgba(10,8,34,.35)'; for (let y = 140; y < 262; y += 22) c.fillRect(sx - 31, y, 53, 1);
    for (const d of [-260, 260]) { c.fillStyle = '#14132c'; c.fillRect(sx + d - 1, 20, 2, 26); D.poly(c, [sx + d - 4, 20, sx + d - 3, 12, sx + d + 3, 12, sx + d + 4, 20]); c.fillStyle = '#ffe9b8'; c.fill(); tache(c, sx + d, 16, 44, '#ffb060', .6); tache(c, sx + d, 16, 12, '#fff4d6', .9); }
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
      } }
    ],
    // le quatrième plan : une tuile par séquence, raccordées au pont de pierre et aux bouches de la voûte
    entre: [null, null, function (c, t, dec, L, H) {
      const T = tuiles(), B = bornes();
      if (!B.ok) return bande(c, T.quai, L4, PAR4, L, H);
      bandeEntre(c, T.quai, L4, PAR4, L, H, -1e9, B.b);
      if (B.b < L && B.v0 > 0) { const a = Math.max(0, B.b), b = Math.min(L, B.v0); c.fillStyle = 'rgba(18,66,84,.26)'; c.fillRect(a, -80, b - a, 350); bandeEntre(c, T.ecluses, L4, PAR4, L, H, B.b, B.v0); }
      if (B.v1 < L) { const a = Math.max(0, B.v1); c.fillStyle = 'rgba(12,14,50,.5)'; c.fillRect(a, -80, L - a, 350); bandeEntre(c, T.pont, L4, PAR4, L, H, B.v1, 1e9); }
    }],
    // espace écran, derrière le plan de jeu : feuilles emportées, gyrophares du barrage, pont de pierre, voûte et ses lampes qui défilent
    anime(c, t, camX, L, H) {
      const B = bornes(), T = tuiles(), K = Ecran.ZM, d = ETAT.dedans || 0;
      if (B.ok && B.v1 < L) {                    // gyrophares des fourgons garés (mêmes abscisses que la tuile du barrage)
        const x0 = -(((camX * PAR4 * K) % L4) + L4) % L4, y0 = Decors.decalY(PAR4), a = Math.max(0, B.v1);
        for (let x = x0; x < L; x += L4) for (let i = 0; i < GYRO.length; i += 2) { const gx = x + GYRO[i]; if (gx < a - 20 || gx > L + 20) continue; const on = Math.sin(t * 11 + i * 1.7) > 0; c.fillStyle = on ? '#ff5040' : '#3a66ff'; c.fillRect(gx - 4, y0 + GYRO[i + 1], 8, 2.6); tache(c, gx + (on ? -2 : 2), y0 + GYRO[i + 1], 26, on ? '#ff3a2b' : '#4a7cff', .7); }
      }
      if (B.ok && B.b > -540 && B.b < L + 540) pontPierre(c, B.b, H);
      if (B.ok && B.v0 < L && B.v1 > 0) {
        const a = Math.max(0, B.v0), b = Math.min(L, B.v1), off = camX * PARV * K;
        c.save(); c.beginPath(); c.rect(a, -80, b - a, H + 200); c.clip();
        bande(c, T.voute, LV, PARV, L, H);
        // puits de lumière : un jour bleu tombe de la ville, toutes les cinq travées
        for (let x = -(((off % 1600) + 1600) % 1600) + 900; x < L + 260; x += 1600) { c.save(); c.globalCompositeOperation = 'lighter'; Decors.faisceau(c, x, -30, 1.92, 330, .11, '#a8c8ff', .34); c.restore(); tache(c, x - 104, 252, 76, '#a8c8ff', .34, 13); c.fillStyle = '#060c16'; c.fillRect(x - 26, -40, 52, 16); }
        // les lampes défilent : chaque fois que l'une passe à la hauteur du héros, toute la voûte prend un coup de sodium
        { let dx = ((L * .3 + off - 170) % LV + LV) % LV; if (dx > LV / 2) dx -= LV; const f = Math.max(0, 1 - Math.abs(dx) / 80); if (f > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,150,70,' + (.085 * f).toFixed(3) + ')'; c.fillRect(a, -80, b - a, 350); c.globalCompositeOperation = 'source-over'; } }
        // arcs doubleaux du premier rang : en haut seulement (la bande où l'on roule reste calme), couchés et étirés par la vitesse
        { const off2 = camX * 1.35 * K, w = 26 + (ETAT.v || 0) * .07, e = 20 + (ETAT.v || 0) * .05;
          for (let x = -(((off2 % 700) + 700) % 700) - 60; x < L + 80; x += 700) { c.fillStyle = '#081019'; D.poly(c, [x + e, -80, x + e + w, -80, x + w, 92, x, 92]); c.fill(); c.fillStyle = 'rgba(90,150,160,.5)'; D.poly(c, [x + e, -80, x + e + 2.4, -80, x + 2.4, 92, x, 92]); c.fill(); c.fillStyle = 'rgba(8,16,25,.3)'; D.poly(c, [x + e + w, -80, x + e + w * 1.9, -80, x + w * 1.9, 92, x + w, 92]); c.fill(); } }
        c.restore();
        if (B.v0 > -110 && B.v0 < L + 110) bouche(c, B.v0, 1, H);
        if (B.v1 > -110 && B.v1 < L + 110) bouche(c, B.v1, -1, H);
      }
      if (d >= 1) return;
      c.save();
      for (let i = 0; i < 14; i++) {
        const s = (i * 0.6180339) % 1, v = .6 + s * .8;
        let x = (s * 1900 + i * 131 - camX * 1.15 * v - t * 70 * v) % (L + 80); if (x < 0) x += L + 80; x -= 40;
        const y = ((s * 977 + t * (26 + 30 * s)) % 250) + 8 + Math.sin(t * 2 + i) * 6, a = t * (3 + s * 4) + i;
        c.fillStyle = i % 3 ? '#c8843c' : '#8a4a34'; c.globalAlpha = .75 * (1 - d);
        const ca = Math.cos(a) * (2.4 + s * 2), sa = Math.sin(a) * (2.4 + s * 2);
        c.beginPath(); c.moveTo(x - ca, y - sa); c.lineTo(x + sa * .5, y - ca * .5); c.lineTo(x + ca, y + sa); c.lineTo(x - sa * .5, y + ca * .5); c.closePath(); c.fill();
      }
      c.restore();
    },
    avant: { parallaxe: 1.7, largeur: 2100, peint(c, r, l, H) {
      // tout en bas seulement (le haut est à l'ATH, le milieu au jeu) : bornes d'amarrage et chaînes, ÉTIRÉES en traînées par la vitesse
      for (const px of [300, 1050, 1640]) {
        const w = 120 + r() * 70, g = c.createLinearGradient(px - w, 0, px + w * .4, 0); g.addColorStop(0, 'rgba(6,8,24,0)'); g.addColorStop(.7, 'rgba(6,8,24,.82)'); g.addColorStop(1, 'rgba(6,8,24,0)');
        c.fillStyle = g; D.poly(c, [px - w, H, px - w + 10, H - 30, px + w * .4, H - 34, px + w * .4, H]); c.fill();
        const g2 = c.createLinearGradient(px - w, 0, px + w * .4, 0); g2.addColorStop(0, 'rgba(60,80,150,0)'); g2.addColorStop(.7, 'rgba(60,80,150,.5)'); g2.addColorStop(1, 'rgba(60,80,150,0)'); c.fillStyle = g2; c.fillRect(px - w, H - 33, w * 1.4, 1.6);
      }
      c.strokeStyle = 'rgba(6,8,24,.6)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, H - 12); for (let x = 0; x < l; x += 350) c.quadraticCurveTo(x + 175, H - 2, x + 350, H - 12); c.stroke();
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
      // le bord du quai change avec la séquence (p.style) — toujours un motif régulier : il bat la mesure de la vitesse
      if (p.style === 'ecluses') {            // garde-corps de fer vert
        c.fillStyle = 'rgba(52,128,112,.8)'; for (let x = 4; x < l; x += 7.75) c.fillRect(x, -11, .8, 11); c.fillStyle = '#3f9a84'; c.fillRect(0, -12.4, l, 1.4); c.fillRect(0, -6, l, .8);
        for (let x = 14; x < l; x += 62) { c.fillStyle = '#1d4a44'; c.fillRect(x - 1.3, -15, 2.6, 15); c.fillStyle = '#86dcbc'; c.fillRect(x - 1.7, -16.4, 3.4, 1.6); }
      } else if (p.style === 'voute') {       // sous la voûte : chaussée bleuie, ligne de rive, catadioptres
        c.fillStyle = 'rgba(14,52,64,.42)'; c.fillRect(0, 0, l, 36); c.fillStyle = '#d2ae4c'; c.fillRect(0, 12.4, l, 1.2);
        for (let x = 14; x < l; x += 31) { c.fillStyle = '#16303a'; c.fillRect(x - 1, -5, 2, 5); c.fillStyle = (x / 31 | 0) % 2 ? '#bff8ff' : '#ffb060'; c.fillRect(x - 1.4, -7.4, 2.8, 2.6); }
        plus(c, () => { for (let x = 14; x < l; x += 31) lueur(c, x, -6, 7, (x / 31 | 0) % 2 ? '#7fe8ff' : '#ff9a40', .5); });
      } else if (p.style === 'pont') {        // barrage : bordure rayée, balises
        for (let x = 0; x < l; x += 15.5) { c.fillStyle = (x / 15.5 | 0) % 2 ? '#d8d2c4' : '#c0392b'; c.fillRect(x, 15, 15.5, 2.2); }
        for (let x = 14; x < l; x += 62) { c.fillStyle = '#c0392b'; D.poly(c, [x - 3.4, 0, x - 1.6, -13, x + 1.6, -13, x + 3.4, 0]); c.fill(); c.fillStyle = '#eee8dc'; c.fillRect(x - 2.3, -9, 4.6, 2.6); c.fillRect(x - 2.9, -4.6, 5.8, 1.8); }
      } else {                                // quai : bornes de pierre et chaîne
        c.strokeStyle = 'rgba(20,18,46,.8)'; c.lineWidth = .9; c.beginPath();
        for (let x = 14; x < l - 40; x += 62) { c.moveTo(x, -9); c.quadraticCurveTo(x + 31, -2, x + 62, -9); } c.stroke();
        for (let x = 14; x < l; x += 62) { c.fillStyle = '#211f42'; D.poly(c, [x - 3, 0, x - 2.2, -10, x, -12, x + 2.2, -10, x + 3, 0]); c.fill(); c.fillStyle = '#6c68a0'; c.fillRect(x - 2.2, -10, 1.1, 10); }
      }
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
