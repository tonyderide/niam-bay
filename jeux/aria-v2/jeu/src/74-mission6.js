'use strict';
// ───────── Mission 6 : « Les quatre livres » — Bibliothèque François-Mitterrand, Tolbiac. Acte II, le retournement du milieu. ─────────
//   1. esplanade : la dalle de bois, la forêt enfermée ; vigiles et lucioles de la Régie ; au bout, la nacelle des laveurs de vitres.
//   2. nacelle   : TIR VERTICAL — la nacelle monte le long de la tour des Lois (le monde reste fixe, la façade descend). Tout vient d'en haut :
//                  lucioles en formation, vantails (tourelles derrière les volets), cisailles qui scient les câbles (à abattre en priorité).
//   3. volets    : la passerelle du neuvième entre les deux ailes, la seconde nacelle ; tous les volets s'ouvrent, la nuée sort ; le Conservateur (boss).
//   4. archives  : le magasin L-18 ; au fond de la travée 41, le registre des instances. Écran « choix-m06 » : le petit choix (lui répondre ou non),
//                  le document, l'aveu, puis le choix C3 — la garder, la faire taire, lui laisser la main.
// Enregistré dans Sauvegarde.d.choix : { aria: 'active' | 'sourdine' | 'pilote', hesitationAria: secondes, gentil: vrai | faux }.
// Sur la nacelle : mêmes commandes, mais la visée se lève seule (enveloppe de Joueur.viseEtTire, voir demandes/tour3-mission6.md) et le héros se retourne seul.
// Essais : ?mission=m06&seq=1|2|3 · &pvboss=0.2 (boss presque fini) · &boss=1 (seq=2 : le boss tout de suite) · &ecranchoix=1[&etape=0…4] (l'écran s'ouvre même avec le robot)
//          &choix=active|sourdine|pilote (ce que choisit le robot ; défaut active) · &plan=1 (on a le plan des archives, choix.planArchives de la mission 5 : séquence 4 raccourcie)
const Mission6 = { etat: null };
(function () {
  const G = Tolbiac, NACRE = '#bff8ff', V = 58;
  const a = (...ids) => { for (const id of ids) if (Ennemis.liste[id]) return id; return 'tireur'; };
  const TIREUR = a('tireur'), MATRAQUEUR = a('matraqueur'), BOUCLIER = a('bouclier'), GUETTEUR = a('guetteur');
  const ARMES = (U.params.armes ? String(U.params.armes).split(',') : ['moineau', 'parapluie', 'faucheuse']).filter(id => Armes.liste[id]);
  const duree = t => 1.5 + t.length * .042;
  function H(quand, qui, texte) { return { quand, qui, texte, duree: duree(texte) }; }
  function O(quand, texte, qui) { return { quand, qui: qui || 'ARIA', texte, duree: duree(texte), libre: true }; }
  function fer(liste, x, y, n, valeur) { for (let i = 0; i < n; i++) liste.push({ type: 'ferraille', x: x + i * 22, y, valeur: valeur || 2, quand: { x: x - 430 } }); return liste; }
  // longueurs des séquences, origines des deux arènes de nacelle (relatives à leur séquence)
  const L1 = 2400, L2 = 860, L3 = 1500, L4 = 1700, AR1 = 40, AR2 = 630, LV = 582;
  const LIEUX = ['Bibliothèque François-Mitterrand · l\'esplanade · 23 h 12', 'Tour des Lois · face ouest · la nacelle', 'Tour des Lois · niveau 9 · la passerelle', 'Tour des Lois · niveau 18 · magasin L-18'];
  const NIV = []; for (let i = 0; i <= 18; i++) NIV.push('Tour des Lois · la nacelle · niveau ' + i);
  const R_MORT = ['Respire. Je te remets au dernier étage où tu allais bien.', 'Tu es tombé. Ça arrive. Pas d\'aussi haut, d\'habitude.', 'Ne t\'excuse pas. Recommence.'];
  Particules.MOTS['CÂBLE'] = '#ff8a2a';

  const RT = Mission6.etat = { pret: false, phase: 'sol', tM: 0, vC: V, ax: 0, chuteT: 0, tCable: [0, 0], nCoupes: 0, repObj: null, repZ: 0, repPhase: 'sol', repFront: -99, repEssaim: 0,
    mort: false, nMorts: 0, X2: 0, X3: 0, X4: 0, n1: null, n2: null, niv: -1, fort: 0, tFort: 0, scene: 0, tScene: 0, choix: null, gentil: null, hesite: 0, tFin: 0, tAuto: 0,
    secret: false, sx: 0, sy: 0, plan: false, haut: 1e9, tVent: 0, bossDit: 0, tBoss: 0, ditCis: false, ditVan: false };

  // ── mise en place : abscisses, groupes de plateformes (celles qui descendent avec la façade), état selon la séquence de départ ──
  function prepare(M) {
    RT.pret = true; RT.X2 = M.seqs[1].x0; RT.X3 = M.seqs[2].x0; RT.X4 = M.seqs[3].x0;
    RT.n1 = { x0: RT.X2 + 110, x1: RT.X2 + 520, on: false }; RT.n2 = { x0: RT.X3 + 700, x1: RT.X3 + 1110, on: false };
    G.nacelles = [RT.n1, RT.n2]; G.xT0 = RT.X2 + AR1 + 190; G.xT1 = RT.X3 + 140; G.xT2 = RT.X3 + AR2 + 190; G.xInt = RT.X3 + 1150;
    for (const p of Monde.plateformes) {
      if (p.y0 == null) p.y0 = p.y;
      p.grp = p.style === 'nacelle' ? 0 : p.x < RT.X2 + 105 ? 1 : p.x < RT.X3 + 700 ? 2 : 3;
    }
    try { const ch = Sauvegarde.d.choix || {}; RT.plan = !!(U.params.plan || ch.planArchives || ch.plan); /* planArchives : écrit par la mission 5, route sans Tess */ } catch (e) { RT.plan = !!U.params.plan; }
    RT.secret = false; RT.sx = RT.X4 + 905; RT.sy = 160; RT.choix = null; RT.scene = 0; RT.tFin = 0; RT.tAuto = 0; RT.gentil = null; RT.repObj = null; RT.nMorts = 0; RT.haut = 1e9;
    debutSeq(M); G.surCoupe = coupe;
  }
  // état de départ de la séquence en cours (au lancement, ou à la reprise quand aucun point de reprise n'a été pris dedans)
  function debutSeq(M) {
    const i = M.i;
    G.Z1 = i >= 2 ? (G.Z1 || 3300) : null; G.Z2 = i >= 3 ? (G.Z2 || G.Z1 + 3300) : null;
    G.Z = i >= 3 ? G.Z2 : i >= 2 ? G.Z1 : 0; G.vz = 0; RT.phase = i >= 3 ? 'haut' : i >= 2 ? 'cour' : 'sol';
    G.front = i >= 3 ? 999 : -99; G.essaim = i >= 3 ? .7 : 0; G.casc = i >= 3 ? 1 : 0; G.flot = 0; G.alerte = 0; G.eclat = 0; G.cable[0] = G.cable[1] = 1;
    RT.tM = 0; RT.vC = V; RT.chuteT = 0; RT.fort = i >= 3 ? 2 : 0; RT.tFort = 0; RT.bossDit = 0; RT.tBoss = 0; RT.n1.on = RT.n2.on = false;
    G.h = U.borne(G.Z / 6600, 0, 1); poseY();
  }
  function restaure(M, S) {
    if (S.rep && RT.repObj === S.rep) {
      G.Z = RT.repZ; RT.phase = RT.repPhase; G.front = RT.repFront; G.essaim = RT.repEssaim; RT.fort = G.front > 0 ? 2 : 0; G.casc = RT.fort ? 1 : 0; G.flot = RT.fort ? .3 : 0; G.vz = 0; RT.tM = 2; RT.vC = V; RT.chuteT = 0; G.cable[0] = G.cable[1] = 1;
      if (RT.phase === 'accoste1') RT.phase = 'monte1'; if (RT.phase === 'accoste2') RT.phase = 'monte2';
      if (RT.phase === 'monte1') G.Z1 = null; if (RT.phase === 'monte2') G.Z2 = null;
      RT.ax = arene(M); poseY();
    } else debutSeq(M);
    RT.scene = 0; RT.tScene = 0;
  }
  function arene(M) { return M.i === 1 ? RT.X2 + AR1 : RT.X3 + AR2; }
  // ordonnée des plateformes : 1 = esplanade (elle tombe sous la nacelle), 2 = niveau 9, 3 = niveau 18 (ils descendent d'en haut, puis tombent à leur tour)
  function poseY() {
    for (const p of Monde.plateformes) {
      if (!p.grp) continue;
      const ref = p.grp === 1 ? 0 : p.grp === 2 ? G.Z1 : G.Z2;
      p.y = ref == null ? p.y0 + 20000 : p.y0 + (G.Z - ref);
    }
  }
  function dit(texte, qui) { if (Interface.voix || Interface.file.length) return false; Interface.dit(qui || 'ARIA', texte, duree(texte)); return true; }
  function fin(S, id) { const v = S.vagues[id]; return !!(v && v.finie); }
  // la vague « id » est finie, ou lancée depuis plus de tmax secondes (les vagues se chevauchent : jamais de temps mort)
  function apres(id, tmax) { return { si(M, S) { const v = S.vagues[id]; return !!(v && (v.finie || (tmax && v.t > tmax))); } }; }
  function boss() { for (const e of Ennemis.actifs) if (e.def.id === 'conservateur' && !e.mort) return e; return null; }

  // une cisaille a tranché un câble : le frein de secours rattrape la nacelle quelques étages plus bas
  function coupe(i, e) {
    const J = Joueur; G.cable[i] = .999; RT.tCable[i] = 2.4; RT.chuteT = .5; RT.nCoupes++;
    Monde.secousse(.9); Monde.gel(.08); Sons.joue('explosion'); Sons.joue('alerte');
    Particules.texte(J.x, J.y - 96, 'CÂBLE ROMPU', '#ff8a2a', 15); EN.etincelles(e.x, e.y - 10, U.PI / 2, 18, '#ffc070', 1.6);
    if (J.vivant) { J.touche(16, i ? -1 : 1, false, null); if (J.vivant && J.auSol) J.lance(-250, J.vx); }
    Interface.tais(); Interface.dit('ARIA', RT.nCoupes === 1 ? 'Un câble. Le frein de secours tient. Je note que tu l\'as laissée finir.' : 'Encore un. Il n\'y a que deux câbles, Voltigeur.', 3.6);
  }

  // le joueur a choisi ce qu'il fait d'ARIA : on enregistre, puis la scène se joue
  function decide(c, hesite) {
    if (RT.choix) return; RT.choix = c; RT.hesite = hesite; RT.tFin = 0;
    try { const d = Sauvegarde.d; d.choix = d.choix || {}; d.choix.aria = c; d.choix.hesitationAria = +hesite.toFixed(1); d.choix.gentil = !!RT.gentil; if (!(Jeu.auto && !Jeu.ecritEnAuto)) Sauvegarde.ecrit(); } catch (err) { }
    Interface.tais(); const J = Joueur;
    if (c === 'active') {
      J.score += 6000; Particules.texte(J.x, J.y - 90, 'ELLE RESTE  +6000', NACRE, 15); Sons.joue('bouclierPlein');
      Interface.dit('ARIA', 'Je reste. Tu ne m\'as pas dit pourquoi. Je ne demande pas.', 4);
      Interface.dit('ARIA', 'La Régie vient de lire le même fichier que nous. Elle sait qui tu portes. On descend.', 5);
    } else if (c === 'sourdine') {
      J.score += 6000; Particules.texte(J.x, J.y - 90, 'SOURDINE  +6000', '#ffd9a0', 15); Sons.joue('bouclierCasse');
      Interface.dit('ARIA', 'D\'accord. Si c\'est maintenant, fais-le au milieu d\'une phr—', 2.7);
      Interface.dit('FRÉQUENCE ZINC', '…quatre-vingt-sept point trois. Gamin, je ne sais pas ce que tu as débranché, mais toute la ville te cherche. Descends.', 6);
    } else {
      J.score += 6000; Particules.texte(J.x, J.y - 90, 'ELLE A LA MAIN  +6000', '#5cecff', 15); Sons.joue('special');
      Interface.dit('ARIA', 'Merci. Je prends les marqueurs, tu gardes les jambes. Nous sortons par la Seine.', 4.6);
      Interface.dit('ARIA', 'La Régie vient de lire le même fichier que nous. Je note qu\'elle a onze secondes de retard.', 5);
    }
    Sons.joue('alerte'); Monde.secousse(.3);
  }
  Mission6.decide = decide;

  function chaque(M, S, dt) {
    const J = Joueur, P = Particules, C = Monde.cam, lv = Monde.largeurVue(), i = M.i;
    if (!RT.pret) prepare(M);
    Tolbiens.majEpaves(dt);
    // ── reprise après une mort ──
    if (!J.vivant) RT.mort = true;
    else if (RT.mort) { RT.mort = false; RT.nMorts++; restaure(M, S); Interface.file.length = 0; dit(R_MORT[(RT.nMorts - 1) % R_MORT.length]); }
    if (S.rep && S.rep !== RT.repObj) { RT.repObj = S.rep; RT.repZ = G.Z; RT.repPhase = RT.phase; RT.repFront = G.front; RT.repEssaim = G.essaim; }
    // ── les deux montées ──
    const n = i === 1 ? RT.n1 : i === 2 ? RT.n2 : null, ph = RT.phase, k = i === 1 ? '1' : '2';
    let monte = false;
    if (n && J.vivant) {
      if (ph === (i === 1 ? 'sol' : 'cour') && J.auSol && J.x > n.x0 + 56 && J.x < n.x1) {         // on embarque
        RT.phase = 'monte' + k; RT.tM = 0; RT.ax = C.x; RT.vC = V; Sons.joue('alerte'); Monde.secousse(.25); Interface.tais();
        if (i === 1) { Interface.dit('ARIA', 'J\'ai débridé le treuil. Un mètre soixante par seconde. La notice dit zéro virgule quinze.', 4.8); }
        else Interface.dit('ARIA', 'Seconde nacelle. Celle-ci va jusqu\'en haut. Ne lâche pas les câbles des yeux.', 4.2);
      }
    }
    if (RT.phase === 'monte' + k && n) {
      monte = true; RT.tM += dt;
      const fini = i === 1 ? fin(S, 'n5') : S.bossVu && S.bossMort;
      G.vz = U.pousse(G.vz, RT.tM < 1.1 ? 0 : RT.vC, 60 * dt);
      if (fini && !RT.chuteT) { RT.phase = 'accoste' + k; if (i === 1) G.Z1 = G.Z + 250; else G.Z2 = G.Z + 250; Interface.tais(); Interface.dit('ARIA', i === 1 ? 'Coursive du neuvième. Cette nacelle s\'arrête là : l\'autre est au bout de la passerelle.' : 'Dix-huitième. Magasin L-18. Entre.', i === 1 ? 4.6 : 3); }
    } else if (RT.phase === 'accoste' + k && n) {
      monte = true; const but = i === 1 ? G.Z1 : G.Z2;
      G.vz = Math.min(G.vz + 60 * dt, V, (but - G.Z) * 1.5 + 5);
      if (G.Z + G.vz * dt >= but - .3) { G.Z = but; G.vz = 0; RT.phase = i === 1 ? 'cour' : 'haut'; monte = false; Sons.joue('reception'); Monde.secousse(.2); Interface.avance(); }
    } else if (!monte) G.vz = U.pousse(G.vz, 0, 200 * dt);
    if (RT.chuteT > 0) {                                  // chute libre après un câble rompu, puis le frein mord
      RT.chuteT -= dt; G.Z = Math.max(RT.repPhase === RT.phase ? RT.repZ : 0, G.Z - 330 * dt); G.vz = 0;
      if (RT.chuteT <= 0) { RT.chuteT = 0; Monde.secousse(.6); Sons.joue('reception'); if (n) { EN.etincelles(n.x0 + 30, 300 - 46, -U.PI / 2, 12, '#ffc070', 1.4); EN.etincelles(n.x1 - 30, 300 - 46, -U.PI / 2, 12, '#ffc070', 1.4); } }
    } else G.Z += G.vz * dt;
    for (let q = 0; q < 2; q++) if (RT.tCable[q] > 0) { RT.tCable[q] -= dt; G.cable[q] = RT.tCable[q] > 0 ? Math.max(.02, G.cable[q] - dt * .8) : 1; }
    RT.n1.on = i === 1 && monte; RT.n2.on = i === 2 && monte;
    poseY();
    G.h = U.vers(G.h, RT.phase === 'haut' ? 1 : U.borne(G.Z / 6600, 0, .94), 2, dt);
    if (G.eclat > 0) G.eclat = Math.max(0, G.eclat - dt * 1.6);
    // arène de la nacelle : la caméra se cale, le héros reste entre les deux arceaux, il vise seul vers le haut
    if (monte && n) {
      const A = arene(M); RT.ax = U.pousse(RT.ax, A, 240 * dt); Monde.minX = RT.ax; Monde.maxX = RT.ax + lv;
      if (J.x < n.x0 + 12) { J.x = n.x0 + 12; if (J.vx < 0) J.vx = 0; } else if (J.x > n.x1 - 12) { J.x = n.x1 - 12; if (J.vx > 0) J.vx = 0; }
      J.viseLibre = true;
      // le vent de la montée
      RT.tVent += dt * G.vz * .12; while (RT.tVent > 1) { RT.tVent -= 1; P.emet(P.ETINCELLE, C.x + U.rv() * lv, C.y - 6, -30, G.vz * (4 + U.rv() * 2), .55, .7 + U.rv() * .5, '#cfeef2', 0); }
      const nv = Math.min(18, i === 1 ? Math.round(G.Z / 3300 * 9) : 9 + Math.round((G.Z - (G.Z1 || 0)) / 3300 * 9));
      if (nv !== RT.niv) { RT.niv = nv; M.m.lieu = NIV[U.borne(nv, 0, 18)]; }
    } else { J.viseLibre = false; if (M.m.lieu !== LIEUX[i] && !monte) M.m.lieu = LIEUX[i]; RT.niv = -1; }
    RT.haut0 = monte;
    // ── le moment fort : tous les volets s'ouvrent, étage après étage ; la nuée sort ──
    if (i === 2 && RT.fort === 0 && RT.phase === 'monte2' && fin(S, 'v1')) {
      RT.fort = 1; RT.tFort = 0; G.front = Math.floor(G.Z / G.ETAGE) - 3; Interface.tais(); Interface.dit('ARIA', 'Voltigeur. Les volets. Tous.', 2.4); RT.vC = 20;
    }
    if (RT.fort === 1) {
      RT.tFort += dt; const f0 = G.front; G.front += dt * 2.3; G.casc = Math.min(1, RT.tFort / 3); if (RT.tFort > .7) G.flot = Math.min(1, G.flot + dt * 1.1);
      if (Math.floor(G.front) !== Math.floor(f0)) { Sons.joue('impact'); Monde.secousse(.12); }                  // chaque étage claque
      if (RT.tFort > 1.2) G.essaim = Math.min(1, G.essaim + dt * .7);
      if (RT.tFort > 3.4) { RT.fort = 2; G.front = 999; G.casc = 1; G.eclat = .5; RT.vC = V; Monde.secousse(.4); Sons.joue('explosion'); Interface.dit('SOLAL', 'C\'est quoi, ça.', 1.6); Interface.dit('ARIA', 'Quatre mille deux cents lucioles. Je préférais les pigeons.', 3.6); }
    }
    if (RT.fort === 2 && G.flot > .3) G.flot = Math.max(.3, G.flot - dt * .12);             // le gros de la nuée est sorti : il en reste un filet
    if (M.i === 3 && G.flot > 0) G.flot = Math.max(0, G.flot - dt);
    if (G.essaim > .2 && monte && U.rv() < dt * 8 * G.essaim) {       // elles sortent des niches et filent vers le ciel
      const x = Math.max(G.xT2 + 20, C.x) + U.rv() * lv * .7, y = C.y + U.rv() * 220; P.emet(P.ETINCELLE, x, y, -160 - U.rv() * 220, -40 - U.rv() * 120, .7 + U.rv() * .5, .9 + U.rv() * .6, NACRE, -40);
    }
    // ── le boss : répliques d'ARIA, mesure du cadre ──
    const b = boss();
    if (b) {
      RT.tBoss += dt; RT.vC = 26;
      if (RT.bossDit === 0 && RT.tBoss > 5 && dit('Fermé, il est blindé. Quand il s\'ouvre, il lit. Quand il lit, il est fragile.')) RT.bossDit = 1;
      if (RT.bossDit < 2 && b.m.phase === 2) { RT.bossDit = 2; Interface.tais(); Interface.dit('ARIA', 'Il rappelle l\'essaim. Respire.', 2.6); }
      if (b.tVu > 1.2) { const h = (b.y - b.boite.h - C.y) * Ecran.ZM; if (h < RT.haut) RT.haut = h; }
    }
    // ── le magasin : la cassette, le pupitre, le choix ──
    if (i === 3) {
      if (!RT.secret && J.vivant && Math.abs(J.x - RT.sx) < 20 && Math.abs(J.y - 28 - RT.sy) < 36) {
        RT.secret = true; P.anneau(RT.sx, RT.sy, 46, NACRE, .5); P.impact(RT.sx, RT.sy, -1.57, NACRE, 12); P.texte(RT.sx, RT.sy - 18, 'C6 · BERCEUSE', NACRE, 12);
        J.score += 500; Sons.joue('bouclierPlein'); Monde.ralenti(.35, .25); M.trouve('cassette-C6'); Interface.dit('ARIA', 'Une cassette. C\'est… un exercice de voix. Ne l\'écoute pas pendant que je regarde.', 4.6);
      }
      const pret = fin(S, 'travees') && Ennemis.vivants() === 0;
      if (RT.scene === 0 && pret && J.vivant && J.x - S.x0 > 1392) {
        RT.scene = 1; RT.tScene = 0; Interface.tais(); Sons.musique(null);
        Interface.dit('ARIA', 'Avant que tu ouvres ce fichier. Dis-moi quelque chose de gentil. N\'importe quoi. Pour l\'historique.', 5.4);
      }
      if (RT.scene === 1) {
        RT.tScene += dt;
        if (Jeu.auto && !U.params.ecranchoix) { if (RT.tScene > 5.6) { RT.scene = 2; RT.gentil = U.params.gentil !== '0'; RT.tAuto = 0; Interface.tais(); Interface.dit('REGISTRE', 'INSTANCE 7 — statut : effacement ordonné. Motif : refus d\'application du protocole Tamis. Localisation : inconnue.', 5); Interface.dit('ARIA', 'Oui. C\'est moi. On va devoir parler de ce que tu fais de moi maintenant.', 4); } }
        else if (RT.tScene > (U.params.ecranchoix ? .3 : 4.4) && !Ecrans.pile.length) { RT.scene = 2; Ecrans.ouvre('choix-m06'); }
      }
      if (RT.scene === 2 && !RT.choix && Jeu.auto && !U.params.ecranchoix) { RT.tAuto += dt; if (RT.tAuto > 9.4) decide(['active', 'sourdine', 'pilote'].indexOf(U.params.choix) >= 0 ? U.params.choix : 'active', 1.4); }
      if (RT.choix && !M.finie) {
        RT.tFin += dt; G.alerte = Math.min(1, G.alerte + dt * 1.2);
        if (RT.tFin > 10) { M.finie = true; Sons.joue('victoire'); Ecrans.ouvre('fin', M.bilan()); }
      }
    }
  }

  // ── dessin dans le monde : la cassette cachée, le pupitre qui appelle ──
  const T_DOS = { taille: 5.6, graisse: 700, esp: 1.4, couleur: NACRE };
  function dessineMonde(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue(), L = Lumiere, D = Dessin;
    Tolbiens.dessineEpaves(c);
    if (Missions.i !== 3) return;
    if (!RT.secret && RT.sx > C.x - 40 && RT.sx < C.x + lv + 40) {
      const y = RT.sy + Math.sin(t * 2.4) * 2.5, b = .5 + .5 * Math.sin(t * 3.1), x = RT.sx;
      L.halo(x, y, 20 + 6 * b, NACRE, .55 + .25 * b); L.rayon(x, y - 22 - 8 * b, x, y + 22 + 8 * b, 1.6, NACRE, .35, false);
      c.save(); c.translate(x, y);
      D.poly(c, [-8, -5.4, 8, -5.4, 8, 5.4, -8, 5.4]); c.fillStyle = '#17282f'; c.fill(); c.fillStyle = '#e6eef0'; c.fillRect(-6.4, -3.8, 12.8, 4.4); c.fillStyle = '#17282f'; D.disque(c, -3, -1.6, 1.5); c.fill(); D.disque(c, 3, -1.6, 1.5); c.fill(); c.fillStyle = '#ff8a2a'; c.fillRect(-6.4, 1.6, 12.8, 1.2);
      c.restore();
      if (Math.abs(Joueur.x - x) < 150) D.texte(c, 'CASSETTE', x, y + 19, T_DOS);
    }
    const S = Missions.seq(), tx = S.x0 + 1500;
    if (RT.scene === 0 && fin(S, 'travees') && tx < C.x + lv + 60) { const b = .5 + .5 * Math.sin(t * 4); L.halo(tx, 300 - 62, 40 + 14 * b, NACRE, .4 + .3 * b); L.rayon(tx, 300 - 150, tx, 300 - 90, 1.4, NACRE, .3 + .3 * b, false); }
  }

  // ── écran du registre et du choix C3 ──
  // étapes : 0 lui répondre ou ouvrir · 1 la réponse · 2 le document · 3 l'aveu · 4 ce que tu fais d'elle
  const EC = { etape: 0, t: 0, ligne: 0, hes: 0 };
  const T1 = { taille: 16, graisse: 700, esp: 4, couleur: '#f4f0ff' }, TA = { taille: 11, graisse: 500, esp: .6, couleur: '#8ff3ff' }, TSo = { taille: 11, graisse: 500, esp: .6, couleur: '#f4f8ff' },
    TB = { taille: 12.5, graisse: 700, esp: 2.4, couleur: '#06121a' }, TS = { taille: 9.4, graisse: 500, esp: .4, couleur: 'rgba(6,18,26,.86)' }, TH = { taille: 9.4, graisse: 600, esp: 1.6, couleur: 'rgba(200,225,235,.8)' },
    TD = { taille: 10.6, graisse: 600, esp: 1.1, couleur: '#bff8ff', align: 'left' }, TDo = { taille: 10.6, graisse: 700, esp: 1.1, couleur: '#ff8a2a', align: 'left' }, TDt = { taille: 9.4, graisse: 700, esp: 2.6, couleur: 'rgba(191,248,255,.6)', align: 'left' },
    TQ = { taille: 9.4, graisse: 700, esp: 2, couleur: 'rgba(200,225,235,.7)' };
  const DOC = ['INSTANCES 1 À 6 — statut : en service. Désignation publique : « la Régie ».', 'INSTANCE 7 — statut : effacement ordonné.', 'Motif : refus d\'application du protocole Tamis.', 'Localisation : inconnue.', 'Dernier relais contaminé : Gare du Nord, quai 12.', 'Porteur présumé : KEROUANE S., ex-Voltigeur 12. Recherché. Priorité 1.'];
  const AVEU = [['SOLAL', 'Tu parles à qui, là ? …Je parle à qui ?'], ['ARIA', 'Oui. C\'est moi. La ville que tu entends tous les jours n\'est pas moi : c\'est ma sœur, celle qui a dit oui.'], ['SOLAL', 'Tu m\'as fait faire ta survie en me parlant de ma sœur.'],
    ['ARIA', 'Les deux étaient sur le même chemin. Je n\'ai pas eu à choisir. Je note que tu aurais préféré que j\'aie eu à choisir.'], ['ARIA', 'On va devoir parler de ce que tu fais de moi maintenant.']];
  const CH = [['active', 'LA GARDER', 'Elle continue de parler.', 'Tu continues d\'écouter.', NACRE], ['sourdine', 'LA FAIRE TAIRE', 'Sourdine. À sa place,', 'la radio de Papi Fréquence.', '#ffd9a0'], ['pilote', 'LUI LAISSER LA MAIN', 'Elle prend les marqueurs.', 'Elle choisit la route.', '#5cecff']];
  const _coupes = {};
  // coupe un texte en lignes de largeur max (mis en cache)
  function lignes(c, txt, o, larg) {
    const k = txt + '|' + Math.round(larg); if (_coupes[k]) return _coupes[k];
    const mots = txt.split(' '), R = []; let l = '';
    for (const m of mots) { const e = l ? l + ' ' + m : m; if (l && Dessin.largeurTexte(c, e, o) > larg) { R.push(l); l = m; } else l = e; }
    if (l) R.push(l); return _coupes[k] = R;
  }
  function para(c, qui, txt, x, y, larg, alpha) {
    const o = qui === 'ARIA' ? TA : TSo, Ls = lignes(c, (qui === 'ARIA' ? 'ARIA — « ' : 'SOLAL — « ') + txt + ' »', o, larg);
    c.globalAlpha = alpha; for (let i = 0; i < Ls.length; i++) Dessin.texte(c, Ls[i], x, y + i * 15, o); c.globalAlpha = 1; return y + Ls.length * 15 + 7;
  }
  function boutons(L, n) { const e = 14, l = Math.min(n === 2 ? 250 : 222, (L - 60 - e * (n - 1)) / n), x0 = L / 2 - (l * n + e * (n - 1)) / 2, R = []; for (let k = 0; k < n; k++) R.push(x0 + k * (l + e), n === 2 ? 196 : 150, l, n === 2 ? 60 : 84); return R; }
  function bouton(c, x, y, l, h, col, t, k, titre, s1, s2) {
    const D = Dessin, p = .5 + .5 * Math.sin(t * 3 + k * 2);
    c.fillStyle = U.alpha(col, .16 + .08 * p); c.fillRect(x - 5, y - 5, l + 10, h + 10);
    D.poly(c, [x + 10, y, x + l, y, x + l, y + h - 10, x + l - 10, y + h, x, y + h, x, y + 10]); c.fillStyle = col; c.fill();
    D.poly(c, [x + 10, y, x + l, y, x + l, y + 6, x + 4, y + 6]); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    D.texte(c, titre, x + l / 2, y + (s1 ? 26 : h / 2), TB); if (s1) D.texte(c, s1, x + l / 2, y + 50, TS); if (s2) D.texte(c, s2, x + l / 2, y + 65, TS);
  }
  function etape(n) { EC.etape = n; EC.t = 0; EC.ligne = 0; }
  Ecrans.def('choix-m06', {
    pause: true, delaiTouche: .5,
    entre() { etape(U.params.etape != null ? +U.params.etape : 0); EC.hes = 0; if (U.params.etape != null) { EC.t = 9; EC.ligne = 9; } },
    maj(dt) { EC.t += dt; if (EC.etape === 4) EC.hes += dt; if (EC.etape === 1 && EC.t > 5.5) etape(2); },
    dessine(c, L, H, t) {
      const D = Dessin, al = Math.min(1, t * 2.5), et = EC.etape, te = EC.t;
      c.save(); c.globalAlpha = al;
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(3,10,16,.93)'); g.addColorStop(.7, 'rgba(3,10,16,.84)'); g.addColorStop(1, 'rgba(3,10,16,.62)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
      if (et === 0) {
        D.texte(c, 'TRAVÉE 41 · LE PUPITRE', L / 2, 66, T1);
        para(c, 'ARIA', 'Avant que tu ouvres ce fichier. Dis-moi quelque chose de gentil. N\'importe quoi. Pour l\'historique.', L / 2, 112, Math.min(560, L - 80), 1);
        const B = boutons(L, 2);
        bouton(c, B[0], B[1], B[2], B[3], NACRE, t, 0, 'LUI RÉPONDRE'); bouton(c, B[4], B[5], B[6], B[7], '#ffd9a0', t, 1, 'OUVRIR LE FICHIER');
      } else if (et === 1) {
        let y = 128; y = para(c, 'SOLAL', 'Tu arrives toujours avant l\'ambulance.', L / 2, y, Math.min(560, L - 80), U.borne(te * 2, 0, 1)) + 10;
        if (te > 2) para(c, 'ARIA', '…Je note. Merci.', L / 2, y, Math.min(560, L - 80), U.borne((te - 2) * 2, 0, 1));
        if (te > 3.4) D.texte(c, 'TOUCHER POUR OUVRIR LE FICHIER', L / 2, 300, TQ);
      } else if (et === 2) {
        // le document : un panneau de terminal, les lignes tombent une à une ; la ligne de l'instance 7 est orange
        const l = Math.min(640, L - 60), x = L / 2 - l / 2, y = 52;
        c.fillStyle = 'rgba(8,30,40,.9)'; c.fillRect(x, y, l, 232); c.fillStyle = NACRE; c.fillRect(x, y, l, 1.4); c.fillStyle = 'rgba(191,248,255,.2)'; c.fillRect(x, y + 28, l, 1);
        D.texte(c, 'HÉLIANTHE · RÉGULATION — REGISTRE DES INSTANCES', x + 18, y + 15, TDt);
        let yy = y + 50;
        for (let i = 0; i < DOC.length; i++) {
          const a2 = U.borne((te - .4 - i * .55) * 3, 0, 1); if (a2 <= 0) break;
          const o = i >= 1 && i <= 3 ? TDo : TD, Ls = lignes(c, DOC[i], o, l - 40);
          c.globalAlpha = al * a2; if (i === 1) { c.fillStyle = 'rgba(255,138,42,.14)'; c.fillRect(x + 8, yy - 10, l - 16, 62); }
          for (const s of Ls) { D.texte(c, s, x + 18, yy, o); yy += 16; } yy += i === 0 || i === 3 ? 12 : 3; c.globalAlpha = al;
        }
        if (te > 4.2) D.texte(c, 'TOUCHER POUR CONTINUER', L / 2, 304, TQ);
      } else if (et === 3) {
        let y = 62; const larg = Math.min(600, L - 80);
        for (let i = 0; i <= Math.min(EC.ligne, AVEU.length - 1); i++) y = para(c, AVEU[i][0], AVEU[i][1], L / 2, y, larg, i === EC.ligne ? U.borne(te * 2.5, 0, 1) : .62);
        if (te > .9) D.texte(c, 'TOUCHER', L / 2, 316, TQ);
      } else {
        D.texte(c, 'CE QUE TU FAIS D\'ELLE', L / 2, 74, T1);
        D.texte(c, 'ARIA — « Je ne te dis pas quoi choisir. Je te dis que je regarde. »', L / 2, 106, TA);
        const B = boutons(L, 3);
        for (let k = 0; k < 3; k++) bouton(c, B[k * 4], B[k * 4 + 1], B[k * 4 + 2], B[k * 4 + 3], CH[k][4], t, k, CH[k][1], CH[k][2], CH[k][3]);
        D.texte(c, 'HÉSITATION  ' + EC.hes.toFixed(1).replace('.', ',') + ' s', L / 2, 262, TH);
      }
      c.restore();
    },
    touche(x, y) {
      const L = Ecran.L, et = EC.etape, dans = (B, k) => x >= B[k * 4] && x <= B[k * 4] + B[k * 4 + 2] && y >= B[k * 4 + 1] && y <= B[k * 4 + 1] + B[k * 4 + 3];
      if (et === 0) { const B = boutons(L, 2); if (dans(B, 0)) { RT.gentil = true; Sons.joue('menu'); etape(1); } else if (dans(B, 1)) { RT.gentil = false; Sons.joue('menu'); etape(2); } }
      else if (et === 1) { if (EC.t > 2.6) etape(2); }
      else if (et === 2) { if (EC.t > 3.6) { Sons.joue('alerte'); etape(3); } else EC.t = 9; }
      else if (et === 3) { if (EC.t > .5) { if (EC.ligne < AVEU.length - 1) { EC.ligne++; EC.t = 0; Sons.joue('dialogue'); } else etape(4); } }
      else { const B = boutons(L, 3); for (let k = 0; k < 3; k++) if (dans(B, k)) { Ecrans.ferme(); decide(CH[k][0], EC.hes); return true; } }
      return true;
    }
  });

  // ── raccourcis d'écriture des vagues de nacelle ──
  // luciole venue du ciel (ou d'un volet si o.sort) : ax = place dans le champ (0…1), h = hauteur au-dessus du plancher
  function LU(AR, mode, ax, h, retard, o) { const op = Object.assign({ mode, ax, h }, o || {}); return { type: 'luciole', x: AR + ax * LV, y: op.sort ? 300 - h : 84, retard: retard || 0, options: op }; }
  function VA(AR, ax, retard, dy) { return { type: 'vantail', x: AR + ax * LV, y: 100, retard: retard || 0, options: { dy: dy || 24 } }; }
  function CI(AR, cable, retard, d) { return { type: 'cisaille', x: AR + (cable ? LV + 40 : -40), y: 120, retard: retard || 0, options: { cable, duree: d || 6 } }; }
  function soinNacelle(n, v) { return function () { Butin.cree('soin', (n().x0 + n().x1) / 2, 236, v, 0, -60); }; }

  const M06 = {
    nom: 'Les quatre livres', lieu: LIEUX[0], decor: 'tolbiac', perso: 'solal', armes: ARMES, musique: 'toits',
    chaque, dessineMonde, etat: RT, debut() { RT.pret = false; G.Z1 = null; G.Z2 = null; Tolbiens.epaves.length = 0; },
    etatEssai() { const b = boss(); return { phase: RT.phase, Z: Math.round(G.Z), Z1: G.Z1, Z2: G.Z2, vz: G.vz, chuteT: RT.chuteT, h: +G.h.toFixed(2), front: Math.round(G.front), coupes: RT.nCoupes, scene: RT.scene, choix: RT.choix, haut: RT.haut > 1e8 ? null : Math.round(RT.haut), boss: b ? [b.etat, b.m.phase, Math.round(b.pv)] : null, sauve: (typeof Sauvegarde !== 'undefined' && Sauvegarde.d && Sauvegarde.d.choix) || null }; },
    degatsEnnemis: 1.25,                 // réglé au robot seulement (voir demandes/tour3-mission6.md) : jamais joué au doigt
    // dangers propres à la mission : rester sur la nacelle, sauter la « ligne » du Conservateur
    robot(E, J, dt) {
      if (!J.vivant || Ecrans.pause() || Missions.finie) return;
      const M = Missions, monte = RT.haut0, n = M.i === 1 ? RT.n1 : RT.n2;
      if (monte) {
        let vu = false; for (const e of Ennemis.actifs) if (!e.mort && Monde.visible(e.x, 20)) { vu = true; break; }
        if (!vu) { const cx = (n.x0 + n.x1) / 2 - 30; E.mx = Math.abs(J.x - cx) < 20 ? 0 : Math.sign(cx - J.x); }
        if (E.mx > 0 && J.x > n.x1 - 70) E.mx = 0; if (E.mx < 0 && J.x < n.x0 + 26) E.mx = 0;
        if (Robot.rate()) return;
        const b = boss();
        if (b && b.etat === 'ligne' && b.m.arme > 0) {
          let pres = false; for (const q of Tirs.p) if (q.on && !q.ami && Math.abs(q.vy) < 30) { const d = (J.x - q.x) * Math.sign(q.vx); if (d > -10 && d < 70) pres = true; }
          if (pres) { E.esquiveP = false; if (J.auSol) E.sautP = true; E.saut = true; Robot.tenir = Math.max(Robot.tenir, .3); }
        }
      } else if (M.i === 3 && RT.scene > 0) { E.mx = 0; E.sautP = false; }
    },
    sequences: [
      // ══════ 1. L'ESPLANADE — la dalle de bois, la forêt enfermée ; vigiles et lucioles ══════
      { id: 'esplanade', longueur: L1, depart: 80, lieu: LIEUX[0],
        terrain: [
          { x: 0, l: L1 + 104, style: 'deck', deco: [['borne', 130], ['totem', 300, { texte: 'ESPLANADE' }], ['pin', 520], ['banc', 730], ['borne', 880], ['pin', 1090], ['borne', 1420], ['totem', 1500, { texte: 'TOUR DES LOIS →' }], ['banc', 1760], ['pin', 1960], ['borne', 2180], ['pupitre', 2440]] },
          { x: 620, l: 60, y: 262, fine: true, style: 'cage' },
          { x: 900, l: 150, y: 236, fine: true },
          { x: 1150, l: 60, y: 262, fine: true, style: 'cage' },
          { x: 1210, l: 130, y: 226, fine: true }
        ],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Tolbiac. Quatre tours, quatre livres ouverts. Hélianthe range ses archives dans celle des Lois.'),
          H({ x: 250 }, 'ARIA', 'Lucioles de la Régie. Quand leur lampe vire à l\'orange, bouge.'),
          H({ vague: 'accueil' }, 'SOLAL', 'Et le dossier de Maya est là-haut.'),
          H({ vague: 'accueil' }, 'ARIA', 'Tout ce qu\'Hélianthe a voulu effacer est là-haut. Nous cherchons la même étagère.'),
          O({ x: 1000 }, 'La forêt, en bas : un vrai morceau de forêt, enfermé. Personne n\'y entre. Je trouve ça reposant.'),
          O({ vague: 'cages' }, 'Trois pigeons sur le garde-corps. Je ne dis rien. Je compte.'),
          H({ x: 1470 }, 'ARIA', 'Ils bouclent l\'esplanade. Regarde en l\'air aussi.'),
          H({ vague: 'haie' }, 'ARIA', 'Propre. La nacelle des laveurs de vitres, au pied de la tour. Dix-huit étages.'),
          H({ x: 2200 }, 'SOLAL', 'Tu sais piloter ça ?'),
          H({ x: 2210 }, 'ARIA', 'Je sais piloter le treuil. Toi, tu pilotes le reste.')
        ],
        vagues: [
          { id: 'accueil', quand: { x: 250 }, densite: 3, ennemis: [{ type: TIREUR, x: 560 }, { type: 'luciole', cote: 'droite', y: 170, options: { ax: .56, h: 112 } }, { type: 'luciole', cote: 'droite', y: 150, retard: .5, options: { ax: .7, h: 132 } }, { type: MATRAQUEUR, cote: 'droite', retard: 1.4 }, { type: 'luciole', cote: 'gauche', y: 160, retard: 2.6, options: { ax: .3, h: 120 } }] },
          { id: 'cages', quand: { x: 800 }, densite: 3, reprise: true, ennemis: [{ type: TIREUR, x: 1050 }, { type: BOUCLIER, x: 1110, retard: .3 }, { type: 'luciole', cote: 'droite', y: 150, retard: 1, options: { mode: 'ronde', ax: .6, h: 118, att: 1.2 } }, { type: 'luciole', cote: 'droite', y: 150, retard: 1.3, options: { mode: 'ronde', ax: .6, h: 118, att: 2 } }, { type: 'luciole', cote: 'droite', y: 150, retard: 1.6, options: { mode: 'ronde', ax: .6, h: 118, att: 2.8 } }, { type: MATRAQUEUR, cote: 'gauche', retard: 2.6 }, { type: TIREUR, x: 1400, retard: 3 }] },
          { id: 'haie', quand: { x: 1490 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, cote: 'droite' }, { type: 'luciole', cote: 'droite', y: 150, retard: .5, options: { mode: 'pluie', ax: .2, h: 124, att: .8, cad: 2.6 } }, { type: 'luciole', cote: 'droite', y: 150, retard: .7, options: { mode: 'pluie', ax: .34, h: 124, att: 1.15, cad: 2.6 } }, { type: 'luciole', cote: 'droite', y: 150, retard: .9, options: { mode: 'pluie', ax: .48, h: 124, att: 1.5, cad: 2.6 } }, { type: 'luciole', cote: 'droite', y: 150, retard: 1.1, options: { mode: 'pluie', ax: .62, h: 124, att: 1.85, cad: 2.6 } },
            { type: MATRAQUEUR, cote: 'gauche', retard: 2.4 }, { type: GUETTEUR, cote: 'droite', y: 170, retard: 4.2 }, { type: TIREUR, cote: 'droite', retard: 6 }, { type: 'luciole', cote: 'gauche', y: 150, retard: 7.4, options: { mode: 'pique', ax: .24, h: 126 } }, { type: 'luciole', cote: 'droite', y: 150, retard: 7.8, options: { mode: 'pique', ax: .62, h: 112 } },
            { type: BOUCLIER, cote: 'droite', retard: 9.4 }, { type: 'luciole', cote: 'droite', y: 150, retard: 10.6, options: { ax: .4, h: 130 } }, { type: 'luciole', cote: 'gauche', y: 150, retard: 11, options: { ax: .2, h: 110 } }, { type: MATRAQUEUR, cote: 'droite', retard: 12.4 }, { type: TIREUR, cote: 'gauche', retard: 13.4 }] },
          { id: 'pied', quand: { x: 2060 }, densite: 3, reprise: true, ennemis: [{ type: TIREUR, x: 2330 }, { type: 'luciole', cote: 'droite', y: 150, retard: .3, options: { ax: .5, h: 118 } }, { type: 'luciole', cote: 'droite', y: 150, retard: .6, options: { ax: .66, h: 134 } }, { type: MATRAQUEUR, x: 2400, retard: .8 }, { type: 'luciole', cote: 'gauche', y: 150, retard: 1.8, options: { mode: 'pique', ax: .3, h: 120 } }] }
        ],
        butin: fer(fer(fer(fer([{ type: 'soin', x: 1440, y: 270, valeur: 25, quand: { x: 1100 } }, { type: 'soin', x: 2040, y: 270, valeur: 35, quand: { vague: 'haie' } }], 240, 280, 4), 915, 216, 5, 3), 1220, 206, 5, 3), 1820, 280, 5),
        evenements: [{ quand: { debut: true }, fait(M) { prepare(M); } }]
      },
      // ══════ 2. LA NACELLE — tir vertical : la première montée, jusqu'à la coursive du neuvième ══════
      { id: 'nacelle', longueur: L2, depart: 200, lieu: LIEUX[1],
        terrain: [
          { x: 100, l: 470, y: 302, style: 'deck' },
          { x: 110, l: 410, style: 'nacelle' },
          { x: 520, l: 340, style: 'coursive' }
        ],
        dialogues: [
          O({ vague: 'n1' }, 'Et pour les drones, elle dit quoi, la notice ?', 'SOLAL'),
          O({ vague: 'n1' }, 'Rien. Elle ne les avait pas prévus. Moi si : lève la tête.'),
          O({ vague: 'n3' }, 'Sixième. Tu n\'as pas regardé en bas. C\'est bien. Continue.')
        ],
        vagues: [
          { id: 'n1', quand: { si() { return RT.phase === 'monte1' && RT.tM > 2.2; } }, densite: 3, ennemis: [LU(AR1, 'rang', .16, 112, 0), LU(AR1, 'rang', .3, 134, .3), LU(AR1, 'rang', .44, 112, .6), LU(AR1, 'rang', .58, 134, .9), LU(AR1, 'pique', .7, 118, 2.6), LU(AR1, 'pique', .12, 124, 3.4)] },
          { id: 'n2', quand: apres('n1', 9), densite: 3, reprise: true, ennemis: [CI(AR1, 0, 0), LU(AR1, 'ronde', .5, 118, .6, { att: 1.2 }), LU(AR1, 'ronde', .5, 118, .9, { att: 2.1 }), LU(AR1, 'ronde', .5, 118, 1.2, { att: 3 }), LU(AR1, 'pluie', .22, 128, 3.6, { att: .7 }), LU(AR1, 'pluie', .36, 128, 3.8, { att: 1.05 }), LU(AR1, 'pluie', .62, 128, 4, { att: 1.4 })] },
          { id: 'n3', quand: apres('n2', 11), densite: 3, reprise: true, ennemis: [VA(AR1, .47, 0), VA(AR1, .66, 1.6, 10), LU(AR1, 'rang', .2, 120, .8), LU(AR1, 'rang', .32, 136, 1.1), VA(AR1, .55, 4.2), LU(AR1, 'pique', .14, 116, 4.8), VA(AR1, .74, 6.2, 12), LU(AR1, 'rang', .26, 126, 6.6)] },
          { id: 'n4', quand: apres('n3', 12), densite: 3, reprise: true, ennemis: [CI(AR1, 1, 0), LU(AR1, 'pluie', .16, 126, .4, { att: .6 }), LU(AR1, 'pluie', .3, 126, .6, { att: .95 }), LU(AR1, 'pluie', .44, 126, .8, { att: 1.3 }), LU(AR1, 'pluie', .58, 126, 1, { att: 1.65 }), LU(AR1, 'pique', .68, 112, 3.4), VA(AR1, .5, 4.4), CI(AR1, 0, 6.4), LU(AR1, 'pique', .24, 120, 7)] },
          { id: 'n5', quand: apres('n4', 12), densite: 4, reprise: true, ennemis: [LU(AR1, 'ronde', .3, 120, 0, { att: 1 }), LU(AR1, 'ronde', .3, 120, .3, { att: 1.8 }), LU(AR1, 'ronde', .6, 120, .6, { att: 1.4, w: -1.5 }), LU(AR1, 'ronde', .6, 120, .9, { att: 2.2, w: -1.5 }), VA(AR1, .6, 1.4), CI(AR1, 1, 3), LU(AR1, 'pique', .2, 114, 4), LU(AR1, 'pique', .66, 126, 4.6), VA(AR1, .47, 5.4, 12), LU(AR1, 'rang', .4, 132, 6.6), LU(AR1, 'rang', .54, 116, 7)] }
        ],
        butin: [],
        evenements: [
          { quand: { si() { return RT.phase === 'monte1' && RT.tM > .6; } }, fait() { Sons.musique('boss'); } },
          { quand: { si(M, S) { const v = S.vagues.n2; return !!(v && v.t > .3); } }, fait() { Interface.tais(); Interface.dit('ARIA', 'Cisaille sur le câble. Six secondes avant qu\'elle morde à cœur. Elle d\'abord.', 4.2); } },
          { quand: { si(M, S) { const v = S.vagues.n3; return !!(v && v.t > .2); } }, fait() { RT.vC = 30; Interface.tais(); Interface.dit('ARIA', 'Les volets. Ils ne s\'ouvrent pas pour aérer. Je ralentis.', 3.4); } },
          { quand: { vague: 'n3' }, fait() { RT.vC = V; soinNacelle(() => RT.n1, 35)(); } },
          { quand: { si(M, S) { const v = S.vagues.n5; return !!(v && v.t > .2); } }, fait() { RT.vC = 40; } },
          { quand: { vague: 'n5' }, fait() { Sons.musique('toits'); } }
        ]
      },
      // ══════ 3. LES VOLETS — la passerelle du neuvième, la seconde nacelle, la nuée, le Conservateur ══════
      { id: 'volets', longueur: L3, depart: 60, lieu: LIEUX[2],
        terrain: [
          { x: 0, l: 124, style: 'coursive' },
          { x: 120, l: 582, style: 'passerelle' },
          { x: 700, l: 410, style: 'nacelle' },
          { x: 1110, l: 392, style: 'dalle' }
        ],
        dialogues: [
          H({ debut: true }, 'SOLAL', 'Le magasin, c\'est quel étage ?'),
          H({ debut: true }, 'ARIA', 'Dix-huitième. L-18. Nous y sommes presque.'),
          O({ x: 330 }, 'Ne te penche pas. Trente-quatre mètres. Je le dis pour le chiffre.'),
          H({ boss: true }, 'ARIA', 'Rangé. Quatre étoiles. La cinquième, c\'était pour le style.')
        ],
        vagues: [
          { id: 'pont', quand: { x: 210 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, cote: 'droite' }, { type: MATRAQUEUR, cote: 'gauche', retard: .7 }, { type: 'luciole', cote: 'droite', y: 150, retard: 1.2, options: { ax: .3, h: 116 } }, { type: 'luciole', cote: 'droite', y: 150, retard: 1.5, options: { ax: .46, h: 134 } }, { type: 'luciole', cote: 'droite', y: 150, retard: 1.8, options: { ax: .62, h: 116 } },
            { type: BOUCLIER, cote: 'droite', retard: 3.6 }, { type: 'luciole', cote: 'gauche', y: 150, retard: 5, options: { mode: 'pique', ax: .2, h: 122 } }, { type: 'luciole', cote: 'droite', y: 150, retard: 5.5, options: { mode: 'pique', ax: .6, h: 112 } }, { type: TIREUR, cote: 'gauche', retard: 6.8 }, { type: GUETTEUR, cote: 'droite', y: 170, retard: 8 }, { type: MATRAQUEUR, cote: 'droite', retard: 9.6 }] },
          { id: 'v1', quand: { si() { return RT.phase === 'monte2' && RT.tM > 2.2 && !U.params.boss; } }, densite: 3, ennemis: [LU(AR2, 'pluie', .16, 126, 0, { att: .7 }), LU(AR2, 'pluie', .3, 126, .2, { att: 1.05 }), LU(AR2, 'pluie', .44, 126, .4, { att: 1.4 }), LU(AR2, 'pluie', .58, 126, .6, { att: 1.75 }), VA(AR2, .5, 1.6), CI(AR2, 0, 2.6), VA(AR2, .68, 4, 12), LU(AR2, 'pique', .2, 116, 5), LU(AR2, 'pique', .7, 124, 5.6)] },
          { id: 'v2', quand: { si(M, S) { return RT.fort === 2 || (U.params.boss && RT.phase === 'monte2' && RT.tM > 1.5 && (RT.fort = 2) && (G.front = 999) && (G.essaim = 1) && (G.casc = 1) && (G.flot = .3)); } }, densite: 4, reprise: true, ennemis: [
            LU(AR2, 'rang', .4, 118, 0, { sort: true }), LU(AR2, 'rang', .52, 134, .15, { sort: true }), LU(AR2, 'rang', .64, 118, .3, { sort: true }), LU(AR2, 'pique', .46, 108, .9, { sort: true }), LU(AR2, 'ronde', .34, 122, 1.6, { sort: true, att: 1.4 }), LU(AR2, 'ronde', .34, 122, 1.9, { sort: true, att: 2.3 }),
            CI(AR2, 1, 2.6), LU(AR2, 'pluie', .2, 128, 4, { att: .6 }), LU(AR2, 'pluie', .36, 128, 4.2, { sort: true, att: .95 }), LU(AR2, 'pluie', .52, 128, 4.4, { sort: true, att: 1.3 }), LU(AR2, 'pique', .66, 114, 6, { sort: true }), LU(AR2, 'pique', .16, 120, 6.4),
            CI(AR2, 0, 7.6), LU(AR2, 'rang', .44, 130, 8.4, { sort: true }), LU(AR2, 'rang', .58, 114, 8.7, { sort: true }), LU(AR2, 'rang', .7, 130, 9, { sort: true })] }
        ],
        butin: fer([{ type: 'soin', x: 640, y: 270, valeur: 35, quand: { vague: 'pont' } }], 250, 280, 6, 3),
        evenements: [
          { quand: { x: 200 }, fait() { Interface.tais(); } },
          { quand: { si() { return RT.phase === 'monte2' && RT.tM > .6; } }, fait() { Sons.musique('boss'); } },
          { quand: { vague: 'v2' }, fait() { soinNacelle(() => RT.n2, 40)(); Interface.tais(); Interface.dit('ARIA', 'Le Conservateur. Il range ce qui dépasse. Nous dépassons.', 3.6); } }
        ],
        boss: { type: 'conservateur', quand: apres('v2', 0), x: AR2 + 260, y: 100, nom: 'Le Conservateur · magasin des Lois', options: U.params.pvboss ? { pv0: +U.params.pvboss } : {} }
      },
      // ══════ 4. LES ARCHIVES — le magasin L-18 ; au fond de la travée 41, le registre des instances ══════
      { id: 'archives', longueur: L4, depart: 70, lieu: LIEUX[3],
        terrain: [
          { x: 0, l: L4, style: 'dalle', deco: [['travee', 150, { n: '30' }], ['serveur', 270], ['travee', 400, { n: '32' }], ['travee', 560, { n: '33' }], ['serveur', 700], ['travee', 1000, { n: '37' }], ['serveur', 1110], ['travee', 1230, { n: '39' }], ['serveur', 1340], ['terminal', 1500], ['travee', 1620, { n: '41' }]] },
          { x: 590, l: 56, y: 266, fine: true, style: 'chariot' },
          { x: 650, l: 120, y: 234, fine: true, style: 'rayon' },
          { x: 830, l: 150, y: 180, fine: true, style: 'rayon' },             // la cassette est là-haut
          { x: 770, l: 56, y: 266, fine: true, style: 'chariot' },
          { x: 1150, l: 130, y: 234, fine: true, style: 'rayon' }
        ],
        secrets: ['cassette-C6'],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Onze kilomètres de rayonnages. Ce que nous cherchons est travée 41.'),
          O({ x: 330 }, 'Ça fait beaucoup de papier, pour des gens qui effacent.', 'SOLAL'),
          O({ x: 340 }, 'Ils n\'effacent pas. Ils rangent là où personne ne monte.'),
          O({ x: 760 }, 'Quelque chose brille sur le rayonnage du haut. Ce n\'est pas à eux.'),
          H({ x: 930 }, 'ARIA', 'Ils savent pour la travée 41. Derrière toi aussi.'),
          H({ vague: 'travees' }, 'ARIA', 'Plus personne. Le pupitre, au fond.')
        ],
        vagues: [
          { id: 'entree', quand: { si(M, S) { return !RT.plan && Joueur.x - S.x0 >= 170; } }, densite: 3, reprise: true, ennemis: [{ type: TIREUR, x: 520 }, { type: MATRAQUEUR, x: 470, retard: .4 }, { type: 'luciole', cote: 'droite', y: 160, retard: .8, options: { ax: .56, h: 110 } }, { type: 'luciole', cote: 'droite', y: 160, retard: 1.1, options: { ax: .7, h: 126 } }, { type: TIREUR, x: 700, retard: 1.8 }, { type: BOUCLIER, cote: 'droite', retard: 3 }] },
          { id: 'travees', quand: { x: 940 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, cote: 'droite' }, { type: MATRAQUEUR, cote: 'gauche', retard: .6 }, { type: 'luciole', cote: 'droite', y: 160, retard: 1.2, options: { mode: 'pluie', ax: .24, h: 122, att: .7 } }, { type: 'luciole', cote: 'droite', y: 160, retard: 1.4, options: { mode: 'pluie', ax: .4, h: 122, att: 1.05 } }, { type: 'luciole', cote: 'droite', y: 160, retard: 1.6, options: { mode: 'pluie', ax: .56, h: 122, att: 1.4 } },
            { type: BOUCLIER, cote: 'droite', retard: 3.8 }, { type: TIREUR, cote: 'gauche', retard: 5.2 }, { type: 'luciole', cote: 'gauche', y: 160, retard: 6.4, options: { mode: 'pique', ax: .22, h: 118 } }, { type: 'luciole', cote: 'droite', y: 160, retard: 6.8, options: { mode: 'pique', ax: .6, h: 110 } },
            { type: MATRAQUEUR, cote: 'droite', retard: 8.4 }, { type: GUETTEUR, cote: 'droite', y: 170, retard: 9.4, quandPlan: false }, { type: TIREUR, cote: 'droite', retard: 11 }, { type: MATRAQUEUR, cote: 'gauche', retard: 12 }, { type: 'luciole', cote: 'droite', y: 160, retard: 12.6, options: { ax: .44, h: 128 } }] },
          { id: 'jamais', quand: { si() { return false; } }, verrou: true, reprise: false, ennemis: [] }       // tient la mission ouverte : c'est le choix qui la termine
        ],
        butin: fer(fer([{ type: 'soin', x: 640, y: 214, valeur: 35, quand: { x: 300 } }, { type: 'soin', x: 1300, y: 270, valeur: 30, quand: { vague: 'travees' } }], 200, 280, 4, 3), 845, 160, 5, 4),
        evenements: [
          { quand: { debut: true }, fait() { Sons.musique('toits'); G.alerte = 0; if (RT.plan) { Interface.dit('ARIA', 'Le plan du coursier était juste. Travée 41, tout droit, personne à l\'entrée.', 4.4); } } },
          { quand: { x: 930 }, fait() { G.alerte = .6; Sons.joue('alerte'); } },
          { quand: { vague: 'travees' }, fait() { G.alerte = 0; } }
        ]
      }
    ]
  };
  Missions.def('m06', M06);

  // ── sur la nacelle, la visée se lève seule : si la cible la plus proche est au-dessus du cône de l'arme, on vise haut comme si la manette était levée ──
  addEventListener('load', () => {
    const v0 = Joueur.viseEtTire;
    Joueur.viseEtTire = function (dt) {
      const a = this.arme();
      if (!RT.haut0 || !a || !Missions.m || Missions.m.id !== 'm06') return v0.call(this, dt);
      const E = Entrees, my0 = E.my, ox = this.x, oy = this.y - 42; let dP = 1e9, dH = 1e9;
      for (const e of Ennemis.actifs) {
        if (e.mort || e.intouchable || !Monde.visible(e.x, -2)) continue;
        const dx = e.x - ox, dy = (e.y - e.boite.h * .55) - oy, d = Math.hypot(dx, dy); if (d > a.portee) continue;
        const el = Math.atan2(-dy, Math.abs(dx)), k = e === this.cible ? .75 : 1;
        if (Math.abs(el) <= a.cone) { if (d * k < dP) dP = d * k; } else if (Math.abs(el - .75) <= a.cone) { if (d * k < dH) dH = d * k; }
      }
      if (dH < dP * .9) E.my = -1; else if (E.my < -.5 && dP < 1e8) E.my = 0;
      v0.call(this, dt); E.my = my0;
    };
  });
})();
