'use strict';
// ───────── Personnages : Solal et ses trois tenues, le vigile générique. Même squelette, même règle graphique (07-persos.js). ─────────
// Tenue de départ — « Signal » : capuche, masque d'os à fente vermillon, cape courte, jambes claires. Trois couleurs.
Persos.def('solal', {
  nom: 'Solal Kerouane', indicatif: 'VOLTIGEUR 12',
  lisere: '#5cecff',                       // liseré cyan : la lumière d'ARIA, sur le haut et le dos seulement
  lueur: '#ff4a2b',
  gabarit: { echelle: 1.12 },              // tour 3 : au moins aussi grand que le Tireur (1,09)
  tenue: { coiffe: 'capuche', drape: 'cape', garrot: true }
});
// « Encre » : long manteau doublé d'orange, casque blanc d'urgentiste à visière cyan.
Persos.def('solal-encre', {
  nom: 'Solal Kerouane', indicatif: 'VOLTIGEUR 12', lisere: '#5cecff', lueur: '#63f0ff', gabarit: { echelle: 1.12 },
  couleurs: {
    encre: '#1b2133', encre2: '#34405c', os: '#2f3a57', os2: '#161b2b', sig: '#63f0ff', sig2: '#2c8fa0',
    loin: '#10131f', loinOs: '#1c2233', loinOs2: '#10131f', botte: '#090b13', semelle: '#b9b2a6', ceinture: '#0b0e19', gant: '#d2cbbd', gantLoin: '#8b8684',
    manche: '#34405c', avant: '#27304a', avantO: '#161b2b', epaule: '#52617f', bassin: '#161b2b',
    drape: '#1b2133', drapeO: '#34405c', drapeFil: '#ff9455', drapeLoin: '#d9512c', drapeLoinO: '#8f2f24',
    coiffe: '#ece6da', coiffe2: '#a9a39f', masqueO: '#0a1220', fente: '#63f0ff', col: '#0b0e19'
  },
  tenue: { coiffe: 'casque', drape: 'manteau', garrot: false, filDos: true }
});
// « Affiche » : tête nue, blouson d'urgentiste à bandes réfléchissantes, longue écharpe rouge, oreillette d'ARIA.
Persos.def('solal-affiche', {
  nom: 'Solal Kerouane', indicatif: 'VOLTIGEUR 12', lisere: '#5cecff', lueur: '#5ff0e0', gabarit: { echelle: 1.12 },
  couleurs: {
    encre: '#1f4458', encre2: '#3d6e86', os: '#585d72', os2: '#2e303c', sig: '#5ff0e0', sig2: '#7c1433',
    loin: '#122838', loinOs: '#2a2c38', loinOs2: '#181922', botte: '#27232a', semelle: '#4a444c', ceinture: '#122838', gant: '#24262d', gantLoin: '#111216',
    manche: '#3d6e86', avant: '#2c566c', avantO: '#1a3a4c', epaule: '#4f86a0', bassin: '#2e303c',
    drape: '#ff5a5f', drapeO: '#d42f49', drapeLoin: '#7c1433', bande: '#e9f4ff',
    peau: '#e0a37a', peauO: '#b97a57', cheveux: '#16121a', fente: '#5ff0e0'
  },
  tenue: { coiffe: 'nue', drape: 'echarpe', garrot: false, bandes: true }
});

// Vigile générique (les vrais Tireur et Porte-bouclier ont leur propre corps dans 52-ennemis-vigiles.js, même langage).
Persos.def('vigile', {
  nom: 'Vigile Hélianthe',
  lisere: '#ff5a36', lueur: '#ff5a36',
  gabarit: { echelle: 1.06, carrure: 1.22 },
  couleurs: {
    encre: '#2b2839', encre2: '#3e3b52', os: '#4a4760', os2: '#34324a', sig: '#ff5a36', sig2: '#7d2a1c',
    loin: '#1b1926', loinOs: '#262335', loinOs2: '#1b1926', botte: '#17151f', semelle: '#37344a', ceinture: '#15131f', gant: '#15131f', gantLoin: '#15131f',
    manche: '#3e3b52', avant: '#2b2839', avantO: '#1d1b29', epaule: '#514e69', bassin: '#262335',
    coiffe: '#262335', coiffe2: '#37344a', fente: '#ff5a36', col: '#15131f', plastron: '#514e69', epauliere: '#b8842b'
  },
  tenue: { coiffe: 'integral', drape: null, garrot: false, plastron: true, epaulieres: true }
});

