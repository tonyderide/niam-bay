'use strict';
// ───────── Mission 4 : « Les tuyaux » — Beaubourg et les toits du Marais. Intercepter le coursier d'Hélianthe ; rencontre de Tess ; choix C2. ─────────
//   1. piazza   : la Piazza de nuit — vigiles, ventouses, premiers cordistes ; le coursier file vers la façade.
//   2. tuyaux   : ASCENSION de la façade par les conduites de couleur (passerelles fines en escalier, deux coursives) ; purges de vapeur.
//   3. chenille : le grand escalier en tube — FUITE EN MONTÉE : chaque tronçon quitté se décroche et tombe ; qui traîne sent le sien trembler.
//                 Tess passe au-dessus au grappin.
//   4. zinc     : course sur les toits avec Tess (elle cloue), arène des cheminées, puis « La Pie », drone d'extraction (boss).
//                 L'épave crève la verrière sous Tess : RATTRAPER TESS ou POURSUIVRE LE COURSIER (écran « choix-m04 »).
//                 Enregistré dans Sauvegarde.d.choix : { c2: 'tess' | 'coursier', tess: 'rattrapee' | 'lachee', hesitationC2: secondes }.
// Reprise : chaque séquence, plus les vagues marquées. Essais : ?mission=m04&seq=1|2|3 · &pvboss=60 (la Pie presque à terre) ·
//   &choix=coursier (le robot poursuit ; par défaut il rattrape Tess) · &ecranchoix=1 (ouvre l'écran même avec le robot) · &debug=1 (mission_etat).
const Mission4 = { etat: null };
(function () {
  const B = Beaubourg, NACRE = '#bff8ff', OR = '#ffd66a';
  const a = (...ids) => { for (const id of ids) if (Ennemis.liste[id]) return id; return 'tireur'; };
  const TIREUR = a('tireur'), MATRAQUEUR = a('matraqueur'), BOUCLIER = a('bouclier'), GUETTEUR = a('guetteur'), BOURDON = a('bourdon', 'guetteur'), CORDISTE = a('cordiste'), VENTOUSE = a('ventouse');
  const ARMES = (U.params.armes ? String(U.params.armes).split(',') : ['moineau', 'parapluie', 'faucheuse']).filter(id => Armes.liste[id]);
  const L1 = 2300, L2 = 2650, L3 = 1780, L4 = 3600, FIN4 = 2980, TOP = -812, ZV = -730;      // ZV : toit de l'arène finale et de la verrière
  const duree = t => 1.5 + t.length * .042;
  function H(quand, qui, texte) { return { quand, qui, texte, duree: duree(texte) }; }
  function O(quand, texte, qui) { return { quand, qui: qui || 'ARIA', texte, duree: duree(texte), libre: true }; }
  function fer(liste, x, y, n, valeur) { for (let i = 0; i < n; i++) liste.push({ type: 'ferraille', x: x + i * 22, y, valeur: valeur || 2, quand: { x: x - 430 } }); return liste; }
  const cor = (x, ay, retard) => ({ type: CORDISTE, x, y: ay, retard: retard || 0, options: { ay } });        // cordiste pendu, pieds à l'ordonnée monde ay
  const SOLS = [300, -180, -616, -750];
  const LIEUX = ['Beaubourg · la Piazza · 23 h 08', 'Beaubourg · la façade aux conduites', 'Beaubourg · le grand escalier', 'Toits du Marais · le zinc · 23 h 14'];
  const R_MORT = ['Respire. Tu es tombé de moins haut que prévu. Je note quand même.', 'On reprend. Le coursier, lui, ne s\'est pas arrêté pour regarder.', 'Encore. Je garde ta place dans la file.'];
  const R_CLOU = { couleur: OR, rayon: 2.6, portee: 560, poussee: 30 };

  function acteur(perso, lis) { return { K: null, perso, lis, on: false, x: 0, y: 0, vx: 0, vy: 0, sol: false, face: 1, mode: '', t: 0, arret: 1e9, dess: null, e: { vx: 0, vy: 0, auSol: true, tire: false, visee: 0, etat: '', accroupi: false } }; }
  const RT = Mission4.etat = { trouves: {}, pret: false, morts: 0, cour: acteur('coursier', NACRE), tess: acteur('tess', OR), courVu: false,
    purges: [{ z: null, x: 0, y: 0 }, { z: null, x: 0, y: 0 }], tPurge: 3, nPurge: 0, tSurTuyau: 0,
    pl: [], hk: 0, front: -1e9, chenille: false, nChute: 0, ditTremble: false, sommet: false,
    survol: -1, tClou: 2, clou: { t: 9, x0: 0, y0: 0, x1: 0, y1: 0 }, tessDit: 0, tBossClou: 7,
    fin: 0, tFin: 0, choix: null, hesite: 0, tAuto: 0, tApres: 0, attrape: false, mallette: null, pris: false, ver: null, secrets: [], cable: 0 };

  // ── plateformes du grand escalier (elles tombent) et verrière (elle cède) ──
  function prepare(M) {
    RT.pret = true; RT.morts = Joueur.stats.morts;
    const x1 = M.seqs[1].x0, x2 = M.seqs[2].x0, x3 = M.seqs[3].x0;
    B.X0 = L1 - 250; B.X1 = x3 + 300; B.XT0 = x1 - 60; B.XT1 = x2 - 150; B.TOP = TOP;
    RT.pl.length = 0; RT.ver = null;
    for (const p of Monde.plateformes) { if (p.style === 'marche' || p.style === 'palier') { p.m4 = p.m4 || { y0: p.y, e: 0, t: 0, vy: 0 }; RT.pl.push(p); } if (p.style === 'verriere') { RT.ver = p; p.m4 = p.m4 || { y0: p.y, e: 0, t: 0, vy: 0 }; } }
    RT.pl.sort((p, q) => p.x - q.x);
    for (const p of RT.pl) releve(p); if (RT.ver) releve(RT.ver);
    RT.hk = 0; RT.front = -1e9; RT.chenille = false; RT.cable = 0; RT.haut = null; RT.cour.mode = ''; RT.tess.mode = ''; RT.ditTremble = false; RT.nPurge = 0; RT.tessDit = 0; RT.nChute = 0; RT.sommet = M.i >= 3; if (M.i >= 3) for (const p of RT.pl) { p.m4.e = 3; p.y = 9000; }
    RT.survol = -1; RT.fin = 0; RT.tFin = 0; RT.choix = null; RT.hesite = 0; RT.tAuto = 0; RT.tApres = 0; RT.attrape = false; RT.mallette = null; RT.pris = false; Tuyaux.coursierTombe = null;
    RT.cour.on = false; RT.tess.on = false; RT.courVu = M.i >= 1; RT.tPurge = 3; for (const q of RT.purges) q.z = null;
    RT.secrets.length = 0;
    RT.secrets.push({ id: 'cassette-C4', nom: 'C4 · SÉANCE D\'ENTRAÎNEMENT', etiquette: 'CASSETTE', x: x1 + 915, y: -52, pris: false, dit: 'Une de mes séances d\'entraînement. J\'avais onze jours. Ne juge pas la diction.' });
    RT.secrets.push({ id: 'dossier-D4', nom: 'D4 · PROJET ARIA, PHASE D\'ESSAI', etiquette: 'DOSSIER', x: x3 + 1440, y: -838, pris: false, dit: 'Une note sur moi. Datée d\'avant ma mise en service. Tu peux la lire. Je ne peux pas t\'en empêcher.' });
    if (M.i >= 1) place(RT.cour, Joueur.x + 470);
    if (M.i >= 3 && U.params.seq) { place(RT.tess, x3 + 540); RT.tess.mode = 'suit'; }
  }
  function releve(p) { const k = p.m4; p.y = k.y0; k.e = 0; k.t = 0; k.vy = 0; }
  function dit(texte, qui) { if (Interface.voix || Interface.file.length) return false; Interface.dit(qui || 'ARIA', texte, duree(texte)); return true; }
  function boss() { for (const e of Ennemis.actifs) if (e.def.id === 'pie' && !e.mort) return e; return null; }

  // ── acteurs (coursier, Tess) : petits coureurs cinématiques qui suivent le terrain, sautent vides et marches ──
  function place(A, x) { if (!A.K) { A.K = new Squelette.Corps(A.perso); A.dess = c => A.K.dessine(c); } const p = Monde.solSous(x, -9999); A.on = true; A.x = x; A.y = p ? p.y : Joueur.y; A.vx = A.vy = 0; A.sol = !!p; A.mode = A.mode || 'fuit'; }
  function court(A, v, dt) {
    A.vx = U.pousse(A.vx, v, 1500 * dt);
    if (A.sol) {
      const g = Monde.sol(A.x, A.y - 8);
      if (g == null || g > A.y + 6) A.sol = false;
      else {
        A.y = g;
        if (v > 30) {
          const g2 = Monde.sol(A.x + 34, A.y - 84);
          if (g2 == null || g2 > A.y + 130) { A.vy = -600; A.sol = false; }
          else if (g2 < A.y - 6) { A.vy = -Math.sqrt(3800 * (A.y - g2 + 22)); A.sol = false; }
        }
      }
    }
    if (!A.sol) {
      A.vy = Math.min(900, A.vy + 1900 * dt); const ay = A.y; A.y += A.vy * dt;
      if (A.vy > 0) { const g = Monde.sol(A.x, ay - 4); if (g != null && g < 8000 && A.y >= g) { A.y = g; A.vy = 0; A.sol = true; } }
    }
    A.x += A.vx * dt;
    if (A.y > Monde.cam.y + 800) place(A, Math.min(A.arret, Joueur.x + 430));        // tombé hors du monde : il reparaît devant
  }
  function anime(A, dt) { const K = A.K, e = A.e; K.x = A.x; K.y = A.y; K.face = A.face; e.vx = A.vx; e.vy = A.vy; e.auSol = A.sol; K.maj(dt, e); }
  function dessineActeur(c, A) {
    if (!A.on || !A.K || !Monde.visible(A.x, 70)) return;
    const ech = A.K.g.echelle, p = Monde.solSous(A.x, A.y - 4), sol = p && p.y - A.y < 70 ? Decors.reflet(p, 1 - (p.y - A.y) / 70) : null;
    Lumiere.silhouette(c, A.x, A.y - 28 * ech, 56 * ech, A.lis, A.face, sol, A.dess, 1);
    const o = Persos.oreille(A.K); Lumiere.halo(o[0], o[1], 5, A.lis, .7);
  }

  // ── le choix C2 : on enregistre, puis la scène se joue ──
  function decide(c, hesite) {
    if (RT.choix) return; RT.choix = c; RT.hesite = hesite; RT.tApres = 0;
    try { const d = Sauvegarde.d; d.choix = d.choix || {}; d.choix.c2 = c; d.choix.tess = c === 'tess' ? 'rattrapee' : 'lachee'; d.choix.hesitationC2 = +hesite.toFixed(1); if (!(Jeu.auto && !Jeu.ecritEnAuto)) Sauvegarde.ecrit(); } catch (err) { }
    Interface.tais(); const T = RT.tess, K = RT.cour;
    if (c === 'tess') { K.mode = 'file'; K.arret = 1e9; dit('Tiens. Tiens. J\'arrive.', 'SOLAL'); }
    else {
      T.mode = 'tombe'; T.vy = 40; Sons.joue('chute');
      Interface.dit('TESS', 'Vas-y ! J\'ai mon grappin ! …Je retiens ta tête, la capuche !', 4);
      // le coursier devient une cible : il fuit sur le dernier toit
      K.on = false; const e = Ennemis.cree('coursier', K.x, K.y, { face: 1 }); if (e) e.vague = 'fin';
    }
  }
  Mission4.decide = decide;

  function chaque(M, S, dt) {
    const J = Joueur, P = Particules, C = Monde.cam, lv = Monde.largeurVue();
    // filet : en arène verrouillée, se retrouver à un étage plus bas (d'où l'on ne remonte pas, l'arène est fermée) ramène au point d'entrée
    if (Monde.arene()) {
      if (!RT.arOn) { if (J.auSol) { RT.arOn = true; RT.arX = Math.max(J.x, Monde.minX + 70); RT.arY = J.y; RT.arT = 0; } }
      else if (J.auSol && J.y > RT.arY + 130) { RT.arT += dt; if (RT.arT > .7) { RT.arT = 0; P.anneau(J.x, J.y - 30, 40, '#5cecff', .3); J.x = RT.arX; J.y = RT.arY - 4; J.vx = 0; J.vy = 0; P.anneau(J.x, J.y - 30, 46, '#5cecff', .4); Sons.joue('reprise'); dit('Mauvais étage, Voltigeur. Je note.'); } }
      else RT.arT = 0;
    } else RT.arOn = false;
    if (!RT.pret) prepare(M);
    if (M.m.lieu !== LIEUX[M.i]) M.m.lieu = LIEUX[M.i];
    const x3 = M.seqs[3].x0;
    if (M.i === 3 && !Monde.arene()) Monde.maxX = Math.min(Monde.maxX, x3 + FIN4 + 70);
    if (M.i === 1) { J.chuteLibre = true; RT.cl = true; if (J.y > Monde.SOL + 140 && J.vivant) J.chute(); } else if (RT.cl) { RT.cl = false; J.chuteLibre = false; }
    // le tube se relève à la REPRISE (pas à la mort : le héros n'est pas encore revenu à son point de reprise), depuis le tronçon d'avant
    if (RT.aRelever && J.vivant) {
      RT.aRelever = false;
      if (M.i === 2) { let k = 0; for (let i = 0; i < RT.pl.length; i++) if (RT.pl[i].x <= J.x + 4) k = i; for (let i = Math.max(0, k - 1); i < RT.pl.length; i++) releve(RT.pl[i]); RT.hk = k; RT.front = RT.pl[Math.max(0, k - 1)].x - 30; RT.sommet = false; }
    }
    // ── reprise après une mort ──
    if (J.stats.morts > RT.morts) {
      RT.morts = J.stats.morts; for (const q of RT.purges) q.z = null; RT.tPurge = 3; Interface.file.length = 0; dit(R_MORT[(RT.morts - 1) % R_MORT.length]);
      RT.aRelever = true;
      if (RT.cour.on) place(RT.cour, Math.min(RT.cour.arret, J.x + 470)); if (RT.tess.on && RT.tess.mode === 'suit') place(RT.tess, J.x + 200);
      RT.fin = 0; RT.tFin = 0; if (RT.ver) releve(RT.ver); RT.tBossClou = 7;
    }

    // ── arène : un marcheur poussé hors du plancher (conduite en contrebas, tronçon voisin) y est reposé — jamais d'ennemi hors d'atteinte ──
    if (Monde.arene()) {
      const sol = SOLS[M.i];
      for (const e of Ennemis.actifs) {
        if (e.mort || e.def.vol || e.boss || !e.auSol || e.tVu < .3) continue;
        if (e.y > sol + 30 || e.x < Monde.minX + 24) { const x = U.borne(e.x, Monde.minX + 70, Monde.maxX - 170), g = Monde.sol(x, sol - 40); if (g != null && Math.abs(g - sol) < 8) { P.vapeur(e.x, e.y - 20, 4, '#cfe2ff'); e.x = x; e.y = g - 46; e.vy = 0; e.auSol = false; } }
      }
    }
    // ── le coursier : toujours devant, à la limite du champ ──
    const K = RT.cour;
    if (!RT.courVu && M.i === 0 && J.x > 1080) {
      RT.courVu = true; place(K, J.x + 430); K.mode = 'fuit';
      Interface.dit('ARIA', 'Là. Casque blanc, mallette nacrée. Il court vers la façade. Pouls à 164 : il sait qu\'on le suit.', 4.8);
    }
    if (K.on) {
      K.arret = M.i === 3 ? x3 + FIN4 - 330 : 1e9;
      const d = K.x - J.x; let v = 0;
      if (K.mode === 'fuit') v = K.x >= K.arret ? 0 : d < 340 ? 280 : d < 520 ? 215 : 0;
      else if (K.mode === 'file') v = 250;
      K.face = v > 0 || K.vx > 20 ? 1 : (K.mode === 'attend' ? 1 : -1);
      court(K, v, dt); anime(K, dt);
      if (K.mode === 'file' && K.x > x3 + FIN4 - 30) K.on = false;
    }

    // ── séquence 2 : purges de vapeur sur les conduites (cercle rouge, sifflement, puis le jet) ──
    for (const q of RT.purges) if (q.z && !q.z.on) { q.z = null; P.vapeur(q.x, q.y - 4, 12, '#e8f2ff'); P.vapeur(q.x, q.y - 40, 8, '#cfe2ff'); EN.fumee(q.x, q.y - 60, 4, 10, '#8fa0c4'); Sons.joue('explosionPetite'); }
    if (M.i === 1 && J.vivant) {
      const p = J.pf, sur = J.auSol && p && p.style && p.style.startsWith('tuyau');
      RT.tSurTuyau = sur ? RT.tSurTuyau + dt : 0; RT.tPurge -= dt * (sur ? 1 : .35);
      if (RT.tPurge <= 0 && sur && RT.tSurTuyau > .5) {
        for (const q of RT.purges) if (!q.z) {
          q.x = U.borne(J.x + J.vx * .2, p.x + 26, p.x + p.l - 26); q.y = p.y; q.z = EN.zone(q.x, q.y, 38, 1.05, 12); RT.tPurge = 2.6 + U.r() * 1.6; Sons.joue('alerte');
          P.vapeur(q.x, q.y - 2, 3, '#e8f2ff');
          if (RT.nPurge++ === 0) { Interface.tais(); Interface.dit('ARIA', 'Purge de vapeur. Ça siffle avant de brûler : quand ça siffle, tu n\'es déjà plus là.', 4.4); }
          break;
        }
      }
      for (const q of RT.purges) if (q.z && U.rv() < dt * 30) P.emet(P.FUMEE, q.x + (U.rv() - .5) * 30, q.y - 2, (U.rv() - .5) * 20, -50 - U.rv() * 60, .4, 4, '#dfe8fa', -30);
    }

    // ── séquence 3 : le tube se décroche derrière Solal ──
    if (M.i === 2 || (M.i === 3 && !RT.sommet)) {
      const pl = RT.pl, n = pl.length;
      if (!RT.chenille && M.i === 2 && J.x > S.x0 + 110) { RT.chenille = true; RT.front = pl[0].x - 20; }
      if (RT.chenille) {
        if (J.auSol && J.pf && J.pf.m4) { const k = pl.indexOf(J.pf); if (k > RT.hk) RT.hk = k; }
        // qui traîne : le front de décrochage avance tout seul (lentement) ; en arène il s'arrête au bord du champ
        const lim = Monde.arene() ? Monde.minX - 8 : 1e9;
        RT.front = Math.min(lim, RT.front + 15 * dt);
        if (M.i === 3 && !RT.sommet) { RT.sommet = true; RT.hk = n; Interface.dit('ARIA', 'Le grand escalier de Beaubourg : quatre étoiles. La cinquième est tombée avec la rampe.', 4.6); }
        for (let i = 0; i < n; i++) {
          const p = pl[i], k = p.m4;
          if (k.e === 1 && i < RT.hk - 1 && k.t > .35 && !RT.sommet) k.t = .35;
          if (k.e === 0 && (i < RT.hk || RT.front > p.x)) { k.e = 1; k.t = i < RT.hk ? (RT.sommet ? .5 + (i % 5) * .2 : .62) : 9; Sons.joue('alerte'); if (J.pf === p && !RT.ditTremble) { RT.ditTremble = true; Interface.tais(); Interface.dit('ARIA', 'Sous tes pieds. Avance.', 2); } }
          if (k.e === 1) {
            k.t -= dt * (Ennemis.vivants() ? .38 : 1); p.y = k.y0 + Math.sin(Monde.t * 70 + i) * 1.1;
            if (U.rv() < dt * 14) EN.etincelles(p.x + (U.rv() < .5 ? 4 : p.l - 4), p.y + 20, U.PI / 2, 2, '#ffd9a0', .8);
            if (k.t <= 0 || RT.front > p.x + p.l * .62) {
              k.e = 2; k.vy = 30; Monde.secousse(.3); Sons.joue('explosion'); EN.epave(p.x + p.l * .5, p.y - 50, 7, 3.4, '#b9c6de'); EN.epave(p.x + p.l * .3, p.y - 80, 5, 2.6, '#dfeeff'); EN.etincelles(p.x + p.l, p.y + 10, -U.PI / 2, 14, '#ffd9a0', 1.3); EN.fumee(p.x + p.l * .5, p.y + 20, 4, 12, '#5a6488');
              if (RT.nChute++ === 0) { Interface.dit('SOLAL', 'Ils démontent un musée pour un coursier ?', 2.6); Interface.dit('ARIA', 'Pour une oreille. La tienne. Monte.', 2.8); }
            }
          } else if (k.e === 2) { k.vy = Math.min(1100, k.vy + 1500 * dt); p.y += k.vy * dt; if (p.y < k.y0 + 300 && U.rv() < dt * 26) { const gx = p.x + U.rv() * p.l; P.emet(P.ECLAT, gx, p.y - 20 - U.rv() * 80, (U.rv() - .5) * 160, -60 - U.rv() * 120, .7, 2 + U.rv() * 2.4, '#dfeeff', 900); if (U.rv() < .4) EN.etincelles(gx, p.y + 6, -U.PI / 2, 3, '#ffd9a0', 1); } if (p.y > k.y0 + 900) { k.e = 3; p.y = 9000; } }
        }
        // l'appui de retour (chute dans le vide) n'est jamais un tronçon parti
        for (let i = 0; i < n; i++) { const p = pl[i]; if (p.m4.e >= 1 && J.sur.x >= p.x - 2 && J.sur.x <= p.x + p.l + 2 && Math.abs(J.sur.y - p.m4.y0) < 30) { let q = null; for (let j = i + 1; j < n; j++) if (pl[j].m4.e === 0) { q = pl[j]; break; } if (q) { J.sur.x = q.x + 34; J.sur.y = q.y; } else { J.sur.x = x3 + 60; J.sur.y = TOP; } } }
        if (!Monde.arene() && RT.hk > 1 && RT.hk <= n) { const p = pl[Math.min(n - 1, RT.hk) - 1]; Monde.minX = Math.max(Monde.minX, Math.min(p.x - 20, C.x)); }
      }
      // Tess passe au-dessus, au grappin
      if (RT.survol < 0 && M.i === 2 && J.x > S.x0 + 1110 && !Monde.arene()) {
        RT.survol = 0; const T = RT.tess; if (!T.K) place(T, J.x); T.on = true; T.mode = 'survol'; T.sol = false;
        Interface.tais(); Interface.dit('TESS', 'T\'es qui, toi ? Tu cours comme quelqu\'un qui écoute une voix.', 3.6);
        Interface.dit('ARIA', 'Elle n\'a pas de perle. Je ne la vois pas. Je n\'aime pas ne pas voir.', 3.8);
        Interface.dit('SOLAL', 'Elle ne te voit pas non plus. Ça vous fait un point commun.', 3.2);
      }
    }
    const T = RT.tess;
    if (T.on && T.mode === 'survol') {
      RT.survol += dt; const u = RT.survol / 2.7, x0 = C.x - 70, x1 = C.x + lv + 90, ax = T.x, ay = T.y;
      T.x = U.mix(x0, x1, u); T.y = C.sol - 178 + 74 * Math.sin(U.PI * u); T.vx = (T.x - ax) / Math.max(dt, 1e-3); T.vy = (T.y - ay) / Math.max(dt, 1e-3); T.face = 1; T.sol = false; anime(T, dt);
      if (u >= 1) { T.on = false; T.mode = ''; }
    }

    // ── séquence 4 : Tess court devant et cloue ──
    if (M.i === 3) {
      if (!T.on && T.mode !== 'suit' && RT.fin === 0 && J.x > x3 + 250) {
        place(T, x3 + 540); T.y -= 190; T.sol = false; T.mode = 'suit';
        Interface.tais(); Interface.dit('TESS', 'Par ici, la capuche ! Le zinc mouillé, ça se court sur les joints.', 3.6);
        Interface.dit('SOLAL', 'Tu suis le coursier, toi aussi ?', 2.2); Interface.dit('TESS', 'Je suis les gens qui courent sur MES toits. Ce soir, y a foule.', 3.4);
        Interface.dit('ARIA', 'Elle te parle. Je n\'ai que ta moitié de la conversation. C\'est très désagréable.', 4);
      }
      if (T.on && T.mode === 'suit') {
        const b = boss(), stop = S.bossVu ? x3 + 2505 : Monde.arene() ? Monde.maxX - 190 : x3 + 2505, cible = Math.min(stop, J.x + 140);
        const v = T.x < cible - 60 ? 300 : T.x < cible - 8 ? 215 : 0; court(T, v, dt);
        // cloueuse : un clou d'or vers l'ennemi le plus proche d'elle
        RT.tClou -= dt; let en = null, dm = 420;
        for (const e of Ennemis.actifs) { if (e.mort || e.boss || e.intouchable || e.def.id === 'coursier' || !Monde.visible(e.x, -10)) continue; const d = Math.hypot(e.x - T.x, e.y - T.y); if (d < dm) { dm = d; en = e; } }
        T.e.tire = false;
        if (en && Monde.visible(T.x, 0)) {
          T.face = en.x >= T.x ? 1 : -1; T.e.tire = v === 0;
          if (RT.tClou <= 0 && T.sol) { RT.tClou = 1.5 + U.r() * .5; const ty = en.y - en.boite.h * .55, an = Math.atan2(ty - (T.y - 40), en.x - T.x); Tirs.tire(T.x + T.face * 12, T.y - 40, an, 950, 9, true, R_CLOU); P.eclairBouche(T.x + T.face * 14, T.y - 40, an, OR, .9); Sons.joue('tir'); if (RT.tessDit++ === 0) dit('Cloueuse. Huit bars. De rien.', 'TESS'); }
        } else T.face = v > 0 || T.vx > 20 ? 1 : (J.x < T.x ? -1 : 1);
        anime(T, dt);
        // face à la Pie : hors champ, à droite, elle la cloue de temps en temps (point faible)
        if (b && T.x >= stop - 30) {
          RT.tBossClou -= dt;
          if (RT.tBossClou <= 0 && b.etat === 'plane' && Tuyaux.Pie.cloue(b)) {
            RT.tBossClou = 10 + U.r() * 3; const k = RT.clou; k.t = 0; k.x0 = C.x + lv + 10; k.y0 = ZV - 44; k.x1 = b.x; k.y1 = b.y - 22; Sons.joue('tirLourd');
            Interface.tais(); Interface.dit('TESS', RT.tessDit++ % 2 ? 'Encore un ! Vise la trappe !' : 'Clouée ! Tape dans la trappe, vite !', 2.4);
          }
        }
      }
      if (RT.clou.t < 9) RT.clou.t += dt;

      // ── la fin : l'épave crève la verrière, Tess pend au chéneau, le coursier repart ──
      if (S.bossVu && S.bossMort && RT.fin === 0) {
        RT.fin = 1; RT.tFin = 0; Sons.musique('toits'); Interface.tais();
        const vx = RT.ver ? RT.ver.x : x3 + 2470; for (let i = 0; i < 5; i++) EN.boum(U.mix(J.x + 120, vx + 40, i / 4), ZV - 90 + i * 16, .8 + i * .12, .15 + i * .17);
        if (!T.on) { place(T, vx + 40); T.mode = 'suit'; } T.x = vx + 44; T.y = ZV; T.sol = true; T.vx = 0; T.mode = 'guette'; T.face = 1;
        if (!K.on) place(K, x3 + FIN4 - 330); K.mode = 'attend';
        Interface.dit('TESS', 'Je l\'ai ! Ton coursier, je l\'ai pr—', 1.9);
      }
      if (RT.fin >= 1) {
        RT.tFin += dt; J.pv = Math.max(J.pv, 30);
        if (!RT.choix) { Monde.maxX = Math.min(Monde.maxX, x3 + 2700); if (J.x > x3 + 2440) { J.x = x3 + 2440; J.vx = Math.min(J.vx, 0); } }
        if (RT.fin === 1) {
          anime(T, dt);
          if (RT.tFin > 1.05) {
            RT.fin = 2; RT.tFin = 0; const p = RT.ver;
            if (p) { p.m4.e = 2; p.m4.vy = 60; EN.epave(p.x + 45, p.y, 10, 3, '#dfeeff'); EN.epave(p.x + 45, p.y, 6, 4, '#243046'); EN.etincelles(p.x + 45, p.y, -U.PI / 2, 18, '#bfe4ff', 1.4); }
            Monde.secousse(.6); Monde.gel(.1); Monde.ralenti(.35, .8); Sons.joue('explosionGrosse');
            T.mode = 'pend'; T.x = (p ? p.x : x3 + 2470) + 7; T.y = ZV + 66; T.sol = false; T.vx = T.vy = 0; T.face = -1;
            Interface.tais(); Interface.dit('TESS', '…Ça va. Non. Ça va pas. Je tiens par trois doigts.', 3.2);
            Interface.dit('ARIA', 'Le coursier repart. Onze secondes avant le faîtage. Elle, je ne la vois pas : pour elle, je n\'ai pas de chiffre.', 5.2);
            K.mode = 'file0';
          }
        }
        if (RT.ver && RT.ver.m4.e === 2) { const k = RT.ver.m4; k.vy = Math.min(1100, k.vy + 1500 * dt); RT.ver.y += k.vy * dt; if (RT.ver.y > k.y0 + 900) { k.e = 3; RT.ver.y = 9000; } }
        if (T.mode === 'pend') { T.e.auSol = false; T.vy = 0; T.y = ZV + 66 + Math.sin(Monde.t * 2.6) * 1.6; T.K.x = T.x; T.K.y = T.y; T.K.face = T.face; T.e.vx = Math.sin(Monde.t * 2.6) * 30; T.e.vy = -120; T.K.maj(dt, T.e); }
        if (RT.fin === 2 && !RT.choix && RT.tFin > 2.2 && !Ecrans.pile.length) {
          if (Jeu.auto && !U.params.ecranchoix) { RT.tAuto += dt; if (RT.tAuto > 1.4) decide(U.params.choix === 'coursier' ? 'coursier' : 'tess', RT.tAuto); }
          else Ecrans.ouvre('choix-m04');
        }
        if (RT.choix && !M.finie) {
          RT.tApres += dt;
          if (RT.choix === 'tess') {
            const bx = x3 + 2470 - 26;
            if (!RT.attrape && J.x > bx - 30 && J.auSol) {
              RT.attrape = true; RT.tApres = 0; T.mode = 'hisse'; J.score += 10000; P.texte(J.x, J.y - 88, 'RATTRAPÉE  +10000', OR, 15); P.anneau(T.x, T.y - 60, 60, OR, .5); Sons.joue('bouclierPlein'); Monde.ralenti(.4, .5);
              Interface.tais(); Interface.dit('TESS', '…T\'avais une cible.', 2.2); Interface.dit('SOLAL', 'J\'avais.', 1.6);
              Interface.dit('ARIA', 'Le coursier est perdu. Tu as choisi la personne plutôt que l\'objectif. Je note. …C\'est noté dans la bonne colonne.', 5.6);
              Interface.dit('TESS', 'Tess. Sur les toits, on dit Zinc. Y a un vieux sous Saint-Martin qui voudra voir ta tête. Et ton oreille.', 5.4);
            }
            if (!RT.attrape && RT.tApres > 6 && RT.tApres < 6.1) dit('Elle est au bord du toit, à droite. Je ne la vois pas, mais toi, si.');
            if (T.mode === 'hisse') { const u = Math.min(1, RT.tApres / .55); T.x = U.mix(x3 + 2477, bx + 20, u); T.y = U.mix(ZV + 66, ZV, u * u); T.face = -1; T.sol = u >= 1; T.vx = 0; T.vy = u < 1 ? -200 : 0; anime(T, dt); if (u >= 1) T.mode = 'debout'; }
            else if (T.mode === 'debout') { T.face = J.x < T.x ? -1 : 1; anime(T, dt); }
            // la scène se joue à deux, au bord de la verrière crevée : le héros ne repart pas sans elle
            if (RT.attrape) { Monde.maxX = Math.min(Monde.maxX, x3 + 2700); J.tire = false; J.tVise = 0; if (J.x > bx - 46) { J.x = U.vers(J.x, bx - 46, 7, dt); J.vx = Math.min(J.vx, 0); } if (RT.tApres > 1 && RT.tApres < 15 && Math.abs(J.vx) < 20 && J.auSol) J.sens = 1; }
            if (RT.attrape && RT.tApres > 16.5) M.termine();
          } else {
            if (T.mode === 'tombe') { T.vy = Math.min(900, T.vy + 1500 * dt); T.y += T.vy * dt; T.e.auSol = false; T.e.vy = T.vy; T.K.x = T.x; T.K.y = T.y; T.K.maj(dt, T.e); if (T.y > ZV + 150 && RT.cable === 0) { RT.cable = .001; Sons.joue('pare'); } if (T.y > C.y + 700) T.on = false; }
            if (RT.cable > 0) RT.cable += dt;
            const ct = Tuyaux.coursierTombe;
            if (ct && !RT.mallette) { RT.mallette = { x: U.borne(ct.x + 30, x3 + 2600, x3 + FIN4 - 40), y: ZV - 6 }; P.texte(ct.x, ct.y - 80, 'INTERCEPTÉ', NACRE, 15); Sons.joue('bouclierPlein'); }
            if (RT.mallette && !RT.pris && Math.abs(J.x - RT.mallette.x) < 26 && J.auSol) {
              RT.pris = true; RT.tApres = 0; J.score += 8000; P.texte(J.x, J.y - 88, 'CODES DES ARCHIVES  +8000', NACRE, 14); P.anneau(J.x, J.y - 30, 60, NACRE, .5); Sons.joue('bouclierPlein');
              Interface.tais(); Interface.dit('ARIA', 'Codes des archives. Et le plan des égouts de Tolbiac, plié en quatre. Efficace. Je note que tu ne t\'es pas retourné.', 5.8);
              Interface.dit('SOLAL', 'Elle est tombée ?', 1.8); Interface.dit('ARIA', 'Je ne la vois pas. Je te l\'ai dit. Son grappin a fait du bruit : c\'est bon signe à 71 %.', 5);
            }
            if (RT.pris && RT.tApres > 13.5) M.termine();
          }
        }
        if (K.on && K.mode === 'file0' && RT.tFin > 1.2) { K.mode = 'file'; }
      }
    }

    // ── secrets ──
    for (const s of RT.secrets) {
      if (s.pris || !J.vivant || Math.abs(J.x - s.x) > 20 || Math.abs(J.y - 28 - s.y) > 34) continue;
      s.pris = true; P.anneau(s.x, s.y, 46, NACRE, .5); P.impact(s.x, s.y, -1.57, NACRE, 12); P.texte(s.x, s.y - 18, s.nom, NACRE, 12);
      J.score += 500; Sons.joue('bouclierPlein'); Monde.ralenti(.35, .25); M.trouve(s.id); Interface.dit('ARIA', s.dit, duree(s.dit));
    }
  }

  const T_ETI = { taille: 5.6, graisse: 700, esp: 1.4, couleur: NACRE };
  function dessineMonde(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue(), L = Lumiere, D = Dessin, T = RT.tess, K = RT.cour;
    // secrets : cassette ou dossier qui flotte
    for (const s of RT.secrets) {
      if (s.pris || s.x < C.x - 40 || s.x > C.x + lv + 40) continue;
      const y = s.y + Math.sin(t * 2.4) * 2.5, b = .5 + .5 * Math.sin(t * 3.1), x = s.x;
      L.halo(x, y, 20 + 6 * b, NACRE, .55 + .25 * b); L.rayon(x, y - 22 - 8 * b, x, y + 22 + 8 * b, 1.6, NACRE, .35, false);
      c.save(); c.translate(x, y);
      if (s.etiquette === 'CASSETTE') { D.poly(c, [-8, -5.4, 8, -5.4, 8, 5.4, -8, 5.4]); c.fillStyle = '#2a2440'; c.fill(); c.fillStyle = '#ff7aa8'; c.fillRect(-7, -4.4, 14, 3); c.fillStyle = '#e8e4f4'; D.disque(c, -3.4, 1.6, 2); c.fill(); D.disque(c, 3.4, 1.6, 2); c.fill(); }
      else { D.poly(c, [-6, -7.5, 5, -8, 7, 7, -5, 7.6]); c.fillStyle = '#e8e4f4'; c.fill(); D.poly(c, [-7.4, -5.6, 3, -6.4, 6, 8, -6, 8.6]); c.fillStyle = '#d9b06a'; c.fill(); c.fillStyle = '#17132a'; c.fillRect(-4.4, -.6, 7, 1); c.fillRect(-4.2, 2, 5, 1); }
      c.restore();
      if (Math.abs(Joueur.x - x) < 150) D.texte(c, s.etiquette, x, y - 17, T_ETI);
    }
    // Tess au grappin : le filin, de sa main au crochet planté plus haut
    if (T.on && T.mode === 'survol') { const u = RT.survol / 2.7, ax = C.x + lv * (.3 + .4 * u), ay = C.sol - 330; c.strokeStyle = '#1a1418'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(T.x + 6, T.y - 62); c.lineTo(ax, ay); c.stroke(); c.strokeStyle = 'rgba(255,214,106,.6)'; c.lineWidth = .5; c.beginPath(); c.moveTo(T.x + 6.6, T.y - 62); c.lineTo(ax + .6, ay); c.stroke(); L.halo(T.x + 6, T.y - 62, 7, OR, .6); }
    if (T.on && T.mode === 'pend') { c.strokeStyle = '#8a5a3c'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(T.x - 3, T.y - 56); c.lineTo(T.x - 8, ZV + 1); c.stroke(); c.fillStyle = '#d8b680'; c.fillRect(T.x - 11, ZV - 1, 6, 3); L.halo(T.x - 8, ZV, 12, OR, .5 + .3 * Math.sin(t * 9)); }
    if (RT.cable > 0 && RT.cable < 5) { const gx = Missions.seqs[3].x0 + 2466; c.strokeStyle = 'rgba(255,214,106,.85)'; c.lineWidth = 1; c.beginPath(); c.moveTo(gx, ZV + 2); c.lineTo(gx + 10 + Math.sin(t * 5) * 4, ZV + 2 + Math.min(260, RT.cable * 900)); c.stroke(); L.halo(gx, ZV + 2, 9, OR, .7); }
    dessineActeur(c, K); dessineActeur(c, T);
    if (K.on && Monde.visible(K.x, 30)) L.halo(K.x - K.face * 8, K.y - 34, 10, NACRE, .5 + .2 * Math.sin(t * 6));
    // la mallette tombée
    if (RT.mallette && !RT.pris) { const m = RT.mallette, b = .5 + .5 * Math.sin(t * 4); c.fillStyle = '#2a3050'; c.fillRect(m.x - 9, m.y - 7, 18, 13); c.fillStyle = '#dfe6f6'; c.fillRect(m.x - 8, m.y - 6, 16, 11); c.fillStyle = NACRE; c.fillRect(m.x - 8, m.y - 1.4, 16, 2.4); L.halo(m.x, m.y, 20 + 8 * b, NACRE, .7); L.rayon(m.x, m.y - 40, m.x, m.y, 1.6, NACRE, .4, false); D.texte(c, 'MALLETTE', m.x, m.y - 22, T_ETI); }
    // le clou de Tess qui traverse l'arène
    if (RT.clou.t < .22) { const k = RT.clou, u = RT.clou.t / .22; L.rayon(U.mix(k.x0, k.x1, u * .6), U.mix(k.y0, k.y1, u * .6), k.x1, k.y1, 2.4, OR, 1 - u, true); }
  }

  // ── écran du choix C2 ──
  const T1 = { taille: 19, graisse: 700, esp: 5, couleur: '#f4f0ff' }, T2 = { taille: 11, graisse: 500, esp: 1, couleur: '#8ff3ff' },
    TBo = { taille: 12, graisse: 700, esp: 1.6, couleur: OR }, TBn = { taille: 12, graisse: 700, esp: 1.6, couleur: NACRE }, TS = { taille: 11, graisse: 500, esp: .6, couleur: '#c9d0ea' }, TH = { taille: 11, graisse: 600, esp: 2, couleur: '#8a94b8', align: 'left' };
  function boutons(L) { const l = Math.min(262, L * .32), e = 22; return [L / 2 - e / 2 - l, 122, l, 70, L / 2 + e / 2, 122, l, 70]; }
  Ecrans.def('choix-m04', {
    pause: true, delaiTouche: .6,
    dessine(c, L, H, t) {
      const D = Dessin, al = Math.min(1, t * 2.5), Bt = boutons(L);
      c.save(); c.globalAlpha = al;
      // le haut s'assombrit, la scène reste lisible en bas : Tess pend au chéneau, le coursier file
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(5,7,24,.9)'); g.addColorStop(.5, 'rgba(5,7,24,.62)'); g.addColorStop(.72, 'rgba(5,7,24,.12)'); g.addColorStop(1, 'rgba(5,7,24,.0)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
      D.texte(c, 'ELLE LÂCHE', L / 2, 52, T1);
      D.texte(c, 'ARIA — « Onze secondes pour lui. Pour elle, je n\'ai pas de chiffre. »', L / 2, 78, T2);
      for (let k = 0; k < 2; k++) {
        const x = Bt[k * 4], y = Bt[k * 4 + 1], l = Bt[k * 4 + 2], h = Bt[k * 4 + 3], col = k ? NACRE : OR, p = .5 + .5 * Math.sin(t * 3 + k * 2.4), gl = Math.min(1, Math.max(0, t * 3 - .3 - k * .35));
        c.save(); c.translate((1 - gl) * (k ? 40 : -40), 0); c.globalAlpha = al * gl;
        c.fillStyle = U.alpha(col, .1 + .1 * p); D.poly(c, [x + 8, y - 5, x + l + 5, y - 5, x + l + 5, y + h - 8, x + l - 8, y + h + 5, x - 5, y + h + 5, x - 5, y + 8]); c.fill();
        D.poly(c, [x + 12, y, x + l, y, x + l, y + h - 12, x + l - 12, y + h, x, y + h, x, y + 12]); c.fillStyle = 'rgba(9,12,36,.9)'; c.fill(); c.strokeStyle = U.alpha(col, .55 + .35 * p); c.lineWidth = 1.2; c.stroke();
        c.fillStyle = col; D.poly(c, [x + 12, y, x + l, y, x + l, y + 4, x + 8, y + 4]); c.fill(); c.fillRect(x, y + 20, 3, h - 20);
        // pictogramme : une main tendue vers le bas (or) ou la mallette qui s'éloigne (nacre)
        const ix = x + 24, iy = y + 38;
        if (!k) { c.fillStyle = col; D.poly(c, [ix - 9, iy - 13, ix - 2, iy - 13, ix + 3, iy - 2, ix + 9, iy + 1, ix + 8, iy + 6, ix + 1, iy + 5, ix - 4, iy + 12, ix - 9, iy + 9, ix - 6, iy]); c.fill(); c.fillStyle = U.alpha(col, .5 + .4 * p); c.fillRect(ix - 1, iy + 15, 2, 5); c.fillRect(ix - 6, iy + 14, 2, 4); c.fillRect(ix + 4, iy + 14, 2, 4); }
        else { const dx = (t * 14) % 12; c.fillStyle = col; c.fillRect(ix - 9, iy - 5, 18, 13); c.fillStyle = '#090c24'; c.fillRect(ix - 9, iy, 18, 2); c.fillStyle = col; c.fillRect(ix - 4, iy - 9, 8, 2); c.fillRect(ix - 4, iy - 9, 2, 4); c.fillRect(ix + 2, iy - 9, 2, 4); c.fillStyle = U.alpha(col, .6); c.fillRect(ix - 16 - dx, iy - 3, 5, 1.4); c.fillRect(ix - 20 - dx, iy + 3, 7, 1.4); }
        D.texte(c, k ? 'POURSUIVRE LE COURSIER' : 'RATTRAPER TESS', x + l / 2 + 16, y + 30, k ? TBn : TBo);
        D.texte(c, k ? 'Les codes. La piste de Maya.' : 'Lâcher la cible. Tendre la main.', x + l / 2 + 16, y + 50, TS);
        c.restore();
      }
      // l'avance du coursier : onze secondes qui s'écoulent (le jeu mesure l'hésitation, il ne choisit pas à ta place)
      const u = Math.max(0, 1 - t / 11), bl = 190;
      const bx = L / 2 - 150;
      c.fillStyle = 'rgba(138,148,184,.3)'; c.fillRect(bx, 100, bl, 2); c.fillStyle = u > .3 ? NACRE : '#ff8a2a'; c.fillRect(bx, 100, bl * u, 2);
      D.texte(c, 'HÉSITATION  ' + t.toFixed(1).replace('.', ',') + ' s', bx + bl + 12, 104, TH);
      c.restore();
    },
    touche(x, y) {
      const Bt = boutons(Ecran.L), s = Ecrans.sommet(), t = s ? s.t : 0;
      for (let k = 0; k < 2; k++) if (x >= Bt[k * 4] && x <= Bt[k * 4] + Bt[k * 4 + 2] && y >= Bt[k * 4 + 1] && y <= Bt[k * 4 + 1] + Bt[k * 4 + 3]) { Ecrans.ferme(); decide(k ? 'coursier' : 'tess', t); return true; }
      return true;
    }
  });

  const M04 = {
    nom: 'Les tuyaux', lieu: LIEUX[0], decor: 'beaubourg', perso: 'solal', armes: ARMES, musique: 'toits',
    chaque, dessineMonde, etat: RT, debut() { RT.pret = false; },
    degatsEnnemis: .85,                 // réglé au robot seulement : jamais joué au doigt
    etatEssai() { const b = boss(); return { front: Math.round(RT.front), hk: RT.hk, fin: RT.fin, choix: RT.choix, sauve: (Sauvegarde.d && Sauvegarde.d.choix) || null, pie: b ? [b.etat, b.m.phase, Math.round(b.pv)] : null, tess: RT.tess.on ? [RT.tess.mode, Math.round(RT.tess.x), Math.round(RT.tess.y)] : null, cour: RT.cour.on ? [RT.cour.mode, Math.round(RT.cour.x)] : null, haut: RT.haut == null ? null : Math.round(RT.haut) }; },
    // le robot d'essai apprend les dangers du lieu : bond des ventouses, piqué de la Pie, tronçon qui tremble
    robot(E, J, dt) {
      if (U.params.trace) { RT.tTr = (RT.tTr || 0) + dt; if (RT.tTr > +U.params.trace) { RT.tTr = 0; let el = document.getElementById('trace'); if (!el) { el = document.createElement('pre'); el.id = 'trace'; document.body.appendChild(el); } el.textContent += Missions.t.toFixed(0) + 's s' + Missions.i + ' x' + Math.round(J.x - Missions.seq().x0) + ' y' + Math.round(J.y) + ' mx' + E.mx + (J.auSol ? ' sol:' + (J.pf && J.pf.style) : ' air') + (Monde.arene() ? ' ARENE' : '') + ' [' + Ennemis.actifs.filter(e => !e.mort).map(e => e.def.id + ':' + Math.round(e.x - Missions.seq().x0) + ',' + Math.round(e.y) + ':' + e.etat).join(' ') + '] pv' + Math.round(J.pv) + ' | '; } }
      if (!J.vivant || Missions.finie) return;
      const p = J.pf;
      if (p && p.m4 && p.m4.e === 1 && !Monde.arene()) { E.mx = 1; if (J.mur === 1 && J.auSol) { E.sautP = true; E.saut = true; Robot.tenir = .6; } }
      if (RT.choix === 'tess' && !RT.attrape) E.mx = 1;
      if (RT.attrape) { E.mx = 0; E.my = 0; E.saut = false; E.sautP = false; E.esquiveP = false; E.special = false; E.armeP = false; }
      // séquence 2 : sur un plancher, il rejoint la première conduite de la volée (on la prend par-dessous) quand plus rien ne le retient
      // au pied d'un étage (mur plus haut qu'un saut) : il recule jusqu'à la première conduite au lieu de sauter contre le mur
      if (Missions.i === 1 && !Monde.arene()) {
        if (J.mur === 1 && !J.auSol && J.vy > 0) RT.tMur = (RT.tMur || 0) + dt; else if (J.auSol && J.mur !== 1) RT.tMur = 0;
        if (RT.tMur > .5) { RT.tRecul = 1; RT.tMur = 0; }
        if (RT.tRecul > 0) { RT.tRecul -= dt; E.mx = -1; E.saut = false; E.sautP = false; Robot.tenir = 0; }
      }
      if (Missions.i === 1 && J.auSol && p && !p.fine && !Monde.arene() && p.style !== 'palier') {
        let vus = 0; for (const e of Ennemis.actifs) if (!e.mort && Monde.visible(e.x, 0) && Math.abs(e.y - J.y) < 150) vus++;
        let q = null; for (const k of Monde.plateformes) if (k.fine && k.style && k.style.startsWith('tuyau') && k.y < J.y - 30 && k.y > J.y - 75 && (!q || k.x < q.x)) q = k;
        if (q && !vus) { if (J.x > q.x + 40) E.mx = -1; else if (J.x > q.x + 10) { E.mx = 1; E.sautP = true; E.saut = true; Robot.tenir = .5; } else E.mx = 1; }
      }
      if (Robot.rate()) return;
      let saute = false;
      for (const e of Ennemis.actifs) {
        if (e.mort) continue; const id = e.def.id, dx = J.x - e.x;
        if (id === 'ventouse' && e.etat === 'bond' && dx * e.m.dir > -10 && Math.abs(dx) < 210 && Math.abs(J.y - e.y) < 90) saute = true;
        if (id === 'pie') {
          if (U.params.debug && e.tVu > 1.5) { const h = (e.y - e.boite.h - 10 - Monde.cam.y) * Ecran.ZM; if (RT.haut == null || h < RT.haut) RT.haut = h; }
          if (e.etat === 'pique') { const d = dx * e.m.dir; if (d > -30 && d < 190) saute = true; }
        }
      }
      if (saute) { if (J.auSol) E.sautP = true; else if (J.vy > 120 && J.sautsAir > 0) E.sautP = true; E.saut = true; Robot.tenir = Math.max(Robot.tenir, .3); }
    },
    sequences: [
      // ══════ 1. LA PIAZZA — la Brigade tient la place ; le coursier file vers la façade ══════
      { id: 'piazza', longueur: L1, depart: 80, lieu: LIEUX[0], degatsEnnemis: .8,
        terrain: [
          { x: 0, l: L1, style: 'piazza', deco: [['lampadaire', 150], ['manche', 330], ['banc', 470], ['totem', 800, { texte: 'TAMIS' }], ['manche', 960, { s: 1.4 }], ['lampadaire', 1080], ['barriere', 1560, { n: 3 }], ['manche', 1650], ['lampadaire', 1840], ['totem', 2010, { texte: 'NUIT', couleur: '#2f78e0' }], ['barriere', 2200]] },
          { x: 560, l: 66, y: 262, style: 'caisse' },
          { x: 626, l: 150, y: 226, fine: true, style: 'echaf' },
          { x: 1250, l: 64, y: 264, style: 'caisse' },
          { x: 1314, l: 140, y: 228, fine: true, style: 'echaf' }
        ],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Beaubourg. Un coursier d\'Hélianthe traverse la Piazza avec les codes des archives. Je te le montre dès que je le vois.'),
          H({ x: 250 }, 'SOLAL', 'Le dossier de Maya est dans ces archives ?'),
          H({ x: 400 }, 'ARIA', 'Tout ce qu\'Hélianthe sait d\'elle y est. C\'est la phrase la plus exacte que j\'aie.'),
          O({ x: 520 }, 'Les machines à pattes nettoient les conduites. Ce soir, elles nettoient autre chose. Elles bondissent : saute avant.'),
          O({ vague: 'parvis' }, 'Quatre au tapis, deux machines. Je compte les uns et les autres. Pas dans la même colonne.'),
          H({ x: 1720 }, 'ARIA', 'Cordistes. Hélianthe lave ses vitres avec des gens armés. Ils tirent par trois : un, deux, trois — bouge.'),
          H({ vague: 'pied' }, 'ARIA', 'Il monte par les conduites. Bleu, l\'air. Vert, l\'eau. Jaune, le courant. Rouge, ce qui bouge. Ce soir, tu es rouge.')
        ],
        vagues: [
          { id: 'parvis', quand: { x: 230 }, densite: 3, reprise: true, ennemis: [{ type: TIREUR, x: 560 }, { type: VENTOUSE, x: 500, retard: .3 }, { type: TIREUR, x: 700, retard: .8 }, { type: MATRAQUEUR, cote: 'droite', retard: 1.8 }, { type: VENTOUSE, cote: 'droite', retard: 2.6 }, { type: TIREUR, cote: 'droite', retard: 3.6 }] },
          { id: 'caisses', quand: { x: 880 }, densite: 3, reprise: true, ennemis: [{ type: BOUCLIER, x: 1200 }, { type: TIREUR, x: 1385, retard: .2 }, { type: VENTOUSE, x: 1150, retard: .4 }, { type: BOURDON, cote: 'droite', y: 190, retard: 1.2 }, { type: BOURDON, cote: 'droite', y: 170, retard: 1.8 }, { type: MATRAQUEUR, cote: 'gauche', retard: 2.8 }, { type: VENTOUSE, cote: 'droite', retard: 3.4 }, { type: TIREUR, cote: 'droite', retard: 4.4 }] },
          { id: 'pied', quand: { x: 1700 }, verrou: true, densite: 3, ennemis: [cor(1930, 228), { type: TIREUR, cote: 'droite', retard: .4 }, { type: VENTOUSE, cote: 'droite', retard: 1 }, cor(1800, 222, 2), { type: MATRAQUEUR, cote: 'gauche', retard: 3 }, { type: VENTOUSE, cote: 'gauche', retard: 4.4 }, { type: GUETTEUR, cote: 'droite', y: 170, retard: 5.2 },
            cor(1680, 226, 6.6), { type: TIREUR, cote: 'droite', retard: 7.6 }, { type: VENTOUSE, cote: 'droite', retard: 8.6 }, { type: BOUCLIER, cote: 'droite', retard: 9.8 }, cor(1900, 220, 11), { type: MATRAQUEUR, cote: 'droite', retard: 12 }, { type: BOURDON, cote: 'gauche', y: 180, retard: 13 }] }
        ],
        butin: fer(fer(fer([{ type: 'soin', x: 1560, y: 270, valeur: 30, quand: { x: 1200 } }, { type: 'soin', x: 2180, y: 270, valeur: 35, quand: { vague: 'pied' } }], 260, 280, 4), 640, 206, 5, 3), 1330, 208, 5, 3),
        evenements: [{ quand: { debut: true }, fait(M) { prepare(M); } }]
      },
      // ══════ 2. LES TUYAUX — ascension de la façade, étage par étage : trois volées de conduites, deux coursives, purges de vapeur ══════
      // Chaque étage (plancher plein) se prolonge SOUS la volée suivante : qui rate une conduite retombe à l'étage, sans dégât (chute libre).
      { id: 'tuyaux', longueur: L2, depart: 60, lieu: LIEUX[1], degatsEnnemis: .8,
        terrain: [
          { x: 0, l: 760, style: 'piazza', deco: [['barriere', 70], ['lampadaire', 190], ['totem', 520, { texte: 'ACCÈS', couleur: '#2fa56c' }]] },
          { x: 280, l: 130, y: 240, fine: true, style: 'tuyau-b' }, { x: 430, l: 130, y: 180, fine: true, style: 'tuyau-v' }, { x: 580, l: 130, y: 120, fine: true, style: 'tuyau-j' },
          { x: 730, l: 910, y: 60, style: 'coursive' },
          { x: 860, l: 110, y: -24, fine: true, style: 'tuyau-r' },           // conduite rouge, plus haut : la cassette
          { x: 1160, l: 130, y: 0, fine: true, style: 'tuyau-b' }, { x: 1310, l: 130, y: -60, fine: true, style: 'tuyau-v' }, { x: 1460, l: 130, y: -120, fine: true, style: 'tuyau-b' },
          { x: 1610, l: 810, y: -180, style: 'coursive' },
          { x: 2040, l: 130, y: -240, fine: true, style: 'tuyau-j' }, { x: 2190, l: 130, y: -300, fine: true, style: 'tuyau-v' }, { x: 2340, l: 130, y: -360, fine: true, style: 'tuyau-b' },
          { x: 2490, l: 160, y: -420, style: 'palier' }
        ],
        secrets: ['cassette-C4'],
        dialogues: [
          H({ x: 70 }, 'SOLAL', 'Par les tuyaux. Évidemment.'),
          H({ x: 150 }, 'ARIA', 'L\'ascenseur demande un badge. Les tuyaux ne demandent rien. Respire, et ne regarde pas en bas.'),
          O({ x: 800 }, 'Deuxième étage. Onze mètres quarante. Je te donne les mètres, pas la probabilité.'),
          O({ vague: 'c1' }, 'Propre. Il y a une conduite rouge au-dessus de toi. Personne ne lève jamais la tête ici.'),
          H({ x: 1660 }, 'ARIA', 'Coursive du quatrième. Six signaux. Je note que tu n\'as pas ralenti.'),
          H({ vague: 'c2' }, 'SOLAL', 'Il a combien d\'avance ?'),
          H({ vague: 'c2' }, 'ARIA', 'Quarante secondes. Il prend le grand escalier. Un tube de verre accroché dans le vide : tu vas adorer.')
        ],
        vagues: [
          { id: 'pied', quand: { x: 60 }, densite: 3, ennemis: [{ type: TIREUR, x: 345 }, { type: VENTOUSE, x: 495, retard: .5 }, cor(650, 50, 1.2), { type: BOURDON, cote: 'droite', y: 130, retard: 2 }, { type: TIREUR, x: 645, retard: 2.6 }, { type: VENTOUSE, x: 660, y: 280, retard: 3.2 }] },
          { id: 'c1', quand: { x: 760 }, densite: 3, reprise: true, ennemis: [{ type: TIREUR, x: 1010 }, { type: VENTOUSE, x: 940, retard: .4 }, cor(1090, -12, 1), { type: GUETTEUR, x: 1150, y: -70, retard: 1.8 }, { type: MATRAQUEUR, x: 1060, y: -160, retard: 2.6 }, { type: VENTOUSE, x: 1120, y: -160, retard: 3.4 }, { type: TIREUR, x: 1225, retard: 4 }, cor(980, -8, 5)] },
          { id: 'mont', quand: { x: 1165 }, densite: 3, ennemis: [{ type: TIREUR, x: 1375 }, cor(1520, -192, .6), { type: BOURDON, cote: 'droite', y: -150, retard: 1.2 }, { type: VENTOUSE, x: 1525, retard: 1.6 }, { type: BOURDON, cote: 'droite', y: -180, retard: 2 }, cor(1400, -130, 2.8)] },
          { id: 'c2', quand: { x: 1778 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, x: 1930 }, { type: VENTOUSE, x: 1880, retard: .4 }, cor(1790, -252, 1.2), { type: MATRAQUEUR, x: 1940, y: -420, retard: 2.2 }, cor(1900, -258, 3.4), { type: GUETTEUR, cote: 'droite', y: -310, retard: 4.4 }, { type: VENTOUSE, x: 1690, y: -420, retard: 5.4 },
            { type: BOUCLIER, x: 1930, y: -420, retard: 6.6 }, cor(1730, -250, 8), { type: TIREUR, x: 1860, y: -420, retard: 9 }, { type: VENTOUSE, x: 1920, y: -420, retard: 10 }, { type: BOURDON, cote: 'gauche', y: -300, retard: 10.8 }, { type: MATRAQUEUR, x: 1700, y: -420, retard: 11.8 }, cor(1840, -254, 12.8)] },
          { id: 'haut', quand: { x: 2060 }, densite: 3, ennemis: [{ type: BOURDON, cote: 'droite', y: -410 }, cor(2290, -372, .5), { type: BOURDON, cote: 'droite', y: -440, retard: 1.1 }, { type: TIREUR, x: 2405, retard: 1.4 }, cor(2440, -492, 2.2)] }
        ],
        butin: fer(fer(fer(fer([{ type: 'soin', x: 1050, y: 30, valeur: 25, quand: { x: 700 } }, { type: 'soin', x: 2010, y: -210, valeur: 40, quand: { vague: 'c2' } }], 300, 220, 4), 880, -44, 4, 4), 1180, -20, 4, 3), 2060, -260, 4, 3)
      },
      // ══════ 3. LE GRAND ESCALIER — fuite en montée : le tube se décroche tronçon par tronçon ══════
      { id: 'chenille', longueur: L3, depart: 70, lieu: LIEUX[2], degatsEnnemis: .8,
        terrain: [
          { x: 0, l: 200, y: -420, style: 'palier' },
          { x: 200, l: 150, y: -469, style: 'marche' }, { x: 350, l: 150, y: -518, style: 'marche' }, { x: 500, l: 150, y: -567, style: 'marche' },
          { x: 650, l: 360, y: -616, style: 'palier' },
          { x: 1010, l: 150, y: -665, style: 'marche' }, { x: 1160, l: 150, y: -714, style: 'marche' }, { x: 1310, l: 150, y: -763, style: 'marche' },
          { x: 1460, l: 320, y: TOP, style: 'palier' }
        ],
        dialogues: [
          H({ x: 90 }, 'ARIA', 'La Brigade décroche le tube derrière toi, tronçon par tronçon. C\'est mesquin et efficace. Ne t\'arrête pas.'),
          O({ vague: 'pA' }, 'Palier dégagé. Une volée encore. Le coursier a onze secondes d\'avance.')
        ],
        vagues: [
          { id: 'bas', quand: { x: 100 }, densite: 3, ennemis: [{ type: GUETTEUR, x: 430, y: -640 }, cor(420, -590, .3), { type: BOURDON, cote: 'droite', y: -600, retard: .9 }, { type: BOURDON, cote: 'droite', y: -630, retard: 1.5 }, { type: TIREUR, x: 800, retard: 1.6 }, cor(610, -640, 2.2)] },
          { id: 'pA', quand: { x: 790 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, x: 940, y: -860 }, cor(860, -688, .5), { type: VENTOUSE, x: 980, y: -860, retard: 1.2 }, { type: BOURDON, cote: 'droite', y: -740, retard: 2 }, cor(760, -694, 3), { type: MATRAQUEUR, x: 950, y: -860, retard: 4 },
            { type: GUETTEUR, cote: 'droite', y: -750, retard: 5 }, { type: VENTOUSE, x: 900, y: -860, retard: 6.2 }, { type: TIREUR, x: 980, y: -860, retard: 7.2 }, cor(920, -690, 8.4), { type: BOURDON, cote: 'gauche', y: -740, retard: 9.2 }, { type: BOUCLIER, x: 960, y: -860, retard: 10.2 }] },
          { id: 'haut', quand: { x: 1030 }, densite: 3, ennemis: [{ type: BOURDON, cote: 'droite', y: -780 }, cor(1250, -786, .4), { type: GUETTEUR, x: 1420, y: -930, retard: .8 }, { type: BOURDON, cote: 'droite', y: -820, retard: 1.4 }, cor(1400, -836, 2), { type: TIREUR, x: 1240, retard: .2 }, { type: VENTOUSE, x: 1390, retard: 1 }] },
          { id: 'sommet', quand: { x: 1490 }, densite: 3, reprise: true, ennemis: [{ type: TIREUR, x: 1690 }, { type: VENTOUSE, x: 1650, retard: .3 }, cor(1620, -886, 1), { type: MATRAQUEUR, x: 1730, retard: 1.6 }, { type: BOUCLIER, cote: 'droite', retard: 2.6 }, cor(1560, -884, 3.4), { type: GUETTEUR, cote: 'droite', y: TOP - 110, retard: 4.2 }, { type: VENTOUSE, cote: 'droite', retard: 5 }] }
        ],
        butin: fer(fer([{ type: 'soin', x: 690, y: -646, valeur: 30, quand: { x: 300 } }, { type: 'soin', x: 1500, y: TOP - 30, valeur: 30, quand: { x: 1200 } }], 220, -495, 4, 3), 1030, -690, 4, 3),
        evenements: [{ quand: { vague: 'pA' }, fait() { Sons.joue('alerte'); } }]
      },
      // ══════ 4. LE ZINC — les toits du Marais avec Tess ; la Pie ; le choix ══════
      { id: 'zinc', longueur: L4, depart: 60, lieu: LIEUX[3], degatsEnnemis: .9,
        terrain: [
          { x: 0, l: 300, y: TOP, style: 'terrasse', deco: [['tourelle', 100], ['manche', 215, { s: 1 }]] },
          { x: 360, l: 400, y: -770, style: 'zinc', deco: [['cheminee', 70, { l: 30, h: 38 }], ['antenne', 320]] },
          { x: 820, l: 320, y: ZV, style: 'zinc', deco: [['cheminee', 250, { l: 24, h: 30 }]] },
          { x: 1200, l: 560, y: -750, style: 'zinc', deco: [['cheminee', 50, { l: 34, h: 40 }], ['girouette', 330], ['cheminee', 510, { l: 26, h: 32 }]] },
          { x: 1380, l: 120, y: -806, fine: true, style: 'echaf' },
          { x: 1830, l: 640, y: ZV, style: 'zinc', deco: [['cheminee', 36, { l: 30, h: 36 }], ['antenne', 610, { h: 46 }]] },
          { x: 2470, l: 90, y: ZV, style: 'verriere' },
          { x: 2560, l: FIN4 - 2560, y: ZV, style: 'zinc', deco: [['girouette', 120], ['cheminee', 392, { l: 30, h: 44 }]] }
        ],
        secrets: ['dossier-D4'],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Le zinc. Il file vers l\'est : on vient le chercher. Je lis une extraction dans deux minutes dix.'),
          O({ vague: 'z1' }, 'Passerelle d\'échafaudage un peu plus loin. Les couvreurs y oublient des choses.'),
          H({ x: 1310 }, 'TESS', 'Les cheminées, c\'est chez moi. Je prends ceux du haut.'),
          H({ vague: 'cheminees' }, 'ARIA', 'Drone d\'extraction en approche. Hélianthe l\'appelle la Pie : elle prend ce qui brille. Ce soir, c\'est la mallette.'),
          H({ x: 2030 }, 'ARIA', 'Bande rouge au sol : elle pique. Saute. Après, elle s\'essouffle : c\'est là que tu tapes.')
        ],
        vagues: [
          { id: 'terrasse', quand: { x: 30 }, densite: 3, ennemis: [{ type: GUETTEUR, x: 270, y: -920 }, { type: TIREUR, x: 255, retard: .3 }, { type: BOURDON, cote: 'droite', y: -900, retard: .9 }, { type: BOURDON, cote: 'droite', y: -930, retard: 1.5 }, cor(200, TOP - 72, 2.2), { type: VENTOUSE, x: 240, retard: 2.8 }] },
          { id: 'z1', quand: { x: 330 }, densite: 3, reprise: true, ennemis: [{ type: TIREUR, x: 570 }, { type: VENTOUSE, x: 520, retard: .3 }, cor(660, -842, .8), { type: MATRAQUEUR, x: 700, retard: 1.6 }, { type: VENTOUSE, x: 900, retard: 2.4 }, { type: TIREUR, x: 1010, retard: 3 }, { type: BOURDON, cote: 'droite', y: -850, retard: 3.6 }] },
          { id: 'cheminees', quand: { x: 1290 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, x: 1440 }, { type: VENTOUSE, x: 1560, y: -1000, retard: .3 }, cor(1520, -826, 1), { type: MATRAQUEUR, cote: 'droite', retard: 2 }, { type: BOUCLIER, cote: 'droite', retard: 3.4 }, cor(1330, -830, 4.6),
            { type: BOURDON, cote: 'droite', y: -860, retard: 5.6 }, { type: BOURDON, cote: 'gauche', y: -880, retard: 6.2 }, { type: VENTOUSE, x: 1320, y: -1000, retard: 7 }, { type: TIREUR, cote: 'droite', retard: 8 }, { type: GUETTEUR, cote: 'gauche', y: -880, retard: 9 }, cor(1480, -828, 10.4), { type: MATRAQUEUR, cote: 'droite', retard: 11.6 }] },
          { id: 'z4', quand: { x: 1800 }, densite: 2, ennemis: [{ type: TIREUR, x: 2110 }, { type: VENTOUSE, x: 2050, retard: .3 }] }
        ],
        butin: fer(fer([{ type: 'soin', x: 1120, y: ZV - 30, valeur: 30, quand: { x: 800 } }, { type: 'soin', x: 1900, y: ZV - 30, valeur: 45, quand: { vague: 'cheminees' } }], 400, -790, 5, 3), 1392, -826, 5, 4),
        evenements: [{ quand: { vague: 'cheminees' }, fait() { Sons.musique('boss'); } }],
        boss: { type: 'pie', quand: { x: 2010 }, x: 2300, y: -900, nom: 'La Pie · drone d\'extraction', options: U.params.pvboss ? { pv: +U.params.pvboss } : {} }
      }
    ]
  };
  Missions.def('m04', M04);
  // vitrine d'essai (?mission=vitrine4[&e=cordiste,ventouse]) : les ennemis du lieu, intouchables, pour regarder leurs animations
  if (U.params.mission === 'vitrine4') {
    const ids = String(U.params.e || 'cordiste,ventouse,cordiste,ventouse').split(',');
    Missions.def('vitrine4', {
      nom: 'Vitrine', lieu: 'Beaubourg · essai', decor: 'beaubourg', perso: 'solal', armes: ['moineau'], musique: 'toits', degatsEnnemis: 0,
      chaque(M, S, dt) { for (const e of Ennemis.actifs) if (!U.params.touche) e.intouchable = true; Joueur.pv = Joueur.pvMax; },
      sequences: [{ id: 'v', longueur: 1400, depart: 150, terrain: [{ x: 0, l: 1400 }],
        vagues: [{ id: 'v', quand: { debut: true }, verrou: true, ennemis: ids.map((t, i) => ({ type: t, x: 300 + i * 105, y: t === 'cordiste' ? 232 : undefined, retard: .1 })) }] }]
    });
  }
})();
