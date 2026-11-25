'use strict';
// ───────── Mission 1 : « Dernière livraison » — Belleville, de la rue Dénoyez au belvédère du parc. ─────────
// Quatre séquences d'environ une minute (introduire, développer, retourner, conclure), un point de reprise à chacune.
//   1. rue      : courir, sauter une caisse, premier tireur, premier vide, premier porte-bouclier, puis l'échafaudage.
//   2. toits    : la même chose avec du vide dessous ; hauteurs, passerelle, tyrolienne, première arène.
//   3. filet    : la Brigade a allumé ses projecteurs ; ils viennent d'en haut et de derrière, et le chemin redescend.
//   4. belvedere: l'escalier du parc, le Tamis qui s'allume sur la ville, l'arène du boss.
// Ajouts propres à cette mission (le moteur ne les a pas encore, voir demandes/decors-niveaux.md) :
//   chaque(M, S, dt)   appelé à chaque pas de simulation ; dessineMonde(c, t) appelé dans le repère monde ;
//   tyroliennes, rebonds (plateforme de style « bache »), trouvailles (objets de collection), répliques de contexte.
// Essai : ?mission=m01&seq=2 démarre à la troisième séquence.
(function () {
  const NACRE = '#bff8ff', CYAN = '#5cecff';
  const a = (...ids) => { for (const id of ids) if (Ennemis.liste[id]) return id; return 'tireur'; };
  // identifiants de progression.md, avec repli sur ce qui est chargé
  const TIREUR = a('tireur'), MATRAQUEUR = a('matraqueur', 'tireur'), BOUCLIER = a('bouclier', 'porteBouclier', 'tireur'), GUETTEUR = a('guetteur', 'tireur');
  const BOSS = a('brigadier', 'controleur', 'guetteur');
  const BOSS_NOM = { brigadier: 'Brigadier Hélianthe', controleur: 'Le Contrôleur', guetteur: 'Sentinelle lourde' }[BOSS] || 'Brigadier Hélianthe';
  const BOSS_VOLE = !!(Ennemis.liste[BOSS] && Ennemis.liste[BOSS].vol);
  const DECOR = Decors.liste.denoyez ? 'denoyez' : 'belleville';
  const ARMES = (U.params.armes ? String(U.params.armes).split(',') : ['moineau', 'parapluie', 'faucheuse']).filter(id => Armes.liste[id]);

  // ferraille posée en file : n pièces à partir de x, tous les 22, déclenchées à l'approche
  function fer(liste, x, y, n, valeur) { for (let i = 0; i < n; i++) liste.push({ type: 'ferraille', x: x + i * 22, y, valeur: valeur || 2, quand: { x: x - 430 } }); return liste; }

  // répliques. H = histoire (toujours dite). O = libre : dite seulement si personne ne parle déjà (jamais de file d'attente en plein combat),
  // une seule fois, avec une réponse facultative et une condition facultative.
  const duree = t => 1.5 + t.length * .042;
  function H(quand, qui, texte) { return { quand, qui, texte, duree: duree(texte) }; }
  function O(quand, texte, qui, reponse, si) {
    return { quand, vu: false, fait() {
      if (this.vu) return; this.vu = true;
      if (Interface.voix || Interface.file.length || (si && !si())) return;
      Interface.dit(qui || 'ARIA', texte, duree(texte)); if (reponse) Interface.dit(qui === 'SOLAL' ? 'ARIA' : 'SOLAL', reponse, duree(reponse));
    } };
  }
  const LIEUX = ['Belleville · rue Dénoyez · 19 h 42', 'Belleville · les toits · 19 h 46', 'Belleville · le filet · 19 h 49', 'Belleville · belvédère du parc · 19 h 53'];
  // état de la partie en cours (réinitialisé au lancement)
  const RT = { pret: false, trouves: {}, tyro: [], trouv: [], glisse: null, u: 0, tLibre: 0, rebond: false, tRebond: -9, xRebond: 0, yRebond: 0,
    morts: 0, chutes: 0, combo: 0, tImmobile: 0, xAvant: 0, bas: false, tDit: 0, sautSeq: false };
  const R_MORT = ['Respire. Je te remets au dernier endroit où tu allais bien.', 'On reprend. Je n\'en parlerai à personne. À qui veux-tu que j\'en parle.', 'Ne t\'excuse pas. Recommence.', 'Quarante et une secondes de perdues. Je les rattraperai ailleurs.'];
  const R_CHUTE = ['Tu es tombé. Ça arrive. Pas autant, d\'habitude, mais ça arrive.', 'Respire. Je te remets au dernier endroit où tu allais bien.'];

  function prepare(M) {
    RT.pret = true; RT.trouves = {}; RT.tyro.length = 0; RT.trouv.length = 0; RT.glisse = null; RT.tLibre = 0; RT.rebond = false; RT.tRebond = -9;
    RT.morts = 0; RT.chutes = 0; RT.combo = 0; RT.tImmobile = 0; RT.bas = false; RT.tDit = 0;
    for (const S of M.seqs) {
      for (const y of (S.def.tyroliennes || [])) RT.tyro.push({ x0: S.x0 + y.x0, y0: y.y0, x1: S.x0 + y.x1, y1: y.y1, lon: Math.hypot(y.x1 - y.x0, y.y1 - y.y0), t: -9 });
      for (const o of (S.def.trouvailles || [])) RT.trouv.push({ d: o, x: S.x0 + o.x, y: o.y, pris: false, t: 0 });
    }
    for (const q of M.m.sequences) for (const o of (q.libres || [])) o.vu = false;
    const dec = Decors.liste.denoyez; if (dec && dec.etat) { dec.etat.cible = 0; dec.etat.tamis = 0; }
  }
  function dit(texte) { if (RT.tDit > 0 || Interface.voix || Interface.file.length) return false; Interface.dit('ARIA', texte, duree(texte)); RT.tDit = 9; return true; }

  // ── à chaque pas : tyroliennes, rebonds, trouvailles, répliques de contexte ──
  function chaque(M, S, dt) {
    const J = Joueur, E = Entrees, P = Particules;
    if (!RT.pret) prepare(M);
    if (RT.tDit > 0) RT.tDit -= dt;
    if (M.m.lieu !== LIEUX[M.i]) M.m.lieu = LIEUX[M.i];
    RT.tLibre -= dt;
    // tyrolienne : on l'attrape en passant sous son poteau, on la lâche au bout ou en sautant
    if (RT.glisse) {
      const y = RT.glisse, v = 400;
      RT.u += v * dt / y.lon;
      const u = Math.min(1, RT.u), cx = U.mix(y.x0, y.x1, u), cy = U.mix(y.y0, y.y1, u) + 40 * u * (1 - u);
      J.x = cx; J.y = cy + 48; J.vx = v * (y.x1 - y.x0) / y.lon; J.vy = 0; J.auSol = false; J.pf = null; J.face = y.x1 > y.x0 ? 1 : -1; J.sautsAir = 1; J.coy = 0;
      if (U.rv() < .6) P.emet(P.ETINCELLE, cx, cy, -J.vx * .3 + (U.rv() - .5) * 80, 40 + U.rv() * 90, .22, 1.2, '#ffd9a0', 500);
      if (u >= 1 || E.sautP || !J.vivant || J.etat === 'blesse') {
        RT.glisse = null; RT.tLibre = .7; J.vy = E.sautP ? -Joueur.R.saut * .85 : -150; J.vx = Math.min(J.vx, 300);
        if (J.vivant) Sons.joue('saut');
      }
    } else if (J.vivant && RT.tLibre <= 0) {
      for (let i = 0; i < RT.tyro.length; i++) {
        const y = RT.tyro[i];
        if (Math.abs(J.x - y.x0) < 16 && J.y > y.y0 + 18 && J.y < y.y0 + 78 && J.etat !== 'esquive') {
          RT.glisse = y; RT.u = 0; y.t = Monde.t; Sons.joue('esquive'); Monde.coup(4, 2);
          P.impact(y.x0, y.y0, 1.6, '#ffd9a0', 6);
          break;
        }
      }
    }
    // rebond : une bâche tendue renvoie haut (la hauteur ne dépend pas du bouton de saut)
    if (J.auSol && J.pf && J.pf.style === 'bache' && J.vivant) {
      J.vy = -Joueur.R.saut * 1.46; J.auSol = false; J.pf = null; J.sautsAir = 1; J.coy = 0; RT.rebond = true; RT.tRebond = Monde.t; RT.xRebond = J.x; RT.yRebond = J.y;
      P.gerbe(J.x, J.y, 10, 0, 1.4); P.anneau(J.x, J.y - 4, 30, NACRE, .3); Sons.joue('doubleSaut'); Monde.coup(0, 5); J.corps.impulsion(4);
    } else if (RT.rebond) {
      if (J.vy >= 0 || J.auSol) RT.rebond = false;
      else if (!E.saut) J.vy -= Joueur.R.gravite * (Joueur.R.coupe - 1) * dt;       // annule la coupe du saut court
    }
    // trouvailles
    for (let i = 0; i < RT.trouv.length; i++) {
      const o = RT.trouv[i]; if (o.pris) continue;
      if (J.vivant && Math.abs(J.x - o.x) < 20 && Math.abs(J.y - 28 - o.y) < 34) {
        o.pris = true; o.t = Monde.t; RT.trouves[o.d.id] = true;
        P.anneau(o.x, o.y, 46, NACRE, .5); P.impact(o.x, o.y, -1.57, NACRE, 12);
        P.texte(o.x, o.y - 18, o.d.nom, NACRE, 12); J.score += 500; P.texte(o.x, o.y - 2, '+500', '#ffd9a0', 10);
        Sons.joue('bouclierPlein'); Monde.ralenti(.35, .25);
        if (o.d.dit) { RT.tDit = 0; Interface.dit('ARIA', o.d.dit); RT.tDit = 7; }
        M.trouve(o.d.id);
      }
    }
    // répliques de contexte (scenario.md § 9) — jamais pendant un combat serré
    const calme = Ennemis.vivants() === 0;
    if (J.stats.morts > RT.morts) { RT.morts = J.stats.morts; RT.tDit = 0; Interface.file.length = 0; dit(R_MORT[(RT.morts - 1) % R_MORT.length]); }
    if (J.stats.chutes > RT.chutes) { RT.chutes = J.stats.chutes; if (RT.chutes === 1 || RT.chutes % 3 === 0) dit(R_CHUTE[RT.chutes === 1 ? 0 : 1]); }
    if (J.combo >= 10 && RT.combo < 10) { RT.combo = 10; dit('Dix d\'affilée. Je ne dis rien. Je compte.'); }
    else if (J.combo >= 20 && RT.combo < 20) { RT.combo = 20; dit('Vingt. D\'accord, je dis quelque chose : continue.'); }
    if (J.combo === 0) RT.combo = 0;
    if (J.pv < 28 && !RT.bas && J.vivant) { RT.bas = true; RT.tDit = 0; dit('Un coup de plus et je parle toute seule. Mets-toi à couvert.'); } else if (J.pv > 60) RT.bas = false;
    if (Math.abs(J.x - RT.xAvant) > 30 || !calme || !J.vivant) { RT.xAvant = J.x; RT.tImmobile = 0; }
    else { RT.tImmobile += dt; if (RT.tImmobile > 12) { RT.tImmobile = -30; dit('Douze secondes sans bouger. Je ne presse pas. Je signale.'); } }
  }

  // ── dessin dans le repère monde : câbles, poulie, trouvailles ──
  function dessineMonde(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue(), J = Joueur, L = Lumiere, D = Dessin;
    for (let i = 0; i < RT.tyro.length; i++) {
      const y = RT.tyro[i]; if (Math.max(y.x0, y.x1) < C.x - 30 || Math.min(y.x0, y.x1) > C.x + lv + 30) continue;
      const mx = (y.x0 + y.x1) / 2, my = (y.y0 + y.y1) / 2 + 20, tend = RT.glisse === y ? 6 * Math.sin(t * 30) * (1 - RT.u) : 0;
      // potence de départ et ancrage d'arrivée
      c.fillStyle = '#17132a'; c.fillRect(y.x0 - 1.6, y.y0 - 4, 3.2, 58); c.fillRect(y.x0 - 7, y.y0 - 5, 14, 2.6); c.fillRect(y.x1 - 1.4, y.y1 - 4, 2.8, 52);
      c.fillStyle = 'rgba(190,210,255,.45)'; c.fillRect(y.x0 + .6, y.y0 - 2, .9, 54);
      c.strokeStyle = '#17132a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(y.x0, y.y0); c.quadraticCurveTo(mx, my + tend, y.x1, y.y1); c.stroke();
      c.strokeStyle = 'rgba(200,220,255,.55)'; c.lineWidth = .6; c.beginPath(); c.moveTo(y.x0, y.y0 - .7); c.quadraticCurveTo(mx, my + tend - .7, y.x1, y.y1 - .7); c.stroke();
      // repère lumineux : on comprend que ça se prend
      const b = .5 + .5 * Math.sin(t * 4);
      if (RT.glisse !== y) { L.halo(y.x0, y.y0 + 10, 9 + 4 * b, CYAN, .5 + .3 * b); c.fillStyle = CYAN; c.fillRect(y.x0 - 3.2, y.y0 + 7, 6.4, 2); D.poly(c, [y.x0 - 4, y.y0 + 10, y.x0 + 4, y.y0 + 10, y.x0, y.y0 + 15]); c.fill(); }
      else {         // poulie et sangle jusqu'à la main
        const u = Math.min(1, RT.u), px = U.mix(y.x0, y.x1, u), py = U.mix(y.y0, y.y1, u) + 40 * u * (1 - u);
        c.strokeStyle = '#e8e4f4'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(px, py); c.lineTo(J.x + J.face * 3, J.y - 44); c.stroke();
        D.disque(c, px, py, 3.2); c.fillStyle = '#17132a'; c.fill(); c.fillStyle = '#ffd9a0'; c.fillRect(px - 1, py - 1, 2, 2);
        L.halo(px, py, 16, '#ffd9a0', .7);
      }
    }
    // souffle de la bâche après un rebond
    const dr = Monde.t - RT.tRebond;
    if (dr >= 0 && dr < .3) { c.strokeStyle = 'rgba(191,248,255,' + (.7 * (1 - dr / .3)) + ')'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(RT.xRebond - 26, RT.yRebond + 2); c.quadraticCurveTo(RT.xRebond, RT.yRebond + 12 * (1 - dr / .3), RT.xRebond + 26, RT.yRebond + 2); c.stroke(); }
    for (let i = 0; i < RT.trouv.length; i++) {
      const o = RT.trouv[i]; if (o.pris || o.x < C.x - 40 || o.x > C.x + lv + 40) continue;
      const y = o.y + Math.sin(t * 2.4 + i) * 2.5, b = .5 + .5 * Math.sin(t * 3.1 + i * 2), s = o.d.sorte;
      L.halo(o.x, y, 20 + 6 * b, NACRE, .55 + .25 * b); L.rayon(o.x, y - 22 - 8 * b, o.x, y + 22 + 8 * b, 1.6, NACRE, .35, false);
      Decors.refletLumiere(o.x, y, 20, NACRE, .5);
      c.save(); c.translate(o.x, y);
      if (s === 'cassette') {       // cassette : boîtier anguleux, deux bobines
        D.poly(c, [-8, -5, 7, -5.6, 8, 4.6, -7, 5.2]); c.fillStyle = '#17132a'; c.fill(); D.poly(c, [-6.6, -3.8, 5.8, -4.3, 6.6, 1, -5.8, 1.5]); c.fillStyle = '#e8e4f4'; c.fill();
        c.fillStyle = '#17132a'; D.disque(c, -3, -1.4, 1.5); c.fill(); D.disque(c, 3, -1.7, 1.5); c.fill(); c.fillStyle = '#ff5a36'; c.fillRect(-5, 2.6, 10, 1.2);
      } else if (s === 'dossier') { // dossier : chemise et feuillets décalés
        D.poly(c, [-6, -7.5, 5, -8, 7, 7, -5, 7.6]); c.fillStyle = '#e8e4f4'; c.fill(); D.poly(c, [-7.4, -5.6, 3, -6.4, 6, 8, -6, 8.6]); c.fillStyle = '#d9b06a'; c.fill();
        D.poly(c, [-7.4, -5.6, -2, -6, -1.4, -3.6, -7.2, -3.2]); c.fillStyle = '#b88a48'; c.fill(); c.fillStyle = '#17132a'; c.fillRect(-4.4, -.6, 7, 1); c.fillRect(-4.2, 2, 5, 1); c.fillStyle = '#ff5a36'; c.fillRect(1.6, 4.4, 3, 2);
      } else {                      // module : cellule hexagonale à cœur lumineux
        D.poly(c, [0, -8.5, 7.4, -4.2, 7.4, 4.2, 0, 8.5, -7.4, 4.2, -7.4, -4.2]); c.fillStyle = '#17132a'; c.fill();
        D.poly(c, [0, -6.2, 5.4, -3, 5.4, 3, 0, 6.2, -5.4, 3, -5.4, -3]); c.fillStyle = o.d.couleur || '#ffb84a'; c.fill();
        D.poly(c, [0, -6.2, 5.4, -3, 0, 0, -5.4, -3]); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); c.fillStyle = '#fff'; c.fillRect(-1.2, -1.2, 2.4, 2.4);
      }
      c.restore();
      if (Math.abs(J.x - o.x) < 150) D.texte(c, o.d.etiquette, o.x, y - 17, { taille: 5.6, graisse: 700, esp: 1.4, couleur: 'rgba(191,248,255,' + (.55 + .35 * b) + ')' });
    }
  }
  function tamis(v) { const d = Decors.liste.denoyez; if (d && d.etat) d.etat.cible = v; }

  const M01 = {
    nom: 'Dernière livraison', lieu: LIEUX[0], decor: DECOR, perso: 'solal', armes: ARMES, musique: 'toits',
    chaque, dessineMonde, etat: RT, debut() { RT.pret = false; },
    degatsEnnemis: .8,                 // progression.md § 7.4 : mission 1, dégâts ennemis × 0,8
    sequences: [
      // ══════ 1. INTRODUIRE — la rue Dénoyez : une idée à la fois, la première sans danger ══════
      { id: 'rue', longueur: 3540, depart: 110,
        terrain: [
          { x: 0, l: 880, style: 'rue', deco: [['scooter', 62], ['devanture', 215, { l: 120, texte: 'CYCLES', ferme: true }], ['reverbere', 318], ['devanture', 470, { l: 130, texte: 'ÉPICERIE', couleur: '#3f8a6a' }], ['poubelle', 570], ['colonne', 720], ['velo', 800]] },
          { x: 622, l: 44, y: 266, style: 'caisse' },
          { x: 880, l: 840, style: 'rue', deco: [['reverbere', 50], ['devanture', 160, { l: 120, texte: 'KEBAB', couleur: '#c0483e' }], ['arbre', 470], ['devanture', 580, { l: 110, ferme: true }], ['fourgon', 705], ['barriere', 815]] },
          { x: 1136, l: 44, y: 266, style: 'caisse' },
          { x: 1180, l: 110, y: 248, style: 'conteneur' },
          // une seule dalle pour l'arène : les marcheurs ne franchissent pas un joint entre deux plateformes
          { x: 1820, l: 1260, style: 'rue', deco: [['barriere', 22], ['reverbere', 120], ['devanture', 250, { l: 120, texte: 'TABAC', couleur: '#a8433a' }], ['poubelle', 345], ['colonne', 450], ['reverbere', 560],
            ['devanture', 760, { l: 110, texte: 'LAVERIE', couleur: '#3a6a9a' }], ['reverbere', 880], ['projecteur', 1010, { angle: -2.5 }], ['barriere', 1070]] },
          { x: 2940, l: 140, y: 244, fine: true, style: 'echafaudage' },
          { x: 2970, l: 110, y: 188, fine: true, style: 'echafaudage' },
          { x: 2880, l: 70, y: 136, fine: true, style: 'echafaudage' },                         // secret : le troisième niveau, à rebours
          { x: 3080, l: 460, y: 132, style: 'zinc', deco: [['cheminee', 100], ['linge', 250, { l: 110 }], ['antenne', 400]] }
        ],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Bonsoir, Voltigeur 12. Trois ans, deux mois, neuf jours. Tu as changé de chaussures.'),
          H({ x: 430 }, 'SOLAL', 'Je ne prends plus d\'ordres de toi.'),
          H({ x: 700 }, 'ARIA', 'Très bien. Alors c\'est un conseil : baisse-toi.'),
          H({ vague: 'barrage' }, 'ARIA', 'La rue est fermée devant. L\'échafaudage. Monte.')
        ],
        libres: [
          O({ vague: 'premier' }, 'Leur visée s\'allume avant le tir. Esquive à ce moment-là.'),
          O({ x: 1600 }, 'Tranchée de chantier. Un mètre quatre-vingt. Tu as sauté plus large.'),
          O({ x: 1830 }, 'Porte-bouclier. De face, tu perds ton temps : attends son coup, ou passe derrière.'),
          O({ x: 2180 }, 'La Brigade, des deux côtés. Ils veulent le colis. Respire.'),
          O({ x: 3120 }, 'Le colis. C\'était toi, dedans.', 'SOLAL', 'Quelqu\'un m\'a renvoyée à toi. Je note que tu ne m\'as pas jetée.')
        ],
        vagues: [
          { id: 'premier', quand: { x: 730 }, ennemis: [{ type: TIREUR, x: 1060 }] },
          { id: 'conteneur', quand: { x: 1000 }, ennemis: [{ type: TIREUR, x: 1235 }, { type: MATRAQUEUR, x: 1480, retard: .8 }, { type: TIREUR, x: 1640, retard: 2.4 }] },
          { id: 'tranchee', quand: { x: 1740 }, ennemis: [{ type: BOUCLIER, x: 2080 }] },
          { id: 'barrage', quand: { x: 2200 }, verrou: true, ennemis: [{ type: TIREUR, cote: 'droite' }, { type: MATRAQUEUR, cote: 'droite', retard: 1.2 }, { type: TIREUR, cote: 'gauche', retard: 4 }, { type: TIREUR, cote: 'droite', retard: 7 }, { type: MATRAQUEUR, cote: 'gauche', retard: 9 }, { type: TIREUR, cote: 'droite', retard: 11.5 }] }
        ],
        butin: fer(fer(fer(fer([{ type: 'soin', x: 2800, y: 280, valeur: 20, quand: { x: 2400 } }], 300, 280, 4), 622, 240, 2, 3), 1195, 220, 4, 3), 3110, 110, 5),
        trouvailles: [{ id: 'module-briquet', sorte: 'module', couleur: '#ff8a2a', etiquette: 'MODULE', nom: 'BRIQUET', x: 2915, y: 106, dit: 'Un briquet de chantier. 15 % de chances d\'enflammer. Je n\'ai pas dit que c\'était prudent.' }],
        evenements: [{ quand: { debut: true }, fait(M) { prepare(M); } }]
      },
      // ══════ 2. DÉVELOPPER — les toits : les mêmes gestes avec du vide dessous, et de la hauteur ══════
      { id: 'toits', longueur: 3400, depart: 60,
        terrain: [
          { x: 0, l: 420, y: 132, style: 'zinc', deco: [['lanterneau', 110], ['cheminee', 250, { l: 40, h: 30 }], ['pigeons', 350, { n: 4 }]] },
          { x: 540, l: 520, y: 150, style: 'ardoise', deco: [['cheminee', 70], ['enseigne', 250, { texte: 'HÔTEL', couleur: '#7ff2ff' }], ['clim', 470]] },
          { x: 880, l: 88, y: 116, style: 'caisse' },
          { x: 1170, l: 300, y: 110, style: 'cuivre', deco: [['chateau', 80], ['parabole', 230]] },
          { x: 1470, l: 170, y: 110, fine: true, style: 'passerelle' },
          { x: 1640, l: 380, y: 132, style: 'terrasse', deco: [['verriere', 190, { l: 120 }], ['jardin', 310, { l: 60 }]] },
          { x: 1680, l: 70, y: 62, fine: true, style: 'echafaudage' },                          // secret : la tour d'échafaudage (un bloc plein ici arrêterait les tirs)
          { x: 2130, l: 110, y: 232, fine: true, style: 'neon' },                               // filet de rattrapage sous la tyrolienne
          { x: 2330, l: 1070, y: 196, style: 'zinc', deco: [['cheminee', 120], ['citerne', 300], ['lanterneau', 470], ['linge', 640, { l: 100 }], ['antenne', 810], ['cheminee', 950, { l: 44, h: 30 }]] }
        ],
        tyroliennes: [{ x0: 2012, y0: 80, x1: 2400, y1: 142 }],
        dialogues: [
          H({ x: 2640 }, 'ARIA', 'Ils referment le toit. Respire.')
        ],
        libres: [
          O({ x: 90 }, 'Par les toits. La Brigade lève rarement la tête.'),
          O({ x: 330 }, 'Pigeons. 40 % de mes fausses alertes.'),
          O({ vague: 'vis-a-vis' }, 'Bilan : deux au tapis. Ils respirent.', 'SOLAL'),
          O({ x: 1500 }, 'Tu n\'as pas été touché depuis une minute. Statistiquement, tu vas faire le malin.', 'ARIA', null, () => Joueur.tDegat > 60),
          O({ x: 1900 }, 'Câble de couvreur. Il tient 140 kilos. Tu en fais 78.'),
          O({ vague: 'toit' }, 'Propre. On dirait presque que tu m\'écoutes.')
        ],
        vagues: [
          { id: 'vis-a-vis', quand: { x: 300 }, ennemis: [{ type: TIREUR, x: 700 }, { type: TIREUR, x: 924, retard: .7 }] },
          { id: 'cuivre', quand: { x: 1000 }, ennemis: [{ type: BOUCLIER, x: 1330 }, { type: TIREUR, x: 1430, retard: .5 }] },
          { id: 'atelier', quand: { x: 1480 }, ennemis: [{ type: TIREUR, x: 1800 }, { type: MATRAQUEUR, x: 1900, retard: .5 }, { type: TIREUR, x: 1980, retard: 1.6 }] },
          { id: 'toit', quand: { x: 2700 }, verrou: true, ennemis: [{ type: TIREUR, cote: 'droite' }, { type: MATRAQUEUR, cote: 'gauche', retard: 1 }, { type: TIREUR, cote: 'droite', retard: 3 }, { type: TIREUR, cote: 'droite', retard: 5.5 }, { type: TIREUR, cote: 'gauche', retard: 8 }, { type: MATRAQUEUR, cote: 'droite', retard: 9.5 }, { type: TIREUR, cote: 'droite', retard: 12.5 }, { type: TIREUR, cote: 'gauche', retard: 14 }, { type: MATRAQUEUR, cote: 'droite', retard: 16.5 }] }
        ],
        butin: fer(fer(fer(fer([{ type: 'soin', x: 2440, y: 170, valeur: 25, quand: { x: 2000 } }], 560, 130, 3), 890, 96, 3, 3), 1480, 90, 6), 2140, 212, 4, 3),
        trouvailles: [{ id: 'dossier-D1', sorte: 'dossier', etiquette: 'DOSSIER', nom: 'D1 · CONTRAT DE SOUS-TRAITANCE', x: 1712, y: 14, dit: 'Tu as lu jusqu\'au bout. La plupart s\'arrêtent à la moitié. Je note.' }]
      },
      // ══════ 3. RETOURNER — le filet : projecteurs, drones, ennemis dans le dos, et le chemin redescend ══════
      { id: 'filet', longueur: 3300, depart: 60,
        terrain: [
          { x: 0, l: 360, y: 196, style: 'ardoise', deco: [['cheminee', 110], ['projecteur', 270, { angle: -2.6 }]] },
          { x: 470, l: 260, y: 196, style: 'terrasse', deco: [['clim', 60], ['panneau', 170]] },
          { x: 742, l: 236, y: 206, fine: true, style: 'bache' },                               // rebond
          { x: 1010, l: 420, y: 150, style: 'cuivre', deco: [['cheminee', 290], ['antenne', 385]] },
          { x: 1050, l: 90, y: 22, fine: true, style: 'balcon' },                               // secret : rebond puis double saut
          { x: 1470, l: 130, y: 182, fine: true, style: 'neon' },
          { x: 1640, l: 110, y: 214, fine: true, style: 'balcon' },
          { x: 1790, l: 1110, y: 246, style: 'terrasse', deco: [['projecteur', 60, { angle: -.9 }], ['verriere', 270, { l: 150 }], ['clim', 480], ['citerne', 700], ['verriere', 880, { l: 120 }], ['projecteur', 1040, { angle: -2.3 }]] },
          { x: 2856, l: 44, y: 212, style: 'caisse' },
          { x: 2900, l: 400, y: 178, style: 'zinc', deco: [['cheminee', 90], ['linge', 250, { l: 100 }]] }
        ],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Maya Kerouane. J\'ai sa voix, datée d\'il y a neuf jours.'),
          H({ x: 200 }, 'ARIA', 'Je te la fais écouter quand on est sortis d\'ici. Respire.'),
          H({ vague: 'nasse' }, 'SOLAL', 'Tu savais qu\'ils seraient là.'),
          H({ x: 2940 }, 'ARIA', 'Tu ne me l\'avais pas demandé.')
        ],
        libres: [
          O({ x: 500 }, 'Ils ont allumé les projecteurs. Maintenant ils lèvent la tête.'),
          O({ x: 700 }, 'La bâche du chantier. Elle renvoie. Fais-moi confiance sur la physique.'),
          O({ x: 1300 }, 'Le toit s\'arrête. On descend par l\'enseigne.'),
          O({ x: 2120 }, 'Derrière toi aussi. Respire.')
        ],
        vagues: [
          { id: 'guet', quand: { x: 380 }, ennemis: [{ type: GUETTEUR, x: 760, y: 70 }, { type: TIREUR, x: 640, retard: .4 }] },
          { id: 'cuivre', quand: { x: 1060 }, ennemis: [{ type: TIREUR, x: 1380 }, { type: GUETTEUR, x: 1300, y: 20, retard: .8 }, { type: MATRAQUEUR, x: 1415, retard: 2.2 }] },
          { id: 'nasse', quand: { x: 2160 }, verrou: true, ennemis: [{ type: TIREUR, cote: 'gauche' }, { type: TIREUR, cote: 'droite', retard: .6 }, { type: GUETTEUR, cote: 'droite', y: 130, retard: 2.4 },
            { type: GUETTEUR, cote: 'gauche', y: 110, retard: 6 }, { type: MATRAQUEUR, cote: 'droite', retard: 7.5 }, { type: TIREUR, cote: 'gauche', retard: 10 },
            { type: TIREUR, cote: 'droite', retard: 13 }, { type: GUETTEUR, cote: 'droite', y: 120, retard: 14.5 }, { type: TIREUR, cote: 'gauche', retard: 17 }] }
        ],
        butin: fer(fer(fer(fer([{ type: 'soin', x: 1840, y: 216, valeur: 30, quand: { x: 1400 } }], 500, 176, 3), 1150, 130, 4), 1480, 162, 4, 3), 2930, 156, 4),
        trouvailles: [{ id: 'module-aimant', sorte: 'module', couleur: '#5cecff', etiquette: 'MODULE', nom: 'AIMANT', x: 1095, y: -8, dit: 'Si tu cherches une autre route, il y en a une. Je ne te l\'ai pas montrée parce qu\'elle est moins sûre. Pour moi.' }],
        evenements: [{ quand: { debut: true }, fait() { tamis(0); } }]
      },
      // ══════ 4. CONCLURE — l'escalier du parc, le belvédère, le Tamis sur la ville, le boss ══════
      { id: 'belvedere', longueur: 2700, depart: 60,
        terrain: [
          { x: 0, l: 300, y: 178, style: 'zinc', deco: [['lanterneau', 100], ['pigeons', 240, { n: 5 }]] },
          { x: 400, l: 150, y: 156, style: 'marche' },
          { x: 550, l: 150, y: 128, style: 'marche' },
          { x: 700, l: 200, y: 100, style: 'marche' },
          { x: 900, l: 700, y: 100, style: 'belvedere', deco: [['arbre', 70], ['banc', 180], ['reverbere', 300], ['balustrade', 470, { l: 180 }], ['lunette', 620]] },
          { x: 1090, l: 150, y: 36, fine: true, style: 'pergola' },                             // secret : sur la pergola
          { x: 1600, l: 1100, y: 100, style: 'belvedere', deco: [['reverbere', 60], ['balustrade', 300, { l: 300 }], ['banc', 560], ['reverbere', 760], ['arbre', 960]] }
        ],
        dialogues: [
          H({ x: 1180 }, 'SOLAL', 'C\'est quoi, ces lumières ?'),
          H({ x: 1420 }, 'ARIA', 'La ville qui se range. C\'est beau, vu d\'ici.'),
          H({ boss: true }, 'ARIA', 'Quatre étoiles. La cinquième, c\'était pour le style.'),
          H({ boss: true }, 'SOLAL', 'La voix. Maintenant.')
        ],
        libres: [
          O({ x: 80 }, 'Le parc. L\'escalier, puis le belvédère. Après, on est sortis.'),
          O({ x: 1900 }, 'Respire. Celui-là, je ne l\'avais pas vu venir.')
        ],
        vagues: [
          { id: 'marches', quand: { x: 330 }, ennemis: [{ type: TIREUR, x: 620 }, { type: TIREUR, x: 840, retard: .6 }] },
          { id: 'parvis', quand: { x: 920 }, ennemis: [{ type: TIREUR, x: 1320 }, { type: MATRAQUEUR, x: 1420, retard: .4 }, { type: TIREUR, x: 1540, retard: 1.4 }] }
        ],
        butin: fer(fer(fer([{ type: 'soin', x: 1640, y: 70, valeur: 50, quand: { x: 1250 } }], 410, 136, 3), 1100, 16, 5, 3), 1250, 80, 4),
        trouvailles: [{ id: 'cassette-C1', sorte: 'cassette', etiquette: 'CASSETTE', nom: 'C1 · « ESSAI MICRO »', x: 1200, y: 8, dit: 'Ma première voix. Écoute-la plus tard. Pas pendant que je regarde.' }],
        evenements: [
          { quand: { x: 940 }, fait() { tamis(1); } },
          { quand: { x: 1950 }, fait() { Sons.musique('boss'); } },
          { quand: { boss: true }, fait() { Sons.musique('toits'); } }
        ],
        boss: { type: BOSS, quand: { x: 1960 }, x: 2300, y: BOSS_VOLE ? -70 : undefined, nom: BOSS_NOM, options: BOSS === 'guetteur' ? { pv: 900, echelle: 1.9 } : {} }
      }
    ]
  };
  for (const q of M01.sequences) if (q.libres) q.evenements = (q.evenements || []).concat(q.libres);
  Missions.def('m01', M01);

})();
// essai : ?debug=1 ajoute l'état du Tamis et des trouvailles à __etat()
if (U.params.debug) addEventListener('load', () => { const e0 = Jeu.etat; Jeu.etat = function () { const o = e0.call(this), d = Decors.liste.denoyez, m = Missions.m; if (d && d.etat) o.tamis = [d.etat.cible, +d.etat.tamis.toFixed(2)]; if (m && m.etat) o.trouves = Object.keys(m.etat.trouves); return o; }; });
