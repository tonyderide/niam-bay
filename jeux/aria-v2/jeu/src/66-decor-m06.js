'use strict';
// ───────── Décor « tolbiac » : la Bibliothèque François-Mitterrand, de nuit — l'esplanade de bois et la forêt enfermée, la façade de la tour des Lois
// vue d'une nacelle de laveur de vitres qui MONTE, puis le magasin L-18 derrière les volets. ─────────
// Particularité : le monde du moteur reste fixe (la nacelle est une plateforme à y = 300) ; c'est la façade qui descend.
//   Tolbiac.Z      altitude de la nacelle (unités monde parcourues depuis l'esplanade) — intégrée par la mission (74)
//   Tolbiac.vz     vitesse de montée (unités/s), pour les filets de vitesse
//   Tolbiac.h      0…1 : hauteur sur la tour (l'horizon s'ouvre, les autres tours s'enfoncent, la ville apparaît en nappe)
//   Tolbiac.Z2     altitude du niveau 18 (null tant qu'on ne l'a pas en vue) : le magasin descend avec la façade
//   Tolbiac.front  étage (indice, flottant) jusqu'où les volets de bois sont ouverts ; Tolbiac.essaim 0…1 : nuée de lucioles dans le ciel
//   Tolbiac.xT0 / xT1 / xT2  abscisses monde : aile ouest de xT0 à xT1, le vide, puis l'aile est à partir de xT2 ; Tolbiac.xInt : mur du magasin
//   Tolbiac.nacelles [{x0, x1, on}]  câbles à dessiner ; Tolbiac.cable[i] 1 = tendu, <1 = vient de céder (i = 0 gauche, 1 droite)
//   Tolbiac.casc 0…1 : les volets des tours sœurs s'allument, du bas vers le haut ; Tolbiac.flot 0…1 : lucioles qui jaillissent des niches toutes proches
//   Tolbiac.alerte 0…1 : gyrophares du magasin ; Tolbiac.eclat : éblouissement bref
// Faute de crochet moteur « avant-plan par image », on enveloppe Decors.dessus (voir demandes/tour3-mission6.md).
const Tolbiac = { Z: 0, vz: 0, h: 0, Z2: null, front: -99, essaim: 0, casc: 0, flot: 0, alerte: 0, eclat: 0, xT0: 1e9, xT1: 1e9, xT2: 1e9, xInt: 1e9, nacelles: [], cable: [1, 1], T: null,
  ETAGE: 130, PAN: 44, NPAN: 8 };
