'use strict';
// ───────── Mission 4 « Les tuyaux » : ennemis propres à Beaubourg et aux toits du Marais, et les deux personnages de la scène. ─────────
//   cordiste  — agent d'Hélianthe pendu à un filin (il descend du haut de l'écran, se balance, vise 0,65 s puis lâche une rafale de trois)
//   ventouse  — robot de maintenance à pattes : rampe, se tasse 0,55 s (œil blanc, trait d'annonce) puis BONDIT ; collé 0,9 s à l'arrivée
//   pie       — « La Pie », drone d'extraction (boss) : rafale balayée, piqué en rase-mottes (bande rouge au sol, à sauter), nasse de trois
//               zones rouges sous 50 % ; essoufflée après un piqué ou clouée par Tess : POINT FAIBLE (dégâts doublés)
//   coursier  — le porteur des codes (cible de la fin, branche « poursuivre ») ; Persos « tess » et « coursier » pour la mise en scène
// Même langage que les autres : aplats anguleux, pas de contour, un seul signal lumineux rouge-orangé par ennemi.
const Tuyaux = { coursierTombe: null };
(function () {
  const E = EN, C = EN.C, D = Dessin, NACRE = '#bff8ff';

  // ── personnages de la scène ──
  Persos.def('tess', {
    nom: 'Tess Okonkwo-Brunet', indicatif: 'ZINC', lisere: '#ffd66a', lueur: '#ffd66a',
    gabarit: { echelle: 1.02, carrure: .9, jambes: 1.04 },
    couleurs: {
      encre: '#3a4d6e', encre2: '#587098', os: '#6c7896', os2: '#3c4660', sig: '#ffd66a', sig2: '#a8781c',
      loin: '#222c44', loinOs: '#394460', loinOs2: '#222c44', botte: '#2a2018', semelle: '#c9a36a', ceinture: '#c08a2c', gant: '#d8b680', gantLoin: '#8a6a42',
      manche: '#587098', avant: '#8a4a2c', avantO: '#5c2c1c', epaule: '#7088b0', bassin: '#3c4660',
      drape: '#ff9a3a', drapeO: '#d8641c', drapeLoin: '#8a3c14', bande: '#ffd66a',
      peau: '#8a5a3c', peauO: '#5c3a28', cheveux: '#1a1418', fente: '#ffd66a'
    },
    tenue: { coiffe: 'nue', drape: 'echarpe', garrot: true }
  });
  Persos.def('coursier', {
    nom: 'Coursier d\'Hélianthe', lisere: NACRE, lueur: NACRE,
    gabarit: { echelle: 1, carrure: .92 },
    couleurs: {
      encre: '#c9d0e6', encre2: '#eef2ff', os: '#aab4d0', os2: '#6c7896', sig: NACRE, sig2: '#5a98a8',
      loin: '#6c7896', loinOs: '#5a6484', loinOs2: '#454e6c', botte: '#2a3050', semelle: '#eef2ff', ceinture: '#2a3050', gant: '#2a3050', gantLoin: '#1c2038',
      manche: '#eef2ff', avant: '#c9d0e6', avantO: '#8a94b4', epaule: '#ffffff', bassin: '#8a94b4',
      coiffe: '#eef2ff', coiffe2: '#aab4d0', masqueO: '#101830', fente: NACRE, col: '#2a3050', bande: NACRE
    },
    tenue: { coiffe: 'casque', drape: null, garrot: false, bandes: true },
    apres(c, K) {            // la mallette nacrée, en bandoulière dans le dos
      const h = K.P.hanche; c.save(); c.translate(h[0] - 7, h[1] - 12); c.rotate(-.18);
      c.fillStyle = '#2a3050'; c.fillRect(-7, -6, 14, 12); c.fillStyle = '#dfe6f6'; c.fillRect(-6, -5, 12, 10); c.fillStyle = NACRE; c.fillRect(-6, -1, 12, 2); c.fillStyle = '#ff5a36'; c.fillRect(3, -4, 2, 2);
      c.restore();
    }
  });

  // ══════ Cordiste ══════
  const R_COR = { vitesse: 300, degats: 9, couleur: '#ff8a2a', rayon: 3.4, portee: 620 };
  const TORSE = [-5, -19, -6, -37, 5, -39, 7, -20], TORSE_C = [-1, -19, -1, -38, 5, -39, 7, -20], CASQUE = [-4, -41, -5, -49, 1, -53, 7, -50, 8, -44, 3, -40], CASQUE_C = [1, -53, 7, -50, 8, -44, 4, -45], SELLE = [-7, -20, 8, -21, 9, -15, -6, -14];
  Ennemis.def('cordiste', {
    nom: 'Cordiste', famille: 'A', pv: 30, vol: true, boite: { l: 20, h: 50 }, masse: 1, score: 120, ferraille: 4, special: 2, explose: 0, rayonDessin: 50, entree: .5,
    init(e) {
      const m = e.m; m.ax = e.x; m.hy = m.ay != null ? m.ay : Monde.cam.sol - (m.h || 74); e.y = m.hy - 250; m.a = .25 * (e.x > Joueur.x ? 1 : -1); m.av = 0; m.ph = U.r() * 6;
      m.attente = .9 + U.r() * .9; m.n = 0; m.ang = 0; m.cote = e.x > Joueur.x ? 1 : -1; e.etat = 'descend';
      m.choc = 0; m.rec = 0; m.reb = 0; m.dy = 0; m.dyC = 0; m.treuil = false; m.fr = 0;
    },
    ia(e, dt, o) {
      const m = e.m, J = Joueur; e.tEtat += dt; e.vx = e.vy = 0;
      // pendule : rappel, amorti, petite relance ; un coup reçu le fait valser
      m.av += (-9 * m.a - 1.1 * m.av + Math.sin(e.t * 1.7 + m.ph) * 1.5) * dt; m.a = U.borne(m.a + m.av * dt, -.7, .7);
      // l'ancre suit de loin : il ne reste pas pendu hors du champ
      const cible = U.borne(J.x + m.cote * 150, E.gauche() - 20, E.droite() + 40);
      if (Math.abs(cible - m.ax) > 150 && m.ay == null) m.ax = U.pousse(m.ax, cible, 46 * dt);
      if (Monde.arene()) m.ax = U.borne(m.ax, Monde.minX + 70, Monde.maxX - 170);
      let y = m.hy;
      // descente en rappel : il tombe vite, freine sec (étincelles au descendeur), rebondit au bout du filin
      if (e.etat === 'descend') {
        const u = Math.min(1, e.tEtat / .9); y = U.mix(m.hy - 250, m.hy, 1 - Math.pow(1 - u, 2.4));
        m.fr -= dt; if (u > .45 && m.fr <= 0) { m.fr = .05; E.etincelles(e.x, e.y - 62, -U.PI / 2, 1, '#ffd9a0', .7); }
        if (e.tEtat >= .9) { e.etat = 'pend'; e.tEtat = 0; m.reb = 1; }
      }
      if (m.reb > 0) { m.reb = Math.max(0, m.reb - dt * 1.9); y += Math.sin((1 - m.reb) * 13) * 9 * m.reb * m.reb; }
      m.dy = U.vers(m.dy, m.dyC, 2.4, dt); y += m.dy;
      e.x = m.ax + Math.sin(m.a) * 84; e.y = y - (1 - Math.cos(m.a)) * 84;
      o.regarde(e);
      if (e.etat === 'pend') {
        m.attente -= dt;
        if (m.attente <= 0 && o.peutAttaquer(e) && o.dist(e) < 520) { e.etat = 'vise'; e.tEtat = 0; Sons.joue('alerte'); }
      } else if (e.etat === 'vise') {
        e.alerte = 1; if (e.tEtat < .45) m.ang = this.angle(e);
        if (e.tEtat >= .65) { e.etat = 'rafale'; e.tEtat = 0; m.n = 0; }
      } else if (e.etat === 'rafale') {
        if (e.tEtat >= m.n * .13) { this.canon(e); E.tire(E.px, E.py, m.ang + (m.n - 1) * .05, R_COR); m.n++; m.av -= e.face * .9; m.rec = 1; }
        if (m.n >= 3) { e.etat = 'pend'; e.tEtat = 0; m.attente = 1.7 + U.r() * .9; m.dyC = (U.r() - .5) * 30; }   // il se hisse ou se laisse filer entre deux rafales
      }
    },
    canon(e) { const s = e.echelle * 1.12, a = e.m.ang; E.px = e.x + e.face * 3 * s + Math.cos(a) * 22 * s; E.py = e.y - 34 * s + Math.sin(a) * 22 * s; },
    angle(e) { const s = e.echelle * 1.12; return Math.atan2((Joueur.y - 28) - (e.y - 34 * s), Joueur.x - (e.x + e.face * 3 * s)); },
    surCoup(e, degats, dir) { e.m.av += dir * 2.2; e.m.choc = 1; },
    // deux fins : le filin casse (il tombe en vrille) ou le treuil de secours le remonte, inerte, plié dans son baudrier
    surMort(e) {
      const m = e.m; m.treuil = U.rv() < .42; m.vr = (U.rv() < .5 ? 1 : -1) * (2.6 + U.rv() * 1.6); m.tombe = !m.treuil;
      if (m.treuil) { e.vx = 0; e.vy = -80; Sons.joue('pare'); } else { e.vy = -150; e.vx = -e.face * (40 + U.rv() * 60); }
      E.etincelles(e.x, e.y - 60, -U.PI / 2, 8, '#bfe4ff', .9);
    },
    jambe(c, hx, hy, a1, a2, col, col2, loin) {
      const kx = hx + Math.sin(a1) * 11, ky = hy + Math.cos(a1) * 11, px = kx + Math.sin(a2) * 11.5, py = ky + Math.cos(a2) * 11.5;
      E.seg(c, hx, hy, kx, ky, loin ? 5.4 : 6, loin ? 4.4 : 4.8, col); E.seg(c, kx, ky, px, py, loin ? 4.2 : 4.6, 3.2, col2);
      c.save(); c.translate(px, py); c.rotate(-a2 * .7); E.rect(c, -2, -1.4, 7, 2.6, C.nuit); c.restore();
    },
    dessine(c, e) {
      const m = e.m, s = e.echelle * 1.12, t = e.t, et = e.etat, ph = m.ph || 0;
      D.eclair = e.eclair > 0;
      const ch = m.choc || 0, rec = m.rec || 0, vise = et === 'vise' || et === 'rafale', desc = et === 'descend', tm = e.tMort || 0;
      const rot = e.mort ? 0 : -(m.a || 0) * .8 * e.face - rec * .14 - ch * .16 + (vise ? -.12 : 0);
      c.save(); c.translate(e.x, e.y); c.scale(s * e.face, s);
      let R = 0;                                                          // bascule du corps (mort)
      if (e.mort) { if (m.treuil) { R = Math.min(1.45, tm * 9) + Math.sin(tm * 6) * .12; c.translate(0, -22); c.rotate(R); c.translate(0, 22); } else { c.translate(0, -28); c.rotate(tm * (m.vr || 3.2)); c.translate(0, 28); } }
      else { c.translate(0, -60); c.rotate(rot); c.translate(0, 60); }
      const bal = U.borne(-(m.av || 0) * .25 * e.face, -.5, .5);
      // jambes : repliées en rappel, pendantes au repos, calées en avant pour viser, écartées sous le coup, molles à la fin
      let a1, b1, a2, b2;
      if (e.mort) { if (m.treuil) { a1 = -R + Math.sin(tm * 5) * .2; b1 = .15; a2 = -R - .25 + Math.sin(tm * 5 + 1) * .2; b2 = .3; } else { a1 = Math.sin(tm * 11); b1 = .7; a2 = -Math.sin(tm * 11); b2 = .9; } }
      else if (desc) { a1 = 1.25; b1 = 1.7; a2 = .95; b2 = 1.35; }
      else if (vise) { const k = et === 'vise' ? Math.min(1, e.tEtat / .2) : 1; a1 = U.mix(.3, 1.05, k) + rec * .2; b1 = U.mix(.4, 1, k); a2 = U.mix(0, .7, k); b2 = U.mix(.3, .8, k); }
      else { a1 = .28 + bal + Math.sin(t * 1.3 + ph) * .13; b1 = .42 + Math.sin(t * 1.9 + ph) * .1; a2 = -.08 + bal * .8 + Math.sin(t * 1.3 + ph + 2) * .13; b2 = .3; }
      a1 += ch * .55; a2 -= ch * .5; b1 += ch * .4;
      this.jambe(c, -1, -17, a2, a2 - b2, C.acier, C.acier, true);
      // bras lointain : sur le filin ; il file la corde en rappel, porte la main à l'oreillette de temps en temps, pend à la fin
      const radio = !e.mort && et === 'pend' && ((t + ph) % 4.6) < .7;
      if (e.mort) E.seg(c, -4, -39, -4 + Math.sin(-R + Math.sin(tm * 9) * .6) * 15, -39 + Math.cos(-R) * 15, 3.6, 3, C.acier);
      else if (radio) { E.seg(c, -4, -39, -1, -33, 3.6, 3.2, C.acier); E.seg(c, -1, -33, 3, -45, 3.2, 2.8, C.acier); }
      else E.seg(c, -4, -39, -3 + ch * 4, -55 + (desc ? Math.sin(t * 22) * 2.5 : 0) + ch * 6, 3.6, 3, C.acier);
      E.f(c, SELLE, C.ocreO);
      E.f(c, TORSE, C.acierM); E.f(c, TORSE_C, C.acierC);
      E.rect(c, -6, -31, 13, 2.2, C.ocre); E.rect(c, -1.2, -37, 2.4, 18, C.ocre);    // baudrier
      E.rect(c, -8.5, -24, 3, 6, C.nuit); E.rect(c, -8.5, -24, 3, 1.2, C.ocre);      // sacoche à mousquetons
      this.jambe(c, 1, -18, a1, a1 - b1, C.acierM, C.acierC, false);
      // tête : elle balaie la place, se rentre sous le coup, tombe à la fin
      const tet = e.mort ? .55 : vise ? .06 : radio ? -.2 : Math.sin(t * .9 + ph) * .13 - ch * .35;
      c.save(); c.translate(1, -41); c.rotate(tet); c.translate(-1, 41);
      E.f(c, CASQUE, C.acierM); E.f(c, CASQUE_C, C.plaque); E.rect(c, -5.4, -47, 2, 4, C.ocre);
      if (!D.eclair) { c.fillStyle = e.mort ? C.acier : (vise && ((e.tEtat * 14) | 0) % 2 ? C.blanc : C.signal); c.fillRect(3.4, -48, 4.6, 2.2); }
      c.restore();
      // bras armé : carabine courte, pointée (repère local : l'angle monde est ramené au regard) ; elle se cabre à chaque coup
      const a = e.mort ? 1.3 + Math.sin(tm * 8) * .4 - R : (vise ? (e.face > 0 ? m.ang : U.PI - m.ang) - rec * .22 : desc ? 1.1 : .5 + Math.sin(t * 1.3 + ph) * .1 + ch * .5) - rot;
      c.save(); c.translate(3, -34); c.rotate(a);
      E.seg(c, 0, 0, 10 - rec * 2.5, 0, 4.4, 3.6, C.acierC); c.translate(-rec * 2.5, 0); E.rect(c, 7, -2.2, 15, 3.4, C.nuit); E.rect(c, 7, -2.2, 15, 1, C.arete); E.rect(c, 9, 1, 3, 4, C.nuit); E.rect(c, 3, -1.6, 5, 2.6, C.acier);
      c.restore();
      c.restore(); D.eclair = false;
    },
    lumiere(e, L) {
      if (e.mort) return;
      const s = e.echelle * 1.12, hx = e.x + e.face * 5.6 * s, hy = e.y - 47 * s;
      L.halo(hx, hy, 6, '#ff5a36', .7);
      if (e.etat === 'vise') { this.canon(e); E.annonce(L, E.px, E.py, e.m.ang, e.tEtat / .65, '#ff8a2a', 420); }
    }
  });

  // ══════ Ventouse ══════
  const V_CORPS = [-15, -6, -11, -15, 6, -17, 15, -11, 16, -5, 8, -2, -10, -2], V_CAPOT = [-11, -15, 6, -17, 15, -11, 5, -11.6, -9, -11], V_BEC = [13, -10, 20, -7.4, 14, -4.6];
  Ennemis.def('ventouse', {
    nom: 'Ventouse', famille: 'C', pv: 26, boite: { l: 30, h: 22 }, vitesse: 115, masse: .8, score: 110, ferraille: 3, special: 2, explose: .7, rayonDessin: 36, entree: .5,
    init(e) { const m = e.m; m.attente = .7 + U.r() * .8; m.ph = U.r() * 6; m.dir = e.face; m.porte = false; m.choc = 0; m.ant = 0; e.etat = 'rampe'; },
    ia(e, dt, o) {
      const m = e.m, J = Joueur, d = Math.abs(o.dx(e)); e.tEtat += dt; m.ph += Math.abs(e.vx) * dt * .16;
      if (e.etat === 'rampe') {
        o.regarde(e); m.attente -= dt;
        if (d > 130) { if (!o.marche(e, e.face, e.def.vitesse, dt)) m.attente -= dt; } else o.freine(e, dt);
        if (m.attente <= 0 && e.auSol && o.peutAttaquer(e) && d < 250 && Math.abs(J.y - e.y) < 110) { e.etat = 'arme'; e.tEtat = 0; Sons.joue('alerte'); }
      } else if (e.etat === 'arme') {
        o.freine(e, dt); e.alerte = 1; if (e.tEtat < .38) o.regarde(e);
        if (e.tEtat >= .55) {
          const dy = J.y - e.y; m.dir = e.face; m.porte = false;
          e.vx = m.dir * U.borne(d * 2.3, 190, 400); e.vy = -330 + U.borne(dy * 1.5, -150, 60); e.auSol = false; e.pf = null; e.etat = 'bond'; e.tEtat = 0; Sons.joue('tirEnnemi'); Particules.gerbe(e.x, e.y, 5, -m.dir, 1);
        }
      } else if (e.etat === 'bond') {
        e.alerte = 1;
        if (!m.porte && J.vivant && Math.abs(J.x - e.x) < 21 && Math.abs((J.y - 26) - (e.y - 10)) < 32) { m.porte = true; J.touche(14, m.dir, false, null); }
        if (e.auSol && e.tEtat > .08) { e.etat = 'colle'; e.tEtat = 0; e.vx = 0; Particules.gerbe(e.x, e.y, 6, 0, 1); Sons.joue('impact'); }
      } else if (e.etat === 'colle') {
        o.freine(e, dt);
        if (e.tEtat >= .9) { e.etat = 'rampe'; e.tEtat = 0; m.attente = .7 + U.r() * .7; Particules.vapeur(e.x, e.y - 2, 2, '#dfe8fa'); e.vy = -70; e.auSol = false; }   // les ventouses lâchent d'un coup : petit sursaut
      }
    },
    surCoup(e) { e.m.choc = 1; },
    surMort(e) { E.epave(e.x, e.y - 10, 4, 2.8, '#514e69'); E.epave(e.x, e.y - 8, 2, 2.2, '#c08a2c'); },
    dessine(c, e) {
      const m = e.m, s = e.echelle * 1.15, et = e.etat, t = e.t, ch = m.choc || 0;
      D.eclair = e.eclair > 0;
      const arme = et === 'arme', colle = et === 'colle', vol = et === 'bond', rampe = et === 'rampe', monte = vol && e.vy < 40;
      const tasse = arme ? Math.min(1, e.tEtat / .4) : colle ? Math.max(0, 1 - e.tEtat / .22) : 0;
      const tire = colle && e.tEtat > .3 ? Math.max(0, Math.sin((e.tEtat - .3) * 21)) * Math.min(1, (e.tEtat - .3) * 2.4) : 0;   // elle s'arrache à ses ventouses, par à-coups
      const guette = rampe && Math.abs(e.vx) < 12;                        // à l'affût : elle tapote, l'œil balaie
      const tr = arme ? (U.rv() - .5) * 1.6 * e.tEtat : 0;
      c.save(); c.translate(e.x + tr, e.y); c.scale(s * e.face, s);
      const by = -tasse * 4.5 * (arme ? 1 : -.6) - tire * 3.4 + ch * 1.5 - (rampe && !guette ? Math.abs(Math.sin(m.ph)) * 1.2 : 0) + (guette ? Math.sin(t * 2.6) * .7 : 0);
      const ecart = 1 + (arme ? .16 * tasse : 0) + ch * .22 + (colle ? .12 : 0);
      // quatre pattes anguleuses à ventouse : deux lointaines sombres, deux proches
      for (let i = 0; i < 4; i++) {
        const loin = i < 2, av = i % 2, hx = av ? 8 : -8, px = ((av ? 17 : -17) + (loin ? -3 : 0)) * ecart, ph = m.ph + i * 1.7;
        let lx, ly;
        if (vol) { if (monte) { lx = av ? 4 : -25 - (loin ? 3 : 0); ly = av ? 1 : -7; } else { lx = av ? 21 : -10; ly = av ? 2 : 3; } }      // détente : pattes traînées ; retombée : ventouses en avant
        else { lx = px + Math.sin(ph) * 3.4 * (rampe && !guette ? 1 : 0); ly = -Math.max(0, Math.cos(ph)) * 2.6 * (rampe && !guette ? 1 : 0); if (guette && i === 3) ly = -Math.max(0, Math.sin(t * 11)) * 3.2; }
        const kx = (hx + lx) / 2 + (av ? 3 : -3) * ecart, ky = by - 17 + (vol ? 9 : 0) + tasse * (arme ? 3 : 0) - tire * 2, col = loin ? C.acier : C.acierM;
        E.seg(c, hx, by - 9, kx, ky, 3.6, 2.8, col); E.seg(c, kx, ky, lx, ly - 1.6, 2.8, 2, loin ? C.acier : C.acierC);
        c.save(); c.translate(lx, ly); if (vol) c.rotate(monte ? .9 : -.7); E.rect(c, -3.2, -1.8, 6.4, 1.8, loin ? C.ocreO : C.ocre); c.restore();
      }
      c.translate(0, by);
      // le corps pique du nez en se tassant, se cabre à la détente, plonge à la retombée, encaisse en arrière
      c.rotate(vol ? (monte ? -.42 : .34) : arme ? .2 * tasse : -ch * .28 + (rampe && !guette ? Math.sin(m.ph) * .05 : 0) - tire * .1);
      // antenne fouet : elle traîne derrière le mouvement
      const ax = -U.borne(e.vx * e.face * .02, -7, 7) + Math.sin(t * 7 + m.ph) * (guette ? 1.2 : .5), ay = -U.borne(e.vy * .012, -4, 5);
      c.strokeStyle = D.T(C.acierC); c.lineWidth = .8; c.beginPath(); c.moveTo(-9, -15); c.quadraticCurveTo(-11 + ax * .3, -22, -12 + ax, -28 + ay); c.stroke();
      E.rect(c, -13.2 + ax, -29.4 + ay, 2.4, 2.4, arme || vol ? C.blanc : C.signal);
      E.f(c, V_CORPS, C.acierM); E.f(c, V_CAPOT, C.plaque);
      // bec : la mandibule s'ouvre pendant l'armement et le bond
      const ouv = arme ? .5 * tasse : vol ? .6 : guette ? Math.max(0, Math.sin(t * 3)) * .15 : 0;
      c.save(); c.translate(13, -7); c.rotate(ouv); E.f(c, [0, 0, 7, .4, 1, 2.6], C.osO); c.restore();
      c.save(); c.translate(13, -8); c.rotate(-ouv * .5); E.f(c, [0, -2, 7, .6, 0, 1.6], C.os); c.restore();
      E.rect(c, -9, -6.4, 7, 2.2, C.ocre); E.rect(c, -12, -12.4, 5, 1.2, C.arete);
      if (!D.eclair) { const cl = arme ? ((e.tEtat * (8 + e.tEtat * 26)) | 0) % 2 : vol ? 1 : 0, ox = guette ? Math.sin(t * 2.2 + m.ph) * 1.1 : 0; c.fillStyle = C.nuit; c.fillRect(6, -10.4, 7.4, 4.6); c.fillStyle = cl ? C.blanc : colle ? C.ocre : C.signal; c.fillRect(7.2 + ox, -9.4 + (colle ? .8 : 0), 5 - Math.abs(ox), colle ? 1.2 : 2.6); }
      c.restore(); D.eclair = false;
    },
    lumiere(e, L) {
      if (e.mort) return;
      const s = e.echelle * 1.15, ox = e.x + e.face * 10 * s, oy = e.y - 8 * s;
      if (e.etat === 'arme') { const u = e.tEtat / .55; L.halo(ox, oy, 7 + 12 * u, '#ffb060', .7 + .3 * u); E.annonce(L, ox, oy, Math.atan2(-.5, e.face), u, '#ff8a2a', 150); }
      else if (e.etat === 'bond') { L.halo(ox, oy, 12, '#ffb060', 1); L.rayon(e.x, e.y - 8, e.x - e.vx * .09, e.y - 8 - e.vy * .09, 4, '#ff8a2a', .5, false); }
      else { L.halo(ox, oy, 6, '#ff5a36', .6); if (!E.enPlanche) Decors.refletLumiere(ox, e.y - 3, 14, '#ff5a36', .4); }
    }
  });

  // ══════ La Pie — drone d'extraction (boss) ══════
  const R_PIE = { vitesse: 285, degats: 10, couleur: '#ff8a2a', rayon: 4, portee: 760 };
  const P_DOS = [-34, -30, -22, -40, 14, -42, 38, -34, 50, -26, 40, -22, -30, -22], P_VENTRE = [-30, -22, 40, -22, 50, -26, 44, -14, 26, -8, -18, -8, -34, -16],
    P_QUEUE = [-34, -30, -86, -36, -92, -32, -34, -18], P_QUEUE_C = [-40, -27, -86, -33, -88, -31, -40, -22], P_NEZ = [38, -34, 58, -27, 50, -26, 44, -14, 52, -20], P_AILE = [-6, -36, 10, -36, 14, -31, -10, -31],
    P_GRIFFE1 = [4, -8, 10, -8, 13, 4, 7, 12, 5, 11, 9, 3], P_GRIFFE2 = [16, -8, 22, -8, 21, 3, 27, 11, 25, 12, 17, 4];
  const Pie = Tuyaux.Pie = {
    // clouée par Tess : 1,5 s immobile, point faible
    cloue(e) { if (!e || e.mort || (e.etat !== 'plane' && e.etat !== 'vise')) return false; e.etat = 'clouee'; e.tEtat = 0; e.m.kAff = 2; Particules.texte(e.x, e.y - 70, 'CLOUÉE', '#ffd66a', 15); E.etincelles(e.x, e.y - 30, -U.PI / 2, 14, '#ffd66a', 1.2); Sons.joue('pare'); Monde.secousse(.2); return true; }
  };
  Ennemis.def('pie', {
    nom: 'La Pie', famille: 'B', pv: 2300, vol: true, boite: { l: 92, h: 44 }, masse: 9, score: 3000, ferraille: 9, special: 10, explose: 2, rayonDessin: 104, entree: 1, insensible: true, contact: 0,
    init(e) {
      const m = e.m; m.sol = Monde.cam.sol; m.cote = 1; m.attente = 1.6; m.k = 0; m.n = 0; m.ang = 0; m.dir = -1; m.porte = false; m.kAff = 1; m.phase = 1; m.tz = 0; m.fum = 0; m.choc = 0; m.rec = 0; m.av = 0;
      e.etat = 'entre'; e.x = Monde.cam.x + Monde.largeurVue() + 80; e.y = m.sol - 150; e.face = -1;
    },
    faible(e) { return e.etat === 'souffle' || e.etat === 'clouee'; },
    va(e, x, y, k, dt) { e.vx = U.vers(e.vx, U.borne((x - e.x) * 2.6, -k, k), 5, dt); e.vy = U.vers(e.vy, U.borne((y - e.y) * 3.2, -k * .8, k * .8), 6, dt); },
    ia(e, dt, o) {
      const m = e.m, J = Joueur, g = E.gauche() + 30, d = E.droite() - 20, sol = m.sol; e.tEtat += dt;
      if (m.phase === 1 && e.pv < e.pvMax * .5) { m.phase = 2; Particules.texte(e.x, e.y - 74, 'PHASE 2', '#ff8a2a', 14); Monde.secousse(.35); E.boum(e.x - e.face * 30, e.y - 30, .8, 0); Sons.joue('alerte'); m.attente = Math.min(m.attente, .6); }
      // phase 2 : elle traîne une fumée grasse et crache des étincelles par la plaie
      if (m.phase === 2) { m.av -= dt; if (m.av <= 0) { m.av = .11 + U.rv() * .1; E.fumee(e.x - e.face * 22, e.y - 40, 1, 6, '#3a3550'); if (U.rv() < .3) E.etincelles(e.x - e.face * 16, e.y - 36, -U.PI / 2 + (U.rv() - .5), 3, '#ffd9a0', .9); } }
      const et = e.etat;
      if (et === 'entre') { this.va(e, d - 40, sol - 92, 260, dt); e.face = -1; if (e.tEtat > 1.3) { e.etat = 'plane'; e.tEtat = 0; } }
      else if (et === 'plane') {
        if (Math.abs(J.x - e.x) > 60) m.cote = e.x > J.x ? 1 : -1;
        const cx = U.borne(J.x + m.cote * 200, g, d); this.va(e, cx, sol - 90 + Math.sin(e.t * 2.2) * 6, 230, dt); o.regarde(e);
        m.attente -= dt;
        if (m.attente <= 0 && o.peutAttaquer(e)) {
          const k = m.k++ % (m.phase === 2 ? 4 : 3); e.tEtat = 0;
          if (k === 0 || (k === 2 && m.phase === 2)) { e.etat = 'vise'; Sons.joue('alerte'); }
          else if (k === 1) { e.etat = 'monte'; m.dir = e.x > (g + d) / 2 ? -1 : 1; m.x0 = m.dir > 0 ? g - 10 : d + 10; m.x1 = m.dir > 0 ? d + 10 : g - 10; }
          else { e.etat = 'nasse'; m.n = 0; }
        }
      } else if (et === 'vise') {
        this.va(e, e.x, sol - 90, 60, dt); e.alerte = 1; if (e.tEtat < .5) { o.regarde(e); m.ang = this.angle(e); }
        if (e.tEtat >= .75) { e.etat = 'rafale'; e.tEtat = 0; m.n = 0; }
      } else if (et === 'rafale') {
        const N = m.phase === 2 ? 9 : 6; this.va(e, e.x - e.face * 20, sol - 94, 60, dt);
        if (e.tEtat >= m.n * .095) { this.nez(e); E.tire(E.px, E.py, m.ang + (m.n / (N - 1) - .5) * .62 * (m.k % 2 ? 1 : -1), R_PIE); m.n++; m.rec = 1; }
        if (m.n >= N) { e.etat = 'plane'; e.tEtat = 0; m.attente = m.phase === 2 ? 1 : 1.5; }
      } else if (et === 'monte') {
        // elle gagne le bord, se cabre ; la bande rouge marque toute la trajectoire 0,9 s avant
        this.va(e, m.x0, sol - 96, 330, dt); e.face = m.dir;
        if (e.tEtat > .55 && !m.bande) { m.bande = true; E.bande(m.x0, m.x1, sol, .95, m.dir); Sons.joue('alerte'); }
        if (e.tEtat >= 1.5) { e.etat = 'pique'; e.tEtat = 0; m.bande = false; m.porte = false; Sons.joue('tirLourd'); }
      } else if (et === 'pique') {
        e.vx = m.dir * 560; e.vy = U.vers(e.vy, U.borne((sol - 14 - e.y) * 9, -400, 520), 12, dt); e.alerte = 1; e.face = m.dir;
        if (!m.porte && J.vivant && Math.abs(J.x - e.x) < 46 && J.y > e.y - 50 && J.touche(24, m.dir, true, null)) m.porte = true;
        m.fum -= dt; if (m.fum <= 0) { m.fum = .04; Particules.gerbe(e.x - m.dir * 30, sol, 2, -m.dir, 1.2); }
        if ((e.x - m.x1) * m.dir >= -40 || e.tEtat > 1.6) { e.etat = 'souffle'; e.tEtat = 0; m.kAff = 2; Monde.secousse(.25); Particules.texte(e.x, e.y - 70, 'POINT FAIBLE', '#ffd66a', 13); }
      } else if (et === 'souffle') {
        this.va(e, U.borne(e.x, g, d), sol - 46, 120, dt); m.fum -= dt; if (m.fum <= 0) { m.fum = .14; E.fumee(e.x - e.face * 34, e.y - 30, 1, 7); }
        if (e.tEtat >= (m.phase === 2 ? 1.5 : 1.9)) { e.etat = 'plane'; e.tEtat = 0; m.kAff = 1; m.attente = .9; }
      } else if (et === 'clouee') {
        e.vx = U.vers(e.vx, 0, 8, dt); e.vy = U.vers(e.vy, (sol - 60 - e.y) * 2, 6, dt);
        if (e.tEtat >= 1.5) { e.etat = 'plane'; e.tEtat = 0; m.kAff = 1; m.attente = .7; }
      } else if (et === 'nasse') {
        this.va(e, (g + d) / 2, sol - 96, 200, dt); e.alerte = 1;
        if (e.tEtat >= .3 + m.n * .34 && m.n < 3) { const x = U.borne(J.x + (m.n === 0 ? 0 : m.n === 1 ? -112 : 112), g - 40, d + 60); E.zone(x, sol, 44, .95, 16); this.nez(e); Lumiere.rayon(E.px, E.py, x, sol, 2, '#ff2a3c', .8, false); Sons.joue('alerte'); m.n++; }
        if (e.tEtat >= 2.3) { e.etat = 'plane'; e.tEtat = 0; m.attente = 1.1; }
      }
    },
    nez(e) { const s = e.echelle; E.px = e.x + e.face * 54 * s; E.py = e.y - 26 * s; },
    angle(e) { this.nez(e); return Math.atan2((Joueur.y - 28) - E.py, Joueur.x - E.px); },
    pare(e, degats) { if (this.faible(e)) { e.pv -= degats; e.m.kAff = 2; } else e.m.kAff = 1; return false; },
    surCoup(e) { e.m.choc = 1; },
    surMort(e) {
      const y = e.y - 24;
      E.epave(e.x, y, 12, 5, '#262335'); E.epave(e.x, y, 6, 4, '#d4cdc2'); E.epave(e.x - e.face * 40, y, 4, 3.4, '#5aa8ff');
      for (let i = 0; i < 6; i++) E.boum(e.x + (U.rv() - .5) * 90, y + (U.rv() - .5) * 40, .7 + U.rv() * .8, .1 + i * .16);
      E.fumee(e.x, y, 8, 14); Monde.ralenti(.3, .7);
    },
    dessine(c, e) {
      const m = e.m, s = e.echelle, et = e.etat, t = e.t;
      D.eclair = e.eclair > .05 && !(m.ecl > 0);          // sous un tir nourri, elle ne reste pas blanche : un éclair bref, puis 0,16 s sans
      if (D.eclair) m.eclV = 1; else if (m.eclV) { m.eclV = 0; m.ecl = .16; }
      const inc = et === 'pique' ? .1 : et === 'monte' ? -.22 * Math.min(1, e.tEtat / .6) : et === 'souffle' ? .16 : et === 'clouee' ? Math.sin(t * 30) * .05 : U.borne(e.vx * e.face * .0011, -.18, .18);
      const rec = m.rec || 0, ch = m.choc || 0, p2 = m.phase === 2, rt = this.faible(e) ? t * .22 : t, hoq = p2 && ((t * 3) | 0) % 5 === 0;
      c.save(); c.translate(e.x - rec * 2.4 * e.face, e.y + ch * 2 + (hoq ? 1.5 : 0)); c.scale(s * e.face, s); c.translate(0, -24); c.rotate(inc - rec * .05 + (p2 ? Math.sin(t * 9) * .012 : 0)); c.translate(0, 24);
      // rotors carénés lointains
      E.rect(c, -30, -47, 3, 8, C.nuit); E.rotor(c, -28.5, -48, 19, p2 ? rt * .35 : rt); E.rect(c, 20, -48, 3, 8, C.nuit); E.rotor(c, 21.5, -49, 17, rt + 1);
      // pince : deux griffes qui s'ouvrent pendant la nasse et le piqué
      const ouv = et === 'nasse' || et === 'pique' ? .5 : .12 + Math.sin(t * 2) * .05;
      c.save(); c.translate(8, -8); c.rotate(ouv); c.translate(-8, 8); E.f(c, P_GRIFFE1, C.acierC); c.restore();
      c.save(); c.translate(19, -8); c.rotate(-ouv); c.translate(-19, 8); E.f(c, P_GRIFFE2, C.plaque); c.restore();
      E.f(c, P_QUEUE, C.nuit); E.f(c, P_QUEUE_C, C.bleu); E.f(c, [-86, -36, -98, -45, -92, -32], C.acier);
      E.f(c, P_VENTRE, C.os); E.f(c, [-30, -22, 40, -22, 36, -17, -32, -17], C.osO);
      E.f(c, P_DOS, C.acier); E.f(c, [-22, -40, 14, -42, 38, -34, 22, -35, -20, -34], C.acierC); E.f(c, P_NEZ, C.acierM);
      E.rect(c, -26, -24.4, 60, 1.6, NACRE); E.f(c, P_AILE, C.plaque);
      E.rect(c, -6, -44, 3, 9, C.nuit); E.rotor(c, -4.5, -45, 22, rt + 2);
      // avaries de la phase 2 : plaque arrachée qui bat, entaille noire, bandeau nacre qui saute
      if (p2) { c.save(); c.translate(-18, -38); c.rotate(.5 + Math.sin(t * 13) * .28); E.f(c, [0, 0, 13, -2, 12, 4, 1, 5], C.acierM); c.restore(); E.f(c, [-20, -39, -6, -40, -9, -34, -17, -33], C.nuit); if (hoq) E.rect(c, -26, -24.4, 60, 1.6, C.nuit); }
      // trappe du point faible : ouverte et fumante quand elle est essoufflée ou clouée
      if (this.faible(e) && !D.eclair) { c.fillStyle = ((t * 10) | 0) % 2 ? C.blanc : '#ffd66a'; c.fillRect(-14, -21, 20, 9); c.fillStyle = C.nuit; c.fillRect(-14, -21, 20, 1.6); }
      if (!D.eclair) { const cl = (et === 'vise' && ((e.tEtat * 14) | 0) % 2) || et === 'pique' || et === 'rafale'; c.fillStyle = C.nuit; D.poly(c, [40, -32, 53, -27.6, 49, -23, 40, -24]); c.fill(); c.fillStyle = this.faible(e) ? C.acierC : cl ? C.blanc : C.signal; D.poly(c, [42, -30.4, 51, -27.4, 48, -24.6, 42, -25.4]); c.fill(); }
      c.restore(); D.eclair = false;
    },
    lumiere(e, L) {
      if (e.mort) return;
      const m = e.m, et = e.etat; this.nez(e); const nx = E.px, ny = E.py;
      if (et === 'vise') { E.annonce(L, nx, ny, m.ang, e.tEtat / .75, '#ff8a2a', 520); E.annonce(L, nx, ny, m.ang - .31, e.tEtat / .75 * .5, '#ff8a2a', 300); E.annonce(L, nx, ny, m.ang + .31, e.tEtat / .75 * .5, '#ff8a2a', 300); }
      else if (et === 'pique') { L.halo(nx, ny, 26, '#ff2a3c', 1); L.rayon(e.x, e.y - 26, e.x - m.dir * 150, e.y - 26, 9, '#ff2a3c', .5, false); L.rayon(e.x, e.y - 14, e.x - m.dir * 110, e.y - 14, 4, '#ffb060', .5, true); }
      else if (et === 'monte') { const u = Math.min(1, e.tEtat / 1.5), cl = ((e.tEtat * (5 + u * 16)) | 0) % 2; L.halo(nx, ny, 10 + 16 * u, '#ff2a3c', .6 + .4 * cl); }
      else if (this.faible(e)) L.halo(e.x - e.face * 4, e.y - 16, 24, '#ffd66a', .7);
      else L.halo(nx, ny, 9, '#ff5a36', .75);
      L.halo(e.x - e.face * 88 * e.echelle, e.y - 34, 7, '#5aa8ff', .6);
      if (!E.enPlanche) Decors.refletLumiere(e.x, m.sol - 4, 40, et === 'pique' ? '#ff2a3c' : '#ff5a36', .5);
    }
  });

  // ══════ Le coursier, quand on le poursuit : il fuit vers la droite, se retourne acculé au bord du toit ══════
  Ennemis.def('coursier', {
    nom: 'Coursier', famille: 'A', perso: 'coursier', arme: null, pv: 60, boite: { l: 18, h: 54 }, vitesse: 232, masse: 1, score: 2000, ferraille: 12, special: 6, lisere: NACRE, entree: 0,
    init(e) { e.etat = ''; e.face = 1; },
    ia(e, dt, o) {
      const m = e.m; e.tEtat += dt;
      if (m.accule) { o.freine(e, dt); o.regarde(e); return; }
      e.face = 1; if (!o.marche(e, 1, e.def.vitesse, dt)) { m.bloque = (m.bloque || 0) + dt; if (m.bloque > .25) { m.accule = true; } }
    },
    surMort(e) { Tuyaux.coursierTombe = { x: e.x, y: e.y }; }
  });

  // ── filins des cordistes : tracés dans le monde AVANT les personnages (un filin de 250 unités ne tient pas dans le tampon de silhouette) ──
  const rendu0 = Ennemis.rendu;
  Ennemis.rendu = function (c) {
    const haut = Monde.cam.y - 12;
    for (const e of this.actifs) {
      if (e.def.id !== 'cordiste' || !Monde.visible(e.x, 160)) continue;
      const m = e.m, s = e.echelle * 1.12, a = m.a || 0, x0 = m.ax;
      if (e.mort && !m.treuil) {        // filin cassé : le bout fouette et remonte
        const u = Math.min(1, e.tMort / .45); if (u >= 1) continue;
        const yb = U.mix(m.hy - 60, haut, u), xb = x0 + Math.sin(e.tMort * 26) * 16 * (1 - u);
        c.strokeStyle = '#0e1226'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, haut); c.quadraticCurveTo(2 * x0 - xb, (haut + yb) / 2, xb, yb); c.stroke(); continue;
      }
      const x1 = e.mort ? e.x : e.x - Math.sin(a * .8) * 56 * s, y1 = e.mort ? e.y - 24 * s : e.y - 56 * s;
      // le filin vibre : ventre léger selon l'élan du pendule, frémissant après le rebond
      const ventre = e.mort ? 0 : U.borne((m.av || 0) * 5, -9, 9) + (m.reb || 0) * Math.sin(e.t * 40) * 3, mx = (x0 + x1) / 2 + ventre, my = (haut + y1) / 2;
      c.strokeStyle = '#0e1226'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x0, haut); c.stroke();
      c.strokeStyle = 'rgba(200,220,255,.45)'; c.lineWidth = .5; c.beginPath(); c.moveTo(x1 + .7, y1); c.quadraticCurveTo(mx + .7, my, x0 + .7, haut); c.stroke();
    }
    rendu0.call(this, c);
  };
  // minuteries des états visuels (sursaut, recul) et treuil de secours du cordiste abattu
  addEventListener('load', () => Jeu.chaquePas.push(function (dt) {
    for (const e of Ennemis.actifs) {
      const id = e.def.id; if (id !== 'cordiste' && id !== 'ventouse' && id !== 'pie') continue;
      const m = e.m; if (m.ecl > 0) m.ecl -= dt; if (m.choc > 0) m.choc = Math.max(0, m.choc - dt * 5.5); if (m.rec > 0) m.rec = Math.max(0, m.rec - dt * 7);
      if (e.mort && id === 'cordiste' && m.treuil) { e.vx = 0; e.vy = -90 - e.tMort * 520; e.x = U.vers(e.x, m.ax, 6, dt); }
    }
  }));
})();
