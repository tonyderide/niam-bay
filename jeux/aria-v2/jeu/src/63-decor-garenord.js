'use strict';
// ───────── Décor « garenord » : la gare du Nord à l'aube — le hall sous la verrière, les quais, puis les voies vues du toit d'un train lancé. ─────────
// Particularité : le décor DÉFILE tout seul. Le monde du moteur reste fixe (les toits des voitures sont des plateformes) ; c'est le fond qui file.
//   GareNord.vitesse   vitesse du train (unités/s) — réglée par la mission ; GareNord.defile = chemin parcouru (intégré par la mission)
//   GareNord.bouche    abscisse monde (au départ) de la sortie de la halle : à gauche la verrière, à droite le ciel
//   GareNord.tunnel    0…1 : obscurité du tunnel ; GareNord.sens = +1 on y entre (le noir arrive par la droite), −1 on en sort
// Le noir du tunnel est un calque percé par TOUTES les lumières déposées dans Lumiere (tirs, flammes, visières, explosions) :
// l'écran n'est éclairé que par le combat. Faute de crochet moteur « calque après le monde », on enveloppe Lumiere.rendu (voir demandes/tour2-mission3.md).
const GareNord = { vitesse: 0, defile: 0, bouche: 1e9, tunnel: 0, sens: 1, eclat: 0, noir: false, T: null, lampes: 0 };
(function () {
  const D = Dessin, G = GareNord;
  const AIR = '#f2a27c';
  function brume(c, larg, y0, y1, col, a) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, a)); c.fillStyle = g; c.fillRect(0, y0, larg, y1 - y0 + 80); }
  function P(c, pts, col) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function lueur(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.alpha(col, a)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

  // ── dehors, très loin : la butte Montmartre et le Sacré-Cœur dans la brume rose ──
  function peintVille(c, r, l, h) {
    const base = 236;
    // butte
    P(c, [0, base - 6, 180, base - 14, 420, base - 44, 560, base - 62, 700, base - 66, 860, base - 48, 1040, base - 20, l, base - 6, l, h, 0, h], '#a57f9c');
    // Sacré-Cœur : campanile, grand dôme, deux petits
    const x = 640, y = base - 64, cl = '#c79bb0', om = '#a07d9b', lu = '#ffd2b0';
    c.fillStyle = om; c.fillRect(x - 30, y - 16, 62, 18); c.fillRect(x - 46, y - 44, 9, 46);
    P(c, [x - 47.5, y - 44, x - 41.5, y - 58, x - 35.5, y - 44], om);
    P(c, [x - 9, y - 16, x - 10, y - 30, x - 5, y - 42, x, y - 50, x + 1.2, y - 58, x + 2.4, y - 50, x + 7, y - 42, x + 12, y - 30, x + 11, y - 16], cl);
    P(c, [x - 26, y - 16, x - 26, y - 23, x - 21, y - 30, x - 16, y - 23, x - 16, y - 16], cl); P(c, [x + 17, y - 16, x + 17, y - 23, x + 22, y - 30, x + 27, y - 23, x + 27, y - 16], cl);
    c.fillStyle = lu; c.fillRect(x + 9.5, y - 30, 1.6, 14); c.fillRect(x + 30.4, y - 16, 1.6, 18); c.fillRect(x - 38.2, y - 44, 1.4, 44); c.fillRect(x + 25.6, y - 23, 1.2, 7);
    // toits lointains : une ligne brisée, quelques cheminées
    let px = -10; c.fillStyle = '#8a6f97';
    while (px < l + 10) { const w = 26 + r() * 60, hh = 8 + r() * 26; c.fillRect(px, base - hh, w, h); if (r() < .5) c.fillRect(px + 4 + r() * (w - 10), base - hh - 3 - r() * 5, 3, 9); if (r() < .25) { c.fillStyle = '#ffd2b0'; c.fillRect(px + w - 1.2, base - hh, 1.2, hh); c.fillStyle = '#8a6f97'; } px += w; }
    brume(c, l, base - 70, base + 30, AIR, .85);
  }
  // ── dehors, à mi-distance : immeubles de rapport, zinc et cheminées, à contre-jour ──
  function peintImmeubles(c, r, l, h) {
    let x = -20;
    while (x < l + 20) {
      const w = 60 + r() * 90, top = 178 + r() * 40, mur = r() < .5 ? '#6a547e' : '#735c86';
      c.fillStyle = mur; c.fillRect(x, top + 16, w, h);
      P(c, [x - 2, top + 16, x + 4, top, x + w - 4, top, x + w + 2, top + 16], '#7f7098');
      c.fillStyle = '#ffc09a'; c.fillRect(x + 4, top, w - 8, 1); c.fillRect(x + w - 1.4, top + 16, 1.4, h);
      for (let k = 0; k < 3; k++) { const cx = x + 6 + r() * (w - 18), cw = 5 + r() * 9, ch = 6 + r() * 10; c.fillStyle = '#5c4a74'; c.fillRect(cx, top - ch, cw, ch + 2); c.fillStyle = '#ffc09a'; c.fillRect(cx + cw - 1, top - ch, 1, ch); }
      const n = Math.floor((w - 8) / 13);
      for (let fy = top + 24; fy < 300; fy += 20) for (let i = 0; i < n; i++) { c.fillStyle = r() < .1 ? '#f6c890' : '#5a4672'; c.fillRect(x + 6 + i * 13, fy, 6, 11); }
      x += w + (r() < .3 ? 6 + r() * 16 : 0);
    }
    brume(c, l, 170, 300, AIR, .8);
  }
  // ── dehors, près : le faisceau de voies — mur de soutènement, armoires, mâts de signaux ──
  function peintVoies(c, r, l, h) {
    const y = 236;
    c.fillStyle = '#3a2f52'; c.fillRect(0, y, l, h); c.fillStyle = '#6d5a80'; c.fillRect(0, y, l, 1.6);
    for (let x = 0; x < l; x += 64) { c.fillStyle = '#2f2646'; c.fillRect(x + 8, y + 10, 48, 60); P(c, [x + 8, y + 10, x + 16, y + 4, x + 48, y + 4, x + 56, y + 10], '#2f2646'); }
    for (let k = 0; k < 4; k++) { const x = 40 + k * (l / 4) + r() * 60, wd = 30 + r() * 50; c.fillStyle = U.choix(r, ['#7a4a6a', '#4d6a8a', '#8a6a4a']); c.globalAlpha = .5; c.fillRect(x, y + 14 + r() * 10, wd, 9); c.globalAlpha = 1; }
    for (let k = 0; k < 3; k++) {       // mâts de signaux
      const x = 90 + k * (l / 3) + r() * 80, hh = 46 + r() * 22;
      c.fillStyle = '#2a2240'; c.fillRect(x, y - hh, 2.2, hh); c.fillRect(x - 4, y - hh - 12, 10, 14); c.fillRect(x - 8, y - 4, 18, 5);
      c.fillStyle = k % 2 ? '#ff5a36' : '#7dffb8'; c.fillRect(x - .6, y - hh - 9 + (k % 2 ? 0 : 6), 3.2, 3.2);
      c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x + 1, y - hh - 6, 12, k % 2 ? '#ff5a36' : '#7dffb8', .5); c.restore();
    }
    brume(c, l, y - 30, y + 60, AIR, .32);
  }
  // ── la halle, au fond : le grand pignon vitré, l'horloge, le tableau des départs ──
  function peintHallLoin(c, r, l, h) {
    c.fillStyle = 'rgba(46,34,80,.5)'; c.fillRect(0, 0, l, h);
    // vitrage : carreaux tièdes, quelques-uns plus clairs
    for (let x = 0; x < l; x += 20) for (let y = 30; y < 200; y += 24) { const a = .04 + r() * .13; c.fillStyle = 'rgba(255,205,170,' + a.toFixed(3) + ')'; c.fillRect(x + 1, y + 1, 18, 22); }
    c.fillStyle = '#2c2646'; for (let x = 0; x < l; x += 20) c.fillRect(x, 24, 1.3, 180); for (let y = 30; y < 204; y += 24) c.fillRect(0, y, l, 1.1);
    c.strokeStyle = '#2c2646'; c.lineWidth = 5; for (let x = 125; x < l; x += 250) { c.beginPath(); c.arc(x, 204, 112, U.PI, 0); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(x, 204, 84, U.PI, 0); c.stroke(); c.lineWidth = 5; }
    c.fillStyle = '#2c2646'; for (let x = 0; x < l; x += 250) c.fillRect(x - 5, 20, 10, 200);
    c.fillStyle = '#241f3c'; c.fillRect(0, 0, l, 28); c.fillStyle = '#4a4268'; c.fillRect(0, 27, l, 1.4);
    // mur bas : pierre, portes éclairées, tableau des départs, horloge
    c.fillStyle = '#4a3d62'; c.fillRect(0, 200, l, h); c.fillStyle = '#7a6a8e'; c.fillRect(0, 200, l, 1.5);
    for (let x = 60; x < l; x += 125) { c.fillStyle = '#35294c'; c.fillRect(x, 214, 34, 60); P(c, [x, 214, x + 8, 207, x + 26, 207, x + 34, 214], '#35294c'); c.fillStyle = 'rgba(255,200,130,.5)'; c.fillRect(x + 4, 218, 26, 56); }
    const tx = 380; c.fillStyle = '#14122a'; c.fillRect(tx, 150, 150, 44); c.fillStyle = '#3a3558'; c.fillRect(tx, 150, 150, 1.4);
    for (let i = 0; i < 5; i++) { c.fillStyle = i === 1 ? '#ff7a4a' : '#ffc46a'; c.fillRect(tx + 6, 156 + i * 7.4, 22, 2.6); c.fillRect(tx + 34, 156 + i * 7.4, 50 + r() * 30, 2.6); c.fillStyle = '#bff8ff'; c.fillRect(tx + 132, 156 + i * 7.4, 10, 2.6); }
    const hx = 800; c.fillStyle = '#14122a'; D.disque(c, hx, 172, 15); c.fill(); c.fillStyle = '#f6e6c8'; D.disque(c, hx, 172, 12.5); c.fill(); c.strokeStyle = '#14122a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(hx, 172); c.lineTo(hx, 163); c.moveTo(hx, 172); c.lineTo(hx + 4, 176); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, hx, 172, 34, '#ffd9a0', .35); lueur(c, tx + 75, 172, 90, '#ffb060', .16); c.restore();
  }
  // ── la halle, plan moyen : colonnes de fonte, poutres en treillis, lustres ──
  function peintHallCol(c, r, l, h) {
    const y0 = 34;
    c.fillStyle = '#1d2a34'; c.fillRect(0, y0, l, 5); c.fillRect(0, y0 + 22, l, 4); c.fillStyle = '#48606c'; c.fillRect(0, y0, l, 1.2);
    c.strokeStyle = '#1d2a34'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < l; x += 30) { c.moveTo(x, y0 + 4); c.lineTo(x + 15, y0 + 23); c.lineTo(x + 30, y0 + 4); } c.stroke();
    // verrière en pente au-dessus : chevrons fins
    c.strokeStyle = 'rgba(29,42,52,.8)'; c.lineWidth = 1.2; c.beginPath(); for (let x = -40; x < l + 40; x += 22) { c.moveTo(x, y0); c.lineTo(x + 34, -8); } c.stroke();
    for (let x = l / 4; x < l; x += l / 2) {
      // colonne cannelée : deux tons, chapiteau, consoles
      c.fillStyle = '#22323c'; c.fillRect(x - 5, y0 + 26, 10, h); c.fillStyle = '#3f5661'; c.fillRect(x + 1, y0 + 26, 3, h); c.fillStyle = '#18242c'; c.fillRect(x - 5, y0 + 26, 2, h);
      P(c, [x - 9, y0 + 26, x + 9, y0 + 26, x + 6, y0 + 38, x - 6, y0 + 38], '#2c404b'); c.fillStyle = '#5a7a86'; c.fillRect(x - 9, y0 + 26, 18, 1.4);
      c.strokeStyle = '#22323c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 5, y0 + 76); c.quadraticCurveTo(x - 10, y0 + 36, x - 52, y0 + 26); c.moveTo(x + 5, y0 + 76); c.quadraticCurveTo(x + 10, y0 + 36, x + 52, y0 + 26); c.stroke();
      c.fillStyle = '#2c404b'; c.fillRect(x - 8, 232, 16, 60); c.fillStyle = '#5a7a86'; c.fillRect(x - 8, 232, 16, 1.3);
      // panneau de voie
      c.fillStyle = '#14203a'; c.fillRect(x + 12, y0 + 70, 34, 13); c.fillStyle = '#bff8ff'; c.fillRect(x + 16, y0 + 74, 12, 2); c.fillRect(x + 16, y0 + 78, 20, 1.6); c.fillStyle = '#ffc46a'; c.fillRect(x + 36, y0 + 73.5, 6, 6);
    }
    for (let x = 0; x < l; x += l / 2) {      // lustres
      c.fillStyle = '#1d2a34'; c.fillRect(x - .6, y0 + 26, 1.2, 30); P(c, [x - 7, y0 + 56, x + 7, y0 + 56, x + 4, y0 + 62, x - 4, y0 + 62], '#1d2a34'); c.fillStyle = '#fff0cf'; c.fillRect(x - 4, y0 + 62, 8, 2.4);
      c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x, y0 + 64, 60, '#ffcf8a', .34); lueur(c, x, y0 + 64, 14, '#fff4dc', .7); c.restore();
    }
  }
  // ── la halle, près : rames à quai sur les voies voisines, à contre-jour (ton moyen et calme : on se bat devant) ──
  function peintHallPres(c, r, l, h) {
    const y = 212;
    for (let k = 0; k < 2; k++) {
      const x = 30 + k * (l / 2), w = l / 2 - 90, col = k ? '#2c2a48' : '#33304f';
      P(c, [x, y + 80, x, y + 12, x + 16, y, x + w - 34, y, x + w - 8, y + 16, x + w, y + 44, x + w, y + 80], col);
      c.fillStyle = '#5c5a82'; c.fillRect(x + 16, y, w - 50, 1.3);
      c.fillStyle = '#191a30'; c.fillRect(x + 10, y + 13, w - 52, 15); P(c, [x + w - 36, y + 6, x + w - 14, y + 18, x + w - 10, y + 30, x + w - 36, y + 30], '#191a30');
      for (let i = x + 14; i < x + w - 60; i += 26) if (r() < .55) { c.fillStyle = 'rgba(255,208,138,.55)'; c.fillRect(i, y + 15, 20, 11); }
      c.fillStyle = '#bff8ff'; c.globalAlpha = .5; c.fillRect(x, y + 36, w - 4, 1.6); c.globalAlpha = 1; c.fillStyle = '#ff5a36'; c.fillRect(x + w - 5, y + 40, 3, 4);
    }
    c.fillStyle = '#272340'; c.fillRect(0, y + 58, l, h); c.fillStyle = '#4c4668'; c.fillRect(0, y + 58, l, 1.2);
  }

  function construit(L, H) {
    const T = G.T = {}, mk = (l, f, k, g) => { const t = Ecran.tampon(l, H + 120, k); t.c.translate(0, 60); f(t.c, U.hasard(g), l, H + 60); return t; };
    T.ville = mk(1240, peintVille, .6, 31); T.imm = mk(980, peintImmeubles, .75, 47); T.voies = mk(860, peintVoies, 1, 59);
    T.hLoin = mk(1000, peintHallLoin, .75, 71); T.hCol = mk(520, peintHallCol, 1, 83); T.hPres = mk(900, peintHallPres, 1, 97);
    T.noir = Ecran.tampon(L, H, .25);
    const s = T.trou = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  }
  function pose(c, t, off, y, L) { let x = -(((off % t.l) + t.l) % t.l); for (; x < L; x += t.l) c.drawImage(t.cv, x, y - 60, t.l, t.h); }
  // abscisse écran (logique) de la sortie de la halle
  function boucheEcran() { return (G.bouche - G.defile - Monde.cam.x) * Ecran.ZM; }
  // étendue écran du noir du tunnel : [x0, x1]
  function noirX(L, o) { const u = G.tunnel; if (G.sens > 0) { o[0] = L * (1 - u) - 2; o[1] = L; } else { o[0] = 0; o[1] = L * u; } }
  const _n = [0, 0];

  Decors.def('garenord', {
    ambiance: { pluie: 0, vent: -.3, reflets: .2, bande: 11, voileBas: '#0a0720', voileForce: .6 },
    etat: G,
    ciel(c, L, H) {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1d1b40'); g.addColorStop(.28, '#4a3a70'); g.addColorStop(.5, '#a05f86'); g.addColorStop(.64, '#f08e72'); g.addColorStop(.74, '#ffc58a'); g.addColorStop(1, '#f2a27c');
      c.fillStyle = g; c.fillRect(0, 0, L, H);
      const r = U.hasard(5);
      for (let i = 0; i < 9; i++) { const x = r() * L, y = 60 + r() * 130, w = 120 + r() * 260, hh = 3 + r() * 7; P(c, [x - w / 2, y + hh, x - w * .3, y, x + w * .42, y - 1, x + w / 2, y + hh * .6], 'rgba(60,40,90,.4)'); c.fillStyle = 'rgba(255,170,130,.55)'; c.fillRect(x - w * .42, y + hh - 1, w * .86, 1.2); }
      c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, L * .7, 246, 250, '#ff9a5a', .5); lueur(c, L * .7, 246, 70, '#fff0c8', .85); c.restore();
      construit(L, H);
    },
    plans: [],
    anime(c, t, camX, L, H) {
      const T = G.T, Z = Ecran.ZM, d = G.defile * Z, cx = camX * Z, bx = boucheEcran();
      if (bx < L && G.tunnel < 1) {             // dehors
        pose(c, T.ville, cx * .03 + d * .012, Decors.decalY(.05), L);
        pose(c, T.imm, cx * .1 + d * .08, Decors.decalY(.14), L);
        pose(c, T.voies, cx * .45 + d * .4, Decors.decalY(.45), L);
      }
      if (G.tunnel > 0) {                       // tunnel : mur noir, câbles qui filent
        noirX(L, _n); c.fillStyle = '#07060f'; c.fillRect(_n[0], 0, _n[1] - _n[0], H);
        c.fillStyle = 'rgba(70,60,96,.5)'; const o = (d * .9) % 90;
        for (let x = _n[0] - o % 90; x < _n[1]; x += 90) if (x > _n[0]) c.fillRect(x, 0, 3, H);
        c.fillStyle = 'rgba(90,78,120,.55)'; c.fillRect(_n[0], 96, _n[1] - _n[0], 1.5); c.fillRect(_n[0], 104, _n[1] - _n[0], 1);
        const e = G.sens > 0 ? _n[0] : _n[1]; c.fillStyle = '#2a2034'; c.fillRect(e - 9, 0, 18, H); c.fillStyle = '#8a6a70'; c.fillRect(e + (G.sens > 0 ? -9 : 7), 0, 2, H);
      }
      if (bx > 0) {                             // sous la verrière
        const x1 = Math.min(L, bx);
        c.save(); c.beginPath(); c.rect(0, 0, x1, H); c.clip();
        pose(c, T.hLoin, cx * .06 + d * .5, Decors.decalY(.08), L);
        // rais de lumière de l'aube à travers les vitres
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) { const x = ((i * 190 - cx * .12 - d * .6) % 1140 + 1140) % 1140 - 150, a = .05 + .025 * Math.sin(t * .6 + i * 1.7); c.fillStyle = 'rgba(255,186,130,' + a.toFixed(3) + ')'; c.beginPath(); c.moveTo(x + 150, 0); c.lineTo(x + 210, 0); c.lineTo(x + 60, H); c.lineTo(x - 40, H); c.closePath(); c.fill(); }
        c.globalCompositeOperation = 'source-over';
        pose(c, T.hCol, cx * .3 + d * .78, Decors.decalY(.3), L);
        pose(c, T.hPres, cx * .62 + d * .9, Decors.decalY(.62), L);
        c.restore();
        if (bx < L + 30) {                      // le pignon : dernier portique de fonte, puis le ciel
          c.fillStyle = '#1d2a34'; c.fillRect(bx - 12, 0, 16, H); c.fillStyle = '#5a7a86'; c.fillRect(bx + 2, 0, 2, H);
          c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(bx - 240, 0, bx, 0); g.addColorStop(0, 'rgba(255,170,110,0)'); g.addColorStop(1, 'rgba(255,170,110,.22)'); c.fillStyle = g; c.fillRect(bx - 240, 0, 240, H); c.restore();
        }
      }
    },
    // repère monde, après les plateformes : caténaire qui file (dehors), lampes du tunnel
    vivant(c, t) {
      G.noir = true;
      const C = Monde.cam, lv = Monde.largeurVue(), v = G.vitesse, toit = C.sol, L = Lumiere;
      const xb = G.bouche - G.defile;
      if (G.tunnel > .5) {
        const pas = 300, flou = Math.min(60, v * .05); let n = Math.ceil((C.x - 80 + G.defile) / pas);
        for (let x = n * pas - G.defile; x < C.x + lv + 80; x += pas, n++) {
          c.fillStyle = '#ffb060'; c.globalAlpha = .9; c.fillRect(x - flou, toit - 150, flou + 6, 3); c.globalAlpha = 1;
          L.halo(x - flou * .5, toit - 148, 70, '#ff9a4a', .5); L.halo(x, toit - 148, 18, '#ffe0b0', .9);
        }
        return;
      }
      if (v < 30 && xb > C.x + lv) return;
      const pas = 380, flou = Math.min(26, v * .03), y0 = toit - 122; let n = Math.ceil((Math.max(C.x - 60, xb + 40) + G.defile) / pas);
      // fils : porteur en chaînette, fil de contact tendu
      const g0 = Math.max(C.x - 20, xb), g1 = C.x + lv + 20;
      if (g1 > g0) {
        c.strokeStyle = 'rgba(26,20,44,.85)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(g0, y0); c.lineTo(g1, y0); c.stroke();
        c.beginPath();
        for (let x = (n - 1) * pas - G.defile; x < g1; x += pas) { c.moveTo(x, y0 - 26); c.quadraticCurveTo(x + pas / 2, y0 - 2, x + pas, y0 - 26); }
        c.stroke(); c.strokeStyle = 'rgba(255,200,160,.35)'; c.lineWidth = .5; c.beginPath(); c.moveTo(g0, y0 - .8); c.lineTo(g1, y0 - .8); c.stroke();
      }
      for (let x = n * pas - G.defile; x < C.x + lv + 80; x += pas, n++) {
        // mât en treillis et console, étirés par la vitesse
        c.fillStyle = 'rgba(30,24,50,.28)'; c.fillRect(x + 5, toit - 190, flou, 420);
        c.fillStyle = '#1e1832'; c.fillRect(x - 5, toit - 190, 2.4, 420); c.fillRect(x + 2.6, toit - 190, 2.4, 420);
        c.strokeStyle = '#1e1832'; c.lineWidth = 1; c.beginPath(); for (let y = toit - 190; y < toit + 200; y += 14) { c.moveTo(x - 4, y); c.lineTo(x + 4, y + 7); c.lineTo(x - 4, y + 14); } c.stroke();
        c.fillStyle = '#ffb48a'; c.fillRect(x + 4.2, toit - 190, .9, 420);
        c.fillStyle = '#1e1832'; c.beginPath(); c.moveTo(x, y0 - 36); c.lineTo(x + 34, y0 - 27); c.lineTo(x + 34, y0 - 23); c.lineTo(x, y0 - 10); c.lineTo(x, y0 - 14); c.lineTo(x + 28, y0 - 25); c.lineTo(x, y0 - 31); c.closePath(); c.fill();
        c.fillRect(x + 33, y0 - 23, 1.6, 23); c.fillStyle = '#bff8ff'; c.fillRect(x + 30, y0 - 29, 5, 3); c.fillRect(x + 31.6, y0 - 6, 4.4, 2.4);
      }
    },
    plateforme(c, p, r, prof) {
      const l = p.l, s = p.style || 'dalle';
      if (s === 'wagon' || s === 'loco') {
        const loco = s === 'loco';
        // caisse : livrée nuit, bandeau de vitres, filet nacre de la Régie
        P(c, [-3, 12, 3, 0, l - 3, 0, l + 3, 12, l + 3, 96, -3, 96], '#2e2f4e');
        const g = c.createLinearGradient(0, 10, 0, 96); g.addColorStop(0, '#3b3d62'); g.addColorStop(1, '#202038'); c.fillStyle = g; c.fillRect(-3, 12, l + 6, 84);
        // toit : tôle sombre, arête claire, nervures
        P(c, [-3, 12, 3, 0, l - 3, 0, l + 3, 12], '#262842'); c.fillStyle = '#a9b4e0'; c.fillRect(3, 0, l - 6, 1.4); c.fillStyle = 'rgba(255,190,150,.5)'; c.fillRect(3, 1.4, l - 6, .8);
        c.fillStyle = '#1a1b30'; for (let x = 24; x < l - 10; x += 26) c.fillRect(x, 2.4, 1, 9);
        c.fillStyle = '#14152a'; c.fillRect(4, 28, l - 8, 30);
        if (loco) { P(c, [l - 70, 28, l - 14, 28, l - 2, 58, l - 70, 58], '#0e0f20'); c.fillStyle = 'rgba(255,220,160,.5)'; c.fillRect(l - 64, 32, 30, 20); c.fillStyle = '#fff4d0'; c.fillRect(l - 1, 70, 4, 6); c.fillStyle = '#ff5a36'; c.fillRect(8, 16, 60, 5); }
        for (let x = 12; x < l - (loco ? 84 : 40); x += 38) {
          if ((x - 12) % 266 > 226) { c.fillStyle = '#3d4068'; c.fillRect(x, 20, 24, 74); c.fillStyle = 'rgba(255,214,150,.75)'; c.fillRect(x + 5, 30, 14, 24); c.fillStyle = '#ffb060'; c.fillRect(x + 10, 60, 4, 2); continue; }
          const on = r() < .72; c.fillStyle = on ? 'rgba(255,208,138,.82)' : '#23264a'; c.fillRect(x, 31, 30, 24);
          if (on && r() < .6) { c.fillStyle = 'rgba(40,26,50,.8)'; const hx = x + 6 + r() * 16; D.disque(c, hx, 44, 3.6); c.fill(); c.fillRect(hx - 5, 47.5, 10, 8); }
          if (on) { c.fillStyle = 'rgba(255,240,210,.5)'; c.fillRect(x, 31, 30, 1.5); }
        }
        c.fillStyle = '#bff8ff'; c.globalAlpha = .8; c.fillRect(-3, 64, l + 6, 2); c.globalAlpha = 1; c.fillStyle = '#ff5a36'; c.fillRect(-3, 68.5, l + 6, 1);
        c.fillStyle = '#17172a'; c.fillRect(-3, 82, l + 6, 14);
        // bogies et roues ; attelage dans la marge
        for (const bx of [50, l - 50]) { c.fillStyle = '#0e0d1a'; c.fillRect(bx - 34, 94, 68, 10); for (const wx of [bx - 18, bx + 18]) { c.fillStyle = '#0e0d1a'; D.disque(c, wx, 104, 8.5); c.fill(); c.fillStyle = '#4a4864'; D.disque(c, wx, 104, 3); c.fill(); } }
        c.fillStyle = '#0e0d1a'; c.fillRect(-16, 70, 13, 8); c.fillRect(l + 3, 70, 13, 8); c.fillRect(-9, 30, 6, 44); c.fillRect(l + 3, 30, 6, 44);
        c.fillStyle = '#39364e'; c.fillRect(-20, 110.5, l + 40, 1.6); c.fillStyle = '#16142a'; c.fillRect(-20, 112, l + 40, prof - 112);
      } else if (s === 'kiosque') {
        const hk = Math.max(40, Monde.SOL - p.y);       // le kiosque s'arrête au sol du hall
        c.fillStyle = '#26303a'; c.fillRect(0, 0, l, hk); P(c, [-6, 5, 0, 0, l, 0, l + 6, 5], '#3f5661'); c.fillStyle = '#9cc0c8'; c.fillRect(0, 0, l, 1.3);
        c.fillStyle = '#14203a'; c.fillRect(5, 9, l - 10, 12); c.fillStyle = '#ffc46a'; c.fillRect(9, 13, l - 30, 3); c.fillStyle = '#bff8ff'; c.fillRect(l - 17, 12, 8, 6);
        c.fillStyle = 'rgba(255,208,138,.6)'; c.fillRect(6, 26, l - 12, 28); c.fillStyle = '#26303a'; for (let x = 6 + (l - 12) / 3; x < l - 8; x += (l - 12) / 3) c.fillRect(x, 26, 1.5, 28);
        c.fillStyle = '#1b242c'; c.fillRect(0, 58, l, Math.max(0, hk - 58));
      } else if (s === 'chariot') {
        c.fillStyle = '#5a4a3a'; c.fillRect(2, 0, l - 4, 10); c.fillStyle = '#c9a070'; c.fillRect(2, 0, l - 4, 1.4); c.fillStyle = '#7a3a34'; c.fillRect(4, 10, l * .45, 14); c.fillStyle = '#34506a'; c.fillRect(l * .5, 10, l * .42, 18);
        c.fillStyle = '#3a3048'; c.fillRect(0, 26, l, 4); c.fillStyle = '#16142a'; D.disque(c, 8, 33, 4); c.fill(); D.disque(c, l - 8, 33, 4); c.fill(); c.fillStyle = '#2a2440'; c.fillRect(6, 10, 2, 18); c.fillRect(l - 8, 10, 2, 18);
      } else if (p.fine) {       // passerelle de service, marquise
        c.fillStyle = '#22323c'; c.fillRect(-4, 0, l + 8, 4.5); c.fillStyle = '#7fa6b0'; c.fillRect(-4, 0, l + 8, 1.2); c.fillStyle = '#18242c';
        for (let x = 6; x < l; x += 16) c.fillRect(x, 4.5, 1.6, 5); c.fillRect(-4, 9, l + 8, 1.6);
        c.fillRect(2, -120, 1.6, 120); c.fillRect(l - 3.6, -120, 1.6, 120);
      } else {                    // dalle du hall, quai : pierre polie, bande d'éveil jaune au bord du quai
        const g = c.createLinearGradient(0, 0, 0, 90); g.addColorStop(0, '#5a4c72'); g.addColorStop(.14, '#3c3256'); g.addColorStop(1, '#17132a'); c.fillStyle = g; c.fillRect(-2, 0, l + 4, prof);
        c.fillStyle = '#d6c6dc'; c.fillRect(-2, 0, l + 4, 1.4);
        c.fillStyle = 'rgba(20,14,40,.5)'; for (let x = 0; x < l; x += 46) c.fillRect(x, 1.4, 1, 10);
        if (s === 'quai') { c.fillStyle = '#e8c85a'; c.fillRect(-2, 3.4, l + 4, 2.2); c.fillStyle = '#17132a'; for (let x = 4; x < l; x += 9) c.fillRect(x, 3.4, 2, 2.2); }
        c.fillStyle = '#231c3a'; c.fillRect(-2, 13, l + 4, 1.2);
      }
    },
    objets: {
      banc(c) { c.fillStyle = '#1d2a34'; c.fillRect(-20, -11, 40, 3); c.fillRect(-20, -22, 40, 2.4); c.fillRect(-17, -8, 2, 8); c.fillRect(15, -8, 2, 8); c.fillRect(-20, -22, 2, 12); c.fillRect(18, -22, 2, 12); c.fillStyle = '#5a7a86'; c.fillRect(-20, -11, 40, .9); },
      lampadaire(c) {
        c.fillStyle = '#1d2a34'; c.fillRect(-1.4, -112, 2.8, 112); c.fillRect(-5, -4, 10, 4); c.fillRect(-14, -112, 28, 2.4); c.fillStyle = '#fff0cf'; c.fillRect(-14, -109.6, 9, 2); c.fillRect(5, -109.6, 9, 2);
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -106, 54, '#ffcf8a', .32); c.restore();
      },
      tableau(c, r, o) {
        c.fillStyle = '#1d2a34'; c.fillRect(-26, -116, 2.4, 116); c.fillRect(23.6, -116, 2.4, 116); c.fillStyle = '#14122a'; c.fillRect(-32, -118, 64, 40); c.fillStyle = '#3a3558'; c.fillRect(-32, -118, 64, 1.3);
        D.texte(c, (o && o.texte) || 'DÉPARTS', 0, -110, { taille: 5.4, graisse: 700, esp: 1.5, couleur: '#bff8ff' });
        for (let i = 0; i < 4; i++) { c.fillStyle = i === 0 ? '#ff7a4a' : '#ffc46a'; c.fillRect(-27, -102 + i * 6, 10, 2.2); c.fillRect(-13, -102 + i * 6, 22 + r() * 12, 2.2); }
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -98, 50, '#ffb060', .18); c.restore();
      },
      borne(c) {
        P(c, [-8, 0, -8, -34, -5, -38, 6, -38, 8, -34, 8, 0], '#e6e2f0'); P(c, [2, -38, 6, -38, 8, -34, 8, 0, 2, 0], '#aaa6c0'); c.fillStyle = '#14203a'; c.fillRect(-5.5, -33, 9, 11); c.fillStyle = '#bff8ff'; c.fillRect(-4, -31, 6, 2); c.fillRect(-4, -27.5, 4, 1.4); c.fillStyle = '#ff5a36'; c.fillRect(-5, -18, 3, 3);
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, -1, -27, 22, '#bff8ff', .4); c.restore();
      },
      valises(c) { P(c, [-14, 0, -14, -15, 0, -15, 0, 0], '#7a3a34'); P(c, [-12, -15, -12, -18, -2, -18, -2, -15], '#3a2030'); P(c, [2, 0, 2, -22, 13, -22, 13, 0], '#34506a'); c.fillStyle = '#e8c85a'; c.fillRect(-14, -9, 14, 1.6); c.fillStyle = '#9cc0c8'; c.fillRect(11.6, -22, 1.4, 22); c.fillStyle = '#16142a'; c.fillRect(5.5, -29, 1.4, 7); c.fillRect(9, -29, 1.4, 7); c.fillRect(5.5, -30, 5, 1.4); },
      clim(c) { P(c, [-22, 0, -22, -9, -18, -12, 18, -12, 22, -9, 22, 0], '#1c1d34'); c.fillStyle = '#7f8ab8'; c.fillRect(-18, -12, 36, 1.1); c.fillStyle = '#0e0f20'; for (let x = -16; x < 16; x += 5) c.fillRect(x, -8.5, 3, 6); },
      panto(c) {
        c.strokeStyle = '#1c1d34'; c.lineWidth = 2.2; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(-16, -3); c.lineTo(10, -52); c.lineTo(-10, -116); c.stroke();
        c.lineWidth = 1.2; c.beginPath(); c.moveTo(12, -3); c.lineTo(10, -52); c.stroke(); c.fillStyle = '#1c1d34'; c.fillRect(-22, -4, 40, 4); c.fillRect(-24, -119.5, 28, 3); c.fillStyle = '#ffb48a'; c.fillRect(-24, -119.5, 28, .9);
        c.fillStyle = '#bff8ff'; c.fillRect(-18, -7, 4, 3); c.fillRect(8, -7, 4, 3);
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, -10, -120, 16, '#bfe4ff', .7); c.restore();
      }
    }
  });

  // ── calque après le monde, avant les lumières : poteaux flous au premier plan, puis le noir du tunnel percé par chaque lumière ──
  function calque(c) {
    const L = Ecran.L, H = Ecran.H, RS = Ecran.RS, T = G.T, v = Lumiere.vue, k = v.e / RS, Lu = Lumiere;
    c.save(); c.setTransform(RS, 0, 0, RS, 0, 0);
    if (G.vitesse > 200 && G.tunnel < .5 && boucheEcran() < 0) {      // premier plan : un poteau passe devant l'objectif
      const per = 2600, x = L + 200 - ((G.defile * 2.4) % per) * (L + 400) / (per * .28);
      if (x > -260) { for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(18,12,30,' + (.1 + .05 * i).toFixed(2) + ')'; c.fillRect(x + i * 9, 0, 150 - i * 20, H); } c.fillStyle = 'rgba(255,170,120,.16)'; c.fillRect(x - 3, 0, 3, H); }
    }
    if (G.tunnel > .01 && T) {
      const n = T.noir.c; noirX(L, _n);
      n.globalCompositeOperation = 'source-over'; n.globalAlpha = 1; n.clearRect(0, 0, L, H); n.fillStyle = 'rgba(4,3,10,.93)'; n.fillRect(_n[0], 0, _n[1] - _n[0], H);
      n.globalCompositeOperation = 'destination-out';
      const J = Joueur; n.globalAlpha = .66; let r = 72, x = (J.x - v.x) * k, y = (J.y - 30 - v.y) * k; n.drawImage(T.trou, x - r, y - r, r * 2, r * 2);
      for (const e of Ennemis.actifs) if (e.boss && !e.mort) { r = 74; n.globalAlpha = .5; n.drawImage(T.trou, (e.x - v.x) * k - r, (e.y - 46 - v.y) * k - r, r * 2, r * 2); }
      for (let i = 0; i < Lu.n; i++) {
        r = Lu.hrx[i] * 2.3 * k + 5; if (r < 9) continue; const ry = Lu.hry[i] * 2.3 * k + 5;
        n.globalAlpha = Math.min(1, Lu.ha[i] * .95); n.drawImage(T.trou, (Lu.hx[i] - v.x) * k - r, (Lu.hy[i] - v.y) * k - ry, r * 2, ry * 2);
      }
      n.lineCap = 'round'; n.strokeStyle = '#fff';
      for (let i = 0; i < Lu.nr; i++) { const q = Lu.rayons[i]; n.globalAlpha = Math.min(1, q.a * .5); n.lineWidth = q.ep * 7 * k + 4; n.beginPath(); n.moveTo((q.x1 - v.x) * k, (q.y1 - v.y) * k); n.lineTo((q.x2 - v.x) * k, (q.y2 - v.y) * k); n.stroke(); }
      c.drawImage(T.noir.cv, 0, 0, L, H);
    }
    if (G.eclat > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,214,170,' + (G.eclat * .55).toFixed(3) + ')'; c.fillRect(0, 0, L, H); }      // éblouissement (sortie de tunnel, verrière qui cède)
    c.restore();
  }
  const rendu0 = Lumiere.rendu;
  Lumiere.rendu = function (c) { if (G.noir) { G.noir = false; if (Decors.actuel && Decors.actuel.id === 'garenord') calque(c); } rendu0.call(this, c); };
})();
