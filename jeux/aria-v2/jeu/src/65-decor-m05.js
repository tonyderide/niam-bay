'use strict';
// ───────── Décors de la mission 5 « Hors réseau » : quatre lieux sous Paris, un par séquence ─────────
//   'm05-station'    station fantôme Saint-Martin : quai carrelé, réclames en céramique, rame oubliée sur la voie d'en face (halle ouverte)
//   'm05-collecteur' collecteur d'égout : brique, arches, tuyaux, regards par où tombe la pluie de la rue, eau de la cunette
//   'm05-carrieres'  carrières sous Denfert : calcaire ocre, piliers à bras, plaques de rue gravées, câbles de la Brigade
//   'm05-ossuaire'   galerie d'ossements : murs de fémurs et de crânes, croix de pierre, puis la porte de l'atelier de Papi Fréquence
// Les quatre partagent le même peintre de plateformes (choisi par p.style) et les mêmes objets : la mission change de décor à chaque séquence
// (Decors.charge, sous un fondu au noir — Sous.fondu). Galeries fermées : le mur du fond est peint DANS la plateforme (130 unités de haut),
// percé d'ouvertures qui laissent voir les plans lointains ; la voûte est un plan de parallaxe 1.
// Calques (faute de crochet moteur « après le monde », on enveloppe Lumiere.rendu et Decors.dessus — voir demandes/tour3-mission5.md) :
//   · le NOIR (Sous.noir) : obscurité percée par toutes les lumières déposées dans Lumiere et par la perle du héros (Sous.perle) ;
//   · les OMBRES (Sous.ombres) : bandes sombres où le héros est invisible ; un œil fermé s'affiche au-dessus de lui quand il y est caché ;
//   · le FONDU (Sous.fondu) entre deux lieux.
(function () {
  const D = Dessin, NACRE = '#bff8ff', ORANGE = '#ff8a3a';
  function P(c, pts, col) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function lueur(c, x, y, r, col, a, ry) { c.save(); c.translate(x, y); if (ry) c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, U.alpha(col, a)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
  function plus(c, f) { c.save(); c.globalCompositeOperation = 'lighter'; f(); c.restore(); }
  function degrade(c, x, y, l, h, c0, c1) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fillRect(x, y, l, h); }
  function brume(c, l, y0, y1, col, a) { degrade(c, 0, y0, l, y1 - y0, U.alpha(col, 0), U.alpha(col, a)); c.fillStyle = U.alpha(col, a); c.fillRect(0, y1, l, 200); }
  function txt(c, t, x, y, taille, col, esp, graisse) { D.texte(c, t, x, y, { taille, graisse: graisse || 700, esp: esp == null ? 1 : esp, couleur: col }); }
  // plaque de rue émaillée (bleu, liseré vert, lettres blanches) — elles répètent sous terre le nom des rues du dessus
  function plaque(c, x, y, t, k) {
    k = k || 1; const w = (t.length * 4.6 + 14) * k, h = 13 * k;
    c.fillStyle = '#1e3f2e'; c.fillRect(x - w / 2 - 1.4, y - h / 2 - 1.4, w + 2.8, h + 2.8); c.fillStyle = '#1f3f8a'; c.fillRect(x - w / 2, y - h / 2, w, h);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x - w / 2, y - h / 2, w, h * .34);
    txt(c, t, x, y + .4, 6 * k, '#e6ecf6', .9 * k);
  }

  // ═════════ SOLS : bande mouillée où vivent les reflets, puis ce qu'il y a sous la ligne de marche (zone des boutons) ═════════
  function bande(c, r, l, B, haut, bas, filet, flaques) {
    degrade(c, -6, 0, l + 12, B, haut, bas);
    c.save(); c.beginPath(); c.rect(-6, 0, l + 12, B); c.clip();
    for (let i = 0; i < l / 22; i++) { const x = r() * l, w = 5 + r() * 22; c.fillStyle = r() < .5 ? 'rgba(255,200,150,.11)' : 'rgba(150,215,235,.11)'; c.fillRect(x, 0, w, B); }
    for (let i = 0; i < l / 60 * (flaques || 1); i++) { const x = r() * l, w = 12 + r() * 24, y = 5 + r() * (B - 9); c.fillStyle = 'rgba(8,12,26,.5)'; D.ovale(c, x, y, w, 2 + r() * 1.4, 0); c.fill(); c.strokeStyle = 'rgba(200,225,240,.3)'; c.lineWidth = .7; c.beginPath(); c.ellipse(x, y, w, 2.4, 0, 3.4, 6); c.stroke(); }
    c.restore();
    c.fillStyle = filet; c.fillRect(-6, 0, l + 12, 1);
  }
  function solQuai(c, p, r, prof) {
    const l = p.l;
    bande(c, r, l, 16, '#4a6068', '#243640', 'rgba(215,235,235,.7)', 1);
    for (let x = -6; x < l + 6; x += 13) { c.fillStyle = 'rgba(10,18,26,.35)'; c.fillRect(x, 1, .8, 15); }             // joints du carrelage
    c.fillStyle = '#d8d2b4'; c.fillRect(-6, 16, l + 12, 3.4); c.fillStyle = '#8a8468'; c.fillRect(-6, 19.4, l + 12, 1.2);   // nez de quai blanc
    for (let x = 0; x < l; x += 26) { c.fillStyle = 'rgba(30,30,30,.25)'; c.fillRect(x + r() * 8, 16, 5 + r() * 9, 3.4); }
    degrade(c, -6, 20.6, l + 12, 24, '#22343c', '#101a22');                                                              // face du quai
    for (let x = 4; x < l; x += 9) { c.fillStyle = 'rgba(120,160,165,.08)'; c.fillRect(x, 21, .7, 22); }
    c.fillStyle = '#0b1218'; c.fillRect(-6, 44.6, l + 12, prof);                                                         // fosse : ballast, traverses, rails luisants
    for (let i = 0; i < l / 3; i++) { c.fillStyle = r() < .5 ? '#1a242c' : '#141c24'; c.fillRect(r() * l, 46 + r() * 30, 2 + r() * 3, 1.4 + r() * 1.6); }
    for (let x = -4; x < l; x += 22) { c.fillStyle = '#2a2420'; P(c, [x, 50, x + 9, 50, x + 12, 78, x - 3, 78], '#2a2420'); }
    for (const y of [54, 68]) { c.fillStyle = '#05080c'; c.fillRect(-6, y, l + 12, 3); c.fillStyle = '#8fb4c0'; c.fillRect(-6, y - .6, l + 12, 1.1); for (let i = 0; i < l / 70; i++) { c.fillStyle = 'rgba(255,205,150,.5)'; c.fillRect(r() * l, y - .6, 8 + r() * 26, 1.1); } }
    degrade(c, -6, 60, l + 12, prof, 'rgba(6,8,16,0)', 'rgba(6,8,16,.85)');
  }
  function solEgout(c, p, r, prof) {
    const l = p.l;
    bande(c, r, l, 16, '#54584e', '#2a3432', 'rgba(220,235,225,.6)', 1.6);
    for (let x = -6; x < l + 6; x += 24) { c.fillStyle = 'rgba(8,12,14,.4)'; c.fillRect(x + r() * 3, 1, 1, 15); }
    c.fillStyle = '#6a6a58'; c.fillRect(-6, 16, l + 12, 3); c.fillStyle = '#23282a'; c.fillRect(-6, 19, l + 12, 7);       // bordure de la banquette
    for (let i = 0; i < l / 40; i++) { c.fillStyle = 'rgba(70,110,80,.5)'; c.fillRect(r() * l, 18, 4 + r() * 16, 3 + r() * 5); }
    degrade(c, -6, 26, l + 12, 60, '#1c4a50', '#0a1e26'); c.fillStyle = '#081418'; c.fillRect(-6, 86, l + 12, prof);        // l'eau de la cunette
    for (let i = 0; i < l / 9; i++) { const y = 28 + r() * 48, x = r() * l, w = 8 + r() * 34; c.fillStyle = r() < .3 ? 'rgba(255,190,120,.3)' : 'rgba(160,230,235,.2)'; c.fillRect(x, y, w, .9); }
  }
  function solPierre(c, p, r, prof, os) {
    const l = p.l;
    bande(c, r, l, 14, os ? '#3a3844' : '#6a5c48', os ? '#1e1c28' : '#3a3230', os ? 'rgba(200,200,220,.45)' : 'rgba(245,225,190,.6)', .5);
    let x = -6; while (x < l + 6) { const w = 22 + r() * 30; c.fillStyle = 'rgba(10,8,14,.4)'; c.fillRect(x, 1, 1, 13); x += w; }
    degrade(c, -6, 14, l + 12, 30, os ? '#1a1822' : '#2c2624', os ? '#0c0b12' : '#15121a'); c.fillStyle = os ? '#0a0910' : '#100e16'; c.fillRect(-6, 44, l + 12, prof);
    for (let i = 0; i < l / 14; i++) { const y = 18 + r() * 50, xx = r() * l; c.fillStyle = os ? 'rgba(150,145,160,.12)' : 'rgba(190,160,110,.14)'; c.fillRect(xx, y, 10 + r() * 40, 1); }
    for (let i = 0; i < l / 90; i++) { const xx = r() * l; P(c, [xx, 14, xx + 10 + r() * 14, 14, xx + 6, 20 + r() * 5], 'rgba(8,6,12,.5)'); }
  }

  // ═════════ MURS DU FOND des galeries fermées (dans la plateforme, de −130 à 0) ═════════
  const HM = 130;
  // perce une ouverture en arc dans le mur déjà peint ; renvoie ensuite la main pour peindre l'encadrement
  function perce(c, x, w, haut, base, rond) {
    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath();
    if (rond) { c.moveTo(x - w / 2, -base); c.lineTo(x - w / 2, -haut + w / 2); c.arc(x, -haut + w / 2, w / 2, U.PI, 0); c.lineTo(x + w / 2, -base); }
    else { c.moveTo(x - w / 2, -base); c.lineTo(x - w / 2 + 3, -haut + 5); c.lineTo(x - w / 2 + 9, -haut); c.lineTo(x + w / 2 - 7, -haut); c.lineTo(x + w / 2 - 2, -haut + 6); c.lineTo(x + w / 2, -base); }
    c.closePath(); c.fill(); c.restore();
  }
  function murEgout(c, p, r) {
    const l = p.l;
    degrade(c, -8, -HM, l + 16, HM, '#231f2c', '#4a3d42');
    for (let y = -HM + 4; y < -2; y += 8) {              // assises de brique
      const dec = ((y / 8) | 0) % 2 ? 9 : 0; c.fillStyle = 'rgba(14,10,18,.42)'; c.fillRect(-8, y, l + 16, .9);
      for (let x = -8 + dec; x < l + 8; x += 18) { c.fillRect(x, y, .9, 8); if (r() < .16) { c.fillStyle = r() < .5 ? 'rgba(120,80,70,.25)' : 'rgba(20,14,22,.3)'; c.fillRect(x + 1, y + 1, 17, 7); c.fillStyle = 'rgba(14,10,18,.42)'; } }
    }
    degrade(c, -8, -38, l + 16, 38, 'rgba(20,34,30,0)', 'rgba(20,34,30,.72)');                      // bas du mur : humide, verdi
    for (let i = 0; i < l / 26; i++) { const x = r() * l, h = 10 + r() * 34; degrade(c, x, -h, 3 + r() * 9, h, 'rgba(60,110,80,0)', 'rgba(60,110,80,.4)'); }
    c.fillStyle = 'rgba(150,170,150,.35)'; c.fillRect(-8, -30, l + 16, .8);                          // laisse de crue
    // arches latérales
    const n = Math.max(1, Math.round(l / 330));
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * l / n + (r() - .5) * 50, w = 78 + r() * 22, haut = 104;
      if (x - w / 2 < 26 || x + w / 2 > l - 26) continue;
      c.strokeStyle = '#6a5650'; c.lineWidth = 7; c.beginPath(); c.moveTo(x - w / 2 - 2, -6); c.lineTo(x - w / 2 - 2, -haut + w / 2); c.arc(x, -haut + w / 2, w / 2 + 2, U.PI, 0); c.lineTo(x + w / 2 + 2, -6); c.stroke();
      c.strokeStyle = 'rgba(20,14,22,.5)'; c.lineWidth = .8; for (let a = 0; a <= 8; a++) { const an = U.PI + a * U.PI / 8; c.beginPath(); c.moveTo(x + Math.cos(an) * (w / 2 - 1), -haut + w / 2 + Math.sin(an) * (w / 2 - 1)); c.lineTo(x + Math.cos(an) * (w / 2 + 6), -haut + w / 2 + Math.sin(an) * (w / 2 + 6)); c.stroke(); }
      perce(c, x, w, haut, 8, true);
      c.fillStyle = '#3a3036'; c.fillRect(x - w / 2 - 4, -9, w + 8, 4);
      if (r() < .5) { c.fillStyle = '#1a161e'; for (let b = -w / 2 + 8; b < w / 2; b += 11) c.fillRect(x + b, -haut + 6, 2, haut - 14); c.fillRect(x - w / 2, -58, w, 2.4); }      // grille
    }
    // conduites
    c.fillStyle = '#1b1820'; c.fillRect(-8, -121, l + 16, 9); c.fillStyle = '#4a4650'; c.fillRect(-8, -121, l + 16, 2.2); c.fillStyle = '#0e0c12'; c.fillRect(-8, -113.4, l + 16, 1.4);
    for (let x = 30; x < l; x += 96) { c.fillStyle = '#2c2832'; c.fillRect(x, -124, 5, 15); c.fillStyle = '#5a5660'; c.fillRect(x, -124, 5, 1.4); }
    c.strokeStyle = ORANGE; c.globalAlpha = .75; c.lineWidth = 1.3; c.beginPath(); for (let x = -8; x <= l + 8; x += 48) { c.lineTo(x, -106 + ((x / 48) | 0) % 2 * 0); c.quadraticCurveTo(x + 24, -100, x + 48, -106); } c.stroke(); c.globalAlpha = 1;
  }
  function murCarriere(c, p, r) {
    const l = p.l;
    degrade(c, -8, -HM, l + 16, HM, '#3a3238', '#75654c');
    let y = -HM;
    while (y < -2) {                                       // gros appareil de calcaire
      const h = 13 + r() * 9; let x = -8 - r() * 30;
      while (x < l + 8) { const w = 26 + r() * 46, k = r(); c.fillStyle = k < .3 ? 'rgba(255,225,170,.09)' : k < .55 ? 'rgba(30,22,30,.14)' : 'rgba(0,0,0,0)'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(24,18,24,.5)'; c.fillRect(x, y, 1, h); c.fillStyle = 'rgba(255,235,190,.1)'; c.fillRect(x + 1, y + 1, w - 1, 1); x += w; }
      c.fillStyle = 'rgba(24,18,24,.5)'; c.fillRect(-8, y, l + 16, 1); y += h;
    }
    degrade(c, -8, -HM, l + 16, 46, 'rgba(16,14,26,.75)', 'rgba(16,14,26,0)');                       // le ciel de carrière mange le haut du mur
    // piliers à bras (maçonnés) et galeries transversales
    const n = Math.max(1, Math.round(l / 300));
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * l / n + (r() - .5) * 60, w = 70 + r() * 30;
      if (x - w / 2 < 30 || x + w / 2 > l - 30) continue;
      perce(c, x, w, 108, 0, false);
      c.fillStyle = 'rgba(20,16,24,.55)'; c.fillRect(x - w / 2 - 3, -112, w + 6, 5);
      const px = x + w / 2 + 6;                             // pilier éclairé à droite de l'ouverture
      degrade(c, px, -HM, 26, HM, '#5a4e48', '#a08c66'); c.fillStyle = 'rgba(255,240,200,.18)'; c.fillRect(px, -HM, 3, HM); c.fillStyle = 'rgba(20,14,22,.4)'; c.fillRect(px + 22, -HM, 4, HM);
      for (let yy = -HM + 10; yy < 0; yy += 17) { c.fillStyle = 'rgba(24,18,24,.45)'; c.fillRect(px, yy, 26, 1); }
    }
    // traces : flèches noires de l'Inspection, dates au noir de fumée
    for (let i = 0; i < l / 260; i++) { const x = 40 + r() * (l - 80), yy = -70 - r() * 30; c.fillStyle = 'rgba(16,12,18,.7)'; P(c, [x, yy, x + 14, yy, x + 14, yy - 3, x + 20, yy + 1, x + 14, yy + 5, x + 14, yy + 2, x, yy + 2], 'rgba(16,12,18,.7)'); txt(c, U.choix(r, ['1859', '12 G', '1777', 'N° 41']), x + 8, yy + 11, 5.4, 'rgba(16,12,18,.7)', .6); }
    // câble de la Brigade agrafé au mur
    c.strokeStyle = ORANGE; c.globalAlpha = .8; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-8, -96); for (let x = -8; x <= l + 8; x += 60) c.quadraticCurveTo(x + 30, -91, x + 60, -96); c.stroke(); c.globalAlpha = 1;
    for (let x = 22; x < l; x += 60) { c.fillStyle = '#1b1820'; c.fillRect(x - 1.5, -98, 3, 4); }
  }
  // crâne stylisé : polygone anguleux, deux orbites
  function crane(c, x, y, k, col, om) {
    P(c, [x - 4 * k, y - 1 * k, x - 3.2 * k, y - 4.6 * k, x, y - 5.6 * k, x + 3.2 * k, y - 4.6 * k, x + 4 * k, y - 1 * k, x + 2.4 * k, y + 1.4 * k, x + 2 * k, y + 4 * k, x - 2 * k, y + 4 * k, x - 2.4 * k, y + 1.4 * k], col);
    c.fillStyle = om; c.fillRect(x - 2.6 * k, y - 2.2 * k, 1.9 * k, 2.2 * k); c.fillRect(x + .7 * k, y - 2.2 * k, 1.9 * k, 2.2 * k); c.fillRect(x - .5 * k, y + .8 * k, 1 * k, 1.5 * k);
  }
  // tête de fémur vue en bout : deux condyles, un creux d'ombre
  function femur(c, x, y, k, col) {
    c.fillStyle = col; c.beginPath(); c.moveTo(x - 2.1 * k, y - 1.1 * k); c.lineTo(x - 1 * k, y - 2.1 * k); c.lineTo(x, y - 1.2 * k); c.lineTo(x + 1 * k, y - 2.1 * k); c.lineTo(x + 2.1 * k, y - 1.1 * k);
    c.lineTo(x + 2.1 * k, y + .9 * k); c.lineTo(x + 1 * k, y + 2 * k); c.lineTo(x - 1 * k, y + 2 * k); c.lineTo(x - 2.1 * k, y + .9 * k); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,246,226,.2)'; c.fillRect(x - 1.7 * k, y - 1.5 * k, 1.2 * k, .8 * k); c.fillRect(x + .5 * k, y - 1.5 * k, 1.2 * k, .8 * k);
    c.fillStyle = 'rgba(10,8,16,.42)'; c.fillRect(x - .6 * k, y + .2 * k, 1.2 * k, 1.1 * k);
  }
  // le mur d'ossements des catacombes : lits de fémurs en bout, frises de crânes, lits de tibias en long, motifs (cœur, croix), niches
  function murOs(c, p, r) {
    const l = p.l, OS0 = '#2c2938', OS1 = '#8c8272', OS2 = '#a99d86';      // os patinés : le mur reste derrière les personnages (intégration tour 3 : il criait plus fort qu'eux)
    degrade(c, -8, -HM, l + 16, HM, '#0d0b13', '#1a1620');
    const tonLarge = (x, y) => .16 * Math.sin(x * .011 + y * .03 + 1.3) + .1 * Math.sin(x * .037 - y * .05);        // grandes plages : humidité, suie
    let y = -111, k = 0;
    while (y < -9) {
      const lit = k % 7, ton = 1 - Math.abs(y + 60) / 100;
      if (lit === 3) {                                       // frise de crânes : jamais deux pareils, quelques-uns manquent, quelques-uns penchent
        for (let x = -6 + (r() - .5) * 4; x < l + 8; x += 11.6 + r() * 1.6) {
          if (r() < .07) { c.fillStyle = '#08070c'; c.fillRect(x - 4, y - 3, 8, 9); continue; }
          const t = U.borne(.3 + ton * .45 + tonLarge(x, y) + r() * .22, 0, 1), kk = 1 + r() * .22, a = (r() - .5) * .22;
          c.save(); c.translate(x, y + 3 + (r() - .5) * 1.6); c.rotate(a); crane(c, 0, 0, kk, U.teinte(OS0, OS2, t), '#0c0a12'); c.fillStyle = 'rgba(255,246,226,.2)'; c.fillRect(-2.6 * kk, -4.6 * kk, 3.4 * kk, 1.1 * kk); c.restore();
        }
        y += 11.4;
      } else if (lit === 6) {                                // lit de tibias couchés
        for (let x = -8; x < l + 8;) { const w = 13 + r() * 12, t = U.borne(.2 + ton * .4 + tonLarge(x, y) + r() * .25, 0, 1), col = U.teinte(OS0, OS1, t); c.fillStyle = col; c.fillRect(x + 1.4, y + .8, w - 2.8, 2.1); c.fillRect(x, y, 2.2, 3.7); c.fillRect(x + w - 2.2, y, 2.2, 3.7); c.fillStyle = 'rgba(255,246,226,.16)'; c.fillRect(x + 1.4, y + .8, w - 2.8, .7); x += w + .9; }
        y += 4.9;
      } else {                                               // lit de fémurs en bout, en quinconce, serrés à la main
        const dec = k % 2 ? 2.9 : 0;
        for (let x = -8 + dec; x < l + 8; x += 5.7) {
          if (r() < .035) continue;
          const t = U.borne(.14 + ton * .46 + tonLarge(x, y) + r() * .3, 0, 1);
          femur(c, x + (r() - .5) * .9, y + 2.4 + (r() - .5) * .9, .98 + r() * .3, U.teinte(OS0, OS1, t));
        }
        y += 5.5;
      }
      k++;
    }
    // coulures de calcite et de salpêtre, mousse au pied
    for (let i = 0; i < l / 46; i++) { const x = r() * l, h = 24 + r() * 60; degrade(c, x, -HM + 8, 2 + r() * 5, h, 'rgba(226,232,222,.2)', 'rgba(226,232,222,0)'); }
    for (let i = 0; i < l / 30; i++) { c.fillStyle = 'rgba(70,104,84,.34)'; c.fillRect(r() * l, -10 - r() * 9, 5 + r() * 16, 2 + r() * 5); }
    // linteau de pierre en haut, plinthe en bas
    degrade(c, -8, -HM, l + 16, 9, '#2c2832', '#17141c'); c.fillStyle = 'rgba(255,245,225,.1)'; c.fillRect(-8, -HM + 8, l + 16, 1);
    for (let x = -8; x < l + 8; x += 38 + r() * 14) { c.fillStyle = 'rgba(6,5,10,.6)'; c.fillRect(x, -HM, 1, 9); }
    degrade(c, -8, -9, l + 16, 9, '#34303a', '#1c1920'); c.fillStyle = 'rgba(255,245,225,.14)'; c.fillRect(-8, -9, l + 16, 1);
    degrade(c, -8, -HM, l + 16, 40, 'rgba(6,5,12,.85)', 'rgba(6,5,12,0)'); degrade(c, -8, -30, l + 16, 30, 'rgba(6,5,12,0)', 'rgba(6,5,12,.5)');
    for (let x = -8; x < l + 8; x += 90 + r() * 60) degrade(c, x, -HM, 40 + r() * 50, HM, 'rgba(6,5,12,0)', 'rgba(6,5,12,.32)');      // plages d'ombre verticales : profondeur, la lampe découpe le mur
    // motifs : cœur de crânes, croix de crânes, niche voûtée
    const n = Math.max(1, Math.round(l / 250));
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * l / n + (r() - .5) * 50, m = (i + ((p.graine | 0) & 1)) % 3;
      if (x < 56 || x > l - 56) continue;
      if (m === 0) {                                         // croix
        c.fillStyle = '#100e16'; c.fillRect(x - 17, -88, 34, 68);
        for (let q = -3; q <= 2; q++) crane(c, x, -55 + q * 10.4, 1.12, q === -1 ? OS2 : '#c4baa6', '#100e16'); for (const q of [-1, 1]) crane(c, x + q * 11, -65.4, 1.12, '#c4baa6', '#100e16');
      } else if (m === 1) {                                  // cœur
        const C = [[-11, -68], [11, -68], [-20, -60], [0, -61], [20, -60], [-16, -49], [16, -49], [-8, -39], [8, -39], [0, -29]];
        c.fillStyle = '#100e16'; P(c, [x - 30, -66, x - 14, -80, x, -70, x + 14, -80, x + 30, -66, x + 22, -42, x, -18, x - 22, -42], '#100e16');
        for (const q of C) crane(c, x + q[0], q[1], 1.1, U.teinte('#a69c8e', OS2, r()), '#100e16');
      } else {                                               // niche voûtée bordée de pierre, un crâne posé au fond
        perce(c, x, 64, 104, 0, true); c.strokeStyle = '#5a5464'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 34, 0); c.lineTo(x - 34, -72); c.arc(x, -72, 34, U.PI, 0); c.lineTo(x + 34, 0); c.stroke();
        c.strokeStyle = 'rgba(255,245,225,.16)'; c.lineWidth = 1; c.beginPath(); c.arc(x, -72, 36.4, U.PI * 1.06, U.PI * 1.6); c.stroke();
        c.fillStyle = '#2a2630'; c.fillRect(x - 14, -22, 28, 4); crane(c, x, -28, 1.5, '#8f8798', '#0c0a12');
      }
    }
  }

  // ═════════ PLATEFORMES ═════════
  function caisses(c, p, r, haut, col, col2) {
    const l = p.l, h = haut || 215;
    c.fillStyle = col2; c.fillRect(0, 0, l, h); c.fillStyle = col; c.fillRect(0, 0, l, 4);
    let x = 0; while (x < l - 4) { const w = Math.min(l - x, 26 + r() * 16); c.fillStyle = 'rgba(8,6,14,.5)'; c.fillRect(x, 4, 1.2, h); c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(x + 2, 6, w - 4, 2); c.fillStyle = 'rgba(8,6,14,.3)'; c.fillRect(x + 2, 18, w - 4, 1.2); if (r() < .6) { c.fillStyle = ORANGE; c.globalAlpha = .8; c.fillRect(x + 5, 9, 7, 5); c.globalAlpha = 1; } x += w; }
    c.fillStyle = 'rgba(255,240,210,.5)'; c.fillRect(0, 0, l, 1);
    if (haut) { degrade(c, 0, haut - 14, l, 14, 'rgba(6,6,12,0)', 'rgba(6,6,12,.55)'); c.fillStyle = 'rgba(6,6,12,.35)'; c.fillRect(-3, haut - 1.5, l + 6, 1.5); c.fillStyle = 'rgba(255,240,210,.22)'; c.fillRect(0, 1, 1, haut - 1); }
    else degrade(c, 0, 20, l, 60, 'rgba(6,6,12,0)', 'rgba(6,6,12,.6)');
  }
  function grille(c, p, r) {
    const l = p.l;
    c.fillStyle = '#15131c'; c.fillRect(-2, 0, l + 4, 4.5); c.fillStyle = '#6a6876'; c.fillRect(-2, 0, l + 4, 1.1);
    for (let x = 2; x < l; x += 6) { c.fillStyle = '#2a2834'; c.fillRect(x, 1.1, 1.2, 3.4); }
    for (let x = 8; x < l; x += Math.max(40, (l - 16) / Math.max(1, Math.round(l / 70)))) { c.fillStyle = '#1b1922'; c.fillRect(x, 4.5, 2.4, 12); P(c, [x, 6, x - 9, 4.5, x - 9, 6], '#1b1922'); P(c, [x + 2.4, 6, x + 11.4, 4.5, x + 11.4, 6], '#1b1922'); }
    c.fillStyle = '#1b1922'; c.fillRect(-2, -22, 1.6, 22); c.fillRect(l + .4, -22, 1.6, 22); c.fillStyle = 'rgba(255,138,58,.6)'; c.fillRect(-2, -22, l + 4, 1.2);
  }
  function plateforme(c, p, r, prof) {
    const s = p.style;
    // une caisse « fine » : un marchepied qu'on enjambe par-devant (les marcheurs ne s'y coincent pas), peint sur sa seule hauteur
    if (p.fine && (s === 'caisse' || s === 'bloc')) { caisses(c, p, r, Math.max(12, Monde.SOL - p.y), s === 'bloc' ? '#9a8866' : '#5a5668', s === 'bloc' ? '#5a4e44' : '#2e2c3a'); return; }
    if (p.fine) { grille(c, p, r); return; }
    if (s === 'caisse') { caisses(c, p, r, 0, '#5a5668', '#2e2c3a'); return; }
    if (s === 'bloc') { caisses(c, p, r, 0, '#9a8866', '#5a4e44'); return; }
    if (s === 'egout') { murEgout(c, p, r); solEgout(c, p, r, prof); }
    else if (s === 'carriere') { murCarriere(c, p, r); solPierre(c, p, r, prof, false); }
    else if (s === 'ossuaire' || s === 'atelier') { if (s === 'atelier') murAtelier(c, p, r); else murOs(c, p, r); solPierre(c, p, r, prof, true); }
    else solQuai(c, p, r, prof);
  }
  // le bout du voyage : le mur de moellons de l'atelier, ses étagères de postes de radio, la porte blindée (posée par l'objet « atelier »)
  function murAtelier(c, p, r) {
    const l = p.l;
    degrade(c, -8, -HM, l + 16, HM, '#221c22', '#5a4636');
    for (let y = -HM + 6; y < -2; y += 11) { const dec = ((y / 11) | 0) % 2 ? 14 : 0; c.fillStyle = 'rgba(14,10,14,.45)'; c.fillRect(-8, y, l + 16, 1); for (let x = -8 + dec; x < l + 8; x += 28) c.fillRect(x, y, 1, 11); }
    degrade(c, -8, -HM, l + 16, 40, 'rgba(10,8,14,.8)', 'rgba(10,8,14,0)');
  }

  // ═════════ OBJETS (origine : au sol, au centre) ═════════
  const OBJETS = {
    // ── abris d'ombre ──
    guerite(c, r, o) {                 // ancienne guérite du chef de station : bois, verre dépoli, plaque émaillée
      P(c, [-36, 0, -36, -92, -40, -92, -40, -99, 40, -99, 40, -92, 36, -92, 36, 0], '#1d2c34'); c.fillStyle = '#2c444e'; c.fillRect(-40, -99, 80, 3);
      c.fillStyle = '#132028'; c.fillRect(-30, -84, 26, 40); c.fillRect(4, -84, 26, 40); c.fillStyle = 'rgba(150,200,205,.16)'; c.fillRect(-30, -84, 26, 12); c.fillRect(4, -84, 26, 12);
      c.fillStyle = '#0e181e'; c.fillRect(-36, -40, 72, 3); for (let x = -30; x < 34; x += 9) c.fillRect(x, -36, 1.2, 34);
      plaque(c, 0, -106, o.texte || 'CHEF DE STATION', .8);
      c.fillStyle = 'rgba(6,10,16,.45)'; c.fillRect(-48, -4, 96, 4);
    },
    baches(c, r, o) {                  // matériel de la Brigade sous bâche
      P(c, [-44, 0, -40, -48, -22, -70, 8, -74, 30, -58, 44, -30, 48, 0], '#1b2230'); P(c, [-40, -48, -22, -70, 8, -74, 30, -58, 6, -52, -24, -50], '#2a3446');
      c.strokeStyle = 'rgba(10,12,20,.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-24, -50); c.lineTo(-30, 0); c.moveTo(6, -52); c.lineTo(10, 0); c.moveTo(30, -58); c.lineTo(36, 0); c.stroke();
      c.fillStyle = ORANGE; c.fillRect(-12, -30, 16, 10); c.fillStyle = '#1b2230'; c.fillRect(-9, -27, 10, 1.4); c.fillRect(-9, -24, 7, 1.4);
    },
    niche(c, r, o) {                   // renfoncement dans le mur : on s'y colle
      const w = o.l || 84; degrade(c, -w / 2, -116, w, 116, '#07060c', '#0e0c14'); c.fillStyle = 'rgba(255,240,210,.14)'; c.fillRect(-w / 2 - 2, -118, w + 4, 2); c.fillStyle = 'rgba(8,6,12,.6)'; c.fillRect(-w / 2 - 3, -116, 3, 116); c.fillRect(w / 2, -116, 3, 116);
      c.fillStyle = '#16141c'; c.fillRect(-w / 2 + 8, -30, 22, 30); c.fillRect(-w / 2 + 34, -18, 16, 18);
    },
    pilier(c, r, o) {                  // pilier maçonné qui avance dans la galerie : son ombre portée fait l'abri
      const os = o.os; degrade(c, -17, -HM, 34, HM, os ? '#2a2630' : '#4a4040', os ? '#6a6470' : '#b09a70'); c.fillStyle = 'rgba(255,245,215,.22)'; c.fillRect(-17, -HM, 3, HM); c.fillStyle = 'rgba(12,8,16,.5)'; c.fillRect(11, -HM, 6, HM);
      for (let y = -HM + 8; y < 0; y += 16) { c.fillStyle = 'rgba(20,14,22,.5)'; c.fillRect(-17, y, 34, 1); }
      c.fillStyle = os ? '#3a3640' : '#6a5a48'; c.fillRect(-21, -8, 42, 8);
      if (os) { for (let k = 0; k < 3; k++) crane(c, 0, -80 + k * 11, 1.1, '#c4baa6', '#15131c'); } else if (o.texte) { c.fillStyle = '#c8b68c'; c.fillRect(-14, -84, 28, 16); txt(c, o.texte, 0, -76, 4.6, '#3a3026', .4); }
      degrade(c, 17, -HM, 46, HM, 'rgba(6,5,12,.7)', 'rgba(6,5,12,.5)');
    },
    // ── lumières (vivantes : voir vivant) ──
    lampe(c, r, o) {                   // lampe de chantier de la Brigade sur trépied
      c.strokeStyle = '#15131c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -52); c.lineTo(-11, 0); c.moveTo(0, -52); c.lineTo(11, 0); c.moveTo(0, -52); c.lineTo(0, -8); c.stroke();
      c.fillStyle = '#23202c'; c.fillRect(-8, -64, 16, 13); c.fillStyle = '#ffe9b0'; c.fillRect(-6, -62, 12, 9);
      plus(c, () => { lueur(c, 0, -57, 60, '#ffd9a0', .3); lueur(c, 0, 6, 70, '#ffd9a0', .22, 12); });
    },
    applique(c, r, o) {                // hublot grillagé au mur
      const y = -(o.h || 104); c.fillStyle = '#17141c'; c.fillRect(-7, y - 5, 14, 11); c.fillStyle = o.froid ? '#cfeaff' : '#ffd9a0'; c.fillRect(-5, y - 3, 10, 7); c.fillStyle = '#17141c'; c.fillRect(-1.6, y - 3, 1, 7); c.fillRect(1.6, y - 3, 1, 7);
      plus(c, () => { lueur(c, 0, y + 4, 74, o.froid ? '#9fd8ff' : '#ffb870', .26); P(c, [-6, y + 4, 6, y + 4, 42, 0, -42, 0], o.froid ? 'rgba(160,215,255,.05)' : 'rgba(255,190,120,.06)'); });
    },
    regard(c, r, o) {                  // regard de chaussée : un puits de lumière bleue, la pluie de la rue y tombe (vivant)
      c.fillStyle = '#0c0a12'; c.fillRect(-15, -HM, 30, 12);
      plus(c, () => { P(c, [-12, -HM, 12, -HM, 26, 0, -26, 0], 'rgba(130,190,255,.11)'); P(c, [-6, -HM, 6, -HM, 12, 0, -12, 0], 'rgba(170,215,255,.1)'); lueur(c, 0, 4, 46, '#8fc4ff', .3, 10); });
    },
    balise(c, r, o) { c.fillStyle = '#1b1820'; c.fillRect(-5, -(o.h || 96) - 5, 10, 10); c.fillStyle = '#3a3642'; c.fillRect(-5, -(o.h || 96) - 5, 10, 2); },     // relais de la Brigade (clignote : vivant)
    relais(c, r, o) {                  // mât d'écoute de la Brigade : trépied, coffret, antenne en râteau
      c.strokeStyle = '#17141c'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -112); c.lineTo(0, 0); c.moveTo(0, -40); c.lineTo(-16, 0); c.moveTo(0, -40); c.lineTo(16, 0); c.stroke();
      c.fillStyle = '#262335'; c.fillRect(-10, -66, 20, 24); c.fillStyle = '#514e69'; c.fillRect(-10, -66, 20, 3); c.fillStyle = ORANGE; c.fillRect(-6, -58, 12, 3);
      for (let k = 0; k < 4; k++) { c.fillStyle = '#17141c'; c.fillRect(-14 + k * 2, -112 + k * 9, 28 - k * 4, 1.6); }
    },
    // ── mobilier, signes ──
    banc(c, r, o) { c.fillStyle = '#1b262c'; c.fillRect(-30, -17, 60, 4); c.fillRect(-30, -36, 60, 3); c.fillRect(-30, -28, 60, 3); c.fillRect(-26, -36, 3, 36); c.fillRect(23, -36, 3, 36); c.fillStyle = 'rgba(160,210,215,.22)'; c.fillRect(-30, -36, 60, 1); },
    plaque(c, r, o) { plaque(c, 0, -(o.h || 88), o.texte || 'SAINT-MARTIN', o.k || 1); },
    gravure(c, r, o) {                 // plaque de rue gravée dans le calcaire
      const t = o.texte || 'RUE D\'ALÉSIA', w = t.length * 4.4 + 16; c.fillStyle = '#b8a47a'; c.fillRect(-w / 2, -92, w, 15); c.fillStyle = 'rgba(40,30,24,.5)'; c.fillRect(-w / 2, -78, w, 1.4); c.fillStyle = 'rgba(255,245,215,.35)'; c.fillRect(-w / 2, -92, w, 1.2);
      txt(c, t, 0, -84, 5.6, '#3a2e24', .8);
    },
    vanne(c, r, o) {                   // volant de vanne et conduite montante
      c.fillStyle = '#1b1820'; c.fillRect(-4, -HM, 8, HM - 50); c.fillStyle = '#4a4650'; c.fillRect(-4, -HM, 2, HM - 50);
      c.strokeStyle = '#8a3a2c'; c.lineWidth = 3; c.beginPath(); c.arc(0, -50, 13, 0, U.TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(-13, -50); c.lineTo(13, -50); c.moveTo(0, -63); c.lineTo(0, -37); c.stroke(); c.fillStyle = '#c05a3c'; c.fillRect(-2.5, -52.5, 5, 5);
    },
    cierges(c, r, o) {                 // cierges des Sourds collés sur une tablette de pierre : leurs flammes vivent (voir vivant)
      const n = o.n || 3, w = n * 9 + 10; c.fillStyle = '#2e2a34'; c.fillRect(-w / 2, -36, w, 4); c.fillStyle = 'rgba(255,245,225,.2)'; c.fillRect(-w / 2, -36, w, 1); P(c, [-w / 2 + 3, -32, -w / 2 + 7, -32, -w / 2 + 3, -26], '#1c1920'); P(c, [w / 2 - 3, -32, w / 2 - 7, -32, w / 2 - 3, -26], '#1c1920');
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 9, h = 6 + ((i * 7 + n * 3) % 5) * 2.2; c.fillStyle = '#d8ccb2'; c.fillRect(x - 1.6, -36 - h, 3.2, h); c.fillStyle = '#f4ecd8'; c.fillRect(x - 1.6, -36 - h, 1.1, h); c.fillStyle = '#b9ae98'; c.fillRect(x - 2.4, -37.4, 4.8, 1.6); c.fillRect(x + .9, -36 - h * .6, 1.2, h * .4); }
      plus(c, () => lueur(c, 0, -46, 46, '#ffb060', .2));
    },
    croix(c, r, o) { P(c, [-5, 0, -5, -40, -17, -40, -17, -50, -5, -50, -5, -66, 5, -66, 5, -50, 17, -50, 17, -40, 5, -40, 5, 0], '#4e4a58'); c.fillStyle = 'rgba(255,245,225,.2)'; c.fillRect(-5, -66, 2, 66); c.fillRect(-17, -50, 34, 1.6); c.fillStyle = '#3a3642'; c.fillRect(-12, -5, 24, 5); },
    inscription(c, r, o) {             // stèle de l'ossuaire
      c.fillStyle = '#3a3642'; c.fillRect(-52, -78, 104, 38); c.fillStyle = '#56505e'; c.fillRect(-52, -78, 104, 2); c.fillStyle = '#211e28'; c.fillRect(-48, -74, 96, 30);
      txt(c, o.l1 || 'ARRÊTE !', 0, -66, 6, '#b9b0a0', 1.4); txt(c, o.l2 || 'C\'EST ICI L\'EMPIRE DE LA MORT', 0, -54, 4.6, '#8f8898', .6, 600);
    },
    // ── le dispensaire de la rue Bichat : son accès de service donne sur le quai (choix C1) ──
    dispensaire(c, r, o) {
      const ouv = !!o.ouvert;
      P(c, [-70, 0, -70, -112, 70, -112, 70, 0], '#2a4048'); c.fillStyle = '#3c5a62'; c.fillRect(-70, -112, 140, 4);
      for (let y = -104; y < 0; y += 8) { c.fillStyle = 'rgba(10,20,26,.3)'; c.fillRect(-70, y, 140, .8); } for (let x = -64; x < 70; x += 13) { c.fillStyle = 'rgba(10,20,26,.22)'; c.fillRect(x, -108, .8, 108); }
      c.fillStyle = '#7a4a2c'; c.fillRect(-70, -26, 140, 4);
      c.fillStyle = '#16242a'; c.fillRect(-21, -76, 42, 76);
      if (ouv) { degrade(c, -18, -73, 36, 73, '#ffe2b0', '#e8a868'); P(c, [-18, -73, -30, -68, -30, 0, -18, 0], '#3a2c22'); c.fillStyle = 'rgba(60,34,20,.6)'; P(c, [-5, 0, -6, -34, -3, -46, 3, -46, 6, -34, 5, 0], 'rgba(50,30,22,.75)'); c.fillRect(-3.4, -54, 6.8, 8); plus(c, () => { lueur(c, 0, -36, 80, '#ffc890', .34); lueur(c, 0, 4, 70, '#ffc890', .3, 10); }); }
      else { c.fillStyle = '#243840'; c.fillRect(-18, -73, 36, 73); c.fillStyle = '#16242a'; c.fillRect(-18, -40, 36, 1.4); c.fillStyle = '#c8cdd0'; c.fillRect(10, -38, 4, 2); c.fillStyle = '#b8452e'; c.fillRect(-9, -62, 18, 12); txt(c, 'FERMÉ', 0, -56, 4, '#f0e6d8', .4); }
      c.fillStyle = '#e8ece8'; c.fillRect(-34, -100, 68, 15); c.fillStyle = '#2f8f5a'; c.fillRect(-31, -97, 9, 9); c.fillStyle = '#e8ece8'; c.fillRect(-27.6, -96, 2.2, 7); c.fillRect(-30, -93.6, 7, 2.2);
      txt(c, 'DISPENSAIRE BICHAT', 6, -94, 4.6, '#22463a', .3); txt(c, 'ACCÈS DE SERVICE', 6, -88.4, 3.4, '#4a6a5c', .3, 600);
    },
    // ── l'atelier de Papi Fréquence : porte blindée, enseigne peinte à la main, antenne de fortune ──
    atelier(c, r, o) {
      c.fillStyle = '#17131a'; c.fillRect(-36, -98, 72, 98); c.fillStyle = '#3c3640'; c.fillRect(-32, -94, 64, 94); c.fillStyle = '#56505a'; c.fillRect(-32, -94, 64, 3);
      for (const y of [-80, -48, -16]) { c.fillStyle = '#2a252e'; c.fillRect(-32, y, 64, 2); for (let x = -26; x < 30; x += 13) { c.fillStyle = '#6a6470'; c.fillRect(x, y - 1, 2.4, 2.4); } }
      c.fillStyle = '#17131a'; c.fillRect(-9, -70, 18, 8); c.fillStyle = '#ffcf8a'; c.fillRect(-7.6, -68.6, 15.2, 5.2); c.strokeStyle = '#8a8490'; c.lineWidth = 3; c.beginPath(); c.arc(16, -44, 7, 0, U.TAU); c.stroke();
      c.save(); c.translate(0, -110); c.rotate(-.04); c.fillStyle = '#d8c79a'; c.fillRect(-46, -8, 92, 16); c.fillStyle = 'rgba(60,40,24,.4)'; c.fillRect(-46, 6, 92, 2); txt(c, 'FRÉQUENCE ZINC', 0, -1.6, 6.4, '#8a2a1e', 1); txt(c, 'sonnez pas · j\'entends', 0, 4.6, 3.4, '#4a3a2c', .2, 500); c.restore();
      c.strokeStyle = '#c05a3c'; c.lineWidth = 1; c.beginPath(); c.moveTo(34, -98); c.quadraticCurveTo(60, -128, 96, -HM); c.stroke(); c.strokeStyle = '#d8c79a'; c.beginPath(); c.moveTo(-34, -98); c.quadraticCurveTo(-70, -120, -120, -HM); c.stroke();
      // étagères de postes de radio de part et d'autre
      for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const x = s * (64 + k * 34), y = -40 - k * 26; c.fillStyle = '#2a2228'; c.fillRect(x - 15, y, 30, 2); c.fillStyle = k ? '#6a3a2a' : '#3a4a44'; c.fillRect(x - 11, y - 15, 22, 15); c.fillStyle = '#d8c79a'; c.fillRect(x - 8, y - 12, 9, 6); c.fillStyle = '#17131a'; c.fillRect(x + 4, y - 11, 4, 4); }
      plus(c, () => { lueur(c, 0, -66, 30, '#ffb870', .5); });
    },
    echelle(c, r, o) {                 // trappe et échelle : on descend d'un étage
      c.fillStyle = '#0a0810'; D.ovale(c, 0, 5, 30, 5, 0); c.fill(); c.strokeStyle = '#6a6876'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, 4); c.lineTo(-8, -30); c.quadraticCurveTo(-8, -38, 0, -38); c.moveTo(8, 4); c.lineTo(8, -30); c.quadraticCurveTo(8, -38, 0, -38); c.stroke();
      c.lineWidth = 1.4; for (let y = -4; y > -30; y -= 8) { c.beginPath(); c.moveTo(-8, y); c.lineTo(8, y); c.stroke(); }
      c.fillStyle = '#e2bd3a'; P(c, [-34, 0, -30, -16, -22, -16, -18, 0], '#e2bd3a'); c.fillStyle = '#17131a'; c.fillRect(-29, -12, 6, 1.6); c.fillRect(-30, -8, 8, 1.6);
    },
    tas(c, r, o) { for (let i = 0; i < 9; i++) { const x = (r() - .5) * 46, w = 8 + r() * 12, h = 5 + r() * 9; P(c, [x - w / 2, 0, x - w / 3, -h, x + w / 4, -h - 2, x + w / 2, 0], o.os ? U.teinte('#4a4656', '#a69c8e', r()) : U.teinte('#5a4e44', '#a08c66', r())); } if (o.os) { crane(c, -6, -9, 1.2, '#c4baa6', '#15131c'); crane(c, 9, -5, 1, '#a69c8e', '#15131c'); } },
    wagonnet(c, r, o) {
      P(c, [-24, -8, -28, -30, 28, -30, 24, -8], '#3a343c'); c.fillStyle = '#5a525c'; c.fillRect(-28, -30, 56, 2.4); c.fillStyle = '#17131a'; c.beginPath(); c.arc(-14, -5, 5.4, 0, U.TAU); c.arc(14, -5, 5.4, 0, U.TAU); c.fill();
      for (let i = 0; i < 6; i++) { const x = -20 + i * 8; P(c, [x - 5, -30, x - 2, -36 - r() * 5, x + 4, -35, x + 6, -30], U.teinte('#6a5c48', '#b09a70', r())); }
    }
  };

  // ═════════ PLANS LOINTAINS ═════════
  // ── station : le mur d'en face (carreaux biseautés, frise, réclames en céramique) puis la rame oubliée ──
  const RECLAMES = [['BOUILLON', 'KERVOAL', '#b8452e'], ['CIRAGE', 'LA LUNE', '#27457a'], ['APÉRITIF', 'SIGNAL', '#2f6a4a'], ['CHICORÉE', 'DU CANAL', '#7a4a2c'], ['SAVON', 'DES QUAIS', '#27457a']];
  function stationMur(c, r, l, h) {
    degrade(c, 0, 0, l, 262, '#0b1622', '#31505a'); degrade(c, 0, 0, l, 120, 'rgba(8,14,24,.95)', 'rgba(8,14,24,0)');
    for (let y = 74; y < 232; y += 7) { c.fillStyle = 'rgba(10,22,30,.3)'; c.fillRect(0, y, l, .7); c.fillStyle = 'rgba(190,225,225,.05)'; c.fillRect(0, y + .7, l, .8); }
    for (let x = 0; x < l; x += 14) { c.fillStyle = 'rgba(10,22,30,.2)'; c.fillRect(x, 74, .7, 158); }
    for (let x = 60; x < l; x += 175) { c.strokeStyle = 'rgba(8,14,22,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 232); c.lineTo(x, 110); c.quadraticCurveTo(x, 30, x + 70, -6); c.stroke(); c.strokeStyle = 'rgba(140,180,185,.14)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 3, 232); c.lineTo(x - 3, 110); c.quadraticCurveTo(x - 3, 30, x + 67, -6); c.stroke(); }
    c.fillStyle = '#6a4630'; c.fillRect(0, 96, l, 5); c.fillRect(0, 212, l, 5); c.fillStyle = 'rgba(255,220,170,.2)'; c.fillRect(0, 96, l, 1); c.fillRect(0, 212, l, 1);
    let k = 0;
    for (let x = 84; x < l - 160; x += 262) {                  // réclames : cadre de faïence bleue, fond crème, lettres peintes
      const R = RECLAMES[k++ % RECLAMES.length], y = 112, w = 142, hh = 86;
      if (k === 3) { c.fillStyle = '#16307a'; c.fillRect(x - 4, 138, 150, 34); c.fillStyle = '#e4e8ee'; c.fillRect(x - 1, 141, 144, 28); c.fillStyle = '#16307a'; c.fillRect(x + 1, 143, 140, 24); txt(c, 'SAINT-MARTIN', x + 71, 155.5, 12, '#e4e8ee', 2.4); continue; }
      c.fillStyle = '#24407c'; c.fillRect(x, y, w, hh); c.fillStyle = '#5c7ab0'; c.fillRect(x, y, w, 2); c.fillStyle = '#b9ae90'; c.fillRect(x + 7, y + 7, w - 14, hh - 14);
      for (const cx of [x + 3.5, x + w - 3.5]) for (let yy = y + 6; yy < y + hh - 4; yy += 9) { c.fillStyle = '#c9a23a'; c.fillRect(cx - 1.4, yy, 2.8, 2.8); }
      txt(c, R[0], x + w / 2, y + 30, 9, '#3a3026', 2.2); txt(c, R[1], x + w / 2, y + 52, 15, R[2], 1.6); c.fillStyle = R[2]; c.fillRect(x + 26, y + 66, w - 52, 2);
      if (r() < .6) { c.fillStyle = 'rgba(10,18,26,.6)'; P(c, [x + 7 + r() * 60, y + 7, x + 60 + r() * 60, y + 7, x + 40 + r() * 50, y + 30 + r() * 30], 'rgba(49,80,90,.9)'); }         // carreaux tombés
      c.fillStyle = 'rgba(12,24,34,.38)'; c.fillRect(x, y, w, hh);
    }
    for (let i = 0; i < l / 40; i++) { const x = r() * l, hh = 30 + r() * 110; degrade(c, x, 74, 2 + r() * 5, hh, 'rgba(8,16,22,.35)', 'rgba(8,16,22,0)'); }      // coulures
    // quai d'en face, fosse, rails
    c.fillStyle = '#7f9a9a'; c.fillRect(0, 232, l, 2); c.fillStyle = '#1c2c34'; c.fillRect(0, 234, l, 12); c.fillStyle = '#081018'; c.fillRect(0, 246, l, h);
    c.fillStyle = '#4c6a76'; c.fillRect(0, 252, l, 1); c.fillRect(0, 258, l, 1);
    // matériel de la Brigade : lampes de chantier, mât d'écoute, tourets de câble
    for (const x of [230, 760, 1180]) { c.fillStyle = '#0c141c'; c.fillRect(x - 1, 196, 2, 36); c.fillRect(x - 6, 190, 12, 8); c.fillStyle = '#ffd9a0'; c.fillRect(x - 4, 192, 8, 4); plus(c, () => { lueur(c, x, 196, 80, '#ffb870', .3); lueur(c, x, 234, 90, '#ffb870', .2, 9); P(c, [x - 5, 198, x + 5, 198, x + 60, 232, x - 60, 232], 'rgba(255,190,120,.07)'); }); }
    for (const x of [470, 1010]) { c.fillStyle = '#0c141c'; c.fillRect(x, 150, 2, 82); for (let q = 0; q < 4; q++) c.fillRect(x - 10 + q * 2, 150 + q * 7, 22 - q * 4, 1.4); c.fillRect(x - 7, 204, 16, 14); c.fillStyle = ORANGE; c.fillRect(x - 4, 208, 10, 2); c.fillStyle = '#0c141c'; c.beginPath(); c.arc(x + 40, 222, 10, 0, U.TAU); c.fill(); c.fillStyle = '#31505a'; c.beginPath(); c.arc(x + 40, 222, 3.4, 0, U.TAU); c.fill(); }
    brume(c, l, 60, 262, '#14283a', .3);
  }
  function stationRame(c, r, l, h) {
    let x = 140;
    for (let k = 0; k < 3; k++) {                              // trois voitures d'avant-guerre, vert wagon, une de première en rouge
      const w = 246, top = 176, col = k === 1 ? '#5a2a26' : '#24403a', cl = k === 1 ? '#7a3a32' : '#32564e';
      P(c, [x, 256, x, top + 8, x + 8, top, x + w - 8, top, x + w, top + 8, x + w, 256], col); c.fillStyle = cl; c.fillRect(x + 6, top, w - 12, 2); c.fillStyle = '#16262a'; c.fillRect(x + 12, top - 5, w - 24, 5); for (let v = x + 30; v < x + w - 30; v += 44) c.fillRect(v, top - 9, 16, 4);
      for (let f = 0; f < 7; f++) { const fx = x + 14 + f * 32, porte = f === 2 || f === 5; c.fillStyle = '#0a141c'; c.fillRect(fx, top + 16, porte ? 20 : 24, porte ? 60 : 24); c.fillStyle = 'rgba(140,190,200,.13)'; c.fillRect(fx, top + 16, porte ? 20 : 24, 3); if (porte) { c.fillStyle = col; c.fillRect(fx + 9.4, top + 16, 1.2, 60); c.fillRect(fx, top + 44, 20, 16); } }
      c.fillStyle = '#c9a23a'; c.fillRect(x + 4, top + 46, w - 8, 1.2); c.fillStyle = 'rgba(8,14,20,.4)'; c.fillRect(x, 244, w, 12);
      if (k === 2) plus(c, () => { c.fillStyle = 'rgba(150,240,255,.5)'; c.fillRect(x + 14 + 3 * 32, top + 16, 24, 24); lueur(c, x + 122, top + 28, 50, NACRE, .3); });       // un écran de la Brigade veille dans la dernière voiture
      x += w + 6;
    }
    c.fillStyle = '#16262a'; P(c, [x - 6, 256, x - 6, 186, x + 18, 196, x + 26, 256], '#1a2e2e'); c.fillStyle = '#0a141c'; c.fillRect(x - 2, 198, 14, 16);
    brume(c, l, 150, 262, '#14283a', .22);
  }
  // ── galeries vues par les ouvertures du mur ──
  function galerie(c, r, l, h, pal, eau) {
    degrade(c, 0, 0, l, 300, pal[0], pal[1]);
    for (let x = 30; x < l; x += 150) {                         // enfilade d'arches qui s'éloignent, une lueur au bout
      for (let k = 4; k >= 0; k--) { const w = 34 + k * 20, hh = 60 + k * 32, y0 = 258 - k * 2; c.fillStyle = U.teinte(pal[2], pal[3], k / 4); c.beginPath(); c.moveTo(x - w / 2, y0); c.lineTo(x - w / 2, y0 - hh + w / 2); c.arc(x, y0 - hh + w / 2, w / 2, U.PI, 0); c.lineTo(x + w / 2, y0); c.closePath(); c.fill(); }
      plus(c, () => { lueur(c, x, 222, 46, pal[4], .5); lueur(c, x, 252, 60, pal[4], .3, 10); });
      if (eau) { c.fillStyle = 'rgba(190,235,240,.25)'; for (let q = 0; q < 5; q++) c.fillRect(x - 10 + q * 5 + r() * 2, 196 + r() * 8, 1, 60); }
    }
    for (let i = 0; i < l / 30; i++) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(r() * l, 100 + r() * 150, 14 + r() * 30, 1); }
    brume(c, l, 120, 262, pal[1], .35);
  }
  function piliersLoin(c, r, l, h, pal) {                       // piliers plus proches, à contre-jour, entre lesquels pendent des câbles
    let x = 40 + r() * 60;
    while (x < l - 40) { const w = 24 + r() * 26; degrade(c, x, 60, w, 210, pal[0], pal[1]); c.fillStyle = 'rgba(255,235,200,.1)'; c.fillRect(x, 60, 2, 210); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + w - 4, 60, 4, 210); if (r() < .5) { c.fillStyle = pal[1]; c.fillRect(x - 6, 250, w + 12, 12); } x += w + 120 + r() * 160; }
    c.strokeStyle = U.alpha(ORANGE, .5); c.lineWidth = 1; c.beginPath(); c.moveTo(0, 150); for (let q = 0; q <= l; q += 90) c.quadraticCurveTo(q + 45, 164, q + 90, 150); c.stroke();
    brume(c, l, 170, 262, pal[2], .3);
  }
  // voûte ou ciel de carrière : plan de parallaxe 1, du haut de l'écran jusqu'au sommet du mur
  function voute(c, r, l, h, pal, mode) {
    degrade(c, 0, -2, l, 96, pal[0], pal[1]); c.clearRect(0, 92, l, h);
    if (mode === 'brique') { for (let y = 6; y < 90; y += 9) { c.fillStyle = 'rgba(8,6,12,.4)'; c.fillRect(0, y, l, 1); const dec = ((y / 9) | 0) % 2 ? 12 : 0; for (let x = dec; x < l; x += 24) c.fillRect(x, y, 1, 9); } for (let x = 100; x < l; x += 240) { c.fillStyle = 'rgba(8,6,12,.5)'; c.fillRect(x, 0, 10, 92); c.fillStyle = 'rgba(255,220,180,.07)'; c.fillRect(x, 0, 2, 92); } }
    else { for (let i = 0; i < l / 26; i++) { const x = r() * l, y = r() * 80, w = 30 + r() * 80; c.fillStyle = r() < .5 ? 'rgba(255,235,200,.05)' : 'rgba(6,5,10,.3)'; P(c, [x, y, x + w, y + (r() - .5) * 8, x + w * .9, y + 6 + r() * 8, x + w * .1, y + 5 + r() * 6], c.fillStyle); } for (let i = 0; i < l / 120; i++) { const x = r() * l; c.strokeStyle = 'rgba(6,5,10,.55)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, 20 + r() * 20); c.lineTo(x + 20 + r() * 30, 50 + r() * 20); c.lineTo(x + 30 + r() * 40, 92); c.stroke(); } }
    c.fillStyle = pal[2]; c.fillRect(0, 86, l, 6); c.fillStyle = 'rgba(255,235,200,.1)'; c.fillRect(0, 86, l, 1);
    for (let i = 0; i < l / 170; i++) { const x = 40 + r() * (l - 80); P(c, [x - 3, 90, x + 3, 90, x + .8, 100 + r() * 10], pal[2]); }                  // gouttes de calcite
    degrade(c, 0, -2, l, 60, 'rgba(5,4,10,.85)', 'rgba(5,4,10,0)');
  }

  // ═════════ VIE DU DÉCOR (repère monde, chaque image) ═════════
  function vivant(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue(), L = Lumiere, Pa = Particules;
    noirDebut();
    for (const p of Monde.plateformes) {
      if (!p.deco || p.x > C.x + lv + 120 || p.x + p.l < C.x - 120) continue;
      for (const o of p.deco) {
        const x = p.x + o[1], y = p.y, q = o[2] || {}; if (x < C.x - 120 || x > C.x + lv + 120) continue;
        switch (o[0]) {
          case 'lampe': { const f = .85 + .15 * Math.sin(t * 13 + x) * Math.sin(t * 7.3 + x * .3); L.halo(x, y - 57, 30 * f, '#ffd9a0', .8); L.halo(x, y - 20, 64, '#ffc890', .16); Decors.refletLumiere(x, y - 2, 40, '#ffd9a0', .5); break; }
          case 'applique': { const hh = q.h || 104, f = Math.sin(t * 2.3 + x * .7) > .93 ? .5 : 1; L.halo(x, y - hh, 20 * f, q.froid ? '#9fd8ff' : '#ffb870', .75 * f); L.halo(x, y - hh * .5, 70, q.froid ? '#9fd8ff' : '#ffb870', .13 * f); Decors.refletLumiere(x, y - 2, 34, q.froid ? '#9fd8ff' : '#ffb870', .4 * f); break; }
          case 'balise': case 'relais': { const hh = o[0] === 'relais' ? 56 : (q.h || 96), on = ((t * 1.6 + x * .013) % 1) < .3; if (on) L.halo(x, y - hh, 13, '#ff5a36', .9); c.fillStyle = on ? '#ffb090' : '#7a2a1c'; c.fillRect(x - 1.6, y - hh - 1.6, 3.2, 3.2); break; }
          case 'regard': {                                    // la pluie de la rue tombe par le regard
            if (U.rv() < .5) Pa.emet(Pa.GOUTTE, x + (U.rv() - .5) * 20, y - 128, (U.rv() - .5) * 12, 380 + U.rv() * 120, .32, 1.1, '#cfe9ff', 300);
            if (U.rv() < .12) Pa.gerbe(x + (U.rv() - .5) * 22, y, 1, 0, .5);
            L.halo(x, y - 6, 34, '#8fc4ff', .22, 9); L.halo(x, y - 124, 16, '#bfe0ff', .5); break;
          }
          case 'cierges': {                                   // flammes : chacune danse à son rythme, l'ensemble éclaire le mur d'os
            const n = q.n || 3; let s = 0;
            for (let i = 0; i < n; i++) { const fx = x + (i - (n - 1) / 2) * 9, h = 6 + ((i * 7 + n * 3) % 5) * 2.2, fl = .75 + .25 * Math.sin(t * (9 + i * 2.3) + x + i * 1.7) * Math.sin(t * 4.1 + i), dx = Math.sin(t * 6.3 + i * 2.1 + x) * .7, fy = y - 36 - h; s += fl;
              c.fillStyle = '#ff9a3a'; c.beginPath(); c.moveTo(fx - 1.5, fy - .4); c.lineTo(fx + dx, fy - 6.4 * fl); c.lineTo(fx + 1.5, fy - .4); c.closePath(); c.fill(); c.fillStyle = '#fff2c0'; c.fillRect(fx - .6, fy - 3 * fl, 1.2, 2.6 * fl); L.halo(fx, fy - 3, 6.5 * fl, '#ffcf8a', .85); }
            s /= n; L.halo(x, y - 46, (30 + n * 7) * s, '#ffb060', .5); L.halo(x, y - 16, 40 + n * 6, '#ffa050', .14 * s); Decors.refletLumiere(x, y - 2, 26 + n * 4, '#ffb060', .5 * s);
            if (U.rv() < .012 * n) Pa.emet(Pa.FUMEE, x + (U.rv() - .5) * n * 8, y - 52, (U.rv() - .5) * 6, -16, 1.2, 2.2, '#4a4450', -4);
            break; }
          case 'dispensaire': if (q.ouvert) { L.halo(x, y - 36, 46, '#ffc890', .5); Decors.refletLumiere(x, y - 2, 40, '#ffc890', .6); } else if (((t * 1.2) % 1) < .5) L.halo(x, y - 56, 10, '#ff5a36', .5); break;
          case 'atelier': { const ouv = Sous.atelier || 0; L.halo(x, y - 66, 14, '#ffcf8a', .8);
            if (ouv > 0) {
              // la porte coulisse : derrière, l'atelier — lumière chaude, établi, postes empilés, une bobine qui tourne, un vumètre qui bat
              c.save(); c.beginPath(); c.rect(x - 32, y - 94, 64 * ouv, 94); c.clip();
              const g = c.createLinearGradient(0, y - 94, 0, y); g.addColorStop(0, '#ffe6b4'); g.addColorStop(.55, '#f4b266'); g.addColorStop(1, '#b8683a'); c.fillStyle = g; c.fillRect(x - 32, y - 94, 64, 94);
              c.fillStyle = 'rgba(120,60,30,.35)'; c.fillRect(x - 32, y - 30, 64, 30); P(c, [x - 32, y, x - 14, y - 30, x + 14, y - 30, x + 32, y], 'rgba(255,220,160,.35)');
              c.fillStyle = '#7a4226'; c.fillRect(x - 26, y - 78, 30, 1.6); c.fillRect(x - 26, y - 58, 30, 1.6); c.fillRect(x + 6, y - 44, 26, 2.4); c.fillRect(x + 8, y - 42, 2, 12); c.fillRect(x + 28, y - 42, 2, 12);
              for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#8a4a2c' : '#6a3a24'; c.fillRect(x - 25 + i * 10, y - 87 + (i % 2) * 2, 8, 9 - (i % 2) * 2); c.fillRect(x - 24 + i * 9.4, y - 66, 7.4, 8); }
              c.fillStyle = '#5a2e1c'; c.fillRect(x + 10, y - 56, 16, 12); c.fillStyle = '#ffe9b0'; c.fillRect(x + 12, y - 54, 7, 4);
              c.fillStyle = '#8a2a1e'; c.fillRect(x + 12 + (.5 + .5 * Math.sin(t * 7.3) * Math.sin(t * 2.9)) * 5.6, y - 54, 1, 4);                     // l'aiguille du vumètre
              for (const bx of [-17, -5]) { c.save(); c.translate(x + bx, y - 46); c.rotate(t * (bx < -10 ? 2.4 : 3.1)); c.fillStyle = '#5a2e1c'; c.beginPath(); c.arc(0, 0, 4.6, 0, U.TAU); c.fill(); c.fillStyle = '#f4b266'; c.fillRect(-.7, -4, 1.4, 8); c.fillRect(-4, -.7, 8, 1.4); c.restore(); }
              c.strokeStyle = '#5a2e1c'; c.lineWidth = .8; c.beginPath(); c.moveTo(x + 2, y - 94); c.lineTo(x + 2 + Math.sin(t * 1.3) * 1.6, y - 76); c.stroke(); c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(x + 2 + Math.sin(t * 1.3) * 1.8, y - 74, 2.4, 0, U.TAU); c.fill();
              c.strokeStyle = 'rgba(90,46,28,.7)'; c.beginPath(); c.moveTo(x - 32, y - 90); c.quadraticCurveTo(x - 8, y - 80, x + 32, y - 88); c.stroke();
              c.restore();
              c.fillStyle = '#17131a'; c.fillRect(x - 32 + 64 * ouv - 2.5, y - 94, 2.5, 94);                                                           // le chant de la porte
              L.halo(x + 2, y - 74, 16, '#fff0c8', .8 * ouv);
              c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .13 * ouv; P(c, [x - 32, y - 94, x - 32 + 64 * ouv, y - 94, x + 150 * ouv, y + 14, x - 150, y + 14], '#ffd9a0'); c.globalAlpha = .1 * ouv; P(c, [x - 32, y - 60, x - 32 + 64 * ouv, y - 60, x + 70 * ouv, y + 14, x - 70, y + 14], '#ffe9c0'); c.restore(); L.halo(x, y - 46, 90 * ouv, '#ffcf8a', .32 * ouv); Decors.refletLumiere(x, y - 2, 70, '#ffcf8a', ouv); }
            break; }
        }
      }
    }
    // la perle dans le noir : un souffle cyan autour du héros, et la poussière de calcaire qui dérive dans sa lumière
    if (Sous.noir > .3 && Joueur.vivant) {
      const J = Joueur, pe = U.borne(Sous.perle, 0, 1), k = U.borne((Sous.noir - .3) * 2, 0, 1);
      L.halo(J.x, J.y - 44, 40 + 26 * pe, '#5cecff', .13 * pe * k); L.halo(J.x + J.face * 6, J.y - 62, 9 + 5 * pe, '#bff8ff', .5 * pe * k); Decors.refletLumiere(J.x, J.y - 2, 30, '#5cecff', .35 * pe * k);
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#cfefff';
      for (let i = 0; i < 16; i++) {
        const ph = i * 2.399, px = J.x + Math.sin(t * (.21 + i * .017) + ph) * (30 + i * 5.5) + Math.sin(t * .9 + i) * 4, py = J.y - 44 + Math.cos(t * (.17 + i * .013) + ph * 1.7) * (20 + (i % 5) * 9) - ((t * (3 + i % 4) + i * 11) % 30) + 15;
        const d = Math.hypot(px - J.x, py - (J.y - 44)) / (58 + 64 * pe), al = (1 - d) * (.35 + .25 * Math.sin(t * 2.3 + i * 1.3)) * pe * k; if (al <= .02) continue;
        c.globalAlpha = Math.min(.7, al); const sz = .9 + (i % 3) * .45; c.fillRect(px, py, sz, sz);
      }
      c.restore();
    }
    if (Decors.actuel && Decors.actuel.goutte && U.rv() < .22) { const x = C.x + U.rv() * lv, s = Monde.sol(x, C.sol - 40); if (s != null) Pa.emet(Pa.GOUTTE, x, s - 126, 0, 260, .46, 1, '#bfe4ee', 500); }      // la voûte suinte
  }

  // ═════════ CALQUES : le noir, les ombres, le fondu ═════════
  const N = { t: null, trou: null, ombre: null, actif: false, L: 0 };
  function sprites() {
    if (N.trou) return;
    let s = N.trou = document.createElement('canvas'); s.width = s.height = 64; let g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.72)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    s = N.ombre = document.createElement('canvas'); s.width = 64; s.height = 32; g = s.getContext('2d');
    gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(4,3,12,0)'); gr.addColorStop(.2, 'rgba(4,3,12,.62)'); gr.addColorStop(.8, 'rgba(4,3,12,.62)'); gr.addColorStop(1, 'rgba(4,3,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 32);
    g.globalCompositeOperation = 'destination-in'; gr = g.createLinearGradient(0, 0, 0, 32); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.5, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 32);
  }
  function mien() { return !!(Decors.actuel && Decors.actuel.m05); }
  // début d'image : le calque est rempli de noir, percé autour du héros (la perle) et des boss
  function noirDebut() {
    N.actif = false; if (!mien() || !(Sous.noir > .01)) return;
    sprites(); const L = Ecran.L, H = Ecran.H;
    if (!N.t || N.L !== L) { N.t = Ecran.tampon(L, H, .5); N.L = L; }
    const n = N.t.c, v = Lumiere.vue, k = v.e / Ecran.RS, J = Joueur;
    n.globalCompositeOperation = 'source-over'; n.globalAlpha = 1; n.clearRect(0, 0, L, H); n.fillStyle = 'rgba(5,6,18,' + (Sous.noir * .93).toFixed(3) + ')';      // un noir bleuté, jamais bouché : la voûte et les arcs se devinent n.fillRect(0, 0, L, H);
    n.globalCompositeOperation = 'destination-out';
    const pe = U.borne(Sous.perle, 0, 1), r = (58 + 64 * pe) * (J.vivant ? 1 : .6); n.globalAlpha = .34 + .6 * pe; n.drawImage(N.trou, (J.x - v.x) * k - r, (J.y - 34 - v.y) * k - r, r * 2, r * 2);
    N.actif = true;
  }
  function noirPerce() {
    if (!N.actif) return;
    const n = N.t.c, v = Lumiere.vue, k = v.e / Ecran.RS, Lu = Lumiere;
    for (let i = 0; i < Lu.n; i++) { const r = Lu.hrx[i] * 2.2 * k + 5; if (r < 9) continue; const ry = Lu.hry[i] * 2.2 * k + 5; n.globalAlpha = Math.min(1, Lu.ha[i] * .9); n.drawImage(N.trou, (Lu.hx[i] - v.x) * k - r, (Lu.hy[i] - v.y) * k - ry, r * 2, ry * 2); }
    n.lineCap = 'round'; n.strokeStyle = '#fff';
    for (let i = 0; i < Lu.nr; i++) { const q = Lu.rayons[i]; n.globalAlpha = Math.min(1, q.a * .5); n.lineWidth = q.ep * 6 * k + 4; n.beginPath(); n.moveTo((q.x1 - v.x) * k, (q.y1 - v.y) * k); n.lineTo((q.x2 - v.x) * k, (q.y2 - v.y) * k); n.stroke(); }
  }
  const rendu0 = Lumiere.rendu;
  Lumiere.rendu = function (c) { noirPerce(); rendu0.call(this, c); };
  const dessus0 = Decors.dessus;
  Decors.dessus = function (c, t) {
    if (mien()) {
      const L = Ecran.L, H = Ecran.H, v = Lumiere.vue, k = v.e / Ecran.RS, J = Joueur, bd = Decors.actuel.ambiance.bande;
      if (Sous.nOmbres) {                                       // bandes d'ombre : là, personne ne te voit
        sprites();
        for (let i = 0; i < Sous.nOmbres; i++) { const o = Sous.ombres[i], x0 = (o.x0 - 16 - v.x) * k, x1 = (o.x1 + 16 - v.x) * k; if (x1 < 0 || x0 > L) continue; const p = Monde.solSous((o.x0 + o.x1) / 2, Monde.cam.sol - 60), y = ((p ? p.y : Monde.cam.sol) - v.y) * k; c.drawImage(N.ombre, x0, y - 132 * k, x1 - x0, (132 + bd) * k); }
      }
      if (N.actif) { c.drawImage(N.t.cv, 0, 0, L, H); N.actif = false; }
      if (Sous.cache && J.vivant && Sous.endormies() > 0) {      // œil fermé : caché
        const x = (J.x - v.x) * k, y = (J.y - 84 - v.y) * k; c.save(); c.strokeStyle = NACRE; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - 5, 9, U.PI * .2, U.PI * .8); c.stroke();
        c.beginPath(); for (let q = -1; q <= 1; q++) { c.moveTo(x + q * 5.4, y + 4 - Math.abs(q) * 1.4); c.lineTo(x + q * 7.4, y + 8 - Math.abs(q) * 1.8); } c.stroke(); c.restore();
      }
    }
    dessus0.call(this, c, t);
    if (Sous.fondu > .005 && mien()) { c.fillStyle = 'rgba(4,3,10,' + Math.min(1, Sous.fondu).toFixed(3) + ')'; c.fillRect(0, 0, Ecran.L, Ecran.H); }
  };

  // ═════════ AVANT-PLANS (en haut : câbles, tuyaux ; tout en bas : ce qui traîne au bord du cadre) ═════════
  function avantCables(c, r, l, h, col, bas) {
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 10); for (let x = 0; x < l; x += 300) c.quadraticCurveTo(x + 150, 44, x + 300, 10); c.stroke();
    c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 4); for (let x = 0; x < l; x += 500) c.quadraticCurveTo(x + 250, 30, x + 500, 4); c.stroke();
    for (let x = 150; x < l; x += 600) { c.fillStyle = col; c.fillRect(x - 5, 36, 10, 12); plus(c, () => lueur(c, x, 50, 26, '#ff8a3a', .35)); }
    if (bas) bas();
    degrade(c, 0, h - 40, l, 40, 'rgba(4,3,10,0)', 'rgba(4,3,10,.5)');
  }

  function def(id, o) { o.m05 = true; o.plateforme = plateforme; o.objets = OBJETS; o.vivant = vivant; Decors.def(id, o); }
  def('m05-station', {
    ambiance: { pluie: 0, vent: 0, reflets: .4, bande: 16, voileBas: '#060a14', voileForce: .6 }, goutte: true,
    ciel(c, L, H, r) { degrade(c, 0, 0, L, H, '#070d16', '#162a36'); },
    plans: [
      { parallaxe: .62, largeur: 1310, peint: stationMur },
      { parallaxe: .84, largeur: 1700, peint: stationRame }
    ],
    avant: { parallaxe: 1.4, largeur: 1500, peint(c, r, l, h) { avantCables(c, r, l, h, '#05080e', () => { for (let x = 90; x < l; x += 520) { c.fillStyle = '#05080e'; c.fillRect(x, h - 20, 150, 20); c.fillRect(x + 20, h - 30, 60, 12); c.fillStyle = 'rgba(140,190,200,.16)'; c.fillRect(x, h - 20, 150, 1.2); } }); } }
  });
  def('m05-collecteur', {
    ambiance: { pluie: 0, vent: 0, reflets: .46, bande: 16, voileBas: '#04080a', voileForce: .62 }, goutte: true,
    ciel(c, L, H, r) { degrade(c, 0, 0, L, H, '#0a0910', '#161a1e'); },
    plans: [
      { parallaxe: .4, largeur: 900, finesse: .7, peint(c, r, l, h) { galerie(c, r, l, h, ['#0c1014', '#1c2a2c', '#06080c', '#243234', '#ffb060'], true); } },
      { parallaxe: 1, largeur: 1200, peint(c, r, l, h) { voute(c, r, l, h, ['#08070c', '#2c2630', '#141018'], 'brique'); } }
    ],
    avant: { parallaxe: 1.4, largeur: 1500, peint(c, r, l, h) { avantCables(c, r, l, h, '#050608', () => { c.fillStyle = '#050608'; c.fillRect(0, h - 12, l, 12); for (let x = 60; x < l; x += 380) { c.beginPath(); c.arc(x, h - 12, 16, 0, U.TAU); c.fill(); c.fillRect(x - 3, h - 46, 6, 34); } c.fillStyle = 'rgba(150,220,230,.14)'; c.fillRect(0, h - 12, l, 1.2); }); } }
  });
  def('m05-carrieres', {
    ambiance: { pluie: 0, vent: 0, reflets: .14, bande: 14, voileBas: '#08060c', voileForce: .62 }, goutte: true,
    ciel(c, L, H, r) { degrade(c, 0, 0, L, H, '#08070e', '#14121c'); },
    plans: [
      { parallaxe: .36, largeur: 900, finesse: .7, peint(c, r, l, h) { galerie(c, r, l, h, ['#0e0e1a', '#2a2a3c', '#0a0a14', '#4a4252', '#ffd9a0'], false); } },
      { parallaxe: .7, largeur: 1300, peint(c, r, l, h) { piliersLoin(c, r, l, h, ['#2a2634', '#5a4e50', '#1c1a2a']); } },
      { parallaxe: 1, largeur: 1200, peint(c, r, l, h) { voute(c, r, l, h, ['#07060c', '#3a3236', '#1c181e'], 'roche'); } }
    ],
    avant: { parallaxe: 1.4, largeur: 1500, peint(c, r, l, h) { avantCables(c, r, l, h, '#060509', () => { for (let x = 40; x < l; x += 430) P(c, [x, h, x + 30, h - 26, x + 70, h - 34, x + 120, h - 18, x + 150, h], '#060509'); }); } }
  });
  def('m05-ossuaire', {
    ambiance: { pluie: 0, vent: 0, reflets: .1, bande: 14, voileBas: '#040308', voileForce: .66 }, goutte: true,
    ciel(c, L, H, r) { degrade(c, 0, 0, L, H, '#050409', '#0e0c14'); },
    plans: [
      { parallaxe: .4, largeur: 900, finesse: .7, peint(c, r, l, h) { galerie(c, r, l, h, ['#08070e', '#1a1824', '#050409', '#2a2632', '#bfe0ff'], false); for (let x = 105; x < l; x += 150) for (let k = 0; k < 4; k++) crane(c, x, 150 + k * 16, 1.6, 'rgba(150,145,160,.5)', '#0a0910'); } },
      { parallaxe: 1, largeur: 1200, peint(c, r, l, h) { voute(c, r, l, h, ['#040308', '#1e1c26', '#100e16'], 'roche'); } }
    ],
    avant: { parallaxe: 1.4, largeur: 1500, peint(c, r, l, h) { avantCables(c, r, l, h, '#030306', () => { for (let x = 120; x < l; x += 470) { crane(c, x, h - 9, 3.2, '#08070c', '#030306'); crane(c, x + 30, h - 6, 2.4, '#08070c', '#030306'); } }); } }
  });
})();