// ───────── Planche animée (tour 3) : ?planche=1[&page=1…][&perso=id][&arme=id][&fige=1] ─────────
// Chaque animation est JOUÉE par le vrai code (Corps.maj reçoit les mêmes entrées qu'en jeu) puis montrée à quatre instants.
// Sans &fige : les quatre vignettes défilent, décalées dans le temps. Avec &fige=1 : quatre instants fixes (captures).
// L'ancienne planche de dix poses fixes reste sous ?planche=poses.
const PlancheAnim = {
  G: 1950, RECUL: { moineau: 1, parapluie: 1.9, faucheuse: 1.1, cigale: .55, petanque: 2.1, givre: .5 },
  // f(t, tp, e, K, o) : écrit les entrées e ; o.h = hauteur au-dessus du sol ; F(t0) vrai à l'image où l'on passe t0
  ANIMS: [
    ['ATTENTE · RESPIRE', 3.3, [.2, 1, 1.8, 2.6], (t, tp, e) => { }],
    ['ATTENTE LONGUE · ARME, PLUIE', 9, [.8, 2, 5.4, 6.6], (t, tp, e) => { }],
    ['DÉPART DE COURSE', .9, [.06, .14, .24, .42], (t, tp, e) => { e.vx = Math.min(250, t * 1500); }],
    ['COURSE', .448, [1, 1.112, 1.224, 1.336], (t, tp, e) => { e.vx = 250; }],
    ['ARRÊT', 1.2, [.33, .4, .5, .85], (t, tp, e) => { e.vx = t < .3 ? 250 : Math.max(0, 250 - (t - .3) * 2000); }],
    ['SAUT · APPEL MONTÉE SOMMET CHUTE', 1.4, [.215, .3, .5, .72], (t, tp, e, K, o) => PlancheAnim.saut(t, tp, e, K, o, 0)],
    ['RÉCEPTION', 1.4, [.81, .86, .95, 1.2], (t, tp, e, K, o) => PlancheAnim.saut(t, tp, e, K, o, 0)],
    ['DOUBLE SAUT · VRILLE', 1.6, [.46, .56, .66, .82], (t, tp, e, K, o) => PlancheAnim.saut(t, tp, e, K, o, .42)],
    ['ESQUIVE · GLISSADE', 1.1, [.33, .42, .56, .7], (t, tp, e) => { const g = t >= .3 && t < .62; e.vx = g ? 437 : 250; e.etat = g ? 'esquive' : ''; }],
    ['VISÉE HAUTE ET BASSE', 2.4, [.4, 1, 1.5, 2], (t, tp, e) => { e.tire = true; e.visee = t < .7 ? -.95 : t < 1.25 ? -.45 : t < 1.75 ? .3 : .75; }],
    ['RECUL DE L\'ARME', 1, [.31, .35, .43, .62], (t, tp, e, K) => { e.tire = true; if (tp < .3 && t >= .3) K.recul = PlancheAnim.RECUL[K.armeDef && K.armeDef.id] || 1; }],
    ['CHANGEMENT D\'ARME', 1, [.23, .29, .37, .5], (t, tp, e, K, o) => { if (tp < .2 && t >= .2) K.armeDef = o.arme2; }],
    ['TOUCHÉS · TROIS VARIANTES', 2.6, [.32, 1.12, 1.92, 2.2], (t, tp, e) => { const u = t % .8; e.etat = u >= .2 && u < .42 && t < 2.4 ? 'blesse' : ''; e.vx = e.etat ? -110 * (1 - (u - .2) / .22) : 0; }],
    ['MISE À TERRE · SUR LE DOS', 1.8, [.3, .42, .56, 1.3], (t, tp, e) => { if (t >= .2) { e.etat = 'mort'; e.vx = -110 * Math.max(0, 1 - (t - .2) / .3); } }],
    ['MISE À TERRE · FACE AU SOL', 1.8, [.3, .42, .56, 1.3], (t, tp, e) => { if (t >= .2) { e.etat = 'mort'; e.vx = 110 * Math.max(0, 1 - (t - .2) / .3); } else e.vx = 120; }],
    ['MISE À TERRE · AFFAISSÉ', 1.8, [.3, .42, .56, 1.3], (t, tp, e, K) => { if (t < .02) K.bleV = 1; if (t >= .2) e.etat = 'mort'; }],
    ['RELEVÉ', 2.2, [.95, 1.12, 1.3, 1.7], (t, tp, e) => { if (t < .9) e.etat = 'mort'; }],
    ['VICTOIRE', 2, [.26, .4, .9, 1.4], (t, tp, e, K) => { K.victoire = t >= .2; }],
    ['TIR EN COURSE', .9, [.5, .56, .64, .74], (t, tp, e, K) => { e.vx = 250; e.tire = true; e.visee = -.1; if (((tp * 5) | 0) !== ((t * 5) | 0)) K.recul = PlancheAnim.RECUL[K.armeDef && K.armeDef.id] || 1; }],
    ['TIR EN L\'AIR · VISÉE BASSE', 1.4, [.3, .45, .6, .75], (t, tp, e, K, o) => { PlancheAnim.saut(t, tp, e, K, o, 0); e.tire = true; e.visee = .55; }],
    ['ACCROUPI', 1.6, [.25, .4, .9, 1.35], (t, tp, e) => { e.accroupi = t >= .2 && t < 1.2; e.tire = t > .6 && t < 1.2; }]
  ],
  // saut : appel à 0,2 s, vol balistique, réception ; d > 0 : double saut (vrille) à l'instant d
  saut(t, tp, e, K, o, d) {
    const G = this.G; e.vx = 250;
    if (tp < .2 && t >= .2) { K.impulsion(3.4); o.vy = -590; o.h = .01; }
    if (d && tp < d && t >= d) { o.vy = -520; K.vrille = true; K.rot = .001; K.impulsion(2); }
    if (o.h > 0) {
      const dt = t - tp; o.vy += G * dt; o.h -= o.vy * dt;
      if (o.h <= 0) { o.h = 0; K.impulsion(-5.2 * U.borne(o.vy / 700, .2, 1)); o.vy = 0; }
    }
    e.auSol = o.h <= 0; e.vy = o.vy || 0;
  },
  prep(id) {
    const P = U.params, page = Math.max(1, +P.page || 1), n0 = (page - 1) * 6, arme = Armes.liste[P.arme || 'moineau'] || null;
    const autre = Armes.liste[P.arme2 || (P.arme === 'parapluie' ? 'cigale' : 'parapluie')] || arme;
    this.fige = !!P.fige; this.T = 0; this.cases = [];
    for (let i = n0; i < Math.min(this.ANIMS.length, n0 + 6); i++) for (let k = 0; k < 4; k++)
      this.cases.push({ A: this.ANIMS[i], k, id, arme, autre, K: null, e: {}, o: {}, t: -1, dessin: null });
    Jeu.poses = this.cases;
  },
  raz(q) {
    const K = q.K = new Squelette.Corps(q.id), e = q.e, o = q.o; K.armeDef = q.arme; K._ad = q.arme; K.t = 2 + q.k * .7; K.face = 1;
    e.vx = 0; e.vy = 0; e.auSol = true; e.tire = false; e.visee = 0; e.etat = ''; e.accroupi = false; o.h = 0; o.vy = 0; o.arme2 = q.autre;
    q.t = 0; q.dessin = c => K.dessine(c);
    const nom = q.A[0];
    if (nom.indexOf('ATTENTE LONGUE') === 0) { for (let i = 0; i < 200; i++) K.maj(1 / 60, e); }                       // 3,3 s déjà attendues
    if (nom === 'RELEVÉ') { e.etat = 'mort'; for (let i = 0; i < 90; i++) K.maj(1 / 60, e); e.etat = ''; }
    for (let i = 0; i < 30; i++) K.maj(1 / 60, e);
  },
  avance(q, tc) {
    if (!q.K || tc < q.t) this.raz(q);
    const e = q.e, f = q.A[3];
    while (q.t < tc - 1e-6) {
      const d = Math.min(1 / 60, tc - q.t), tp = q.t; q.t += d;
      e.vx = 0; e.vy = 0; e.auSol = true; e.tire = false; e.visee = 0; e.etat = ''; e.accroupi = false;
      f(q.t, tp, e, q.K, q.o); q.K.maj(d, e);
    }
  },
  rendu(dt) {
    const c = Ecran.c, RS = Ecran.RS, L = Ecran.L, H = Ecran.H, ech = .95, D = Dessin;
    c.setTransform(RS, 0, 0, RS, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d1a3d'); g.addColorStop(.6, '#4a3560'); g.addColorStop(1, '#8a5466'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    const e0 = RS * ech; Lumiere.vue.x = 0; Lumiere.vue.y = 0; Lumiere.vue.e = e0;
    const cl = L / 8 / ech, ch = H / 3 / ech; this.T += dt;
    c.setTransform(e0, 0, 0, e0, 0, 0);
    for (let i = 0; i < this.cases.length; i++) {
      const q = this.cases[i], A = q.A, col = i % 8, lig = (i / 8) | 0, sy = (lig + 1) * ch - 19, cx = (col + .5) * cl;
      const boucle = A[1] + .5, tc = this.fige ? A[2][q.k] : (this.T + A[2][q.k]) % (Math.max(boucle, A[2][3] + .3));
      this.avance(q, tc);
      const K = q.K, couche = K.mort > .5 || K.gli > .5, ge = K.g.echelle;
      K.x = cx - (couche ? 0 : 4); K.y = sy - q.o.h * .5; K.face = 1; K.calc();
      c.fillStyle = 'rgba(10,8,26,.3)'; c.beginPath(); c.ellipse(cx, sy + 1.5, 22 * (1 - Math.min(.5, q.o.h / 200)), 3, 0, 0, U.TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(col * cl + 5, sy + 1, cl - 10, .6);
      Lumiere.silhouette(c, K.x, K.y - 28 * ge, 62 * ge, K.mort > .6 ? null : K.perso.lisere, 1, null, q.dessin, 1, (q.e.etat === '' && q.e.auSol && !K.vrille) ? 63 * ge : 0);
      if (q.k === 0) D.texte(c, A[0], col * cl + 6, sy + 12, { taille: 5.6, graisse: 700, esp: 1.2, couleur: 'rgba(240,247,255,.95)', align: 'left' });
      D.texte(c, tc.toFixed(2).replace('.', ',') + ' s', cx, sy + (q.k ? 12 : 19), { taille: 4.6, graisse: 500, esp: 1, couleur: 'rgba(200,205,235,.75)' });
    }
    c.setTransform(e0, 0, 0, e0, 0, 0); Lumiere.rendu(c);
  }
};
addEventListener('load', () => {
  const p = String(U.params.planche || '');
  if (p !== '1' && p !== 'true' && p !== 'anim') return;
  Jeu.prepPlanche = id => PlancheAnim.prep(id);
  Jeu.renduPlanche = dt => PlancheAnim.rendu(dt);
});

// ───────── Planche animée des vigiles et des machines : ?planche=1&famille=ennemis[&page=1…3][&fige=1] ─────────
// Les scripts écrivent les mêmes variables que les comportements (52, 53) ; le dessin est celui du jeu.
const PlancheEnn = {
  V(e, a, b, k, dt) { e.m[a] = U.vers(e.m[a] || 0, b, k, dt); },
  ANIMS: [
    ['tireur', 'TIREUR · MARCHE TACTIQUE', 1, [.5, .605, .71, .815], (t, tp, e, dt) => { e.vx = e.face * 95; Vigiles.anime(e, dt, false); }],
    ['tireur', 'TIREUR · APPROCHE, VISE, RAFALE', 1.6, [.15, .5, .82, 1], (t, tp, e, dt) => {
      e.etat = t < .2 ? 'approche' : t < .8 ? 'vise' : 'rafale'; e.m.angV = .06;
      for (const k of [.8, .97, 1.14]) if (tp < k && t >= k) e.m.recul = 1;
      Vigiles.anime(e, dt, t >= .2); }],
    ['bouclier', 'PORTE-BOUCLIER · PAS LOURD', 1.2, [.5, .64, .78, .92], (t, tp, e, dt) => { e.etat = 'avance'; e.vx = e.face * 58; Vigiles.anime(e, dt, false); }],
    ['bouclier', 'PORTE-BOUCLIER · ARME, COUP, OUVERT', 2.2, [.45, .7, .82, 1.3], (t, tp, e, dt) => {
      const m = e.m, V = PlancheEnn.V;
      if (t < .2) { e.etat = 'avance'; m.charge = 0; }
      else if (t < .72) { e.etat = 'arme'; e.vx = t < .46 ? -e.face * 70 : 0; m.charge = Math.min(1, (t - .2) / .5); V(e, 'bas', .5, 10, dt); }
      else if (t < .94) { e.etat = 'coup'; e.vx = e.face * 340; V(e, 'pousse', 1, 30, dt); V(e, 'bas', 0, 12, dt); m.charge = 1 - (t - .72) / .22; }
      else if (t < 1.94) { e.etat = 'ouvert'; V(e, 'ouv', 1, 12, dt); V(e, 'pousse', 0, 6, dt); m.charge = 0; V(e, 'bas', .35, 8, dt); }
      else { e.etat = 'avance'; V(e, 'ouv', 0, 9, dt); m.bas = 0; }
      Vigiles.anime(e, dt, false); }],
    ['matraqueur', 'MATRAQUEUR · COURSE', 1, [.5, .59, .68, .77], (t, tp, e, dt) => { e.etat = 'fonce'; e.m.angV = -1.15; e.vx = e.face * 158; Vigiles.anime(e, dt, true); }],
    ['matraqueur', 'MATRAQUEUR · ARME, COUP, SOUFFLE', 1.8, [.4, .6, .72, 1.1], (t, tp, e, dt) => {
      const m = e.m, V = PlancheEnn.V;
      if (t < .2) { e.etat = 'fonce'; m.angV = -1.15; m.charge = 0; }
      else if (t < .62) { e.etat = 'arme'; m.charge = Math.min(1, (t - .2) / .42); V(e, 'angV', -2.3, 16, dt); V(e, 'bas', .5, 10, dt); }
      else if (t < .82) { e.etat = 'coup'; e.vx = e.face * 330; V(e, 'angV', .7, 30, dt); V(e, 'bas', 0, 12, dt); }
      else if (t < 1.57) { e.etat = 'souffle'; m.charge = Math.max(0, m.charge - dt * 3); V(e, 'angV', .9, 8, dt); V(e, 'bas', .3, 8, dt); }
      else { e.etat = 'fonce'; V(e, 'angV', -1.15, 10, dt); m.bas = 0; }
      Vigiles.anime(e, dt, true); }],
    ['tireur', 'TIREUR · ATTENTE', 4, [.3, 1.2, 2.4, 3.6], (t, tp, e, dt) => { Vigiles.anime(e, dt, false); }],
    ['matraqueur', 'MATRAQUEUR · ATTENTE (TRÉPIGNE)', 1, [.2, .35, .5, .65], (t, tp, e, dt) => { e.etat = 'fonce'; e.m.angV = -1.15; Vigiles.anime(e, dt, true); }],
    ['tireur', 'TIREUR · TOUCHÉ', 1, [.21, .28, .36, .5], (t, tp, e, dt) => { if (tp < .2 && t >= .2) e.m.choc = 1; Vigiles.anime(e, dt, false); }],
    ['tireur', 'CHUTE 1 · FAUCHÉ', 1.2, [.08, .2, .34, .6], (t, tp, e, dt) => { e.mort = true; e.tMort = t; e.m.mv = 0; e.m.chute = 1; }],
    ['bouclier', 'CHUTE 2 · À GENOUX, FACE AU SOL', 1.2, [.08, .2, .3, .6], (t, tp, e, dt) => { e.mort = true; e.tMort = t; e.m.mv = 1; e.m.chute = 1; }],
    ['matraqueur', 'CHUTE 3 · AFFAISSÉ', 1.2, [.08, .2, .34, .6], (t, tp, e, dt) => { e.mort = true; e.tMort = t; e.m.mv = 2; e.m.chute = 1; }],
    ['belier', 'BÉLIER · TROT', 1, [.5, .6, .7, .8], (t, tp, e, dt) => { e.etat = 'rode'; e.vx = e.face * 80; e.m.ph = (e.m.ph || 0) + 80 * dt / 34; }],
    ['belier', 'BÉLIER · GRATTE, CHARGE, ENCASTRÉ', 3.2, [.6, 1.05, 1.3, 1.7], (t, tp, e, dt) => {
      if (t < .2) e.etat = 'rode'; else if (t < 1.1) { e.etat = 'gratte'; e.tEtat = t - .2; } else if (t < 1.5) { e.etat = 'charge'; e.tEtat = t - 1.1; e.vx = e.face * 330; e.m.ph = (e.m.ph || 0) + 330 * dt / 62; } else { e.etat = 'encastre'; e.tEtat = t - 1.5; } }],
    ['bourdon', 'BOURDON · VOL, VERROU, PIQUÉ', 1.6, [.3, .9, 1.25, 1.4], (t, tp, e, dt) => {
      const m = e.m; m.rot = U.PI - .3; if (t < .6) e.etat = 'approche'; else if (t < 1.3) { e.etat = 'arme'; e.tEtat = t - .6; m.rot = U.PI - .3 - .5 * Math.min(1, (t - .6) / .45); } else { e.etat = 'pique'; e.tEtat = t - 1.3; m.rot = U.PI - .8; } }],
    ['guetteur', 'GUETTEUR · VOL, ANNONCE, TIR', 1.8, [.3, .9, 1.18, 1.25], (t, tp, e, dt) => { const m = e.m; m.oeil = t < .6 ? 0 : t < 1.2 ? (t - .6) / .6 : 0; if (tp < 1.2 && t >= 1.2) m.choc = .5; }],
    ['tourelle', 'TOURELLE · VEILLE, VERROU, RAFALE', 2.2, [.3, 1, 1.21, 1.26], (t, tp, e, dt) => {
      const m = e.m; m.a = U.PI - .2; if (t < .6) e.etat = 'veille'; else if (t < 1.2) { e.etat = 'verrou'; e.tEtat = t - .6; } else if (t < 1.9) { e.etat = 'rafale'; if (((tp * 10) | 0) !== ((t * 10) | 0) && t < 1.6) m.recul = 1; } else e.etat = 'veille';
      if (m.recul > 0) m.recul = Math.max(0, m.recul - dt * 9); }],
    ['belier', 'BÉLIER · ATTENTE', 2.6, [.2, .9, 1.6, 2.3], (t, tp, e, dt) => { e.etat = 'rode'; }]
  ],
  prep() {
    const P = U.params, page = Math.max(1, +P.page || 1), n0 = (page - 1) * 6;
    EN.enPlanche = true; this.fige = !!P.fige; this.T = 0; this.cases = [];
    for (let i = n0; i < Math.min(this.ANIMS.length, n0 + 6); i++) for (let k = 0; k < 4; k++) if (Ennemis.liste[this.ANIMS[i][0]]) this.cases.push({ A: this.ANIMS[i], k, e: null, t: -1, i: (i - n0) * 4 + k });
    Jeu.poses = this.cases;
  },
  avance(q, tc) {
    if (!q.e || tc < q.t) { q.e = Ennemis.cree(q.A[0], 0, 0, { face: -1 }); Ennemis.actifs.length = 0; q.t = 0; q.e.t = 1 + q.k * .37; }
    const e = q.e, f = q.A[4];
    while (q.t < tc - 1e-6) {
      const d = Math.min(1 / 60, tc - q.t), tp = q.t; q.t += d; e.t += d; e.vx = 0; e.face = -1;
      if (e.m.choc > 0) e.m.choc = Math.max(0, e.m.choc - d * 5.5);
      f(q.t, tp, e, d);
    }
  },
  rendu(dt) {
    const c = Ecran.c, RS = Ecran.RS, L = Ecran.L, H = Ecran.H, ech = .95, D = Dessin;
    c.setTransform(RS, 0, 0, RS, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#14122b'); g.addColorStop(.55, '#33284e'); g.addColorStop(1, '#6a4458'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    const e0 = RS * ech; Lumiere.vue.x = 0; Lumiere.vue.y = 0; Lumiere.vue.e = e0;
    const cl = L / 8 / ech, ch = H / 3 / ech; this.T += dt;
    c.setTransform(e0, 0, 0, e0, 0, 0);
    for (const q of this.cases) {
      const A = q.A, col = q.i % 8, lig = (q.i / 8) | 0, sy = (lig + 1) * ch - 19, cx = (col + .5) * cl;
      const tc = this.fige ? A[3][q.k] : (this.T + A[3][q.k]) % Math.max(A[2] + .5, A[3][3] + .3);
      this.avance(q, tc);
      const e = q.e, d = e.def; e.x = cx + (d.vol ? 0 : 6); e.y = d.vol ? sy - 40 : sy;
      c.fillStyle = 'rgba(255,255,255,.16)'; c.fillRect(col * cl + 5, sy + .5, cl - 10, .6);
      c.fillStyle = 'rgba(10,8,26,.34)'; c.beginPath(); c.ellipse(e.x, sy + 2.5, d.boite.l * .8, 2.6, 0, 0, U.TAU); c.fill();
      const R = d.rayonDessin * e.echelle, cy = e.y - (d.vol ? 0 : 26 * e.echelle);
      Lumiere.silhouette(c, e.x, cy, R, d.lisere, e.face, null, e._dessin, 1);
      if (d.lumiere && !e.mort) d.lumiere(e, Lumiere);
      if (q.k === 0) D.texte(c, A[1], col * cl + 6, sy + 12, { taille: 5.6, graisse: 700, esp: 1.2, couleur: 'rgba(240,247,255,.95)', align: 'left' });
      D.texte(c, tc.toFixed(2).replace('.', ',') + ' s', cx, sy + (q.k ? 12 : 19), { taille: 4.6, graisse: 500, esp: 1, couleur: 'rgba(200,205,235,.75)' });
    }
    c.setTransform(e0, 0, 0, e0, 0, 0); Lumiere.rendu(c);
  }
};
addEventListener('load', () => {
  const p = String(U.params.planche || '');
  if ((p !== '1' && p !== 'true' && p !== 'anim') || U.params.famille !== 'ennemis') return;
  Jeu.prepPlanche = () => PlancheEnn.prep();
  Jeu.renduPlanche = dt => PlancheEnn.rendu(dt);
});