(function () {
  const D = Dessin, G = Tolbiac, NACRE = '#bff8ff', AIR = '#1b4650';
  function P(c, pts, col) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
  function brume(c, larg, y0, y1, col, a) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, U.alpha(col, 0)); g.addColorStop(1, U.alpha(col, a)); c.fillStyle = g; c.fillRect(0, y0, larg, y1 - y0 + 90); }
  function lueur(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, U.alpha(col, a)); g.addColorStop(1, U.alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

  // ══ dehors, très loin : Paris rive droite, les grues de Bercy, le viaduc du métro, les quais en pointillé ══
  function peintVille(c, r, l, h) {
    const base = 247;
    let x = -10;
    while (x < l + 10) {            // toits lointains
      const w = 18 + r() * 54, hh = 5 + r() * 20 + (r() < .08 ? 22 : 0); c.fillStyle = r() < .5 ? '#123440' : '#0f2c38'; c.fillRect(x, base - hh, w, h);
      if (r() < .4) { c.fillStyle = '#2f6a70'; c.fillRect(x, base - hh, w, .8); }
      for (let k = 0; k < 3; k++) if (r() < .5) { c.fillStyle = r() < .7 ? 'rgba(255,196,120,.7)' : 'rgba(191,248,255,.7)'; c.fillRect(x + 2 + r() * (w - 4), base - hh + 2 + r() * (hh - 3), 1.2, 1.2); }
      x += w;
    }
    for (const gx of [210, 760]) {  // grues
      c.fillStyle = '#16404c'; c.fillRect(gx, base - 62, 1.6, 62); c.fillRect(gx - 26, base - 60, 70, 1.4); P(c, [gx, base - 70, gx + 1.6, base - 70, gx + 30, base - 60, gx - 18, base - 60], '#16404c');
      c.fillStyle = '#ff5a36'; c.fillRect(gx - .4, base - 72, 2.2, 2.2);
    }
    // viaduc du métro aérien : arches et rame éclairée
    c.fillStyle = '#0d2833'; c.fillRect(380, base - 13, 300, 3.4); for (let ax = 384; ax < 676; ax += 26) { c.fillRect(ax, base - 10, 3, 10); }
    c.fillStyle = 'rgba(255,214,150,.85)'; for (let k = 0; k < 9; k++) c.fillRect(470 + k * 6, base - 16.4, 4.2, 2);
    // la Seine : une ligne de quai en pointillés chauds, leur reflet
    for (let qx = 0; qx < l; qx += 9) { c.fillStyle = 'rgba(255,190,110,.75)'; c.fillRect(qx + r() * 2, base + 2, 1.5, 1.5); c.fillStyle = 'rgba(255,190,110,.2)'; c.fillRect(qx + r() * 2, base + 4.5, 1.5, 5); }
    c.fillStyle = '#0a222c'; c.fillRect(0, base + 11, l, h);
    c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, l * .3, base, 190, '#c98a4a', .16); lueur(c, l * .78, base, 150, '#3f9a92', .16); c.restore();
    brume(c, l, base - 50, base + 16, AIR, .55);
  }
  // ══ dehors, loin : deux des quatre tours — des livres ouverts de verre, les volets de bois derrière, le balisage nacre de la Régie ══
  function tour(c, r, x, haut, larg, cote) {
    const y0 = 262 - haut, lw = larg * .42;          // aile de face, aile en fuite
    // aile en fuite (plus sombre), du côté « cote »
    const fx = cote > 0 ? x + larg : x, f1 = fx + cote * lw;
    P(c, [fx, y0, f1, y0 + 9, f1, 300, fx, 300], '#0b2029');
    c.fillStyle = 'rgba(96,60,38,.5)'; for (let y = y0 + 12; y < 262; y += 11) for (let k = 0; k < 4; k++) if (r() < .45) c.fillRect(Math.min(fx, f1) + 3 + k * (lw - 5) / 4, y + k * cote * 0 + 2, lw / 4 - 2.4, 7);
    // aile de face
    const g = c.createLinearGradient(0, y0, 0, 262); g.addColorStop(0, '#16404b'); g.addColorStop(.5, '#113038'); g.addColorStop(1, '#0d242c'); c.fillStyle = g; c.fillRect(x, y0, larg, 300 - y0);
    const n = Math.floor(larg / 9);
    for (let y = y0 + 8; y < 258; y += 11) for (let k = 0; k < n; k++) {
      const q = r(); c.fillStyle = q < .5 ? '#3d2c27' : q < .8 ? '#4e372b' : q < .9 ? '#0c1c22' : '#c08a52';
      c.fillRect(x + 2 + k * (larg - 4) / n, y, (larg - 4) / n - 1.3, 8.4);
    }
    c.fillStyle = 'rgba(20,58,70,.45)'; c.fillRect(x, y0, larg, 300 - y0);           // le verre par-dessus : tout se calme
    c.fillStyle = '#0a1a20'; for (let y = y0 + 6.4; y < 262; y += 11) c.fillRect(x, y, larg, 1.2);
    c.fillStyle = '#081418'; c.fillRect(x, y0, larg, 7); c.fillStyle = NACRE; c.globalAlpha = .7; c.fillRect(x, y0, larg, 1); c.fillRect(fx - .5, y0, 1, 300 - y0); c.globalAlpha = 1;
    c.fillStyle = '#ff5a36'; c.fillRect(x + larg * .5 - 1, y0 - 5, 2, 5);
    c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x + larg * .5, y0 - 4, 12, '#ff5a36', .6); lueur(c, fx, y0 + 2, 26, NACRE, .22); c.restore();
  }
  function peintTours(c, r, l, h) {
    tour(c, r, 150, 238, 104, 1); tour(c, r, 760, 214, 92, -1);
    // socle : le bandeau de bois de l'esplanade, loin
    c.fillStyle = '#122a30'; c.fillRect(0, 251, l, h); c.fillStyle = '#2c5258'; c.fillRect(0, 251, l, 1);
    for (let x = 30; x < l; x += 74) { c.fillStyle = 'rgba(255,200,130,.7)'; c.fillRect(x, 248.4, 1.6, 2.6); }
    brume(c, l, 150, 262, AIR, .5);
  }
  // ══ le jardin : un morceau de forêt de pins enfermé au milieu, vu par-dessus le garde-corps de verre ══
  function peintForet(c, r, l, h) {
    for (let k = 0; k < 2; k++) {
      const col = k ? '#113630' : '#0c2826', clair = k ? '#1f5a4a' : '#16403a';
      let x = -30 + k * 17;
      while (x < l + 30) {
        const w = 44 + r() * 60, top = 192 + r() * 26 + k * 9;
        // houppier de pin : nappes anguleuses étagées
        P(c, [x, 262, x + w * .1, top + 22, x + w * .3, top + 16, x + w * .34, top + 4, x + w * .55, top, x + w * .72, top + 8, x + w * .8, top + 20, x + w, top + 26, x + w * 1.04, 262], col);
        P(c, [x + w * .34, top + 4, x + w * .55, top, x + w * .72, top + 8, x + w * .5, top + 7], clair);
        P(c, [x + w * .1, top + 22, x + w * .3, top + 16, x + w * .42, top + 21, x + w * .2, top + 25], clair);
        if (r() < .6) { c.fillStyle = '#2a2420'; c.fillRect(x + w * .5, top + 22, 1.8, 40); }
        x += w * (.62 + r() * .3);
      }
    }
    // lucioles de la Régie en veille entre les troncs
    c.save(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 9; k++) lueur(c, r() * l, 222 + r() * 30, 5 + r() * 4, NACRE, .5); c.restore();
    // garde-corps : montants fins, verre, lisse éclairée
    c.fillStyle = 'rgba(120,190,190,.09)'; c.fillRect(0, 236, l, 26);
    c.fillStyle = '#0a1c22'; for (let x = 0; x < l; x += 50) c.fillRect(x, 234, 1.8, 30);
    c.fillStyle = '#5f9a9c'; c.fillRect(0, 234, l, 1.3); c.fillStyle = '#0a1c22'; c.fillRect(0, 235.3, l, 1.2);
    c.fillStyle = '#16282c'; c.fillRect(0, 262, l, h);
    brume(c, l, 180, 262, AIR, .3);
  }
  // ══ près : le mobilier de l'esplanade — bornes lumineuses basses, cages d'acier autour des arbustes ══
  function peintMob(c, r, l, h) {
    for (let k = 0; k < 4; k++) {
      const x = 80 + k * (l / 4) + r() * 60;
      if (k % 2) {          // cage grillagée et son arbuste taillé
        P(c, [x + 5, 262, x + 3, 236, x + 12, 226, x + 24, 224, x + 33, 232, x + 35, 262], '#123a33');
        c.strokeStyle = '#27434a'; c.lineWidth = .9; c.beginPath(); for (let i = 0; i <= 4; i++) { c.moveTo(x + i * 10, 218); c.lineTo(x + i * 10, 262); } for (let j = 0; j <= 4; j++) { c.moveTo(x, 218 + j * 11); c.lineTo(x + 40, 218 + j * 11); } c.stroke();
        c.fillStyle = '#4a7078'; c.fillRect(x, 217.4, 40, 1);
      } else {              // borne lumineuse
        c.fillStyle = '#0b1c24'; c.fillRect(x, 244, 5, 18); c.fillStyle = '#ffd9a0'; c.fillRect(x, 244, 5, 2);
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x + 2.5, 246, 28, '#ffb060', .3); c.restore();
      }
    }
  }
  // ══ la ville vue de haut, en nappe : rues en pointillés, la Seine, les ponts, et en bas l'esplanade avec la forêt au milieu ══
  function peintNappe(c, r, l, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#12333e'); g.addColorStop(.3, '#0c2630'); g.addColorStop(1, '#071820'); c.fillStyle = g; c.fillRect(0, 0, l, h);
    // rues : lignes de lampadaires qui fuient vers l'horizon
    for (let k = 0; k < 15; k++) {
      const xb = -l * .4 + k * l * .13, xh = l * .22 + k * l * .04, n = 26;
      for (let i = 1; i < n; i++) { const u = i / n, uu = u * u, x = xh + (xb - xh) * uu, y = uu * h; c.fillStyle = 'rgba(255,196,120,' + (.25 + .5 * u).toFixed(2) + ')'; c.fillRect(x, y, .8 + u * 1.2, .6 + u * .9); }
    }
    for (let k = 1; k < 8; k++) { const y = (k / 8) * (k / 8) * h; for (let x = (k * 37) % 19; x < l; x += 9 + k * 3) { c.fillStyle = 'rgba(191,248,255,' + (.12 + k * .04).toFixed(2) + ')'; c.fillRect(x, y, 1 + k * .2, .7); } }
    // la Seine : ruban sombre en biais, trois ponts
    P(c, [l * .46, 0, l * .58, 0, l * 1.05, h * .78, l * 1.05, h * 1.2, l * .8, h * 1.2], '#04121a');
    c.strokeStyle = 'rgba(255,200,130,.6)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(l * .5, h * .1); c.lineTo(l * .64, h * .07); c.moveTo(l * .62, h * .34); c.lineTo(l * .82, h * .27); c.moveTo(l * .78, h * .7); c.lineTo(l * 1.02, h * .58); c.stroke();
    // l'esplanade : un rectangle de bois, la forêt au milieu, les trois autres tours aux angles
    P(c, [l * .06, h * .5, l * .44, h * .44, l * .5, h * 1.02, l * -.04, h * 1.02], '#2e2a2a');
    P(c, [l * .15, h * .6, l * .37, h * .57, l * .4, h * .98, l * .1, h * .98], '#0e2c28');
    c.fillStyle = '#184238'; for (let k = 0; k < 40; k++) { const u = r(), v = r(); c.fillRect(l * (.13 + u * .24), h * (.62 + v * .34), 3 + r() * 4, 2 + r() * 2); }
    c.strokeStyle = 'rgba(191,248,255,.5)'; c.lineWidth = .8; c.beginPath(); c.moveTo(l * .06, h * .5); c.lineTo(l * .44, h * .44); c.lineTo(l * .5, h * 1.02); c.stroke();
    P(c, [l * .4, h * .34, l * .47, h * .33, l * .48, h * .46, l * .41, h * .47], '#16404b'); P(c, [l * .03, h * .4, l * .09, h * .39, l * .09, h * .52, l * .02, h * .53], '#16404b');
    c.fillStyle = NACRE; c.fillRect(l * .4, h * .34, l * .07, .8); c.fillRect(l * .03, h * .4, l * .06, .8);
  }

  // ══ la façade, vue de près : un étage de la tour (8 volets de bois derrière le verre). ouvert = volets pivotés, les ruches de lucioles à nu ══
  const BOIS = ['#3a2a26', '#45302a', '#4f372c', '#40302c'];
  function peintFacade(c, r, ouvert) {
    const W = G.PAN * G.NPAN, Ht = G.ETAGE;
    c.fillStyle = '#081116'; c.fillRect(0, 0, W, Ht);
    for (let k = 0; k < G.NPAN; k++) {
      const x = k * G.PAN, ton = BOIS[(r() * 4) | 0], entrouvert = !ouvert && r() < .14;
      if (ouvert) {
        // niche : lueur chaude au fond, rangées de lucioles en charge, le volet vu par la tranche
        const g = c.createLinearGradient(0, 12, 0, Ht); g.addColorStop(0, '#1a1410'); g.addColorStop(.6, '#3a2414'); g.addColorStop(1, '#120e0c'); c.fillStyle = g; c.fillRect(x + 3, 12, G.PAN - 6, Ht - 14);
        c.fillStyle = '#0b0f12'; for (let j = 0; j < 5; j++) c.fillRect(x + 6, 24 + j * 20, G.PAN - 16, 2);
        for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (r() < .75) { c.fillStyle = r() < .8 ? 'rgba(191,248,255,.55)' : 'rgba(255,138,42,.6)'; c.fillRect(x + 9 + i * 8, 20 + j * 20, 2.2, 2.2); }
        c.fillStyle = '#5a4032'; c.fillRect(x + G.PAN - 9, 12, 5, Ht - 14); c.fillStyle = '#8a6648'; c.fillRect(x + G.PAN - 9, 12, 1.2, Ht - 14);
      } else {
        const w = entrouvert ? G.PAN - 16 : G.PAN - 6;
        c.fillStyle = ton; c.fillRect(x + 3, 12, w, Ht - 14);
        c.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 0; i < 4; i++) c.fillRect(x + 6 + i * (w - 6) / 4 + r() * 2, 12, .8, Ht - 14);      // fil du bois
        c.fillStyle = 'rgba(255,220,180,.08)'; c.fillRect(x + 3, 12, 1.4, Ht - 14); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x + 3, 12 + (Ht - 14) * .5, w, 1.6);
        if (entrouvert) { c.fillStyle = '#c98a4a'; c.globalAlpha = .55; c.fillRect(x + 3 + w, 12, 2.2, Ht - 14); c.globalAlpha = 1; }
      }
    }
    // le verre : voile froid, reflet du ciel en haut de chaque carreau, montants
    const v = c.createLinearGradient(0, 0, 0, Ht); v.addColorStop(0, 'rgba(40,96,108,.42)'); v.addColorStop(.35, 'rgba(18,50,60,.3)'); v.addColorStop(1, 'rgba(8,24,32,.42)'); c.fillStyle = v; c.fillRect(0, 10, W, Ht - 10);
    c.fillStyle = '#0b181d'; for (let k = 0; k <= G.NPAN; k++) c.fillRect(k * G.PAN - 1.1, 0, 2.2, Ht);
    c.fillStyle = 'rgba(120,190,200,.2)'; for (let k = 0; k < G.NPAN; k++) c.fillRect(k * G.PAN + 1.1, 10, .7, Ht - 10);
    c.fillStyle = '#0b181d'; c.fillRect(0, 10 + (Ht - 10) * .5 - .6, W, 1.2);
    // nez de dalle : bandeau d'acier, filet de routage nacre de la Régie
    c.fillStyle = '#101d23'; c.fillRect(0, 0, W, 10); c.fillStyle = '#2f4a52'; c.fillRect(0, 0, W, 1.1); c.fillStyle = '#060c10'; c.fillRect(0, 9, W, 1.4);
    c.fillStyle = NACRE; c.globalAlpha = .5; for (let x = 6; x < W; x += 88) c.fillRect(x, 4.4, 40, 1.1); c.globalAlpha = 1;
    if (ouvert) { c.fillStyle = '#ff8a2a'; c.globalAlpha = .7; for (let x = 60; x < W; x += 88) c.fillRect(x, 4.2, 14, 1.5); c.globalAlpha = 1; }
  }

  // ══ le magasin L-18, fond : la façade vue de dedans — volets à contre-jour, nuit bleue dans les fentes — et des travées en enfilade ══
  const IW = 660, IH = 232;       // tuile du magasin, en unités monde (le plafond est à y = 88, le sol à 300)
  function peintIntFond(c, r) {
    c.fillStyle = '#0b1418'; c.fillRect(0, 0, IW, IH);
    for (let k = 0; k < IW / 44; k++) {         // volets vus de l'intérieur : bois sombre, fentes de nuit
      const x = k * 44, ajar = r() < .3;
      c.fillStyle = '#1d3c46'; c.fillRect(x, 6, 44, 150);
      c.fillStyle = k % 2 ? '#241a18' : '#2b1f1b'; c.fillRect(x + (ajar ? 9 : 2), 6, ajar ? 30 : 40, 150);
      c.fillStyle = 'rgba(255,200,150,.07)'; c.fillRect(x + (ajar ? 9 : 2), 6, 1.2, 150);
    }
    c.fillStyle = '#0a1216'; c.fillRect(0, 0, IW, 8); c.fillRect(0, 78, IW, 2.4);
    // travées lointaines : rayonnages gris, boîtes d'archives, une étiquette claire de loin en loin
    for (let x = 14; x < IW; x += 110) {
      c.fillStyle = '#15242b'; c.fillRect(x, 96, 82, 120);
      for (let j = 0; j < 6; j++) { c.fillStyle = '#0c171c'; c.fillRect(x, 96 + j * 20, 82, 2); for (let i = 0; i < 9; i++) { const q = r(); c.fillStyle = q < .5 ? '#28414a' : q < .85 ? '#33505a' : '#4a4a40'; c.fillRect(x + 2 + i * 9, 100 + j * 20, 7.4, 15.4); if (q > .6) { c.fillStyle = 'rgba(220,230,220,.35)'; c.fillRect(x + 3.6 + i * 9, 107 + j * 20, 4, 3); } } }
      c.fillStyle = '#2c4852'; c.fillRect(x, 95, 82, 1.2);
    }
    const g = c.createLinearGradient(0, 150, 0, IH); g.addColorStop(0, 'rgba(8,16,22,0)'); g.addColorStop(1, 'rgba(8,16,22,.75)'); c.fillStyle = g; c.fillRect(0, 150, IW, IH - 150);
    c.fillStyle = 'rgba(14,34,42,.4)'; c.fillRect(0, 0, IW, IH);
  }
  // ══ le magasin, plan moyen : chemin de câbles, rampes d'éclairage, baies de serveurs d'Hélianthe glissées entre les rayonnages ══
  function peintIntMoyen(c, r) {
    c.fillStyle = '#0a1318'; c.fillRect(0, 0, IW, 9); c.fillStyle = '#243a42'; c.fillRect(0, 9, IW, 1.2);
    c.fillStyle = '#101c22'; c.fillRect(0, 17, IW, 5); c.fillStyle = '#2c4650'; c.fillRect(0, 17, IW, 1); c.fillStyle = '#0a1318'; for (let x = 6; x < IW; x += 22) c.fillRect(x, 10, 1.4, 7);
    c.strokeStyle = '#0a1318'; c.lineWidth = 1.4; c.beginPath(); for (let x = 0; x < IW; x += 132) { c.moveTo(x, 22); c.quadraticCurveTo(x + 66, 36, x + 132, 22); } c.stroke();
    for (let x = 60; x < IW; x += 220) {         // rampes de lumière
      c.fillStyle = '#0a1318'; c.fillRect(x - .7, 22, 1.4, 12); c.fillRect(x + 59, 22, 1.4, 12); c.fillStyle = '#16262c'; c.fillRect(x - 6, 34, 72, 3.4); c.fillStyle = '#e9f6f0'; c.fillRect(x - 4, 37.4, 68, 1.6);
      c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 38, 0, 220); g.addColorStop(0, 'rgba(170,220,210,.16)'); g.addColorStop(1, 'rgba(170,220,210,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 4, 39); c.lineTo(x + 64, 39); c.lineTo(x + 110, 220); c.lineTo(x - 50, 220); c.closePath(); c.fill(); c.restore();
    }
    for (let x = 150; x < IW; x += 330) {        // baie de serveurs : façade noire, diodes nacre, une orange
      c.fillStyle = '#070d11'; c.fillRect(x, 92, 52, 124); c.fillStyle = '#1c3038'; c.fillRect(x, 92, 52, 1.4); c.fillRect(x + 25.4, 92, 1.2, 124);
      for (let j = 0; j < 14; j++) for (let i = 0; i < 2; i++) { c.fillStyle = '#0e1a20'; c.fillRect(x + 3 + i * 26, 97 + j * 8.4, 21, 6); c.fillStyle = r() < .12 ? '#ff8a2a' : r() < .7 ? NACRE : '#1c3038'; c.globalAlpha = .8; c.fillRect(x + 5 + i * 26 + r() * 12, 99.4 + j * 8.4, 2.4, 1.4); c.globalAlpha = 1; }
      c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, x + 26, 150, 60, NACRE, .1); c.restore();
    }
  }

  // ── avant-plans (posés par devant()) ──
  function peintAvantE(c, r, l, H) {
    // en haut : rameaux de pin à contre-jour ; en bas : têtes de cages et lisse du garde-corps, floues
    for (const bx of [220, 1180]) {
      c.strokeStyle = '#04090d'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx - 150, -8); c.quadraticCurveTo(bx - 30, 20, bx + 120, 12); c.stroke();
      c.lineWidth = 1.1; c.beginPath();
      for (let i = 0; i < 70; i++) { const u = r(), px = bx - 150 + u * 270, py = -8 + 30 * Math.sin(u * 3) * .7 + r() * 5, a = 1.1 + r() * 1.2, lon = 9 + r() * 12; c.moveTo(px, py); c.lineTo(px + Math.cos(a) * lon * (r() < .5 ? 1 : -1), py + Math.sin(a) * lon); }
      c.stroke();
    }
    for (const px of [700, 1500]) { c.fillStyle = '#04090d'; c.fillRect(px, H - 20, 130, 20); c.fillStyle = '#16303a'; c.fillRect(px, H - 20, 130, 1.6); c.strokeStyle = '#0d1f27'; c.lineWidth = 1.4; c.beginPath(); for (let i = 1; i < 9; i++) { c.moveTo(px + i * 14.4, H - 18); c.lineTo(px + i * 14.4, H); } c.stroke(); }
  }
  function peintAvantI(c, r, l, H) {
    // en haut : chemins de câbles et panneaux de travée ; en bas : boîtes empilées
    c.fillStyle = '#04080b'; c.fillRect(0, 0, l, 7); c.fillStyle = '#132229'; c.fillRect(0, 7, l, 1.2);
    for (const px of [240, 980]) { c.fillStyle = '#04080b'; c.fillRect(px, 7, 2, 12); c.fillRect(px + 70, 7, 2, 12); c.fillRect(px - 6, 19, 84, 16); c.fillStyle = '#16303a'; c.fillRect(px - 6, 19, 84, 1.2); D.texte(c, px < 500 ? 'L-18 · TRAVÉES 30–41' : 'HÉLIANTHE · ACCÈS RÉSERVÉ', px + 36, 29.5, { taille: 5.6, graisse: 700, esp: 1.2, couleur: 'rgba(191,248,255,.6)' }); }
    for (const px of [560, 1380]) { c.fillStyle = '#04080b'; c.fillRect(px, H - 22, 44, 22); c.fillRect(px + 30, H - 34, 40, 34); c.fillStyle = '#132229'; c.fillRect(px, H - 22, 30, 1.3); c.fillRect(px + 30, H - 34, 40, 1.3); c.fillStyle = 'rgba(191,248,255,.25)'; c.fillRect(px + 38, H - 26, 12, 5); }
  }

  function construit(L, H) {
    const T = G.T = {}, mk = (l, f, k, g) => { const t = Ecran.tampon(l, H + 120, k); t.c.translate(0, 60); f(t.c, U.hasard(g), l, H + 60); return t; };
    T.ville = mk(1100, peintVille, .7, 31); T.tours = mk(1240, peintTours, .9, 47); T.foret = mk(940, peintForet, 1, 59); T.mob = mk(1180, peintMob, 1, 67);
    T.nappe = Ecran.tampon(L, 150, .8); peintNappe(T.nappe.c, U.hasard(71), L, 150);
    const W = G.PAN * G.NPAN, Zm = Ecran.ZM;
    T.facF = Ecran.tampon(W, G.ETAGE, Zm); peintFacade(T.facF.c, U.hasard(83), false);
    T.facO = Ecran.tampon(W, G.ETAGE, Zm); peintFacade(T.facO.c, U.hasard(83), true);
    T.intF = Ecran.tampon(IW, IH, Zm * .8); peintIntFond(T.intF.c, U.hasard(97));
    T.intM = Ecran.tampon(IW, IH, Zm); peintIntMoyen(T.intM.c, U.hasard(101));
    T.avE = Ecran.tampon(1700, H, .75); peintAvantE(T.avE.c, U.hasard(977), 1700, H);
    T.avI = Ecran.tampon(1700, H, .75); peintAvantI(T.avI.c, U.hasard(978), 1700, H);
  }
  function pose(c, t, off, y, L) { let x = -(((off % t.l) + t.l) % t.l); for (; x < L; x += t.l) c.drawImage(t.cv, x, y - 60, t.l, t.h); }

  // nuée : trois rubans de points qui tournent dans le ciel (les milliers de lucioles sorties des volets)
  // Les tours sœurs au loin : leurs volets s'allument étage après étage (G.casc 0…1, du bas vers le haut), et la nuée en sort.
  const TOURS = [[150, 24, 104], [760, 48, 92]], SRC = [];
  const hz = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  function cascade(c, t, L, H, off, dy, casc) {
    SRC.length = 0;
    let x0 = -(((off % 1240) + 1240) % 1240);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (; x0 < L; x0 += 1240) for (let q = 0; q < 2; q++) {
      const X = x0 + TOURS[q][0], y0 = TOURS[q][1] + dy, lg = TOURS[q][2]; if (X > L + 20 || X + lg < -20 || y0 > H) continue;
      SRC.push(X + lg / 2, y0);
      if (casc <= 0) continue;
      const n = Math.floor(lg / 9), w = (lg - 4) / n, jv = Math.min(21, Math.ceil((H - y0) / 11)), tete = casc * (jv + 3);      // tete : rang (compté du bas) que le front vient d'atteindre
      c.fillStyle = 'rgba(255,190,110,.5)'; c.beginPath();
      for (let j = 0; j < jv; j++) { const r = jv - 1 - j; if (r > tete) continue; const y = y0 + 8 + j * 11; for (let k = 0; k < n; k++) if (hz(j + q * 40, k) < .72) c.rect(X + 2 + k * w, y + 1.5 + 2 * hz(k, j), w - 1.6, 5.4); }
      c.fill();
      if (casc < 1) { const j = jv - 1 - Math.floor(tete), y = y0 + 8 + j * 11; if (j >= 0 && j < jv) { c.fillStyle = 'rgba(255,236,200,.9)'; c.fillRect(X - 3, y, lg + 6, 8.4); lueur(c, X + lg / 2, y + 4, lg * .9, '#ffc27a', .5); } }
      lueur(c, X + lg / 2, y0 + 30, lg * 1.5, '#ffb060', .16 * Math.min(1, casc * 2));
    }
    c.restore();
    if (!SRC.length) SRC.push(L * .92, 210);
  }
  // nuée : des milliers de lucioles sorties des volets, comme des chauves-souris d'un clocher. Chaque luciole est un petit chevron qui bat ;
  // elles jaillissent du sommet des tours sœurs (SRC), montent en rubans et s'étalent sur tout le ciel. Trois profondeurs.
  function nuee(c, t, L, H, a) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const ns = SRC.length >> 1;
    for (let pl = 0; pl < 3; pl++) {
      const n = Math.round((pl === 0 ? 280 : pl === 1 ? 160 : 60) * Math.min(1, a * 1.2)), sz = pl === 0 ? 1.7 : pl === 1 ? 3 : 5;
      c.fillStyle = pl === 0 ? 'rgba(140,210,228,.5)' : pl === 1 ? 'rgba(180,240,250,.62)' : 'rgba(225,252,255,.8)';
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const s = (i % ns) * 2, sx = SRC[s], sy = SRC[s + 1], rub = (i * 7 + pl) % 5, v = .1 + .05 * hz(i, pl + 3) + pl * .035;
        const u = (t * v + hz(i, pl)) % 1, dir = rub === 3 ? 1 : -1, port = (40 + rub * 70 + pl * 50) * dir;
        const e = 1 - (1 - u) * (1 - u);                         // elles sortent vite, puis planent
        const x = sx + port * e * (1 + .5 * u) + Math.sin(u * 9 + rub * 1.7 + t * .5) * 34 * u + (hz(i, 9) - .5) * 60 * u;
        const y = sy - 8 - u * (sy + 60) * (.55 + .12 * rub) + Math.sin(u * 6 + i) * 16 * u + (hz(i, 5) - .5) * 44 * u;
        if (x < -10 || x > L + 10 || y < -10) continue;
        const k = sz * (.55 + .7 * u), f = k * .9 * Math.sin(t * (17 + pl * 3) + i * 2.4);
        c.moveTo(x - k * 1.5, y - f); c.lineTo(x, y - k * .2); c.lineTo(x + k * 1.5, y - f); c.lineTo(x, y + k * .55); c.closePath();
      }
      c.fill();
    }
    c.restore();
  }
  // le flot qui sort des niches de la façade toute proche : silhouettes sombres, lampe nacre, qui filent vers le vide (G.flot 0…1)
  function flot(c, t, L, H, s0, a) {
    const n = Math.round(90 * a), l0 = Math.max(0, s0);
    c.fillStyle = 'rgba(6,14,19,.82)'; c.beginPath();
    for (let i = 0; i < n; i++) {
      const v = .55 + .5 * hz(i, 1), u = (t * v + hz(i, 2)) % 1, e = u * u;
      const x = l0 + hz(i, 3) * (L - l0) - e * (300 + 260 * hz(i, 4)), y = 20 + hz(i, 6) * (H - 60) - e * (150 + 120 * hz(i, 7)) + Math.sin(u * 8 + i) * 8;
      const k = 3 + 7 * u, f = k * .95 * Math.sin(t * 21 + i * 1.9);
      c.moveTo(x - k * 1.7, y - f); c.lineTo(x - k * .2, y - k * .3); c.lineTo(x + k * .9, y - k * .1); c.lineTo(x + k * 1.7, y - f * .8); c.lineTo(x + k * .4, y + k * .5); c.lineTo(x - k * .7, y + k * .45); c.closePath();
    }
    c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(191,248,255,.85)'; c.beginPath();
    for (let i = 0; i < n; i++) {
      const v = .55 + .5 * hz(i, 1), u = (t * v + hz(i, 2)) % 1, e = u * u;
      const x = l0 + hz(i, 3) * (L - l0) - e * (300 + 260 * hz(i, 4)), y = 20 + hz(i, 6) * (H - 60) - e * (150 + 120 * hz(i, 7)) + Math.sin(u * 8 + i) * 8;
      const k = 3 + 7 * u; c.rect(x - k * .9, y - k * .1, k * .5, k * .34); c.rect(x - k * 1.4 - 14 * u, y, 14 * u, .8);
    }
    c.fill(); c.restore();
  }

  Decors.def('tolbiac', {
    ambiance: { pluie: .3, vent: -.36, reflets: .3, bande: 13, voileBas: '#04101a', voileForce: .62 },
    etat: G,
    ciel(c, L, H) {
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#040c18'); g.addColorStop(.3, '#082030'); g.addColorStop(.56, '#113c48'); g.addColorStop(.7, '#1f5a5a'); g.addColorStop(.78, '#2b6660'); g.addColorStop(1, '#123038');
      c.fillStyle = g; c.fillRect(0, 0, L, H);
      const r = U.hasard(5);
      for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(220,240,255,' + (.2 + r() * .5).toFixed(2) + ')'; c.fillRect(r() * L, r() * 170, r() < .2 ? 1.4 : .9, r() < .2 ? 1.4 : .9); }
      // lune voilée, nuages plats éclairés par en dessous
      c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, L * .16, 74, 120, '#7fc8d0', .22); lueur(c, L * .16, 74, 26, '#eafcff', .75); c.restore();
      c.fillStyle = '#eafcff'; D.disque(c, L * .16, 74, 9.5); c.fill();
      for (let i = 0; i < 8; i++) { const x = r() * L, y = 50 + r() * 150, w = 140 + r() * 280, hh = 3 + r() * 6; P(c, [x - w / 2, y + hh, x - w * .3, y, x + w * .42, y - 1, x + w / 2, y + hh * .6], 'rgba(8,26,38,.55)'); c.fillStyle = 'rgba(110,190,180,.28)'; c.fillRect(x - w * .42, y + hh - 1, w * .86, 1); }
      construit(L, H);
    },
    plans: [],
    anime(c, t, camX, L, H) {
      const T = G.T, Zm = Ecran.ZM, dS = Ecran.SOL - Ecran.SOL_FOND, ox = Monde.cam.x - Monde.sx, oy = Monde.cam.y - Monde.sy, cx = camX * Zm, zpx = G.Z * Zm, h = G.h;
      const reste = G.Z2 == null ? 1e6 : G.Z2 - G.Z, xi = (G.xInt - ox) * Zm, dedans = xi <= 0 && reste < 4;
      this.ambiance.pluie = dedans ? 0 : .3;
      if (!dedans) {
        // ── dehors : la ville, la nappe qui s'ouvre avec l'altitude, les tours qui s'enfoncent, la forêt et l'esplanade qui tombent ──
        pose(c, T.ville, cx * .03, h * 22, L);
        if (h > .01) c.drawImage(T.nappe.cv, 0, 256 + h * 22, L, Math.max(1, h * 150));
        pose(c, T.tours, cx * .1, h * 232, L); cascade(c, t, L, H, cx * .1, h * 232, G.casc || 0);
        if (zpx < 620) { pose(c, T.foret, cx * .34, zpx * .42, L); pose(c, T.mob, cx * .62, zpx * .85, L); }
        if (G.essaim > 0) nuee(c, t, L, H, G.essaim);
        // ── la tour : deux ailes, le vide entre les deux ──
        for (let k = 0; k < 2; k++) {
          const xa = k ? G.xT2 : G.xT0, xb = k ? 1e7 : G.xT1, s0 = Math.max(-2, (xa - ox) * Zm), s1 = Math.min(L + 2, (xb - ox) * Zm);
          if (s1 <= s0) continue;
          c.save(); c.beginPath(); c.rect(s0, -60, s1 - s0, H + 120); c.clip();
          const W = G.PAN * G.NPAN, wpx = W * Zm, hpx = G.ETAGE * Zm, bas = 300 + G.Z;      // ordonnée monde du pied de la tour
          const f0 = Math.floor((bas - (oy + H / Zm + 40)) / G.ETAGE) - 1, f1 = Math.ceil((bas - (oy - 40)) / G.ETAGE);
          let x0 = (xa - ox) * Zm; if (x0 < -wpx) x0 += Math.floor(-x0 / wpx) * wpx;
          for (let f = Math.max(0, f0); f <= f1; f++) {
            const y = (bas - (f + 1) * G.ETAGE - oy) * Zm - dS, o = U.borne(G.front - f, 0, 1);
            for (let x = x0; x < s1; x += wpx) {
              if (o < 1) c.drawImage(T.facF.cv, x, y, wpx, hpx);
              if (o > 0) { c.globalAlpha = o; c.drawImage(T.facO.cv, x, y, wpx, hpx); c.globalAlpha = 1; }
            }
            if (o > 0 && o < 1) { c.fillStyle = 'rgba(255,210,150,' + (.5 * (1 - o)).toFixed(3) + ')'; c.fillRect(s0, y + 10 * Zm, s1 - s0, hpx - 10 * Zm); }      // l'étage qui s'ouvre : un éclair chaud
          }
          if (f0 < 0) { const y = (bas - oy) * Zm - dS; c.fillStyle = '#081116'; c.fillRect(s0, y, s1 - s0, H + 120 - y); }
          c.restore();
          // arêtes : cornière sombre, filet nacre
          if (k === 0 || true) { const e0 = (xa - ox) * Zm; if (e0 > -8 && e0 < L + 8) { c.fillStyle = '#060d11'; c.fillRect(e0 - 3, -60, 7, H + 120); c.fillStyle = 'rgba(191,248,255,.6)'; c.fillRect(e0 - 3, -60, 1.1, H + 120); const g = c.createLinearGradient(e0 + 4, 0, e0 + 60, 0); g.addColorStop(0, 'rgba(4,10,14,.5)'); g.addColorStop(1, 'rgba(4,10,14,0)'); c.fillStyle = g; c.fillRect(e0 + 4, -60, 56, H + 120); } }
          if (k === 0) { const e1 = (xb - ox) * Zm; if (e1 > -8 && e1 < L + 8) { c.fillStyle = '#060d11'; c.fillRect(e1 - 4, -60, 7, H + 120); c.fillStyle = 'rgba(191,248,255,.6)'; c.fillRect(e1 + 2, -60, 1.1, H + 120); } }
        }
        if (G.flot > 0) flot(c, t, L, H, (G.xT2 - ox) * Zm, G.flot);
      }
      // ── le magasin L-18 : il descend avec la façade, puis on y entre ──
      if (xi < L && reste < 320) {
        const y0 = (88 - reste - oy) * Zm - dS, hh = IH * Zm, s0 = Math.max(0, xi);
        if (y0 < H + 60) {
          c.save(); c.beginPath(); c.rect(s0, y0, L - s0, hh); c.clip();
          const lf = IW * Zm; let x = xi + Math.floor((s0 - xi) / lf) * lf;
          const p1 = (ox - G.xInt) * Zm * .12;       // le fond glisse un peu moins vite : profondeur
          for (let q = x + p1 - lf; q < L; q += lf) c.drawImage(T.intF.cv, q, y0, lf, hh);
          for (let q = x; q < L; q += lf) c.drawImage(T.intM.cv, q, y0, lf, hh);
          if (G.alerte > 0) {           // gyrophares : nappes rouges qui balaient
            c.globalCompositeOperation = 'lighter';
            for (let q = 0; q < 3; q++) { const gx = ((q * 420 - ox * Zm * .9) % 1260 + 1260) % 1260 - 200 + s0 * 0, a = (.5 + .5 * Math.sin(t * 5.2 + q * 2.1)) * .2 * G.alerte; c.fillStyle = 'rgba(255,60,50,' + a.toFixed(3) + ')'; c.beginPath(); c.moveTo(gx, y0 + 14 * Zm); c.lineTo(gx + 14, y0 + 14 * Zm); c.lineTo(gx + 190, y0 + hh); c.lineTo(gx - 180, y0 + hh); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,90,60,' + Math.min(1, a * 4).toFixed(3) + ')'; c.fillRect(gx - 2, y0 + 11 * Zm, 18, 5); }
            c.globalCompositeOperation = 'source-over';
          }
          c.restore();
          if (xi > -12) { c.fillStyle = '#04090c'; c.fillRect(xi - 6, y0, 10, hh); c.fillStyle = 'rgba(191,248,255,.55)'; c.fillRect(xi + 3, y0, 1.1, hh); c.fillStyle = '#04090c'; c.fillRect(s0, y0 - 4, L - s0, 5); }
        }
      }
    },
    // repère monde, après les plateformes : suspentes des nacelles, treuils, lampes du magasin
    vivant(c, t) {
      const C = Monde.cam, L = Lumiere, lv = Monde.largeurVue(), haut = C.y - 12;
      for (const n of G.nacelles) {
        if (n.x1 < C.x - 30 || n.x0 > C.x + lv + 30) continue;
        for (let i = 0; i < 2; i++) {
          const x = i ? n.x1 - 30 : n.x0 + 30, k = n.on ? G.cable[i] : 1, bal = n.on ? Math.sin(t * 1.3 + i) * .6 : 0;
          if (k >= 1) {
            c.strokeStyle = '#05090c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 300 - 44); c.lineTo(x + bal, haut); c.stroke();
            c.strokeStyle = 'rgba(191,248,255,.4)'; c.lineWidth = .6; c.beginPath(); c.moveTo(x - .8, 300 - 44); c.lineTo(x + bal - .8, haut); c.stroke();
            if (n.on && G.vz > 8) { c.fillStyle = 'rgba(191,248,255,.55)'; const o = (G.Z * 1.0) % 46; for (let y = haut + o; y < 300 - 50; y += 46) c.fillRect(x - 1.6, y, 3.2, 1.6); }      // repères qui filent : le câble défile dans le treuil
          } else {
            // câble cédé : le brin mort fouette, le frein de secours crache
            const u = 1 - k, sw = Math.sin(t * 22) * 14 * k;
            c.strokeStyle = '#05090c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 300 - 44); c.quadraticCurveTo(x + sw, 300 - 80, x + sw * 1.8 + (i ? 20 : -20) * u, 300 - 96 - 30 * k); c.stroke();
            c.beginPath(); c.moveTo(x + bal, haut); c.lineTo(x - sw * .6, haut + 70 + 40 * u); c.stroke();
            L.halo(x, 300 - 46, 16 + 10 * k, '#ffb060', .9 * k);
          }
          // treuil : boîtier, voyant
          c.fillStyle = '#0d181e'; c.fillRect(x - 6, 300 - 50, 12, 12); c.fillStyle = '#3b5660'; c.fillRect(x - 6, 300 - 50, 12, 1.2);
          c.fillStyle = k >= 1 ? NACRE : '#ff5a36'; c.fillRect(x - 1.4, 300 - 45, 2.8, 2.8); L.halo(x, 300 - 43.6, 7, k >= 1 ? NACRE : '#ff5a36', .7);
        }
      }
      // rampes du magasin : une lueur douce au sol sous chacune
      if (G.Z2 != null && G.Z2 - G.Z < 4 && C.x + lv > G.xInt) for (let x = Math.max(G.xInt + 90, Math.floor(C.x / 220) * 220 + 90); x < C.x + lv + 60; x += 220) { L.halo(x, 300 + 5, 62, '#aadcd2', .16, 7); }
    },
    plateforme(c, p, r, prof) {
      const l = p.l, s = p.style || 'deck';
      if (s === 'nacelle') {
        // nacelle de laveur de vitres : plancher d'alu, plinthe, deux lisses, potelets, rouleaux d'appui contre le verre, seaux et raclette
        c.fillStyle = '#0c151a'; c.fillRect(0, 0, l, 5); c.fillStyle = '#9fc4c8'; c.fillRect(0, 0, l, 1.3); c.fillStyle = '#31505a'; c.fillRect(0, 1.3, l, 1.1);
        P(c, [0, 5, l, 5, l - 8, 20, 8, 20], '#132129'); c.fillStyle = '#213640'; c.fillRect(8, 19, l - 16, 1.4);
        c.strokeStyle = '#0c151a'; c.lineWidth = 1.5; c.beginPath(); for (let x = 8; x < l - 20; x += 32) { c.moveTo(x, 5); c.lineTo(x + 16, 19); c.lineTo(x + 32, 5); } c.stroke();
        c.fillStyle = '#e8c85a'; c.fillRect(0, 5, l, 1.6); c.fillStyle = '#0c151a'; for (let x = 3; x < l; x += 10) c.fillRect(x, 5, 4, 1.6);       // liseré de danger
        // garde-corps (derrière les personnages) : deux lisses fines, potelets, panneau de toile
        c.fillStyle = '#0c151a'; for (let x = 0; x <= l; x += l / 8) c.fillRect(Math.min(l - 1.6, x), -34, 1.6, 34);
        c.fillRect(0, -34, l, 1.6); c.fillRect(0, -18, l, 1.2); c.fillStyle = 'rgba(159,196,200,.55)'; c.fillRect(0, -34, l, .7);
        c.fillStyle = 'rgba(20,44,54,.5)'; c.fillRect(0, -17, l, 17);
        c.fillStyle = 'rgba(191,248,255,.5)'; D.texte(c, 'HÉLIANTHE · ENTRETIEN DES FAÇADES · CHARGE MAXI 240 KG', l / 2, -8, { taille: 4.6, graisse: 700, esp: 1.4, couleur: 'rgba(191,248,255,.55)' });
        // extrémités : arceaux
        for (const x of [0, l]) { c.fillStyle = '#0c151a'; c.fillRect(x - 2, -44, 4, 49); c.fillStyle = '#3b5660'; c.fillRect(x - 2, -44, 1, 49); }
        // matériel : seau, raclette, bidon
        const bx = l * .5 + (r() - .5) * 60; P(c, [bx - 6, 0, bx - 5, -10, bx + 5, -10, bx + 6, 0], '#274a56'); c.fillStyle = '#6fa0a8'; c.fillRect(bx - 5, -10, 10, 1.2);
        c.fillStyle = '#0c151a'; c.fillRect(bx + 14, -26, 1.4, 26); c.fillRect(bx + 9, -27.4, 11, 2);
        // rouleaux d'appui
        for (const x of [40, l - 40]) { c.fillStyle = '#0c151a'; c.fillRect(x - 1, 20, 2, 7); D.disque(c, x, 29, 4); c.fill(); c.fillStyle = '#3b5660'; D.disque(c, x, 29, 1.6); c.fill(); }
      } else if (s === 'coursive' || s === 'passerelle') {
        // coursive technique : caillebotis d'acier sur consoles ; « passerelle » : la même, jetée dans le vide entre les deux ailes
        c.fillStyle = '#0d181e'; c.fillRect(-2, 0, l + 4, 6); c.fillStyle = '#8fb4ba'; c.fillRect(-2, 0, l + 4, 1.2);
        c.fillStyle = '#060c10'; for (let x = 2; x < l; x += 5) c.fillRect(x, 1.8, 1.2, 3.6);
        c.fillStyle = '#132129'; c.fillRect(-2, 6, l + 4, 5); c.fillStyle = '#060c10'; c.fillRect(-2, 11, l + 4, 1.4);
        if (s === 'passerelle') {      // poutre treillis sous le tablier, haubans
          c.strokeStyle = '#0d181e'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < l; x += 40) { c.moveTo(x, 12); c.lineTo(x + 20, 34); c.lineTo(x + 40, 12); } c.stroke(); c.fillStyle = '#0d181e'; c.fillRect(-2, 33, l + 4, 3); c.fillStyle = '#2f4a52'; c.fillRect(-2, 33, l + 4, .9);
        } else for (let x = 30; x < l; x += 88) P(c, [x - 3, 12, x + 3, 12, x + 3, 22, x - 3, 40], '#0d181e');
        // garde-corps à barreaudage fin
        c.fillStyle = '#0d181e'; c.fillRect(-2, -32, l + 4, 1.6); for (let x = 0; x <= l; x += 22) c.fillRect(Math.min(l, x) - .6, -32, 1.2, 32); c.fillStyle = 'rgba(143,180,186,.5)'; c.fillRect(-2, -32, l + 4, .7);
      } else if (s === 'chariot') {
        // chariot de magasinier : deux étages de boîtes
        c.fillStyle = '#26404a'; c.fillRect(2, 0, l - 4, 3); c.fillStyle = '#8fb4ba'; c.fillRect(2, 0, l - 4, 1.1);
        for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#3a5660' : '#4a4a40'; c.fillRect(5 + i * (l - 10) / 4, 3, (l - 10) / 4 - 1.4, 11); c.fillStyle = 'rgba(230,236,226,.5)'; c.fillRect(7 + i * (l - 10) / 4, 6.4, 5, 3.4); }
        c.fillStyle = '#17282f'; c.fillRect(2, 15, l - 4, 2.4); for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? '#4a4a40' : '#33505a'; c.fillRect(6 + i * (l - 12) / 3, 17.4, (l - 12) / 3 - 1.6, 10); }
        c.fillStyle = '#17282f'; c.fillRect(2, 28, l - 4, 3); c.fillRect(3, 0, 1.6, 30); c.fillRect(l - 4.6, 0, 1.6, 30); c.fillStyle = '#060c10'; D.disque(c, 9, 32.4, 2.6); c.fill(); D.disque(c, l - 9, 32.4, 2.6); c.fill();
      } else if (s === 'cage') {
        // cage d'acier de l'esplanade (pleine) : on monte dessus
        const hc = Math.max(20, Monde.SOL - p.y);
        P(c, [6, hc, 4, 12, 14, 5, l - 14, 4, l - 4, 12, l - 6, hc], '#123a33'); P(c, [14, 5, l - 14, 4, l - 4, 12, l * .5, 9], '#1c5244');
        c.strokeStyle = '#2c4a52'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= l + .1; x += l / 5) { c.moveTo(x, 0); c.lineTo(x, hc); } for (let y = 0; y <= hc; y += hc / 3) { c.moveTo(0, y); c.lineTo(l, y); } c.stroke();
        c.fillStyle = '#8fb4ba'; c.fillRect(-1, 0, l + 2, 1.3); c.fillStyle = '#0d181e'; c.fillRect(-1, 1.3, l + 2, 1.4);
      } else if (p.fine) {
        // passerelle fine : dessus de rayonnage (magasin) ou auvent d'acier (dehors)
        c.fillStyle = '#16282f'; c.fillRect(-3, 0, l + 6, 4); c.fillStyle = '#8fb4ba'; c.fillRect(-3, 0, l + 6, 1.1); c.fillStyle = '#060c10'; c.fillRect(-3, 4, l + 6, 1.2);
        if (s === 'rayon') {
          const hr = Math.max(20, Monde.SOL - p.y);
          c.fillStyle = '#101d23'; c.fillRect(0, 5, l, hr - 5);
          for (let y = 7; y < hr - 12; y += 19) { c.fillStyle = '#0a1418'; c.fillRect(0, y + 16, l, 2.2); for (let x = 2; x < l - 7; x += 8.6) { const q = r(); c.fillStyle = q < .45 ? '#2a444e' : q < .8 ? '#36545e' : '#55554a'; c.fillRect(x, y, 7.2, 15.6); if (q > .5) { c.fillStyle = 'rgba(226,234,224,.45)'; c.fillRect(x + 1.6, y + 6, 4, 3.2); } } }
          c.fillStyle = '#060c10'; c.fillRect(0, 5, 2, hr - 5); c.fillRect(l - 2, 5, 2, hr - 5); c.fillStyle = '#2f4a52'; c.fillRect(l - 2, 5, .8, hr - 5);
        } else { c.fillStyle = '#0d181e'; c.fillRect(2, -110, 1.4, 110); c.fillRect(l - 3.4, -110, 1.4, 110); }
      } else if (s === 'dalle') {
        // sol du magasin : béton ciré, lignes de routage nacre peintes en lumière, joints
        const g = c.createLinearGradient(0, 0, 0, 80); g.addColorStop(0, '#2c4650'); g.addColorStop(.16, '#17282f'); g.addColorStop(1, '#070d11'); c.fillStyle = g; c.fillRect(-2, 0, l + 4, prof);
        c.fillStyle = '#a8cfd0'; c.fillRect(-2, 0, l + 4, 1.2);
        c.fillStyle = NACRE; c.globalAlpha = .55; c.fillRect(-2, 5, l + 4, 1.2); c.globalAlpha = .3; for (let x = 20; x < l; x += 120) { P(c, [x, 8.6, x + 26, 8.6, x + 32, 11.4, x + 6, 11.4], NACRE); } c.globalAlpha = 1;
        c.fillStyle = 'rgba(4,8,12,.5)'; for (let x = 0; x < l; x += 60) c.fillRect(x, 1.2, 1, 12);
        c.fillStyle = '#0b161b'; c.fillRect(-2, 14, l + 4, 1.2);
      } else {
        // esplanade : lames d'ipé grisées, luisantes de pluie ; dessous, les grands emmarchements de bois
        const g = c.createLinearGradient(0, 0, 0, 14); g.addColorStop(0, '#6d5a50'); g.addColorStop(1, '#3a2e2a'); c.fillStyle = g; c.fillRect(-2, 0, l + 4, 14);
        c.fillStyle = '#cdbba8'; c.fillRect(-2, 0, l + 4, 1.2); c.fillStyle = 'rgba(20,12,10,.45)'; for (let x = (r() * 7) | 0; x < l; x += 7) c.fillRect(x, 1.2, .9, 12.8);
        c.fillStyle = 'rgba(120,200,200,.18)'; for (let x = 10; x < l; x += 30 + r() * 50) c.fillRect(x, 2 + r() * 8, 12 + r() * 22, 1);
        for (let k = 0; k < 6; k++) {            // marches
          const y = 14 + k * 26, t0 = U.teinte('#33282a', '#0c1418', k / 6), t1 = U.teinte('#55443c', '#122026', k / 6);
          c.fillStyle = t0; c.fillRect(-2, y, l + 4, 26); c.fillStyle = t1; c.fillRect(-2, y, l + 4, 3.4); c.fillStyle = U.alpha('#cdbba8', .5 - k * .07); c.fillRect(-2, y, l + 4, .9);
          c.fillStyle = 'rgba(0,0,0,.16)'; for (let x = (k * 13) % 40; x < l; x += 40) c.fillRect(x, y + 3.4, 1, 22.6);
        }
        c.fillStyle = '#0a1216'; c.fillRect(-2, 170, l + 4, prof - 170);
      }
    },
    objets: {
      // borne lumineuse basse de l'esplanade
      borne(c) { c.fillStyle = '#0d181e'; c.fillRect(-3, -22, 6, 22); c.fillStyle = '#ffe2b4'; c.fillRect(-3, -22, 6, 2.4); c.fillStyle = '#3b5660'; c.fillRect(-3, -19.6, 1, 19.6); c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -19, 40, '#ffb060', .32); c.restore(); },
      // totem de la Régie : itinéraires en lumière nacre
      totem(c, r, o) {
        P(c, [-9, 0, -9, -78, -6, -82, 7, -82, 9, -78, 9, 0], '#0f1c22'); P(c, [3, -82, 7, -82, 9, -78, 9, 0, 3, 0], '#0a1418'); c.fillStyle = '#07141a'; c.fillRect(-6.4, -76, 9, 40);
        c.fillStyle = NACRE; c.fillRect(-5, -73, 6, 1.4); c.fillRect(-5, -68, 4, 1.2); c.fillRect(-5, -63.6, 5, 1.2); c.fillStyle = '#ff8a2a'; c.fillRect(-5, -56, 6, 1.6);
        D.texte(c, (o && o.texte) || 'TOUR DES LOIS', 0, -90, { taille: 5.2, graisse: 700, esp: 1.3, couleur: 'rgba(191,248,255,.8)' });
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, -2, -60, 34, NACRE, .3); c.restore();
      },
      banc(c) { c.fillStyle = '#4a3a34'; c.fillRect(-24, -11, 48, 4); c.fillStyle = '#b9a79a'; c.fillRect(-24, -11, 48, 1); c.fillStyle = '#0d181e'; c.fillRect(-20, -7, 3, 7); c.fillRect(17, -7, 3, 7); },
      // pin en cage : un des arbres haubanés de l'esplanade
      pin(c, r) {
        c.fillStyle = '#231c1a'; c.fillRect(-1.6, -96, 3.2, 96);
        P(c, [-30, -78, -12, -100, 6, -112, 22, -102, 34, -84, 14, -80, -8, -76], '#0f302c'); P(c, [-12, -100, 6, -112, 22, -102, 4, -101], '#1e5647'); P(c, [-22, -62, -4, -74, 16, -70, 26, -58, 2, -56], '#0c2826');
        c.strokeStyle = '#2c4a52'; c.lineWidth = .8; c.beginPath(); c.moveTo(-18, 0); c.lineTo(0, -60); c.lineTo(18, 0); c.stroke();
      },
      // poste du treuil au pied de la tour
      pupitre(c) { P(c, [-8, 0, -8, -26, 4, -30, 8, -26, 8, 0], '#0f1c22'); c.fillStyle = '#3b5660'; c.fillRect(-8, -26, 12, 1); c.fillStyle = NACRE; c.fillRect(-5, -22, 6, 4); c.fillStyle = '#ff8a2a'; c.fillRect(-5, -15, 2.4, 2.4); c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, -2, -20, 20, NACRE, .4); c.restore(); },
      // travée : rayonnage haut du magasin (derrière les personnages), boîtes d'archives étiquetées
      travee(c, r, o) {
        const l = (o && o.l) || 96, hh = 122, x0 = -l / 2;
        c.fillStyle = '#0f1c22'; c.fillRect(x0, -hh, l, hh);
        for (let j = 0; j < 6; j++) { const y = -hh + 3 + j * 20; c.fillStyle = '#08120f'; c.fillRect(x0, y + 16.6, l, 2.4); for (let x = x0 + 3; x < x0 + l - 8; x += 9.2) { const q = r(); if (q < .08) continue; c.fillStyle = q < .5 ? '#24404a' : q < .85 ? '#2f4c56' : '#4c4c42'; c.fillRect(x, y, 7.8, 16.4); if (q > .45) { c.fillStyle = 'rgba(226,234,224,.4)'; c.fillRect(x + 1.8, y + 6.4, 4.2, 3.4); } } }
        c.fillStyle = '#060c10'; c.fillRect(x0, -hh, 2.4, hh); c.fillRect(x0 + l - 2.4, -hh, 2.4, hh); c.fillStyle = '#35525c'; c.fillRect(x0, -hh, l, 1.3); c.fillRect(x0 + l - 2.4, -hh, .9, hh);
        c.fillStyle = '#0a1418'; c.fillRect(x0 + l / 2 - 13, -hh - 9, 26, 8); D.texte(c, (o && o.n) || '31', x0 + l / 2, -hh - 4.6, { taille: 5.4, graisse: 700, esp: 1, couleur: 'rgba(191,248,255,.75)' });
      },
      // baie de serveurs d'Hélianthe
      serveur(c, r) {
        c.fillStyle = '#060b0f'; c.fillRect(-20, -112, 40, 112); c.fillStyle = '#243a42'; c.fillRect(-20, -112, 40, 1.4); c.fillRect(18.6, -112, 1.4, 112);
        for (let j = 0; j < 12; j++) { c.fillStyle = '#0d181e'; c.fillRect(-17, -108 + j * 9, 34, 6.6); c.fillStyle = r() < .14 ? '#ff8a2a' : NACRE; c.globalAlpha = .85; c.fillRect(-14 + r() * 22, -105.6 + j * 9, 2.6, 1.6); c.fillRect(-14 + r() * 22, -105.6 + j * 9, 1.4, 1.6); c.globalAlpha = 1; }
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -56, 56, NACRE, .16); c.restore();
      },
      // le pupitre de consultation, au fond de la travée 41 : c'est là que tout bascule
      terminal(c, r) {
        P(c, [-26, 0, -26, -30, -20, -36, 20, -36, 26, -30, 26, 0], '#0f1c22'); c.fillStyle = '#35525c'; c.fillRect(-20, -36, 40, 1.3);
        P(c, [-22, -40, -19, -84, 19, -84, 22, -40], '#060b0f'); P(c, [-18, -44, -16, -80, 16, -80, 18, -44], '#0d2a34');
        c.fillStyle = NACRE; c.globalAlpha = .9; c.fillRect(-13, -75, 18, 1.8); c.globalAlpha = .6; for (let j = 0; j < 5; j++) c.fillRect(-13, -69 + j * 4.6, 12 + r() * 14, 1.4); c.globalAlpha = 1; c.fillStyle = '#ff8a2a'; c.fillRect(-13, -47.6, 8, 1.8);
        c.save(); c.globalCompositeOperation = 'lighter'; lueur(c, 0, -62, 70, NACRE, .34); lueur(c, 0, -62, 22, '#eafcff', .4); c.restore();
      }
    }
  });

  // ── avant-plan par image : l'esplanade qui tombe sous la nacelle, les guides de la nacelle qui filent, le magasin ; puis l'éblouissement ──
  function devant(c, t) {
    const T = G.T, L = Ecran.L, H = Ecran.H, Zm = Ecran.ZM, C = Monde.cam, zpx = G.Z * Zm; if (!T) return;
    const reste = G.Z2 == null ? 1e6 : G.Z2 - G.Z, xi = (G.xInt - C.x) * Zm;
    if (zpx < H * .8 && xi > L) { const off = C.x * Zm * 1.45, y = zpx * 1.5; let x = -(((off % 1700) + 1700) % 1700); for (; x < L; x += 1700) c.drawImage(T.avE.cv, x, y, 1700, H); }
    if (reste < 4 && xi < L) { c.save(); c.beginPath(); c.rect(Math.max(0, xi), 0, L, H); c.clip(); const off = (C.x - G.xInt) * Zm * 1.4; let x = -(((off % 1700) + 1700) % 1700); for (; x < L; x += 1700) c.drawImage(T.avI.cv, x, 0, 1700, H); c.restore(); }
    if (G.vz > 6 && reste > 4) {
      // guides de la nacelle, tout contre l'objectif, aux deux bords : leurs repères filent vers le bas
      const a = Math.min(1, G.vz / 40), o = (G.Z * Zm * 1.7) % 64;
      c.fillStyle = 'rgba(3,7,10,' + (.82 * a).toFixed(3) + ')'; c.fillRect(0, 0, 9, H); c.fillRect(L - 7, 0, 7, H);
      c.fillStyle = 'rgba(191,248,255,' + (.3 * a).toFixed(3) + ')'; for (let y = o - 64; y < H; y += 64) { c.fillRect(0, y, 9, 9 + G.vz * .12); c.fillRect(L - 7, y + 32, 7, 9 + G.vz * .12); }
      c.fillRect(9, 0, .8, H);
    }
    if (G.essaim > .3) {            // lucioles qui frôlent l'objectif, floues, en haut et en bas seulement
      for (let k = 0; k < 4; k++) { const u = ((t * (.5 + k * .17) + k * .37) % 1), x = L * (1.1 - u * 1.3), y = k % 2 ? 26 + 10 * Math.sin(t * 3 + k) : H - 26 + 8 * Math.sin(t * 2 + k); c.fillStyle = 'rgba(191,248,255,' + (.14 * G.essaim).toFixed(3) + ')'; c.beginPath(); c.ellipse(x, y, 38, 7, -.08, 0, U.TAU); c.fill(); c.fillStyle = 'rgba(234,252,255,' + (.3 * G.essaim).toFixed(3) + ')'; c.beginPath(); c.ellipse(x + 10, y, 9, 3, -.08, 0, U.TAU); c.fill(); }
    }
    if (G.alerte > 0 && reste < 4 && xi < L * .5) { const a = (.5 + .5 * Math.sin(t * 5.2)) * .1 * G.alerte; c.fillStyle = 'rgba(255,50,40,' + a.toFixed(3) + ')'; c.fillRect(0, 0, L, 5); c.fillRect(0, H - 4, L, 4); }
    if (G.eclat > 0) { c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,240,255,' + (G.eclat * .5).toFixed(3) + ')'; c.fillRect(0, 0, L, H); c.globalCompositeOperation = 'source-over'; }
  }
  const dessus0 = Decors.dessus;
  Decors.dessus = function (c, t) { if (this.actuel && this.actuel.id === 'tolbiac') devant(c, t); dessus0.call(this, c, t); };
})();
