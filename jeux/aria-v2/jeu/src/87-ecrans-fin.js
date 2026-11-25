'use strict';
// ───────── Fin de mission (note en étoiles commentée par ARIA, récompenses qui s'égrènent), pause, signal perdu (mort) ─────────
(function () {
  const I = IU, D = Dessin;
  const PRIME = { S: 400, A: 250, B: 150, C: 75, D: 0 }, ETOILES = { S: 5, A: 4, B: 3, C: 2, D: 1 };

  // note sur 1 000 (progression.md § 6.1). Sans décompte de secrets fourni par le moteur, la curiosité est neutralisée (note ramenée de 800 à 1 000).
  I.note = function (o) {
    const M = I.mission(o.mission) || { cible: 180 };
    const temps = Math.max(0, 250 - Math.max(0, Math.round(o.temps - M.cible)));
    const integ = Math.max(0, Math.round(300 - 2 * (o.pvPerdus || 0) - 60 * (o.morts || 0)));
    const style = Math.min(150, (o.comboMax || 0) * 3) + Math.min(100, 10 * (o.esquivesParfaites || 0));
    const sMax = o.secretsMax || 0, sec = Math.min(sMax, o.secrets || 0);
    const cur = sMax > 0 ? Math.round(sec / sMax * 200) : -1;
    const total = cur >= 0 ? temps + integ + style + cur : Math.round((temps + integ + style) * 1000 / 800);
    const lettre = total >= 900 ? 'S' : total >= 750 ? 'A' : total >= 550 ? 'B' : total >= 350 ? 'C' : 'D';
    return { temps, integ, style, cur, total, lettre, etoiles: ETOILES[lettre], prime: PRIME[lettre], cible: M.cible, sec, sMax };
  };

  // ══ FIN DE MISSION ══
  let N = null, tf = 0, avant = 0, nouveautes = [], record = false, etoilesVues = 0, DF = null, defisVus = 0;
  // tout ce qu'une partie peut ouvrir : [genre, nom, ouvert ?] — comparé avant et après l'enregistrement
  function ouvrables() {
    const R = [];
    for (const m of I.pretes()) if (m.n > 1) R.push(['MISSION DÉBLOQUÉE', m.titre, I.missionOuverte(m)]);
    if (Missions.liste.boucle) R.push(['MODE DÉBLOQUÉ', 'Boucle · sans fin', I.boucleOuverte()]);
    for (const a of I.forgees()) R.push(['ARME DÉBLOQUÉE', a.nom, I.armeOuverte(a)]);
    for (const q of I.JOUABLES[0].tenues) R.push(['TENUE DÉBLOQUÉE', q.nom, q.ouvert()]);
    return R;
  }
  I.ouvrables = ouvrables;
  function enregistre(o) {
    const S = Sauvegarde.d, M = I.mission(o.mission), deja = Sauvegarde.finie(o.mission);
    const av = ouvrables();
    avant = S.ferraille; nouveautes = [];
    const anc = S.missions[o.mission];
    record = !!anc && anc.finie && (N.etoiles > anc.etoiles || o.temps < anc.temps);
    DF = I.noteDefis(o.mission, o, typeof Joueur !== 'undefined' ? Joueur.stats : {});
    S.ferraille += (o.ferraille || 0) + N.prime + DF.prime;
    const m = S.missions[o.mission] || (S.missions[o.mission] = { finie: false, etoiles: 0, note: 'D', temps: 1e9, serie: 0 });
    m.finie = true; if (N.etoiles >= m.etoiles) { m.etoiles = N.etoiles; m.note = N.lettre; } m.temps = Math.min(m.temps, Math.round(o.temps)); m.serie = Math.max(m.serie || 0, o.comboMax || 0);
    S.stats.parties++; S.stats.morts += o.morts || 0; S.stats.elimines += o.elimines || 0; S.stats.esquivesParfaites += o.esquivesParfaites || 0; S.stats.secrets += o.secrets || 0;
    // les deux gestes : on garde la trace de CHAQUE choix fait face à Valcourt, d'une partie à l'autre (fragment F5 : épargner une fois, achever une autre)
    if (o.mission === 'm03' && S.choix && S.choix.valcourt) { const dj = IU.fragmentEu(IU.OBJETS.find(q => q.id === 'F5')); (S.vus || (S.vus = {}))[S.choix.valcourt] = true; if (!dj && IU.fragmentEu(IU.OBJETS.find(q => q.id === 'F5'))) nouveautes.push(['FRAGMENT GAGNÉ', 'Les deux gestes']); }
    const ap = ouvrables();
    for (let i = 0; i < ap.length; i++) if (ap[i][2] && !(av[i] && av[i][2])) nouveautes.push(ap[i]);
    // un fragment gagné par les trois défis d'une mission s'annonce avec les déblocages
    if (DF && DF.neufs.some(Boolean) && Sauvegarde.nDefis(o.mission) >= 3) { const fr = IU.OBJETS.find(q => IU.FRAGMENTS[q.id] && IU.FRAGMENTS[q.id].or === o.mission); if (fr) nouveautes.push(['FRAGMENT GAGNÉ', fr.nom]); }
    if (!(typeof Jeu !== 'undefined' && Jeu.auto && !Jeu.ecritEnAuto)) Sauvegarde.ecrit();
  }
  // nombre qui monte de 0 à v entre t0 et t0 + d
  const monte = (v, t0, d) => Math.round(v * I.e3(U.borne((tf - t0) / d, 0, 1)));

  I.ecran('fin', {
    pause: true,
    entre(o) { N = I.note(o); tf = 0; etoilesVues = 0; defisVus = 0; if (!o._fait) { o._fait = true; enregistre(o); } },
    maj(dt) {
      tf += dt;
      const n = N ? Math.min(N.etoiles, Math.max(0, Math.floor((tf - 2.1) / .24) + 1)) : 0;
      if (n > etoilesVues) { etoilesVues = n; Sons.joue('ferraille'); I.vibre(10); }
      // défis : chaque défi tenu claque à son tour
      if (DF) { let k = 0; for (let i = 0; i < 3; i++) if (DF.faits[i] && tf > 3 + i * .3) k++; if (k > defisVus) { defisVus = k; Sons.joue('gain'); I.vibre(14); } }
    },
    fond(c, L, H) { I.voile(c, L, H, Math.min(1, tf * 2.5)); I.lucioles(c, L, H, I.t, .35); },
    dessine(c, VL, H, t, o) {
      if (!N) return;
      const T = I.t, bx = (VL - 844) / 2, S = Sauvegarde.d, X = bx + 44, M = I.mission(o.mission);
      // ── à gauche : titre, étoiles, tampon, ARIA ──
      let a = I.app(tf, .1, .5);
      c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 24, 0);
      c.fillStyle = I.C.cyan; c.fillRect(X, 32, 2, 10);
      I.tx(c, 'MISSION ACCOMPLIE' + (M ? '  ·  ' + ('0' + M.n).slice(-2) : ''), X + 9, 37.5, { taille: 8, graisse: 700, esp: 3.4, align: 'left', couleur: I.C.cyan });
      I.tx(c, o.nom || (M && M.titre) || '', X - 1, 66, { taille: 30, graisse: 300, esp: .6, align: 'left', couleur: I.C.nacre });
      if (M) I.tx(c, M.lieu.toUpperCase(), X + 1, 88, { taille: 7, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' });
      { const ch = o.mission === 'm03' && S.choix && S.choix.valcourt; if (ch) I.tx(c, ch === 'epargnee' ? 'VALCOURT ÉPARGNÉE  ·  ARIA A COMPTÉ ' + String(S.choix.hesitation || 0).replace('.', ',') + ' S' : 'VALCOURT ACHEVÉE  ·  ARIA A COMPTÉ ' + String(S.choix.hesitation || 0).replace('.', ',') + ' S', X + 1, 101, { taille: 7, graisse: 700, esp: 2, align: 'left', couleur: ch === 'epargnee' ? I.C.cyan : '#ffb9a4' }); }
      { const v = S.vus || {}; if (o.mission === 'm03' && (v.epargnee || v.achevee) && !(v.epargnee && v.achevee)) I.tx(c, 'L\'AUTRE GESTE RESTE À VOIR  ·  UN FRAGMENT L\'ATTEND', X + 1, 112, { taille: 6.2, graisse: 700, esp: 1.6, align: 'left', couleur: I.B + '.5)' }); }
      c.restore();
      // étoiles : une par une, avec éclat
      for (let i = 0; i < 5; i++) {
        const t0 = 2.1 + i * .24, q = tf - t0, x = X + 20 + i * 44, y = 136, gagne = i < N.etoiles;
        I.etoile(c, x, y, 16, false);
        if (gagne && q > 0) {
          const p = Math.min(1, q / .22), s = 1 + (1 - I.e3(p)) * 1.3;
          c.save(); c.translate(x, y); c.scale(s, s); c.rotate((1 - p) * -.7); I.etoile(c, 0, 0, 16, true, N.etoiles >= 5 ? I.C.ambre : I.C.nacre); c.restore();
          if (q < .5) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - q / .5; c.strokeStyle = N.etoiles >= 5 ? I.C.ambre : I.C.cyan; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 16 + q * 46, 0, U.TAU); c.stroke(); const g = c.createRadialGradient(x, y, 0, x, y, 34); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - 34, y - 34, 68, 68); c.restore(); }
        }
      }
      // tampon : la lettre claque après la dernière étoile
      const tT = 2.1 + N.etoiles * .24 + .25, qT = tf - tT, col = N.lettre === 'S' ? I.C.ambre : N.lettre === 'D' ? '#ffb9a4' : I.C.nacre;
      if (qT > 0) {
        const p = Math.min(1, qT / .18), s = 1 + (1 - p) * 1.8, tx0 = X + 292, ty0 = 134;
        c.save(); c.translate(tx0, ty0); c.rotate(-.16); c.scale(s, s); c.globalAlpha = p;
        c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.arc(0, 0, 33, 0, U.TAU); c.stroke(); c.lineWidth = .8; c.beginPath(); c.arc(0, 0, 28.5, 0, U.TAU); c.stroke();
        I.tx(c, N.lettre, 0, 1.5, { taille: 40, graisse: 700, couleur: col });
        c.restore();
        if (qT < .45) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 - qT / .45; c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.arc(tx0, ty0, 33 + qT * 80, 0, U.TAU); c.stroke(); c.restore(); }
        c.globalAlpha = I.app(tf, tT + .15, .3);
        I.tx(c, monte(N.total, tT, .7) + ' / 1 000', X + 2, 172, { taille: 11, graisse: 500, esp: 1.6, align: 'left', couleur: I.C.nacre });
        if (record) I.tx(c, 'NOUVEAU RECORD', X + 100, 172, { taille: 7, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.ambre });
        c.globalAlpha = 1;
      }
      // ARIA commente la note
      const tA = tT + .55;
      if (tf > tA) I.bandeau(c, X - 4, 186, 348, I.REPLIQUES.etoiles[N.etoiles], tf - tA);
      // ── défis de la mission : trois objectifs, une médaille ──
      if (DF) {
        const Df = I.defis(o.mission), acquis = Sauvegarde.d.defis[o.mission] || [], nd = Sauvegarde.nDefis(o.mission), qD = I.app(tf, 2.8, .35);
        c.save(); c.globalAlpha = qD;
        I.tx(c, 'DÉFIS', X, 252, { taille: 7, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.ambre });
        for (let i = 0; i < 3; i++) {
          const y = 268 + i * 15.5, t0 = 3 + i * .3, q = tf - t0, fait = DF.faits[i] && q > 0, deja = acquis[i] && !DF.neufs[i];
          const s = fait && q < .2 ? 1 + (1 - q / .2) * 1.4 : 1;
          c.save(); c.translate(X + 5, y); c.scale(s, s); I.coche(c, 0, 0, 4.2, fait || deja, fait ? I.C.ambre : U.alpha(I.C.ambre, .5)); c.restore();
          I.tx(c, Df[i].nom, X + 17, y + .5, { taille: 10, graisse: fait ? 600 : 500, esp: .2, align: 'left', couleur: fait ? '#ffe9b0' : deja ? I.B + '.7)' : I.B + '.5)' });
          if (fait && DF.neufs[i]) I.tx(c, '+' + I.PRIME_DEFI + ' ◆', X + 232, y + .5, { taille: 9, graisse: 700, esp: .6, align: 'right', couleur: I.C.ambre });
          else I.tx(c, fait ? 'TENU' : deja ? 'DÉJÀ ACQUIS' : 'MANQUÉ', X + 232, y + .5, { taille: 6.2, graisse: 700, esp: 1.6, align: 'right', couleur: fait ? '#ffe9b0' : I.B + '.4)' });
        }
        const tM = 3 + 3 * .3, qM = tf - tM;
        if (qM > 0) {
          const p = Math.min(1, qM / .2), sc = 1 + (1 - I.e3(p)) * 1.2;
          c.save(); c.translate(X + 292, 285); c.scale(sc, sc); I.medaille(c, 0, 0, 15, nd); c.restore();
          I.tx(c, nd ? 'MÉDAILLE ' + I.NOMS_MEDAILLE[nd] : 'PAS DE MÉDAILLE', X + 292, 309, { taille: 6.2, graisse: 700, esp: 1.6, couleur: nd ? I.MEDAILLE[nd][0] : I.B + '.4)' });
        }
        c.restore();
      }

      // ── à droite : le détail qui s'égrène ──
      const px = bx + 432, pl = 390, py = 28, ph = 334;
      a = I.app(tf, .25, .45);
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 28, 0);
      I.panneau(c, px, py, pl, ph);
      const PX = px + 20, lw = pl - 40;
      I.tx(c, 'RAPPORT D\'INTERVENTION', PX, py + 18, { taille: 7.5, graisse: 700, esp: 2.8, align: 'left', couleur: I.C.cyan });
      const ligne = (i, nom, val, sous, pts, max) => {
        const t0 = .55 + i * .34, q = I.app(tf, t0, .3), y = py + 44 + i * 37;
        if (q <= 0) return;
        c.save(); c.globalAlpha = a * q; c.translate((1 - q) * 14, 0);
        I.tx(c, nom, PX, y, { taille: 7, graisse: 600, esp: 2.2, align: 'left', couleur: I.B + '.55)' });
        I.tx(c, val, PX + 92, y - .5, { taille: 14, graisse: 400, esp: .4, align: 'left', couleur: I.C.nacre });
        I.tx(c, sous, PX + 92, y + 14, { taille: 6.8, graisse: 600, esp: 1.4, align: 'left', couleur: I.B + '.5)' });
        if (pts >= 0) {
          I.tx(c, '+' + monte(pts, t0, .5), PX + lw, y - .5, { taille: 13, graisse: 600, esp: .4, align: 'right', couleur: pts >= max ? I.C.ambre : I.C.nacre });
          I.tx(c, '/ ' + max, PX + lw, y + 14, { taille: 6.8, graisse: 600, esp: 1, align: 'right', couleur: I.B + '.4)' });
          I.barre(c, PX, y + 23, lw, 1.6, pts / max * I.e3(U.borne((tf - t0) / .5, 0, 1)), pts >= max ? I.C.ambre : I.C.cyan, I.B + '.1)');
        } else { I.tx(c, '—', PX + lw, y - .5, { taille: 13, graisse: 600, align: 'right', couleur: I.B + '.4)' }); c.fillStyle = I.B + '.1)'; c.fillRect(PX, y + 23, lw, 1.6); }
        c.restore();
      };
      ligne(0, 'TEMPS', I.temps(o.temps), 'VISÉ ' + I.temps(N.cible), N.temps, 250);
      ligne(1, 'INTÉGRITÉ', Math.round(o.pvPerdus || 0) + ' PV perdus', (o.morts || 0) + (o.morts > 1 ? ' REPRISES' : ' REPRISE'), N.integ, 300);
      ligne(2, 'STYLE', 'Série ×' + (o.comboMax || 0), (o.esquivesParfaites || 0) + ' ESQUIVES PARFAITES  ·  ' + (o.elimines || 0) + ' ÉLIMINÉS', N.style, 250);
      ligne(3, 'CURIOSITÉ', N.sMax > 0 ? N.sec + ' / ' + N.sMax + ' secrets' : 'Aucun secret ici', N.sMax > 0 ? 'OBJETS ET SALLES CACHÉES' : 'NON COMPTÉE DANS LA NOTE', N.cur, 200);
      // récompenses
      const tR = 2.1, yr = py + 198, qR = I.app(tf, tR, .35);
      if (qR > 0) {
        c.globalAlpha = a * qR;
        c.fillStyle = I.B + '.14)'; c.fillRect(PX, yr - 8, lw, 1);
        I.tx(c, 'RÉCOMPENSES', PX, yr + 8, { taille: 7.5, graisse: 700, esp: 2.8, align: 'left', couleur: I.C.ambre });
        const gain = (i, nom, v) => { const q = I.app(tf, tR + .25 + i * .3, .3); if (q <= 0) return; c.globalAlpha = a * q; I.tx(c, nom, PX, yr + 30 + i * 17, { taille: 9.5, graisse: 500, esp: .3, align: 'left', couleur: '#e8eeff' }); I.tx(c, '+ ' + monte(v, tR + .25 + i * .3, .5), PX + 214, yr + 30 + i * 17, { taille: 10.5, graisse: 600, esp: .6, align: 'right', couleur: '#ffe9b0' }); };
        gain(0, 'Ferraille ramassée', o.ferraille || 0);
        gain(1, 'Prime de note ' + N.lettre, N.prime);
        if (DF && DF.prime) gain(2, 'Défis accomplis', DF.prime);
        // total : le compteur tourne, les losanges tombent dedans
        const tC = tR + 1, qC = I.app(tf, tC, .3);
        if (qC > 0) {
          c.globalAlpha = a * qC;
          const tot = avant + monte((o.ferraille || 0) + N.prime + (DF ? DF.prime : 0), tC, 1.1), xx = PX + lw;
          I.ferraille(c, xx, yr + 40, tot, 22);
          if (tf < tC + 1.1) for (let i = 0; i < 6; i++) { const u = ((tf - tC) * 1.6 + i / 6) % 1, x = xx - 60 - (1 - u) * 80 + Math.sin(i * 2.1) * 10, y = yr + 40 - Math.sin(u * U.PI) * 26; c.globalAlpha = a * qC * (1 - u * .3); D.poly(c, [x, y - 4, x + 3, y, x, y + 4, x - 3, y]); c.fillStyle = I.C.ambre; c.fill(); }
        }
        // nouveautés
        // deux lignes au plus dans le panneau (la troisième en sortait) ; le reste est annoncé d'un mot sur la seconde
        const nNv = Math.min(2, nouveautes.length), resteNv = nouveautes.length - nNv;
        for (let i = 0; i < nNv; i++) {
          const q = I.app(tf, tR + 1.5 + i * .3, .35); if (q <= 0) continue;
          const dern = i === nNv - 1 && resteNv > 0, nv = dern ? [nouveautes[i][0], nouveautes[i][1] + '   + ' + resteNv + (resteNv > 1 ? ' AUTRES' : ' AUTRE')] : nouveautes[i], y = yr + 91 + i * 20;
          c.globalAlpha = a * q; c.save(); c.translate((1 - q) * 20, 0);
          I.chemin(c, PX, y - 8, lw, 17, 4); c.fillStyle = 'rgba(92,236,255,.1)'; c.fill(); c.lineWidth = 1; c.strokeStyle = U.alpha(I.C.cyan, .45); c.stroke();
          I.tx(c, nv[0], PX + 8, y + .5, { taille: 6.8, graisse: 700, esp: 2, align: 'left', couleur: I.C.cyan });
          I.tx(c, nv[1], PX + lw - 8, y + .5, { taille: 9.5, graisse: 600, esp: .4, align: 'right', couleur: I.C.nacre });
          c.restore();
        }
      }
      c.restore();
      // ── actions ──
      const tB = 4.3;
      if (tf < tB) {
        I.zone(0, 0, VL, 390, () => { tf = Math.max(tf, 9); }); I.defaut = () => { tf = Math.max(tf, 9); };
        c.globalAlpha = .4 + .3 * Math.sin(T * 4); I.tx(c, 'TOUCHER POUR PASSER', X + 2, 338, { taille: 6.8, graisse: 600, esp: 2.6, align: 'left', couleur: I.B + '.8)' }); c.globalAlpha = 1;
      } else {
        const q = I.app(tf, tB, .35), suiv = M && !M.boucle ? I.suivantePrete(M) : null, reste = 3 - Sauvegarde.nDefis(o.mission);
        c.save(); c.globalAlpha = q; c.translate(0, (1 - q) * 12);
        const acteF = M ? I.fermeActe(M) : 0;      // la mission qui ferme un acte ouvre l'écran de fin d'acte avant la suite
        if (acteF) I.bouton(c, X - 4, 318, 170, 44, 'FIN DE L\'ACTE ' + I.ACTES_INFO[acteF].chiffre, { primaire: true, taille: 12, sous: I.ACTES_INFO[acteF].nom }, () => I.va('acte', { acte: acteF }));
        else if (suiv) I.bouton(c, X - 4, 318, 170, 44, 'MISSION SUIVANTE', { primaire: true, taille: 11.5, sous: suiv.titre.toUpperCase() }, () => I.lanceMission(suiv.id));
        else I.bouton(c, X - 4, 318, 170, 44, 'CONTINUER', { primaire: true, taille: 13, sous: 'CARTE DES MISSIONS' }, () => I.va('carte'));
        I.bouton(c, X + 174, 318, 84, 44, 'REJOUER', { taille: 9, sous: reste > 0 ? reste + ' DÉFI' + (reste > 1 ? 'S' : '') : 'OR' }, () => I.lanceMission(o.mission));
        I.bouton(c, X + 266, 318, 84, 44, 'ATELIER', { taille: 9, sous: I.nb(S.ferraille) + ' ◆' }, () => I.va('atelier'));
        c.restore();
      }
    }
  });

  // ══ PAUSE ══
  let rep = 0;
  I.ecran('pause', {
    pause: true,
    entre() { rep = (rep + 1) % I.REPLIQUES.pause.length; },
    fond(c, L, H, t) { I.voile(c, L, H, Math.min(1, t * 5)); },
    dessine(c, VL, H, t) {
      const bx = (VL - 844) / 2, X = bx + 64, J = Joueur, M = Missions.m, Mi = M && I.mission(M.id);
      let a = I.app(t, 0, .3);
      c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 20, 0);
      c.fillStyle = I.C.nacre; c.fillRect(X, 58, 4, 30); c.fillRect(X + 11, 58, 4, 30);
      I.tx(c, 'PAUSE', X + 38, 74, { taille: 34, graisse: 200, esp: 12, align: 'left', couleur: I.C.nacre });
      if (M) I.tx(c, ((Mi ? ('0' + Mi.n).slice(-2) + '  ·  ' : '') + (M.nom || '') + '  ·  SÉQUENCE ' + (Missions.i + 1) + ' / ' + Missions.seqs.length).toUpperCase(), X + 1, 108, { taille: 7.2, graisse: 600, esp: 2.4, align: 'left', couleur: I.C.cyan });
      c.restore();
      const B = [['REPRENDRE', null, () => Ecrans.ferme(), true], ['RECOMMENCER', 'LA MISSION DEPUIS LE DÉBUT', () => M && I.lanceMission(M.id)], ['OPTIONS', null, () => I.va('options', {}, true)], ['QUITTER', 'RETOUR AU MENU', () => I.va('titre', { menu: true })]];
      let y = 132;
      for (let i = 0; i < B.length; i++) {
        const b = B[i], h = b[3] ? 46 : 38; a = I.app(t, .05 + i * .05, .3);
        c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 22, 0);
        I.bouton(c, X, y, 250, h, b[0], { primaire: !!b[3], taille: b[3] ? 13 : 10.5, sous: b[1] }, b[2]);
        c.restore(); y += h + 9;
      }
      // à droite : où on en est
      const px = bx + 442, pl = 340, py = 58;
      a = I.app(t, .12, .35);
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 24, 0);
      I.panneau(c, px, py, pl, 188);
      I.tx(c, 'EN COURS', px + 20, py + 19, { taille: 7.5, graisse: 700, esp: 2.8, align: 'left', couleur: I.C.cyan });
      const cas = (i, nom, v, col) => { const x = px + 20 + (i % 2) * 156, yy = py + 48 + (i / 2 | 0) * 46; I.tx(c, nom, x, yy, { taille: 6.8, graisse: 600, esp: 2.2, align: 'left', couleur: I.B + '.5)' }); I.tx(c, v, x - 1, yy + 19, { taille: 19, graisse: 300, esp: .6, align: 'left', couleur: col || I.C.nacre }); };
      cas(0, 'TEMPS', I.temps(Missions.t)); cas(1, 'SCORE', I.nb(J.score));
      cas(2, 'SÉRIE MAX', '×' + (J.stats.comboMax || 0)); cas(3, 'ÉLIMINÉS', '' + (J.stats.elimines || 0));
      cas(4, 'FERRAILLE', '+ ' + J.ferraille, '#ffe9b0'); cas(5, 'REPRISES', '' + (J.stats.morts || 0), J.stats.morts ? '#ffb9a4' : null);
      c.restore();
      if (t > .35) I.bandeau(c, px, py + 198, pl, I.REPLIQUES.pause[rep], t - .35);
      // les défis de la mission en cours : ce qu'il reste à prouver
      if (M && (Mi || M.sansFin)) {
        const Df = I.defis(M.id), fait = Sauvegarde.d.defis[M.id] || [], q = I.app(t, .3, .35);
        c.save(); c.globalAlpha = q;
        I.tx(c, 'DÉFIS', px + 4, py + 268, { taille: 7, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.ambre });
        for (let i = 0; i < 3; i++) {
          const y = py + 284 + i * 15;
          I.coche(c, px + 9, y, 4, !!fait[i]);
          I.tx(c, Df[i].nom, px + 21, y + .5, { taille: 9.5, graisse: 500, esp: .2, align: 'left', couleur: fait[i] ? '#ffe9b0' : I.C.nacre });
          I.tx(c, fait[i] ? 'ACQUIS' : Df[i].sous.toUpperCase(), px + pl - 44, y + .5, { taille: 6.2, graisse: 600, esp: 1.3, align: 'right', couleur: I.B + '.45)' });
        }
        I.medaille(c, px + pl - 18, py + 300, 11, Sauvegarde.nDefis(M.id));
        c.restore();
      }
    }
  });

  // ══ SIGNAL PERDU ══
  let iMort = 0, tm = 0, BK = null;
  const DELAI = 2.6;
  // fin d'une Boucle : on encaisse la ferraille, on note record et défis (une seule fois par partie)
  const MOTS_BOUCLE = ['Une vague. C\'est un début. Tout est un début, ici.', 'Tu reviendras. C\'est le principe.', 'Pas mal. La boucle, elle, n\'a pas transpiré.', 'Je note. Je note toujours. Celle-là, je la garde.', 'Quinze vagues. Je n\'avais pas prévu de case pour ça.'];
  function finBoucle() {
    const S = Sauvegarde.d, o = I.Boucle.bilan(), av = I.ouvrables();
    const prime = o.tenues * 12, D2 = I.noteDefis('boucle', o), rec = o.vague > (S.boucle.vague || 0);
    const avantF = S.ferraille; S.ferraille += (o.ferraille || 0) + prime + D2.prime;
    S.boucle.vague = Math.max(S.boucle.vague || 0, o.vague); S.boucle.score = Math.max(S.boucle.score || 0, o.score || 0); S.boucle.parties = (S.boucle.parties || 0) + 1;
    S.stats.parties++; S.stats.elimines += o.elimines || 0; S.stats.esquivesParfaites += o.esquivesParfaites || 0;
    const ap = I.ouvrables(), nv = []; for (let i = 0; i < ap.length; i++) if (ap[i][2] && !(av[i] && av[i][2])) nv.push(ap[i]);
    if (!(typeof Jeu !== 'undefined' && Jeu.auto && !Jeu.ecritEnAuto)) Sauvegarde.ecrit();
    return { o, prime, D: D2, rec, avantF, nv };
  }
  function dessineBoucle(c, VL, t) {
    const T = I.t, bx = (VL - 844) / 2, X = bx + 60, S = Sauvegarde.d, o = BK.o;
    let a = I.app(t, 0, .35);
    c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 22, 0);
    c.fillStyle = I.C.ambre; c.fillRect(X, 40, 2, 10);
    I.tx(c, 'BOUCLE ROMPUE', X + 9, 45.5, { taille: 8, graisse: 700, esp: 3.4, align: 'left', couleur: I.C.ambre });
    I.tx(c, 'VAGUE', X, 76, { taille: 13, graisse: 300, esp: 8, align: 'left', couleur: I.B + '.7)' });
    const sc = 1 + Math.max(0, .25 - t) * 2;
    c.save(); c.translate(X - 3, 126); c.scale(sc, sc); I.tx(c, ('0' + o.vague).slice(-2), 0, 0, { taille: 84, graisse: 200, esp: 2, align: 'left', couleur: I.C.nacre }); c.restore();
    if (BK.rec) { const u = .7 + .3 * Math.sin(T * 6); c.globalAlpha = a * u; I.tx(c, 'NOUVEAU RECORD', X + 122, 108, { taille: 8.5, graisse: 700, esp: 2.6, align: 'left', couleur: I.C.ambre }); c.globalAlpha = a; }
    else I.tx(c, 'RECORD · VAGUE ' + S.boucle.vague, X + 122, 108, { taille: 7.5, graisse: 600, esp: 2.2, align: 'left', couleur: I.B + '.5)' });
    I.tx(c, o.tenues + (o.tenues > 1 ? ' VAGUES TENUES' : ' VAGUE TENUE') + '  ·  ' + I.temps(o.temps), X + 122, 124, { taille: 7.5, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.7)' });
    c.restore();
    if (t > .5) I.bandeau(c, X - 4, 182, 330, MOTS_BOUCLE[o.vague >= 15 ? 4 : o.vague >= 10 ? 3 : o.vague >= 5 ? 2 : o.vague >= 2 ? 1 : 0], t - .5);
    // à droite : chiffres, défis, ferraille
    const px = bx + 432, pl = 372, py = 36, ph = 262, PX = px + 20, lw = pl - 40;
    a = I.app(t, .15, .4);
    c.save(); c.globalAlpha = a; c.translate((1 - a) * 26, 0);
    I.panneau(c, px, py, pl, ph, { accent: I.C.ambre });
    const cas = (i, nom, v) => { const x = PX + i * (lw / 4); I.tx(c, nom, x, py + 20, { taille: 6.8, graisse: 600, esp: 2, align: 'left', couleur: I.B + '.5)' }); I.tx(c, v, x - 1, py + 40, { taille: 17, graisse: 300, esp: .4, align: 'left', couleur: I.C.nacre }); };
    cas(0, 'SCORE', I.nb(o.score || 0)); cas(1, 'ÉLIMINÉS', '' + (o.elimines || 0)); cas(2, 'SÉRIE MAX', '×' + (o.comboMax || 0)); cas(3, 'PARFAITES', '' + (o.esquivesParfaites || 0));
    c.fillStyle = I.B + '.12)'; c.fillRect(PX, py + 58, lw, 1);
    const Df = I.defis('boucle'), acquis = S.defis.boucle || [], nd = Sauvegarde.nDefis('boucle');
    I.tx(c, 'DÉFIS', PX, py + 73, { taille: 7, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.ambre });
    for (let i = 0; i < 3; i++) {
      const y = py + 91 + i * 17, q = t - (.8 + i * .25), fait = BK.D.faits[i] && q > 0, deja = acquis[i] && !BK.D.neufs[i];
      I.coche(c, PX + 5, y, 4.4, fait || deja, fait ? I.C.ambre : U.alpha(I.C.ambre, .5));
      I.tx(c, Df[i].nom, PX + 17, y + .5, { taille: 10.5, graisse: fait ? 600 : 500, esp: .2, align: 'left', couleur: fait ? '#ffe9b0' : deja ? I.B + '.7)' : I.B + '.5)' });
      if (fait && BK.D.neufs[i]) I.tx(c, '+' + I.PRIME_DEFI + ' ◆', PX + 230, y + .5, { taille: 9, graisse: 700, esp: .6, align: 'right', couleur: I.C.ambre });
      else I.tx(c, fait ? 'TENU' : deja ? 'DÉJÀ ACQUIS' : Df[i].sous.toUpperCase(), PX + 230, y + .5, { taille: 6.2, graisse: 700, esp: 1.4, align: 'right', couleur: fait ? '#ffe9b0' : I.B + '.4)' });
    }
    I.medaille(c, PX + lw - 30, py + 104, 15, nd);
    I.tx(c, nd ? I.NOMS_MEDAILLE[nd] : 'MÉDAILLE', PX + lw - 30, py + 131, { taille: 6.2, graisse: 700, esp: 1.8, couleur: nd ? I.MEDAILLE[nd][0] : I.B + '.4)' });
    c.fillStyle = I.B + '.12)'; c.fillRect(PX, py + 146, lw, 1);
    I.tx(c, 'RÉCOMPENSES', PX, py + 161, { taille: 7, graisse: 700, esp: 2.4, align: 'left', couleur: I.C.ambre });
    const gain = (i, nom, v) => { I.tx(c, nom, PX, py + 181 + i * 16, { taille: 9.5, graisse: 500, esp: .3, align: 'left', couleur: '#e8eeff' }); I.tx(c, '+ ' + v, PX + 200, py + 181 + i * 16, { taille: 10.5, graisse: 600, esp: .6, align: 'right', couleur: '#ffe9b0' }); };
    gain(0, 'Ferraille ramassée', o.ferraille || 0); gain(1, 'Prime de vagues', BK.prime); if (BK.D.prime) gain(2, 'Défis accomplis', BK.D.prime);
    const tot = BK.avantF + Math.round(((o.ferraille || 0) + BK.prime + BK.D.prime) * I.e3(U.borne((t - 1) / 1.1, 0, 1)));
    I.ferraille(c, PX + lw, py + 190, tot, 22);
    for (let i = 0; i < Math.min(2, BK.nv.length); i++) {
      const y = py + 236 + i * 0, x = PX + i * (lw / 2 + 4), w = BK.nv.length > 1 ? lw / 2 - 4 : lw;
      I.chemin(c, x, y - 8, w, 17, 4); c.fillStyle = 'rgba(92,236,255,.1)'; c.fill(); c.lineWidth = 1; c.strokeStyle = U.alpha(I.C.cyan, .45); c.stroke();
      I.tx(c, BK.nv[i][0], x + 8, y + .5, { taille: 6.4, graisse: 700, esp: 1.6, align: 'left', couleur: I.C.cyan }); I.tx(c, BK.nv[i][1], x + w - 8, y + .5, { taille: 9, graisse: 600, esp: .3, align: 'right', couleur: I.C.nacre });
    }
    c.restore();
    // actions
    const q = I.app(t, .9, .35);
    c.save(); c.globalAlpha = q; c.translate(0, (1 - q) * 12);
    I.bouton(c, X - 4, 318, 190, 44, 'RELANCER', { primaire: true, taille: 13, sous: 'VAGUE 01  ·  RECORD ' + S.boucle.vague }, () => I.lanceMission('boucle'));
    I.bouton(c, X + 194, 318, 84, 44, 'ATELIER', { taille: 9, sous: I.nb(S.ferraille) + ' ◆' }, () => I.va('atelier'));
    I.bouton(c, X + 286, 318, 84, 44, 'CARTE', { taille: 9 }, () => I.va('carte', { boucle: true }));
    c.restore();
  }
  function reprise() { if (tm < 0) return; tm = -1; Missions.reprend(); Ecrans.ferme(); Sons.joue('reprise'); }
  I.ecran('mort', {
    pause: true, delaiTouche: .05,          // écran court : le premier toucher reprend tout de suite
    entre() { iMort = (iMort + 1) % I.REPLIQUES.mort.length; tm = 0; BK = Missions.m && Missions.m.sansFin && I.Boucle ? finBoucle() : null; },
    maj(dt) { if (tm < 0 || BK) return; tm += dt; if (tm > (typeof Jeu !== 'undefined' && Jeu.auto ? .3 : DELAI) && Ecrans.sommet() && Ecrans.sommet().d.id === 'mort') reprise(); },
    fond(c, L, H, t) { I.voile(c, L, H, Math.min(1, t * 3), BK ? 'rgba(40,24,6,' : 'rgba(60,6,18,'); },
    dessine(c, VL, H, t) {
      if (BK) { dessineBoucle(c, VL, t); return; }
      const T = I.t, cx = VL / 2, o = { taille: 30, graisse: 200, esp: 14, couleur: I.C.nacre };
      // titre haché : trois tranches décalées, la panne de signal
      const a = I.app(t, 0, .25);
      for (let i = 0; i < 3; i++) {
        const dx = t < .25 ? (1 - t / .25) * 30 * (i - 1) : 0;          // brouillage pendant 0,25 s seulement, puis titre NET (il se lisait dédoublé)
        c.save(); c.beginPath(); c.rect(0, 104 + i * 12, VL, 12); c.clip(); c.globalAlpha = a;
        if (i === 1 && t < .25) { o.couleur = I.C.rouge; D.texte(c, 'SIGNAL PERDU', cx + dx + 1.5, 122, o); }
        o.couleur = I.C.nacre; D.texte(c, 'SIGNAL PERDU', cx + dx, 122, o);
        c.restore();
      }
      c.globalAlpha = a;
      c.fillStyle = I.C.rouge; c.fillRect(cx - 150, 146, 300 * I.app(t, .1, .5), 1);
      I.tx(c, 'SÉQUENCE ' + (Missions.i + 1) + ' / ' + Missions.seqs.length + '  ·  REPRISE N° ' + (Joueur.stats.morts || 1) + '  ·  FERRAILLE CONSERVÉE', cx, 161, { taille: 11, graisse: 600, esp: 1.4, couleur: '#ffb9a4' });
      c.globalAlpha = 1;
      if (t > .12) I.bandeau(c, cx - 190, 186, 380, I.REPLIQUES.mort[iMort], (t - .12) * 1.6);
      // reprise automatique : la ligne se remplit
      const u = U.borne(tm / DELAI, 0, 1);
      c.fillStyle = I.B + '.16)'; c.fillRect(cx - 110, 322, 220, 2); c.fillStyle = I.C.cyan; c.fillRect(cx - 110, 322, 220 * u, 2);      // sous la ligne de sol (292) : le corps à terre reste visible
      c.globalAlpha = .6 + .4 * Math.sin(T * 5); I.tx(c, 'TOUCHER POUR REPRENDRE', cx, 340, { taille: 11, graisse: 600, esp: 4, couleur: '#dff6ff' }); c.globalAlpha = 1;
      I.zone(0, 0, VL, 390, reprise); I.defaut = reprise;
      I.bouton(c, 28, 344, 120, 26, 'ABANDONNER', { taille: 7.5, couleur: I.B + '.7)' }, () => I.va('titre', { menu: true }));
    }
  });
})();

