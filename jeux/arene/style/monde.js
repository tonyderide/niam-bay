'use strict';
/* Décor de rue vu de dessus (caméra plongeante à la Hades) : façade en haut, pavés, ombres portées.
   Valeurs moyennes, peu de contraste ; rien de petit et rond dans l'aire de jeu. */
const MONDE = {
  jour: { pave: ['#c7a274', '#bf986a', '#cfab7e', '#b88f63', '#c4a070'], joint: '#93765a', bois: '#5a3424', bois2: '#7a4a30', enduit: '#e6cfa4', toit: '#4a4058', toit2: '#6a5e78', noren: '#3a4a7a', noren2: '#efe4cc', ombre: 'rgba(70,30,50,.30)', lumiere: 'rgba(255,230,160,.16)', ink: '#2a1a18' },
  ombre: { pave: ['#4a1a22', '#521e26', '#43161e', '#5a2228', '#4e1c24'], joint: '#2c0c12', bois: '#1a080c', bois2: '#2e0e14', enduit: '#7a3a40', toit: '#140608', toit2: '#2a0c10', noren: '#5a1018', noren2: '#8a4a4a', ombre: 'rgba(0,0,0,.38)', lumiere: 'rgba(255,60,30,.10)', ink: '#0a0204' },
};
function rue(c, x, y, w, h, st, sd = 3, opt = {}) {
  const M = MONDE[st]; seed(sd);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  const top = opt.facade === false ? 0 : Math.min(96, h * .26); // hauteur de la façade
  // --- pavés
  c.fillStyle = M.joint; c.fillRect(x, y, w, h);
  let rh = 34;
  for (let r = 0, yy = y + top - 4; yy < y + h + rh; r++, yy += rh) {
    rh = rr(30, 42); let xx = x - rr(0, 60);
    while (xx < x + w + 10) {
      const sw = rr(48, 86); const j = () => rr(-2.5, 2.5);
      const p = [[xx + 2 + j(), yy + 2 + j(), 1], [xx + sw - 2 + j(), yy + 2 + j(), 1], [xx + sw - 2 + j(), yy + rh - 2 + j(), 1], [xx + 2 + j(), yy + rh - 2 + j(), 1]];
      const base = M.pave[Math.floor(rnd() * M.pave.length)];
      trace(c, p); c.fillStyle = css(base); c.fill();
      c.save(); trace(c, p); c.clip();
      c.fillStyle = css(mix(base, st == 'jour' ? '#fff0d0' : '#a04040', .14)); trace(c, off(p, -2, -2)); c.fill();
      c.fillStyle = css(base); trace(c, off(p, .5, .5)); c.fill();
      grain(c, xx, yy, sw, rh, 4, [mix(base, '#000', .1), mix(base, '#fff', .08)], .3, 12);
      if (rnd() < .25) { c.globalAlpha = .5; brush(c, [[xx + rr(5, sw - 5), yy + 3], [xx + rr(5, sw - 5), yy + rh / 2], [xx + rr(5, sw - 5), yy + rh - 3]], 1.2, css(mix(base, '#000', .3))); c.globalAlpha = 1 }
      if (st == 'ombre' && rnd() < .5) { c.globalAlpha = .55; brush(c, [[xx + rr(0, sw), yy], [xx + rr(0, sw), yy + rh / 2], [xx + rr(0, sw), yy + rh]], rr(1.2, 2.4), '#200408'); c.globalAlpha = 1 }
      c.restore();
      xx += sw;
    }
  }
  if (st == 'ombre') { // veines de chair qui courent sur le sol, et sillons sombres
    for (let i = 0; i < 9; i++) { const px = x + rnd() * w, py = y + top + rnd() * (h - top); c.globalAlpha = .55; brush(c, [[px, py], [px + rr(-60, 60), py + rr(-30, 30)], [px + rr(-120, 120), py + rr(-50, 50)]], rr(3, 6), '#2a0610'); c.globalAlpha = .35; brush(c, [[px + 2, py - 1], [px + rr(-60, 60), py + rr(-30, 30)]], 1.5, '#9a3a3a'); c.globalAlpha = 1 }
  } else { // feuilles mortes en traînées (formes allongées, jamais rondes)
    for (let i = 0; i < 18; i++) { const px = x + rnd() * w, py = y + top + rnd() * (h - top); c.save(); c.translate(px, py); c.rotate(rr(0, 3)); c.fillStyle = css(rnd() < .5 ? '#b0603a' : '#c88a3a', .55); trace(c, [[-5, 0, 1], [0, -2], [5, 0, 1], [0, 2]]); c.fill(); c.restore() }
  }
  // --- façade (mur vu de face, en haut)
  if (opt.facade !== false) {
    const fy = y, fh = top;
    c.fillStyle = M.enduit; c.fillRect(x, fy, w, fh);
    grain(c, x, fy, w, fh, 40, [mix(M.enduit, '#000', .12), mix(M.enduit, '#fff', .15)], .3, 20);
    let px = x - 20;
    while (px < x + w) {
      const bw = rr(110, 160);
      // poteaux
      c.fillStyle = M.bois; c.fillRect(px, fy + 18, 10, fh - 18);
      // claire-voie (kōshi) ou rideau (noren)
      if (rnd() < .5) {
        c.fillStyle = M.bois2; c.fillRect(px + 18, fy + 30, bw - 36, fh - 34);
        c.fillStyle = M.bois; for (let k = px + 22; k < px + bw - 20; k += 7) c.fillRect(k, fy + 30, 3, fh - 34);
        if (st == 'ombre') { c.fillStyle = '#c8a890'; for (let k = px + 22; k < px + bw - 20; k += 14) { trace(c, [[k, fy + 30, 1], [k + 5, fy + 30, 1], [k + 2.5, fy + 44, 1]]); c.fill() } } // dents
      } else {
        const nx = px + 22, nw = bw - 44;
        c.fillStyle = M.bois2; c.fillRect(nx - 4, fy + 26, nw + 8, fh - 26);
        for (let k = 0; k < 3; k++) {
          const sx = nx + k * nw / 3; const q = [[sx + 1, fy + 26, 1], [sx + nw / 3 - 1, fy + 26, 1], [sx + nw / 3 - 2, fy + 26 + fh * .45 + (st == 'ombre' ? rr(0, 14) : 0), 1], [sx + 2, fy + 26 + fh * .45 + (st == 'ombre' ? rr(0, 14) : 0), 1]];
          trace(c, q); c.fillStyle = M.noren; c.fill();
          if (st == 'jour' && k == 1) { c.fillStyle = M.noren2; c.fillRect(sx + nw / 6 - 5, fy + 34, 10, 14) }
          if (st == 'ombre') { c.globalAlpha = .7; brush(c, [[sx + nw / 6, fy + 30 + fh * .4], [sx + nw / 6 + 1, fy + 40 + fh * .5]], 3, '#3a0408'); c.globalAlpha = 1 }
        }
      }
      if (st == 'ombre' && rnd() < .45) { // œil dans le mur, très en hauteur
        const ex = px + bw * .5, ey = fy + 22; c.fillStyle = '#e8c8b0'; c.beginPath(); c.ellipse(ex, ey, 11, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#300408'; c.beginPath(); c.ellipse(ex + rr(-3, 3), ey, 3, 4.5, 0, 0, TAU); c.fill(); c.strokeStyle = M.ink; c.lineWidth = 1.5; c.beginPath(); c.ellipse(ex, ey, 11, 5, 0, 0, TAU); c.stroke()
      }
      px += bw;
    }
    // avant-toit : rangée de tuiles
    c.fillStyle = M.toit; c.fillRect(x, fy, w, 20);
    for (let k = x - 6; k < x + w; k += 14) { c.fillStyle = M.toit2; c.fillRect(k, fy, 9, 17); c.fillStyle = M.toit; c.beginPath(); c.arc(k + 4.5, fy + 17, 4.5, 0, Math.PI); c.fill() }
    c.fillStyle = M.ink; c.fillRect(x, fy + 20, w, 3);
    if (st == 'ombre') for (let k = x; k < x + w; k += rr(30, 70)) { c.globalAlpha = .8; brush(c, [[k, fy + 20], [k + 1, fy + 20 + rr(10, 34)]], rr(2, 4), '#5a0a10'); c.globalAlpha = 1 } // coulures
    // pied de façade : marche en bois
    c.fillStyle = M.bois; c.fillRect(x, fy + fh - 8, w, 8);
    c.fillStyle = M.ink; c.fillRect(x, fy + fh - 1, w, 2);
    // ombre portée de l'avant-toit sur la rue
    const g = c.createLinearGradient(0, fy + fh, 0, fy + fh + 50); g.addColorStop(0, st == 'jour' ? 'rgba(70,30,50,.42)' : 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, fy + fh, w, 50);
  }
  // --- lumière : grandes taches (pas de contraste violent)
  if (st == 'jour') {
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,220,140,.5)';
    for (let i = 0; i < 3; i++) { const px = x + rnd() * w; c.beginPath(); c.moveTo(px, y + top); c.lineTo(px + 120, y + top); c.lineTo(px + 40, y + h); c.lineTo(px - 80, y + h); c.fill() }
    c.restore();
    // ombres de feuillage, en larges masses
    c.fillStyle = M.ombre; for (let i = 0; i < 4; i++) { const px = x + rnd() * w, py = y + top + rnd() * (h - top); c.beginPath(); c.ellipse(px, py, rr(50, 90), rr(18, 30), rr(-.3, .3), 0, TAU); c.fill() }
  } else {
    const g = c.createRadialGradient(x + w * .5, y + h * .6, 10, x + w * .5, y + h * .6, Math.max(w, h) * .7); g.addColorStop(0, 'rgba(120,10,10,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = g; c.fillRect(x, y, w, h);
  }
  c.restore();
}

/* Les tirs ennemis : Jour = cyan rond plein à cœur blanc ; Ombre = vert acide en anneau avec pupille sombre.
   Ces deux teintes n'existent nulle part ailleurs dans le jeu. */
const TIR = { jour: { c: '#22e6ff', bord: '#06263a' }, ombre: { c: '#b8ff2a', bord: '#0c1a02' } };
function tir(c, x, y, r, type) {
  if (type == 'jour') {
    glow(c, x, y, r * 2.6, '#22e6ff', .55);
    c.beginPath(); c.arc(x, y, r + 1.6, 0, TAU); c.fillStyle = TIR.jour.bord; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = TIR.jour.c; c.fill();
    c.beginPath(); c.arc(x - r * .1, y - r * .1, r * .55, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
  } else {
    glow(c, x, y, r * 2.8, '#b8ff2a', .6);
    c.beginPath(); c.arc(x, y, r + 1.6, 0, TAU); c.fillStyle = TIR.ombre.bord; c.fill();
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = TIR.ombre.c; c.fill();
    c.beginPath(); c.arc(x, y, r * .5, 0, TAU); c.fillStyle = '#1a2a04'; c.fill();
    c.beginPath(); c.arc(x - r * .45, y - r * .45, r * .22, 0, TAU); c.fillStyle = '#f4ffd0'; c.fill();
  }
}
/* tir du joueur : trait fin, pâle, translucide */
function tirJoueur(c, x, y, ang, l = 16) { c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = 'rgba(235,235,250,.55)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-l, 0); c.lineTo(0, 0); c.stroke(); c.restore() }
