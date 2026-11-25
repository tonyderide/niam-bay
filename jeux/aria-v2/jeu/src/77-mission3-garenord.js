'use strict';
// ───────── Mission 3 : « Sous la verrière » — gare du Nord. Le hall, le quai 12, puis le duel sur le toit du 6 h 12 lancé. ─────────
//   1. hall  : la Brigade filtre le hall ; Valcourt traverse la verrière — phase 1 du duel ; à 65 % elle rompt (« pas ici, il y a des gens »).
//   2. quai  : on grimpe sur le toit du train ; il démarre, sort de la halle (le ciel, le Sacré-Cœur) ; premières caténaires ; vigiles et drones sur les toits.
//   3. train : phases 2 et 3 sur la dernière voiture — caténaires à passer accroupi ou en glissade, tunnels où l'écran n'est éclairé que par le combat.
//      À la fin elle met un genou à terre : ÉPARGNER ou ACHEVER (écran « choix-m03 »). Le choix et le temps d'hésitation sont enregistrés
//      dans Sauvegarde.d.choix = { valcourt: 'epargnee' | 'achevee', hesitation: secondes }.
// Reprise : chaque séquence est un point de reprise ; la phase 3 atteinte, on reprend à la phase 3 (Valcourt.reprise3).
// Essais : ?mission=m03&seq=2 (le train) · &phase=3 (phase 3 directe) · &pvboss=40 (elle est presque à terre) · &choix=achever (le robot achève ; par défaut il épargne) · &ecranchoix=1 (ouvre l'écran du choix même avec le robot).
const Mission3 = { etat: null };
(function () {
  const G = GareNord, V = Valcourt, NACRE = '#bff8ff', ROUGE = '#ff2a3c';
  const a = (...ids) => { for (const id of ids) if (Ennemis.liste[id]) return id; return 'tireur'; };
  const TIREUR = a('tireur'), MATRAQUEUR = a('matraqueur'), BOUCLIER = a('bouclier'), GUETTEUR = a('guetteur'), BOURDON = a('bourdon', 'guetteur');
  const ARMES = (U.params.armes ? String(U.params.armes).split(',') : ['moineau', 'parapluie', 'faucheuse']).filter(id => Armes.liste[id]);
  const TOIT = 190, VMAX = 640;
  const duree = t => 1.5 + t.length * .042;
  function H(quand, qui, texte) { return { quand, qui, texte, duree: duree(texte) }; }
  function O(quand, texte, qui) { return { quand, qui: qui || 'ARIA', texte, duree: duree(texte), libre: true }; }
  function fer(liste, x, y, n, valeur) { for (let i = 0; i < n; i++) liste.push({ type: 'ferraille', x: x + i * 22, y, valeur: valeur || 2, quand: { x: x - 430 } }); return liste; }
  const LIEUX = ['Gare du Nord · le hall · 6 h 04', 'Gare du Nord · quai 12 · 6 h 10', 'Le 6 h 12 pour Lille · toit de la voiture 5'];
  const R_MORT = ['Respire. Elle ne t\'a pas achevé. Je note qu\'elle aurait pu.', 'On reprend. Elle t\'attend : c\'est presque de la politesse.', 'Ne t\'excuse pas. Recommence.'];

  const RT = Mission3.etat = { trouves: {}, pret: false, parti: false, min: 0, cat: [], tCat: 3, nCat: 0, tun: 9, dansT: false, annonceT: false, nTun: 0, p3: false,
    choix: null, hesite: 0, tFin: 0, tAuto: 0, morts: 0, sorti: false, secret: false, tSecret: 0, sx: 0, sy: 0, e: null, bas: false ,
    duel: [0, 0, 0], sup: 0, hautB: null, droiteB: 0, gaucheB: 1e9 };       // mesures d'essai : durée du duel par phase, temps passé superposé au héros, cadre du boss
  for (let i = 0; i < 3; i++) RT.cat.push({ on: false, x: 0, vu: false });

  function prepare(M) {
    RT.pret = true; RT.parti = M.i >= 2; RT.min = 0; RT.tCat = 3; RT.nCat = 0; RT.tun = 9; RT.dansT = false; RT.annonceT = false; RT.nTun = 0; RT.p3 = false;
    RT.choix = null; RT.hesite = 0; RT.tFin = 0; RT.tAuto = 0; RT.morts = Joueur.stats.morts; RT.sorti = M.i >= 2; RT.secret = false; RT.e = null; RT.bas = false;
    for (const k of RT.cat) k.on = false;
    G.vitesse = RT.parti ? VMAX : 0; G.defile = RT.parti ? 9000 : 0; G.tunnel = 0; G.sens = 1; G.eclat = 0; G.bouche = M.seqs[1].x0 + 3900;
    V.phase3 = false; V.reprise3 = false; V.demande = false;
    try { V.passe = RT.passe = (Sauvegarde.d.choix && Sauvegarde.d.choix.valcourt) || (U.params.passe ? String(U.params.passe) : null); } catch (err) { V.passe = null; }       // conséquence du choix d'une partie précédente (essai : ?passe=epargnee|achevee)
    const s = M.seqs[0]; RT.sx = s.x0 + 1205; RT.sy = 150;
  }
  function dit(texte) { if (Interface.voix || Interface.file.length) return false; Interface.dit('ARIA', texte, duree(texte)); return true; }
  function boss() { for (const e of Ennemis.actifs) if (e.def.id === 'valcourt' && !e.mort) return e; return null; }

  // le joueur a choisi : on enregistre, puis la scène se joue
  function decide(c, hesite) {
    if (RT.choix) return; RT.choix = c; RT.hesite = hesite; RT.tFin = 0;
    const e = boss(), J = Joueur;
    try { const d = Sauvegarde.d; d.choix = d.choix || {}; d.choix.valcourt = c === 'epargner' ? 'epargnee' : 'achevee'; d.choix.hesitation = +hesite.toFixed(1); if (!(Jeu.auto && !Jeu.ecritEnAuto)) Sauvegarde.ecrit(); } catch (err) { }
    Interface.tais();
    if (c === 'epargner') {
      if (e) V.epargne(e);
      J.score += 15000; Particules.texte(J.x, J.y - 86, 'ÉPARGNÉE  +15000', NACRE, 15); Sons.joue('bouclierPlein');
      Interface.dit('VALCOURT', 'Tu aurais fait un bon chef de détachement. Descends à Saint-Denis. Je n\'ai rien vu.', 5);
      Interface.dit('ARIA', 'Tu l\'as laissée debout. Je note. Je ne sais pas encore dans quelle colonne.', 4.6);
    } else {
      if (e) V.acheve(e);
      Interface.dit('VALCOURT', '…T\'as changé, gamin.', 2.2);
      Interface.dit('ARIA', 'La Sentinelle est détruite. Valcourt respire. Tu n\'étais pas obligé d\'aller jusque-là. Je note aussi.', 5.4);
    }
  }
  Mission3.decide = decide; Mission3.boutons = L => boutons(L);       // [x, y, l, h] × 2 : ÉPARGNER puis ACHEVER (pour les essais)

  function chaque(M, S, dt) {
    const J = Joueur, P = Particules, C = Monde.cam, lv = Monde.largeurVue();
    if (!RT.pret) prepare(M);
    if (M.m.lieu !== LIEUX[M.i]) M.m.lieu = LIEUX[M.i];
    // ── le train ──
    if (!RT.parti && M.i === 1 && J.x - S.x0 > 1250) {
      RT.parti = true; Monde.secousse(.45); Sons.joue('explosion'); Sons.joue('alerte'); Interface.tais();
      Interface.dit('ARIA', 'Le 6 h 12 part. Il est à l\'heure. Reste au milieu des voitures.', 3.6);
    }
    G.vitesse = U.pousse(G.vitesse, RT.parti ? VMAX : 0, 95 * dt); G.defile += G.vitesse * dt;
    if (G.eclat > 0) G.eclat = Math.max(0, G.eclat - dt * 1.5);
    if (RT.parti && !Monde.arene()) { RT.min = Math.max(RT.min, C.x - 260); Monde.minX = Math.max(Monde.minX, RT.min); }
    const dehors = G.bouche - G.defile < C.x - 120;
    if (dehors && !RT.sorti) { RT.sorti = true; G.eclat = .8; Interface.tais(); Interface.dit('SOLAL', 'Le Sacré-Cœur.', 1.6); Interface.dit('ARIA', 'À dix heures. Ne regarde pas : regarde devant.', 3); RT.tCat = 4.5; }
    // le vent de la course : traits de vitesse, poussière du tunnel
    if (G.vitesse > 250 && U.rv() < dt * (G.tunnel > .5 ? 9 : 16)) P.emet(P.ETINCELLE, C.x + lv + 20, C.sol - 20 - U.rv() * 200, -G.vitesse * (1.2 + U.rv() * .5), 0, .5, .8 + U.rv() * .5, G.tunnel > .5 ? '#ffb060' : '#fff0dc', 0);
    if (J.corps && J.corps.simRubans && G.vitesse > 100) J.corps.simRubans(dt, -J.face * G.vitesse * .022);
    // ── caténaires : bras de rappel pendants, à passer accroupi ou en glissade ──
    const e = boss(), fin = !!RT.choix || (e && (e.etat === 'battue' || e.etat === 'attend'));
    if (RT.parti && dehors && G.tunnel < .05 && !RT.annonceT && !fin && J.vivant) {
      RT.tCat -= dt;
      if (RT.tCat <= 0) {
        RT.tCat = (e ? 4.4 : 3.6) + U.r() * 2.2;
        for (const k of RT.cat) if (!k.on) { k.on = true; k.x = C.x + lv + G.vitesse * .95; k.vu = false; Sons.joue('alerte'); if (RT.nCat++ === 0) { Interface.tais(); Interface.dit('ARIA', 'Caténaire. C\'est un conseil : baisse-toi.', 3); } break; }
      }
    }
    for (const k of RT.cat) {
      if (!k.on) continue;
      const ax = k.x; k.x -= G.vitesse * dt;
      if (G.tunnel > .3 || k.x < C.x - 90) { k.on = false; continue; }
      if (J.vivant && J.x <= ax + 9 && J.x >= k.x - 9) {
        const b = J.boite();
        if (b.y - b.h < C.sol - 33 && b.y + b.h > C.sol - 82 && Math.abs(J.y - C.sol) < 130) {
          if (J.touche(14, -1, true, null)) { EN.etincelles(J.x, J.y - 46, U.PI, 14, '#bfe4ff', 1.3); if (!RT.bas) { RT.bas = true; dit('Je l\'avais dit gentiment.'); } }
        } else if (!k.vu) { k.vu = true; Sons.joue('esquive'); if (J.accroupi || J.etat === 'esquive') { J.score += 150; P.texte(J.x, J.y - 60, 'RASÉ  +150', NACRE, 11); J.jauge = Math.min(100, J.jauge + 3); } }
      }
      if (e) V.catenaire(k.x);
    }
    // ── tunnels (pendant le duel sur le train) ──
    if (M.i === 2 && S.bossVu && !fin && e) {
      if (V.phase3 && !RT.p3) { RT.p3 = true; if (!RT.dansT) RT.tun = Math.min(RT.tun, 2.6); }
      RT.tun -= dt;
      if (!RT.dansT && RT.tun <= 1.5 && !RT.annonceT) { RT.annonceT = true; Sons.joue('alerte'); P.texte(J.x, J.y - 92, 'TUNNEL', '#ffd0a0', 13); if (RT.nTun++ === 0) dit('Tunnel. Je ne vois plus rien. Ses flammes, si.'); }
      if (RT.tun <= 0) {
        if (!RT.dansT) { RT.dansT = true; G.sens = 1; RT.tun = 9; Sons.joue('explosion'); Monde.secousse(.25); for (const k of RT.cat) k.on = false; }
        else { RT.dansT = false; G.sens = -1; RT.tun = 8; RT.annonceT = false; G.eclat = .9; RT.tCat = 2.8; }
      }
    } else if (fin && RT.dansT) { RT.dansT = false; G.sens = -1; G.eclat = .9; RT.annonceT = false; }
    G.tunnel = U.pousse(G.tunnel, RT.dansT ? 1 : 0, dt / .32);
    if (U.params.debug && e && e.boss && e.tVu >= 1.2) { const h = (e.y - e.boite.h - C.y) * Ecran.ZM; if (RT.haut == null || h < RT.haut) RT.haut = h; }
    if (Jeu.auto && e && e.boss && !e.intouchable && e.etat !== 'battue') {       // mesures (essais seulement) : ?auto=1&mission=m03&t=170 puis __etat().mission_etat
      RT.duel[e.m.phase - 1] += dt; const sx = (e.x - C.x) * Ecran.ZM, h = (e.y - 99 * e.echelle - C.y) * Ecran.ZM;
      if (RT.hautB == null || h < RT.hautB) RT.hautB = h; if (sx + 40 > RT.droiteB) { RT.droiteB = sx + 40; RT.dQui = e.etat + e.m.acte; } if (sx - 40 < RT.gaucheB) { RT.gaucheB = sx - 40; RT.gQui = e.etat + e.m.acte; }
      if (J.vivant && Math.abs(J.x - e.x) < 20 && J.y > e.y - 60 && e.etat !== 'charge' && J.etat !== 'esquive') RT.sup += dt;
    }
    // ── le duel : rupture de l'acte 1, choix final ──
    if (S.boss && S.boss.m.partie && !S.bossMort) {
      const i = Ennemis.actifs.indexOf(S.boss); if (i >= 0) Ennemis.actifs.splice(i, 1);
      S.bossMort = true; Interface.boss(null); Interface.avance(); Sons.musique('toits');
      Interface.dit('ARIA', 'Elle rompt. Non : elle choisit le terrain. Quai 12, au bout du hall.', 4);
    }
    if (V.demande && !RT.choix && !Ecrans.pile.length) {
      if (e && J.vivant) { J.face = J.sens = e.x >= J.x ? 1 : -1; }       // il la regarde : on voit qui l'on juge
      if (Jeu.auto && !U.params.ecranchoix) { RT.tAuto += dt; if (RT.tAuto > 1.4) decide(U.params.choix === 'achever' ? 'achever' : 'epargner', RT.tAuto); }
      else Ecrans.ouvre('choix-m03');
    }
    if (RT.choix && !M.finie) {
      RT.tFin += dt;
      if (RT.tFin > (RT.choix === 'epargner' ? 10.5 : 9)) { M.finie = true; Sons.joue('victoire'); Ecrans.ouvre('fin', M.bilan()); }
    }
    // ── reprise après une mort ──
    if (J.stats.morts > RT.morts) {
      RT.morts = J.stats.morts; RT.dansT = false; G.tunnel = 0; RT.tun = 9; RT.annonceT = false; RT.p3 = false; for (const k of RT.cat) k.on = false; RT.tCat = 4;
      V.reprise3 = V.phase3; V.phase3 = false; V.demande = false; Interface.file.length = 0; dit(R_MORT[(RT.morts - 1) % R_MORT.length]);
    }
    // ── secret du hall : un dossier sur la passerelle de service ──
    if (!RT.secret && J.vivant && Math.abs(J.x - RT.sx) < 20 && Math.abs(J.y - 28 - RT.sy) < 34) {
      RT.secret = true; RT.tSecret = Monde.t; P.anneau(RT.sx, RT.sy, 46, NACRE, .5); P.impact(RT.sx, RT.sy, -1.57, NACRE, 12); P.texte(RT.sx, RT.sy - 18, 'D2 · REGISTRE DE TRI', NACRE, 12);
      J.score += 500; Sons.joue('bouclierPlein'); Monde.ralenti(.35, .25); M.trouve('dossier-D2'); Interface.dit('ARIA', 'Son écriture. Dix heures de chiffres au feutre. Elle a tout recopié au propre, après.', 4.6);
    }
  }

  const T_BAS = { taille: 8, graisse: 700, esp: 1.6, couleur: '#ff8a8e' }, T_DOS = { taille: 7.8, graisse: 700, esp: 1.4, couleur: NACRE };       // 8 unités × zoom 1,45 = 11,6 points
  function dessineMonde(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue(), L = Lumiere, D = Dessin, toit = C.sol, flou = G.vitesse * .05;
    for (const k of RT.cat) {
      if (!k.on) continue;
      const x = k.x, cl = ((t * 10) | 0) % 2;
      if (x > C.x + lv - 14) {          // pas encore dans le champ : repère d'ARIA au bord droit, à hauteur de tête
        const bx = C.x + lv - 30, by = toit - 57;
        L.rayon(C.x + lv * .35, by, C.x + lv, by, 1.4, ROUGE, cl ? .7 : .4, false);
        c.fillStyle = cl ? '#ff6a70' : ROUGE; D.poly(c, [bx - 16, by, bx - 6, by - 8, bx - 6, by + 8]); c.fill(); D.poly(c, [bx - 4, by, bx + 6, by - 8, bx + 6, by + 8]); c.fill();
        D.texte(c, 'BAISSE-TOI', bx - 52, by - 15, T_BAS); L.halo(bx - 4, by, 22, ROUGE, .6);
        continue;
      }
      // bras de rappel arraché : hampe, masse rayée, lanterne rouge — étiré par la vitesse
      c.fillStyle = '#1e1832'; c.fillRect(x - 2, toit - 240, 4, 164); D.poly(c, [x - 7, toit - 80, x + 7, toit - 80, x + 5, toit - 36, x - 5, toit - 36]); c.fill();
      c.fillStyle = '#f2dc82'; for (let y = toit - 76; y < toit - 40; y += 12) { D.poly(c, [x - 6.4, y, x + 6.4, y + 4, x + 6, y + 9, x - 6, y + 5]); c.fill(); }
      c.fillStyle = '#ff6a70'; c.fillRect(x - 3, toit - 37, 6, 3);
      L.halo(x, toit - 36, 20, ROUGE, .9); L.rayon(x, toit - 58, x + 60 + flou * 2, toit - 58, 3, ROUGE, .4, false);
    }
    if (!RT.secret && RT.sx > C.x - 40 && RT.sx < C.x + lv + 40 && Missions.i === 0) {
      const y = RT.sy + Math.sin(t * 2.4) * 2.5, b = .5 + .5 * Math.sin(t * 3.1), x = RT.sx;
      L.halo(x, y, 20 + 6 * b, NACRE, .55 + .25 * b); L.rayon(x, y - 22 - 8 * b, x, y + 22 + 8 * b, 1.6, NACRE, .35, false);
      c.save(); c.translate(x, y);
      D.poly(c, [-6, -7.5, 5, -8, 7, 7, -5, 7.6]); c.fillStyle = '#e8e4f4'; c.fill(); D.poly(c, [-7.4, -5.6, 3, -6.4, 6, 8, -6, 8.6]); c.fillStyle = '#d9b06a'; c.fill();
      c.fillStyle = '#17132a'; c.fillRect(-4.4, -.6, 7, 1); c.fillRect(-4.2, 2, 5, 1); c.fillStyle = '#ff5a36'; c.fillRect(1.6, 4.4, 3, 2);
      c.restore();
      if (Math.abs(Joueur.x - x) < 150) D.texte(c, 'DOSSIER', x, y - 17, T_DOS);
    }
  }

  // ── écran du choix : deux gestes, et le temps d'hésitation qui s'affiche (ARIA le note) ──
  const T1 = { taille: 17, graisse: 700, esp: 4, couleur: '#f4f0ff' }, T2 = { taille: 11, graisse: 500, esp: 1.2, couleur: '#8ff3ff' }, TB = { taille: 13, graisse: 700, esp: 3, couleur: '#0a0720' },
    TS = { taille: 11, graisse: 600, esp: .6, couleur: 'rgba(10,7,32,.86)' }, TH = { taille: 11, graisse: 600, esp: 1.6, couleur: 'rgba(214,218,240,.85)' };
  function boutons(L) { const l = Math.min(230, L * .3), e = 26; return [L / 2 - e / 2 - l, 98, l, 70, L / 2 + e / 2, 98, l, 70]; }       // au-dessus des deux personnages : on voit qui l'on juge
  Ecrans.def('choix-m03', {
    pause: true, delaiTouche: .6,
    dessine(c, L, H, t) {
      const D = Dessin, a = Math.min(1, t * 2.5), B = boutons(L);
      c.save(); c.globalAlpha = a;
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(8,6,22,.9)'); g.addColorStop(.46, 'rgba(8,6,22,.62)'); g.addColorStop(.62, 'rgba(8,6,22,.12)'); g.addColorStop(.8, 'rgba(8,6,22,.3)'); g.addColorStop(1, 'rgba(8,6,22,.7)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
      D.texte(c, 'ELLE EST À TERRE', L / 2, 46, T1);
      D.texte(c, 'ARIA — « Je ne te dis pas quoi faire. Je compte seulement. »', L / 2, 72, T2);
      for (let k = 0; k < 2; k++) {
        const x = B[k * 4], y = B[k * 4 + 1], l = B[k * 4 + 2], h = B[k * 4 + 3], col = k ? '#ff5a36' : NACRE, p = .5 + .5 * Math.sin(t * 3 + k * 2);
        c.fillStyle = U.alpha(col, .16 + .08 * p); c.fillRect(x - 5, y - 5, l + 10, h + 10);
        D.poly(c, [x + 10, y, x + l, y, x + l, y + h - 10, x + l - 10, y + h, x, y + h, x, y + 10]); c.fillStyle = col; c.fill();
        D.poly(c, [x + 10, y, x + l, y, x + l, y + 6, x + 4, y + 6]); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
        D.texte(c, k ? 'ACHEVER' : 'ÉPARGNER', x + l / 2, y + 27, TB);
        D.texte(c, k ? 'La Sentinelle ne se relèvera pas.' : 'Baisser l\'arme. La laisser debout.', x + l / 2, y + 49, TS);
      }
      D.texte(c, 'HÉSITATION  ' + t.toFixed(1).replace('.', ',') + ' s', L / 2, 186, TH);
      c.restore();
    },
    touche(x, y, o) {
      const B = boutons(Ecran.L), s = Ecrans.sommet(), t = s ? s.t : 0;
      for (let k = 0; k < 2; k++) if (x >= B[k * 4] && x <= B[k * 4] + B[k * 4 + 2] && y >= B[k * 4 + 1] - 8 && y <= B[k * 4 + 1] + B[k * 4 + 3] + 30) {       // zone tactile généreuse sous le bouton (le pouce arrive d'en bas ; l'essai de campagne touche à y = 190)
           Ecrans.ferme(); decide(k ? 'achever' : 'epargner', t); return true; }
      return true;
    }
  });

  const M03 = {
    nom: 'Sous la verrière', lieu: LIEUX[0], decor: 'garenord', perso: 'solal', armes: ARMES, musique: 'toits',
    chaque, dessineMonde, etat: RT, debut() { RT.pret = false; RT.duel[0] = RT.duel[1] = RT.duel[2] = 0; RT.sup = 0; RT.hautB = null; RT.droiteB = 0; RT.gaucheB = 1e9; },
    etatEssai() { const b = boss(); return { duel: RT.duel.map(v => +v.toFixed(1)), total: +(RT.duel[0] + RT.duel[1] + RT.duel[2]).toFixed(1), superpose: +RT.sup.toFixed(2), haut: RT.hautB == null ? null : Math.round(RT.hautB), droite: Math.round(RT.droiteB), gauche: Math.round(RT.gaucheB), qui: [RT.gQui, RT.dQui], choix: RT.choix, sauve: Sauvegarde.d.choix || null, boss: b ? [b.etat, b.m.phase, Math.round(b.pv)] : null, pv: Math.round(Joueur.pv), morts: Joueur.stats.morts, pvPerdus: Math.round(Joueur.stats.pvPerdus) }; },
    degatsEnnemis: 1,                   // 1,15 → 1 à la passe d'intégration (robot « moyen » : 2 à 3 morts à 1,15) ; réglé au robot seulement (voir demandes/tour2-mission3.md) : jamais joué au doigt
    sequences: [
      // ══════ 1. LE HALL — la Brigade filtre les voyageurs ; puis la verrière cède ══════
      { id: 'hall', longueur: 2800, depart: 90, lieu: LIEUX[0],
        terrain: [
          { x: 0, l: 2800, style: 'dalle', deco: [['banc', 150], ['lampadaire', 260], ['tableau', 420, { texte: 'DÉPARTS' }], ['borne', 560], ['valises', 900], ['lampadaire', 1010], ['banc', 1420], ['borne', 1560], ['tableau', 1720, { texte: 'GRANDES LIGNES' }], ['lampadaire', 1880], ['banc', 2080], ['lampadaire', 2500], ['valises', 2640]] },
          { x: 640, l: 56, y: 266, style: 'chariot' },
          { x: 700, l: 130, y: 236, fine: true, style: 'kiosque' },
          { x: 1090, l: 230, y: 178, fine: true },                 // passerelle de service : le secret
          { x: 1000, l: 56, y: 266, style: 'chariot' },
          { x: 1060, l: 70, y: 232, fine: true },
          { x: 1500, l: 120, y: 236, fine: true, style: 'kiosque' }
        ],
        secrets: ['dossier-D2'],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Gare du Nord. Le relais est sous le quai 12. La Brigade filtre le hall. Respire.'),
          H({ x: 380 }, 'SOLAL', 'Ils ne cherchent pas un colis, cette fois.'),
          H({ x: 520 }, 'ARIA', 'Non. Ils cherchent une oreille. La tienne.'),
          O({ vague: 'accueil' }, 'Trois au tapis. Ils respirent. Je compte les deux.'),
          O({ x: 1100 }, 'Passerelle de service au-dessus de toi. Personne n\'y regarde jamais.'),
          O({ x: 1700 }, 'Ils referment le hall. Reste loin des bords.'),
          H({ vague: 'filtrage' }, 'ARIA', 'Le hall est vide. Trop. Lève la tête.')
        ],
        vagues: [
          { id: 'accueil', quand: { x: 300 }, densite: 4, reprise: true, ennemis: [{ type: TIREUR, x: 600 }, { type: MATRAQUEUR, x: 560, retard: .5 }, { type: TIREUR, x: 765, retard: .9 }, { type: BOURDON, cote: 'droite', y: 185, retard: 1.6 }, { type: MATRAQUEUR, cote: 'droite', retard: 2.4 }, { type: TIREUR, cote: 'droite', retard: 3.2 }] },
          { id: 'portiques', quand: { x: 960 }, densite: 4, reprise: true, ennemis: [{ type: BOUCLIER, x: 1330 }, { type: TIREUR, x: 1440, retard: .5 }, { type: BOURDON, cote: 'droite', y: 190, retard: 1.4 }, { type: TIREUR, x: 1560, retard: 2 }, { type: BOURDON, cote: 'droite', y: 170, retard: 2.6 }, { type: MATRAQUEUR, cote: 'gauche', retard: 3.4 }] },
          { id: 'filtrage', quand: { x: 1760 }, verrou: true, densite: 4, ennemis: [{ type: TIREUR, cote: 'droite' }, { type: MATRAQUEUR, cote: 'droite', retard: .8 }, { type: TIREUR, cote: 'gauche', retard: 2.2 }, { type: GUETTEUR, cote: 'droite', y: 170, retard: 3.6 },
            { type: BOUCLIER, cote: 'droite', retard: 5.4 }, { type: BOURDON, cote: 'gauche', y: 180, retard: 6.4 }, { type: TIREUR, cote: 'droite', retard: 8 }, { type: MATRAQUEUR, cote: 'gauche', retard: 9.6 }, { type: BOURDON, cote: 'droite', y: 170, retard: 10.6 }, { type: TIREUR, cote: 'gauche', retard: 12.4 }, { type: MATRAQUEUR, cote: 'droite', retard: 13.4 }] }
        ],
        butin: fer(fer(fer([{ type: 'soin', x: 2200, y: 270, valeur: 35, quand: { x: 1800 } }, { type: 'soin', x: 1660, y: 270, valeur: 25, quand: { x: 1300 } }], 250, 280, 4), 715, 216, 4, 3), 1110, 158, 6, 3),
        evenements: [
          { quand: { debut: true }, fait(M) { prepare(M); } },
          { quand: { x: 2260 }, fait() { Sons.musique('boss'); } }
        ],
        boss: { type: 'valcourt', quand: { x: 2290 }, x: 2560, nom: 'Capitaine Valcourt · la Sentinelle', options: { acte: 1 } }
      },
      // ══════ 2. LE QUAI 12 — monter sur le toit, le train part, la halle s'ouvre sur le ciel ══════
      { id: 'quai', longueur: 3600, depart: 60, lieu: LIEUX[1],
        terrain: [
          { x: 0, l: 570, style: 'quai', deco: [['lampadaire', 110], ['banc', 210], ['tableau', 330, { texte: 'VOIE 12 · LILLE' }]] },
          { x: 400, l: 56, y: 266, style: 'chariot' },
          { x: 456, l: 114, y: 234, fine: true, style: 'kiosque' },
          { x: 570, l: 560, y: TOIT, style: 'wagon', deco: [['clim', 150], ['clim', 420]] },
          { x: 1180, l: 560, y: TOIT, style: 'wagon', deco: [['clim', 110], ['panto', 300]] },
          { x: 1790, l: 560, y: TOIT, style: 'wagon', deco: [['clim', 200], ['clim', 430]] },
          { x: 2400, l: 560, y: TOIT, style: 'wagon', deco: [['clim', 90], ['panto', 470]] },
          { x: 3010, l: 590, y: TOIT, style: 'wagon', deco: [['clim', 240]] }
        ],
        dialogues: [
          H({ x: 60 }, 'ARIA', 'Quai 12. Le 6 h 12 pour Lille. Elle est sur le toit. Évidemment.'),
          O({ x: 600 }, 'Tu as déjà couru sur un train ?', 'ARIA'),
          H({ x: 760 }, 'SOLAL', 'Elle a rompu pour protéger les gens du hall. Toi, tu aurais continué.'),
          H({ x: 980 }, 'ARIA', 'J\'aurais calculé. Ce n\'est pas pareil. …Pas tout à fait.'),
          O({ vague: 'toit2' }, 'Propre. Encore deux voitures.'),
          H({ vague: 'toit3' }, 'ARIA', 'Dernière voiture. Elle t\'attend, la lance au pied. Respire.')
        ],
        vagues: [
          { id: 'quai', quand: { x: 90 }, densite: 4, ennemis: [{ type: TIREUR, x: 330 }, { type: MATRAQUEUR, x: 300, retard: .4 }, { type: TIREUR, x: 520, retard: .8 }, { type: BOURDON, cote: 'droite', y: 190, retard: 1.4 }, { type: BOURDON, cote: 'droite', y: 170, retard: 1.9 }] },
          { id: 'toit1', quand: { x: 600 }, densite: 4, reprise: true, ennemis: [{ type: TIREUR, x: 900 }, { type: BOUCLIER, x: 1040, retard: .3 }, { type: BOURDON, cote: 'droite', y: 80, retard: 1.2 }, { type: TIREUR, x: 1290, retard: 1.6 }, { type: MATRAQUEUR, x: 1120, retard: 2.2 }] },
          { id: 'depart', quand: { x: 1270 }, densite: 4, ennemis: [{ type: BOURDON, cote: 'droite', y: 84 }, { type: BOURDON, cote: 'droite', y: 100, retard: .7 }, { type: GUETTEUR, cote: 'gauche', y: 70, retard: 1.4 }, { type: BOURDON, cote: 'gauche', y: 90, retard: 2.4 }, { type: TIREUR, x: 1700, retard: 2.6 }] },
          { id: 'toit2', quand: { x: 1540 }, densite: 4, reprise: true, ennemis: [{ type: TIREUR, x: 1960 }, { type: GUETTEUR, cote: 'droite', y: 70, retard: .6 }, { type: MATRAQUEUR, x: 2100, retard: 1 }, { type: BOURDON, cote: 'droite', y: 90, retard: 2.2 }, { type: TIREUR, x: 2260, retard: 2.8 }] },
          { id: 'toit3', quand: { x: 2500 }, verrou: true, densite: 4, ennemis: [{ type: TIREUR, x: 2800 }, { type: BOURDON, cote: 'droite', y: 80, retard: .8 }, { type: MATRAQUEUR, x: 2880, retard: 1.6 }, { type: GUETTEUR, cote: 'gauche', y: 70, retard: 3 },
            { type: BOURDON, cote: 'droite', y: 96, retard: 4.6 }, { type: TIREUR, x: 2900, retard: 6 }, { type: BOURDON, cote: 'gauche', y: 84, retard: 7.4 }, { type: GUETTEUR, cote: 'droite', y: 64, retard: 9 }] }
        ],
        butin: fer(fer(fer(fer([{ type: 'soin', x: 3080, y: TOIT - 30, valeur: 45, quand: { x: 2700 } }], 150, 280, 4), 640, TOIT - 20, 5), 1250, TOIT - 20, 5, 3), 1860, TOIT - 20, 5, 3),
        evenements: [{ quand: { vague: 'toit3' }, fait() { Sons.musique('boss'); } }]
      },
      // ══════ 3. LE 6 h 12 — le duel sur le toit, caténaires, tunnels ; puis le choix ══════
      { id: 'train', longueur: 1500, depart: 70, lieu: LIEUX[2],
        terrain: [
          { x: 0, l: 1040, y: TOIT, style: 'wagon', deco: [['clim', 60], ['panto', 960]] },
          { x: 1090, l: 410, y: TOIT, style: 'loco' }
        ],
        dialogues: [H({ boss: true }, 'ARIA', 'Voiture 5, rien à signaler. Je vais le dire comme ça dans le rapport.')],
        vagues: [],
        butin: [{ type: 'soin', x: 200, y: TOIT - 30, valeur: 30, quand: { debut: true } }],
        evenements: [{ quand: { debut: true }, fait() { Sons.musique('boss'); } }],
        boss: { type: 'valcourt', quand: { x: 330 }, x: 640, nom: 'Capitaine Valcourt · la Sentinelle', options: { acte: 2 } }
      }
    ]
  };
  Missions.def('m03', M03);

  // ── le robot d'essai apprend les dangers propres à cette mission (caténaires, jet, nappe, murs de flammes, charge) ──
  addEventListener('load', () => {
    const maj0 = Robot.maj;
    Robot.maj = function (dt) {
      maj0.call(this, dt);
      if (!Missions.m || Missions.m.id !== 'm03') return;
      const E = Entrees, J = Joueur; if (!J.vivant || Ecrans.pause() || Missions.finie) return;
      // perché au bord d'un kiosque, un ennemi juste dessous : le robot du moteur s'arrête au bord ; on le fait descendre
      this.tBloq = !J.cible && Ennemis.vivants() > 0 && J.auSol && Math.abs(J.vx) < 8 ? (this.tBloq || 0) + dt : 0;
      if (this.tBloq > 1) { let en = null, dm = 1e9; for (const q of Ennemis.actifs) if (!q.mort && Math.abs(q.x - J.x) < dm) { dm = Math.abs(q.x - J.x); en = q; } this.dForce3 = en && en.x < J.x - 4 ? -1 : 1; this.tForce3 = .7; this.tBloq = 0; }
      if (this.tForce3 > 0) { this.tForce3 -= dt; E.mx = this.dForce3; }
      if (Robot.rate()) return;
      let saute = false, baisse = false;
      for (const k of RT.cat) if (k.on) { const d = k.x - J.x; if (d > -14 && d < G.vitesse * .2 + 24) baisse = true; }
      const e = boss();
      if (e) {
        const m = e.m, et = e.etat;
        if (!m.mode && (et === 'jet' || (et === 'vise' && e.tEtat > .5)) && (J.x - e.x) * e.face > 0) baisse = true;
        if (m.mode && (et === 'jet' || (et === 'vise' && e.tEtat > .58))) saute = true;
        if (et === 'charge' || (et === 'cvise' && e.tEtat > .5)) {
          const d = (J.x - e.x) * m.dir;
          if (d > -20 && d < 210) { if (J.esquives > 0 && J.etat === '' && d < 130 && et === 'charge') { E.mx = -m.dir; E.esquiveP = true; } else saute = true; }
        }
        if (et === 'bvise' && Math.abs(J.x - m.zx) < 110) E.mx = J.x >= m.zx ? 1 : -1;
      }
      for (const w of V.murs) if (w.on) { const d = (J.x - w.x) * w.dir; if (d > -26 && d < 120) saute = true; if (d > 0 && d < 260) E.mx = d < 150 ? -w.dir : 0; }       // on fait face au mur de flammes, on ne le fuit pas
      if (saute) { baisse = false; if (J.auSol) E.sautP = true; else if (J.vy > 60 && J.sautsAir > 0) E.sautP = true; E.saut = true; this.tenir = Math.max(this.tenir, .2); if (J.accroupi) E.my = 0; }
      if (baisse && !saute) { if (J.auSol) { E.mx = 0; E.my = 1; E.sautP = false; E.saut = false; this.tenir = 0; } else if (J.esquives > 0 && J.esqAir && J.etat === '') E.esquiveP = true; }
    };
  });
  if (U.params.debug) addEventListener('load', () => {       // journal des coups reçus, par cause (état de Valcourt, ou « autre »)
    const t0 = Joueur.touche, coups = RT.coups = {};
    Joueur.touche = function (d, dir, rouge, q) { const pv = this.pv + this.bouclier, r = t0.call(this, d, dir, rouge, q), perdu = pv - (this.pv + this.bouclier); if (perdu > 0) { const b = boss(), k = q ? 'tir' : b ? b.etat : 'autre'; coups[k] = Math.round((coups[k] || 0) + perdu); } return r; };
  });
  if (U.params.debug) addEventListener('load', () => { const e0 = Jeu.etat; Jeu.etat = function () { const o = e0.call(this), b = boss(); o.m3 = { sauve: Sauvegarde.d.choix || null, coups: RT.coups, haut: RT.haut == null ? null : Math.round(RT.haut), bx: Math.round((G.bouche - G.defile - Monde.cam.x) * Ecran.ZM), v: Math.round(G.vitesse), tunnel: +G.tunnel.toFixed(2), cat: RT.cat.filter(k => k.on).length, choix: RT.choix, boss: b ? [b.etat, b.m.phase, Math.round(b.pv)] : null }; return o; }; });
})();