// ══ FIN D'ACTE ══ après la dernière mission d'un acte (m03 : acte I, m06 : acte II). Essai : ?ecran=acte&acte=2
// Les faisceaux dressés sur la ville écrivent le chiffre de l'acte ; ARIA dit ses trois phrases ; le bilan de l'acte, puis la suite.
(function () {
  const I = IU, D = Dessin;
  I.Acte = true;                 // la bande des actes de la carte rouvre cet écran (acte fini)
  let A = null, ta = 0, nL = [1, 1, 1];
  const SUITE = [null,
    'Beaubourg  ·  la station fantôme  ·  Tolbiac',
    'La Seine  ·  l\'Opéra  ·  Montmartre  ·  le périphérique  ·  la Petite Ceinture  ·  la tour Eiffel'];
  const oR = { taille: 11.5, graisse: 400, esp: .25, align: 'left', couleur: '#e9f4ff' };
  I.ecran('acte', {
    opaque: true,
    entre(o) { const n = (o && o.acte) || +U.params.acte || 1; A = I.ACTES_INFO[n] || I.ACTES_INFO[1]; ta = 0; Sons.joue('acte'); },
    maj(dt) { ta += dt; },
    fond(c, L, H, t) {
      const T = I.t, n = A.n, cx = Math.round(L * .485), hy = 338;
      I.fondParis(c, L, H);
      let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(6,4,20,.74)'); g.addColorStop(.62, 'rgba(8,5,24,.3)'); g.addColorStop(1, 'rgba(6,4,18,.72)'); c.fillStyle = g; c.fillRect(0, 0, L, H);
      // les faisceaux : un par acte clos, dressés derrière le héros (le I du logo, redit en lumière)
      c.save(); c.globalCompositeOperation = 'lighter';
      const ouv = I.e3(U.borne((ta - .15) / 1.1, 0, 1));
      for (let i = 0; i < n; i++) {
        const x = cx + (i - (n - 1) / 2) * 46, f = .86 + .14 * Math.sin(T * 5.1 + i * 2.3) * Math.sin(T * 1.7 + i), y0 = hy - (hy + 20) * ouv;
        g = c.createLinearGradient(x - 70, 0, x + 70, 0); g.addColorStop(0, 'rgba(92,236,255,0)'); g.addColorStop(.5, 'rgba(92,236,255,' + (.2 * f) + ')'); g.addColorStop(1, 'rgba(92,236,255,0)'); c.fillStyle = g; c.fillRect(x - 70, y0, 140, hy - y0);
        g = c.createLinearGradient(x - 13, 0, x + 13, 0); g.addColorStop(0, 'rgba(150,240,255,0)'); g.addColorStop(.5, 'rgba(170,244,255,' + (.6 * f) + ')'); g.addColorStop(1, 'rgba(150,240,255,0)'); c.fillStyle = g; c.fillRect(x - 13, y0, 26, hy - y0);
        c.fillStyle = 'rgba(240,255,255,' + (.95 * f) + ')'; c.fillRect(x - 1.6, y0, 3.2, hy - y0);
        // poussières prises dans le faisceau
        for (let k = 0; k < 9; k++) { const u = ((T * (.05 + k * .011) + k * .37 + i * .5) % 1), yy = hy - u * (hy - y0), xx = x + Math.sin(k * 4.1 + T * .8) * 9; c.fillStyle = 'rgba(220,250,255,' + (.5 * Math.sin(u * U.PI)) + ')'; c.fillRect(xx, yy, 1.3, 1.3); }
      }
      // la lueur au pied des faisceaux, sur le zinc mouillé
      g = c.createRadialGradient(cx, hy, 4, cx, hy, 230); g.addColorStop(0, 'rgba(92,220,255,' + (.34 * ouv) + ')'); g.addColorStop(1, 'rgba(92,220,255,0)');
      c.translate(cx, hy); c.scale(1, .2); c.translate(-cx, -hy); c.fillStyle = g; c.fillRect(cx - 230, hy - 230, 460, 460);
      c.restore();
      // le rebord de zinc et ses reflets
      g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#171233'); g.addColorStop(1, '#070514'); c.fillStyle = g; c.fillRect(0, hy, L, H - hy);
      c.fillStyle = 'rgba(150,232,255,.6)'; c.fillRect(0, hy, L, 1.2);
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 46; g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, 'rgba(150,236,255,' + (.5 * ouv) + ')'); g.addColorStop(1, 'rgba(150,236,255,0)'); c.fillStyle = g; for (let k = -2; k <= 2; k++) c.fillRect(x + k * 5 + Math.sin(T * 1.4 + k + i) * 1.4 - 1.5, hy + 1, 3 - Math.abs(k) * .5, (H - hy) * (1 - Math.abs(k) * .22)); }
      c.restore();
      // Solal, de trois quarts devant ses faisceaux, l'arme basse, la cape au vent ; la perle au-dessus de l'épaule
      const k = I.k, oy = I.oy; I.k = 1; I.oy = 0;
      const S = Sauvegarde.d, id = Persos.liste[S.tenues[S.perso]] ? S.tenues[S.perso] : S.perso, hx = cx - 56 - n * 10, ech = 2.3;
      c.save(); c.fillStyle = 'rgba(4,3,14,.6)'; c.beginPath(); c.ellipse(hx - 2, hy + 2.5, 32, 3.4, 0, 0, U.TAU); c.fill(); c.restore();
      I.perso(c, id, hx, hy, ech, { face: 1, vent: 0, lisere: I.C.cyan, epLisere: .8, arme: Armes.liste.moineau ? 'moineau' : null, reflet: .3,
        prep(K) { K.vvx = 240 + 60 * Math.sin(T * .8) + 26 * Math.sin(T * 2.9); K.vvy = -26 + 18 * Math.sin(T * 1.7); K.acc = .03; K.arme = 0; K.visee = 0; K.course = 0; K.sy = 1 + .008 * Math.sin(T * 1.3); K.penche = .05 + .012 * Math.sin(T * 1.1); } });
      const px = hx - 36, py = hy - 206 + Math.sin(T * 1.2) * 2.5;
      I.perle(c, px, py, 9, .9); I.couronne(c, px, py, 12, T, 22, ta < 9 ? 1 : .2);
      I.k = k; I.oy = oy;
      I.pluie(c, L, H, T, .8);
      g = c.createLinearGradient(0, 0, 380, 0); g.addColorStop(0, 'rgba(7,5,20,.72)'); g.addColorStop(1, 'rgba(7,5,20,0)'); c.fillStyle = g; c.fillRect(0, 0, 380, H);
      g = c.createLinearGradient(L - 400, 0, L, 0); g.addColorStop(0, 'rgba(7,5,20,0)'); g.addColorStop(1, 'rgba(7,5,20,.74)'); c.fillStyle = g; c.fillRect(L - 400, 0, 400, H);
    },
    dessine(c, VL, H, t) {
      const T = I.t, bx = (VL - 844) / 2, X = bx + 46, n = A.n, S = Sauvegarde.d, Ms = I.missionsActe(n).filter(I.missionPrete);
      // ── à gauche : l'acte qui se ferme, et ce qu'ARIA en dit ──
      let a = I.app(ta, .2, .6);
      c.save(); c.globalAlpha = a; c.translate(-(1 - a) * 22, 0);
      c.fillStyle = I.C.cyan; c.fillRect(X, 40, 2, 10);
      I.tx(c, 'FIN DE L\'ACTE ' + A.chiffre, X + 9, 45.5, { taille: 8, graisse: 700, esp: 3.6, align: 'left', couleur: I.C.cyan });
      I.tx(c, A.nom.charAt(0) + A.nom.slice(1).toLowerCase(), X - 2, 86, { taille: 46, graisse: 200, esp: 1, align: 'left', couleur: I.C.nacre });
      c.fillStyle = I.C.cyan; c.fillRect(X, 114, 120 * a, 1.4); c.fillStyle = I.B + '.25)'; c.fillRect(X + 120 * a, 114, 150 * a, 1);
      I.tx(c, 'MISSIONS ' + ('0' + A.de).slice(-2) + ' À ' + ('0' + A.a).slice(-2) + '  ·  PARIS, 2041', X, 127, { taille: 7, graisse: 600, esp: 2.4, align: 'left', couleur: I.B + '.6)' });
      c.restore();
      const R = I.REPLIQUES.acte[n] || []; let y = 156, t0 = 1.3;
      for (let i = 0; i < R.length; i++) {
        const q = ta - t0; if (q <= 0) break;
        nL[i] = Math.max(1, I.para(c, R[i], -9999, -9999, 214, oR, 15, 0));
        c.fillStyle = U.alpha(I.C.cyan, Math.min(1, q * 4)); c.fillRect(X, y - 6, 2, nL[i] * 15 - 3);
        I.para(c, R[i], X + 10, y, 214, oR, 15, q * 46);
        y += nL[i] * 15 + 9; t0 += R[i].length / 46 + .5;
      }
      const tFin = t0;
      if (ta < tFin) { I.zone(0, 0, VL, 390, () => { ta = Math.max(ta, 60); }); I.defaut = () => { ta = Math.max(ta, 60); }; }

      // ── à droite : le bilan de l'acte ──
      const px = bx + 512, pl = 296, py = 34, ph = 58 + Ms.length * 33 + 52, PX = px + 18, lw = pl - 36;
      a = I.app(ta, .7, .5);
      c.save(); c.globalAlpha = a; c.translate((1 - a) * 26, 0);
      I.panneau(c, px, py, pl, ph);
      I.tx(c, 'BILAN DE L\'ACTE ' + A.chiffre, PX, py + 18, { taille: 7.5, graisse: 700, esp: 2.8, align: 'left', couleur: I.C.cyan });
      let nEt = 0, nMe = 0, nFr = 0, nFrMax = 0;
      for (let i = 0; i < Ms.length; i++) {
        const m = Ms[i], sv = S.missions[m.id] || {}, yy = py + 46 + i * 33, q = I.app(ta, 1 + i * .25, .35), nd = Sauvegarde.nDefis(m.id);
        nEt += sv.etoiles || 0; nMe += nd;
        c.save(); c.globalAlpha = a * q; c.translate((1 - q) * 12, 0);
        I.tx(c, ('0' + m.n).slice(-2), PX, yy + 1, { taille: 19, graisse: 200, esp: .4, align: 'left', couleur: I.B + '.34)' });
        I.tx(c, m.titre, PX + 34, yy - 5, { taille: 11.5, graisse: 500, esp: .3, align: 'left', couleur: I.C.nacre });
        for (let e = 0; e < 5; e++) I.etoile(c, PX + 39 + e * 12, yy + 9, 4.6, e < (sv.etoiles || 0), (sv.etoiles || 0) >= 5 ? I.C.ambre : I.C.nacre);
        if (sv.temps && sv.temps < 1e8) I.tx(c, I.temps(sv.temps), PX + 104, yy + 9.5, { taille: 7, graisse: 600, esp: 1.2, align: 'left', couleur: I.B + '.5)' });
        I.medaille(c, PX + lw - 12, yy + 1, 9.5, nd);
        I.tx(c, nd + ' / 3', PX + lw - 30, yy + 2, { taille: 7, graisse: 700, esp: 1, align: 'right', couleur: nd >= 3 ? I.C.ambre : I.B + '.5)' });
        c.fillStyle = I.B + '.1)'; c.fillRect(PX, yy + 19, lw, 1);
        c.restore();
      }
      for (const o of I.OBJETS) { const f = I.FRAGMENTS[o.id]; if (f && f.or && Ms.some(m => m.id === f.or)) { nFrMax++; if (I.fragmentEu(o)) nFr++; } }
      const yt = py + 46 + Ms.length * 33 + 6, cas = (i, nom, v, max, col) => { const x = PX + i * (lw / 3); I.tx(c, nom, x, yt, { taille: 6.4, graisse: 700, esp: 2, align: 'left', couleur: I.B + '.5)' }); I.tx(c, v + ' / ' + max, x - 1, yt + 18, { taille: 15, graisse: 300, esp: .4, align: 'left', couleur: v >= max ? I.C.ambre : col || I.C.nacre }); };
      c.globalAlpha = a * I.app(ta, 1 + Ms.length * .25, .4);
      cas(0, 'ÉTOILES', nEt, Ms.length * 5); cas(1, 'MÉDAILLES', nMe, Ms.length * 3); cas(2, 'FRAGMENTS', nFr, nFrMax, I.C.cyan);
      c.restore();

      // ── la suite ──
      const tS = Math.min(tFin, 2.4), q = I.app(ta, tS, .5), suiv = I.ACTES_INFO[n + 1], pret = suiv && I.actePret(suiv.n), prem = pret ? I.missionsActe(suiv.n).filter(I.missionPrete)[0] : null;
      if (q > 0) {
        const ys = py + ph + 16, reste = Ms.length * 3 - nMe, resteF = nFrMax - nFr;
        c.save(); c.globalAlpha = q; c.translate(0, (1 - q) * 10);
        if (suiv) {
          c.fillStyle = I.C.ambre; c.fillRect(px, ys - 5, 2, 10);
          I.tx(c, 'ACTE ' + suiv.chiffre + '  —  ' + suiv.nom, px + 9, ys + .5, { taille: 9, graisse: 700, esp: 3, align: 'left', couleur: I.C.ambre });
          I.tx(c, pret ? (suiv.a - suiv.de + 1) + ' MISSIONS' : 'EN ÉCRITURE', px + pl, ys + .5, { taille: 6.6, graisse: 700, esp: 1.8, align: 'right', couleur: pret ? I.B + '.6)' : '#ffe9b0' });
          I.para(c, (pret ? '' : (suiv.a - suiv.de + 1) + ' missions  ·  ') + (SUITE[n] || ''), px + 1, ys + 16, pl, { taille: 8.6, graisse: 500, esp: .5, align: 'left', couleur: I.B + '.62)' }, 11.5, 999);
        }
        const yb = 326;
        if (!pret && (reste > 0 || resteF > 0)) I.tx(c, 'RESTE À PRENDRE ICI : ' + reste + ' MÉDAILLE' + (reste > 1 ? 'S' : '') + '  ·  ' + resteF + ' FRAGMENT' + (resteF > 1 ? 'S' : ''), px + 1, yb - 12, { taille: 6.6, graisse: 700, esp: 1.6, align: 'left', couleur: I.C.cyan });
        if (prem) I.bouton(c, px, yb, 190, 44, 'ACTE ' + suiv.chiffre, { primaire: true, taille: 13, sous: ('0' + prem.n).slice(-2) + ' · ' + prem.titre.toUpperCase() }, () => I.lanceMission(prem.id));
        else if (I.boucleOuverte()) I.bouton(c, px, yb, 190, 44, 'BOUCLE', { primaire: true, taille: 13, sous: S.boucle.vague ? 'SANS FIN  ·  RECORD VAGUE ' + S.boucle.vague : 'VAGUES SANS FIN' }, () => I.va('carte', { boucle: true }));
        else I.bouton(c, px, yb, 190, 44, 'CONTINUER', { primaire: true, taille: 13, sous: 'CARTE DES MISSIONS' }, () => I.va('carte'));
        I.bouton(c, px + 198, yb, pl - 198, 44, 'CARTE', { taille: 9.5, sous: nMe + ' / ' + Ms.length * 3 + ' MÉDAILLES' }, () => I.va('carte'));
        c.restore();
      }
    }
  });
})();
