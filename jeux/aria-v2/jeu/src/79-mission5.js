'use strict';
// ───────── Mission 5 : « Hors réseau » (acte II) — station fantôme Saint-Martin, collecteur, carrières sous Denfert, ossuaire ─────────
//   1. station    INFILTRATION avec ARIA : Lampistes en ronde, Sondes pendues à la voûte. On ne tire pas : on passe dans l'ombre, on neutralise par le dos.
//                 Le dispensaire de la rue Bichat (choix C1 de la mission 2) ouvre son accès de service — un soin et une passerelle au-dessus des rondes — ou reste fermé.
//   2. collecteur COMBAT : la Brigade attend dans l'égout. La voix d'ARIA se troue, syllabe après syllabe, puis se tait (« HORS RÉSEAU »). La musique s'arrête avec elle.
//                 Si Tess a été sauvée (choix C2 de la mission 4), elle cloue l'arène par un regard de chaussée ; sinon l'arène est plus garnie.
//   3. carrières  INFILTRATION SANS ARIA : plus de marqueurs cyan sur les faisceaux, plus de voix ; Solal parle seul. Puis le poste d'écoute de la Brigade (arène).
//   4. ossuaire   le noir : on ne voit que ce que la perle éclaire, et elle clignote. La voix revient par syllabes ; dans les parasites, une autre voix de femme.
//                 Boss : le Limier. Puis ARIA revient (elle a compté son silence : la durée dite est la durée réelle), et la porte de Papi Fréquence s'ouvre.
// Conséquences enregistrées : Sauvegarde.d.choix.m05 = { alertes, silences, fantome, silenceAria (s), infirmiere, tess, plan } ; choix.base = true (la base est découverte) ;
//   choix.planArchives = true si le plan des archives a été ramassé (route sans Tess : la mission 6 en sera raccourcie).
// Choix lus : choix.relais ('coupe' | 'detour', défaut 'detour') et choix.tess ('sauvee' | autre, défaut : pas de Tess). Voir demandes/tour3-mission5.md.
// Essais : ?mission=m05&seq=0…3 · &c1=coupe|detour · &c2=sauvee|lachee · &pvboss=40 · &phase=2 · &debug=1 (état dans __etat().mission_etat)
const Mission5 = { etat: null };
(function () {
  const NACRE = '#bff8ff';
  const a = (...ids) => { for (const id of ids) if (Ennemis.liste[id]) return id; return 'tireur'; };
  const TIREUR = a('tireur'), MATRAQUEUR = a('matraqueur'), BOUCLIER = a('bouclier'), GUETTEUR = a('guetteur'), BOURDON = a('bourdon', 'guetteur');
  const ARMES = (U.params.armes ? String(U.params.armes).split(',') : ['moineau', 'parapluie', 'faucheuse']).filter(id => Armes.liste[id]);
  const DECORS = ['m05-station', 'm05-collecteur', 'm05-carrieres', 'm05-ossuaire'];
  const LIEUX = ['Station Saint-Martin · quai fantôme · 23 h 10', 'Collecteur du Faubourg · 23 h 17', 'Carrières · sous Denfert · heure inconnue', 'Ossuaire · galerie de Port-Mahon'];
  const NOIR = [0, .14, .5, .94];
  const duree = t => 1.5 + t.length * .042;
  function H(quand, qui, texte) { return { quand, qui, texte, duree: duree(texte) }; }
  function O(quand, texte, qui) { return { quand, qui: qui || 'ARIA', texte, duree: duree(texte), libre: true }; }
  function fer(liste, x, y, n, valeur) { for (let i = 0; i < n; i++) liste.push({ type: 'ferraille', x: x + i * 22, y, valeur: valeur || 2, quand: { x: x - 430 } }); return liste; }

  // ── terrain : un long sol découpé en dalles d'environ 560 (tampons raisonnables), les objets répartis ; les abris déclarent leur zone d'ombre ──
  let ABRIS = null;
  function abri(type, x, o) { const l = type === 'niche' ? 40 : type === 'pilier' ? 32 : 40; ABRIS.push([type === 'pilier' ? x + 40 : x, l]); return [type, x, o || {}]; }
  function sols(style, L, decos, plus) {
    const out = []; let x = 0;
    while (x < L) {
      let x1 = Math.min(L, x + 560); if (L - x1 < 220) x1 = L;
      for (let k = 0; k < 8 && x1 < L; k++) { if (decos.some(d => Math.abs(d[1] - x1) < 78)) x1 += 52; else break; }
      x1 = Math.min(x1, L);
      const g = 0;
      out.push({ x: x - g, l: x1 - x + g, style, deco: decos.filter(d => d[1] >= x && d[1] < x1).map(d => [d[0], d[1] - x + g, d[2] || {}]) }); x = x1;
    }
    return out.concat(plus || []);
  }

  const RT = Mission5.etat = { pret: false, iDecor: -1, phaseF: 0, c1: 'detour', tess: false, muette: false, tSil: 0, tCoupe: -1, revenue: false, tRetour: -1, morts: 0, renforts: 0,
    dit: {}, tFin: -1, tClou: -1, nClou: 0, cx: 0, papi: null, tessK: null, px: 0, tx: 0, plan: false, secrets: [], tPerle: 0, sauve: false, haut: null };
  const DISP = { ouvert: true }, NPC = { vx: 0, vy: 0, auSol: true, tire: false, visee: 0, etat: '', accroupi: false };
  const CLOU = { couleur: '#ffd66a', rayon: 3, portee: 560, perce: 1, poussee: 70 };
  const S_SIPHON = [], S_BASE = [], OSS = 620;

  function lit() {
    let ch = null; try { ch = Sauvegarde.d.choix || null; } catch (e) { ch = null; } ch = ch || {};
    const c1 = String(U.params.c1 || ch.relais || ch.c1 || 'detour'), c2 = String(U.params.c2 || ch.tess || ch.c2 || '');
    RT.c1 = /coup/.test(c1) ? 'coupe' : 'detour'; RT.tess = /sauv|tess|rattrap/.test(c2);
  }
  function unique(cle, qui, texte) { if (RT.dit[cle]) return false; RT.dit[cle] = true; Interface.dit(qui, texte, duree(texte)); return true; }
  function libre(cle, qui, texte) { if (RT.dit[cle] || Interface.voix || Interface.file.length) return false; return unique(cle, qui, texte); }
  function limier() { for (const e of Ennemis.actifs) if (e.def.id === 'limier' && !e.mort) return e; return null; }

  // nombre de secondes dit par ARIA : « quarante et une secondes », « deux minutes onze »
  const UN = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'], DIZ = ['', '', 'vingt', 'trente', 'quarante', 'cinquante'];
  function lettres(n) { n = Math.max(0, Math.min(59, n | 0)); if (n < 20) return UN[n]; const d = (n / 10) | 0, u = n % 10; return u === 0 ? DIZ[d] : u === 1 ? DIZ[d] + ' et une' : DIZ[d] + '-' + UN[u]; }
  function dureeDite(s) { s = Math.max(1, Math.round(s)); const m = Math.min(9, (s / 60) | 0), r = s % 60; let t = m ? (lettres(m) + (m > 1 ? ' minutes' : ' minute') + (r ? ' ' + lettres(r) : '')) : lettres(r) + (r > 1 ? ' secondes' : ' seconde'); return t.charAt(0).toUpperCase() + t.slice(1); }
  Mission5.dureeDite = dureeDite;

  function prepare(M) {
    RT.pret = true; RT.iDecor = -1; RT.phaseF = 0; RT.muette = M.i >= 2; RT.tSil = M.i >= 3 ? 60 : 0; RT.tCoupe = -1; RT.revenue = false; RT.tRetour = -1; RT.morts = Joueur.stats.morts; RT.renforts = 0;
    RT.dit = {}; RT.tFin = -1; RT.tClou = -1; RT.nClou = 0; RT.plan = false; RT.tPerle = 0; RT.sauve = false; RT.haut = null; RT.fuis = 0;
    lit();
    Sous.reset(); Sous.atelier = 0; Sous.aria = RT.muette ? 0 : 1; Sous.noir = NOIR[M.i]; Sous.fondu = M.i > 0 ? 1 : 0; Sous.surAlarme = alarme;
    for (let k = 0; k < M.seqs.length; k++) for (const o of (M.seqs[k].def.abris || [])) Sous.ombre(M.seqs[k].x0 + o[0] - o[1], M.seqs[k].x0 + o[0] + o[1]);
    // C1 — le dispensaire : ouvert, il offre un soin et une passerelle de service au-dessus des rondes ; fermé, rien
    DISP.ouvert = RT.c1 === 'detour';
    if (DISP.ouvert) { const x0 = M.seqs[0].x0; Monde.plateformes.push({ x: x0 + 1800, y: 266, l: 52, fine: true, deco: null, style: 'caisse', graine: 5101, tampon: null }, { x: x0 + 1862, y: 236, l: 372, fine: true, deco: null, style: null, graine: 5102, tampon: null }); }
    // C2 — Tess : sauvée, elle cloue l'arène du collecteur ; sinon l'arène est plus garnie
    const v = S_SIPHON[0]; if (v) v.ennemis = RT.tess ? S_BASE : S_BASE.concat(S_SIPHON[1]);
    RT.secrets.length = 0;
    RT.secrets.push({ id: 'cassette-C5', seq: 1, x: M.seqs[1].x0 + 1090, y: 196, pris: false, nom: 'C5 · DISPUTE AU CENTRAL', mot: 'CASSETTE' });
    RT.secrets.push({ id: 'dossier-D5', seq: 2, x: M.seqs[2].x0 + 1225, y: 196, pris: false, nom: 'D5 · OPÉRATEURS PRÉCÉDENTS', mot: 'DOSSIER' });
    if (!RT.tess) RT.secrets.push({ id: 'plan', seq: 2, x: M.seqs[2].x0 + 2395, y: 252, pris: false, nom: 'PLAN DES ARCHIVES', mot: 'PLAN' });
    const s3 = M.seqs[3]; RT.px = s3.x0 + OSS + 1672; RT.tx = s3.x0 + OSS + 1716;
    if (!RT.papi) { RT.papi = new Squelette.Corps('m05-papi'); RT.papi._d = c => RT.papi.dessine(c); RT.tessK = new Squelette.Corps(Persos.liste.tess ? 'tess' : 'm05-tess'); RT.tessK._d = c => RT.tessK.dessine(c); }
  }

  // une sentinelle a donné l'alerte : renforts par les deux bouts, et ARIA (si elle est encore là) change de ton
  function alarme(src) {
    const M = Missions, S = M.seq(); RT.renforts++;
    M.place(S, { type: TIREUR, cote: 'droite' }, S.def.id + ':alerte', false); M.place(S, { type: MATRAQUEUR, cote: 'gauche' }, S.def.id + ':alerte', false);
    if (M.i === 2) M.place(S, { type: TIREUR, cote: 'gauche' }, S.def.id + ':alerte', false);
    Interface.tais();
    if (!RT.muette) { if (!unique('al1', 'ARIA', 'Vu. Maintenant je les marque tous. Tire.')) unique('al2', 'ARIA', 'Encore vu. Je ne juge pas. Je compte.'); }
    else if (!unique('al3', 'SOLAL', 'Raté. Personne pour me le dire, au moins.')) unique('al4', 'SOLAL', 'Encore.');
  }

  function sauve(M) {
    if (RT.sauve) return; RT.sauve = true;
    try {
      const d = Sauvegarde.d; d.choix = d.choix || {};
      d.choix.m05 = { alertes: Sous.nAlertes, silences: Sous.nSilences, fantome: Sous.nAlertes === 0, silenceAria: Math.round(RT.tSil), infirmiere: RT.c1 === 'detour', tess: RT.tess, plan: RT.plan };
      d.choix.base = true; if (RT.plan) d.choix.planArchives = true;
      if (!(Jeu.auto && !Jeu.ecritEnAuto)) Sauvegarde.ecrit();
    } catch (err) { }
  }

  function chaque(M, S, dt) {
    const J = Joueur, P = Particules, C = Monde.cam, i = M.i;
    if (!RT.pret) prepare(M);
    // ── changement de lieu sous un fondu au noir ──
    if (RT.iDecor !== i) {
      if (RT.iDecor < 0 && i === 0) { RT.iDecor = 0; if (!Decors.actuel || Decors.actuel.id !== DECORS[0]) Decors.charge(DECORS[0]); }
      else { Sous.fondu = Math.min(1, Sous.fondu + dt / .2); if (Sous.fondu >= 1) { Decors.charge(DECORS[i]); RT.iDecor = i; Sous.noir = NOIR[i]; } }
    } else if (Sous.fondu > 0) Sous.fondu = Math.max(0, Sous.fondu - dt / .45);
    Sous.maj(dt);
    // joint de deux dalles : Ennemis.marche arrête net un marcheur lent (porte-bouclier) 4 unités avant le joint et il n'en repart plus — on le pousse au-delà du point mort (demandes/tour3-mission5.md)
    for (const e of Ennemis.actifs) {
      const p = e.pf; if (e.mort || e.def.vol || !e.auSol || !p || p.fine || Math.abs(e.vx) > 6) continue;
      const r = p.x + p.l; if (e.x > r - 20.5 && e.x < r - 15) e.x = r - 13.5; else if (e.x < p.x + 20.5 && e.x > p.x + 15) e.x = p.x + 13.5;
    }
    // ── ARIA : présente, trouée, muette, revenue ──
    if (RT.tCoupe >= 0) {                     // la coupure (fin du collecteur)
      RT.tCoupe += dt; Sous.aria = RT.tCoupe < 1.2 ? (((RT.tCoupe * 13) | 0) % 2 ? .9 : .15) * (1 - RT.tCoupe / 1.3) : 0;
      if (RT.tCoupe > 1.2 && !RT.muette) { RT.muette = true; RT.tSil = 0; Interface.tais(); Sons.musique(null); Sons.joue('bouclierCasse'); P.texte(J.x, J.y - 96, 'HORS RÉSEAU', NACRE, 15); P.anneau(J.x, J.y - 40, 60, NACRE, .5); }
      if (RT.tCoupe > 3.2) unique('aria1', 'SOLAL', 'ARIA ?');
      if (RT.tCoupe > 6.2) { unique('aria2', 'SOLAL', '…ARIA.'); RT.tCoupe = -1; }
    }
    if (RT.muette && !RT.revenue) { RT.tSil += dt; Sous.aria = RT.tCoupe >= 0 ? Sous.aria : 0; }
    const cibleNoir = RT.revenue ? .62 : NOIR[i]; if (RT.iDecor === i) Sous.noir = U.vers(Sous.noir, cibleNoir, 1.2, dt);
    // la perle : pleine tant qu'ARIA est là ; faible quand elle se tait ; elle clignote dans l'ossuaire
    RT.tPerle += dt;
    let pe = RT.muette && !RT.revenue ? .38 : 1;
    if (i === 3 && !RT.revenue) { const k = Math.sin(RT.tPerle * 5.3) + Math.sin(RT.tPerle * 13.1) * .6; pe = k > .25 ? .95 : k > -.4 ? .4 : .1; if (Interface.voix && (Interface.voix.qui === 'ARIA' || Interface.voix.qui === 'VOIX')) pe = 1; if (limier()) pe = Math.max(pe, .55); }
    Sous.perle = U.vers(Sous.perle, pe, 18, dt);

    // ── séquence 1 : premières leçons, le dispensaire ──
    if (i === 0) {
      if (Sous.nSilences >= 1) libre('s1', 'ARIA', 'Propre. Il respire. Il fera son rapport demain.');
      if (Sous.nSilences >= 3 && Sous.nAlertes === 0) libre('s3', 'ARIA', 'Trois sans un bruit. Je ne dis rien. Je compte.');
      const dx = J.x - S.x0;
      if (dx > 1560 && !RT.dit.disp) {
        RT.dit.disp = true; Interface.tais();
        if (DISP.ouvert) { Interface.dit('INFIRMIÈRE', 'Kerouane ? La nuit du relais, vous avez fait le tour par les écluses. Onze lits. Montez par la réserve, je n\'ai rien vu.', 5.6); Butin.cree('soin', S.x0 + 1722, 262, 40, 0, -120); }
        else { Interface.dit('INFIRMIÈRE', 'Quatre minutes de batterie, onze lits, et vous. Je vous ai vu sur les caméras, cette nuit-là. Passez votre chemin.', 5.4); Interface.dit('ARIA', 'Elle a raison de fermer. Je ne dis pas ça pour te faire plaisir.', 3.6); }
      }
    }
    // ── séquence 2 : Tess cloue l'arène par le regard de chaussée ──
    if (i === 1 && RT.tess) {
      const v = S.vagues.siphon;
      if (v && !v.finie && v.t > 6 && RT.tClou < 0 && RT.nClou === 0) { RT.tClou = 0; RT.cx = S.x0 + S_SIPHON[2]; Interface.tais(); Interface.dit('TESS', 'Bouge pas, la voix. Je cloue.', 2.2); Sons.joue('alerte'); }
      if (RT.tClou >= 0) {
        RT.tClou += dt;
        if (RT.tClou > .8 && RT.nClou < 12 && RT.tClou > .8 + RT.nClou * .13) {
          RT.nClou++; let c = null, dm = 1e9; for (const e of Ennemis.actifs) { if (e.mort || e.intouchable || !Monde.visible(e.x, 0)) continue; const d = Math.abs(e.x - RT.cx) + (RT.nClou % 3) * 90 * U.r(); if (d < dm) { dm = d; c = e; } }
          const y0 = Monde.cam.sol - 128; if (c) { Tirs.tire(RT.cx, y0, Math.atan2((c.y - c.boite.h * .5) - y0, c.x - RT.cx), 900, 34, true, CLOU); P.eclairBouche(RT.cx, y0, U.PI / 2, '#ffd66a', 1.2); Sons.joue('tir'); }
        }
        if (RT.tClou > 3) { RT.tClou = -1; Interface.dit('TESS', 'C\'est tout ce que j\'ai. Je passe par les toits. On se voit chez Papi.', 3.6); }
      }
    }
    // ── séquence 3 : Solal parle seul ──
    if (i === 2 && Sous.nSilences > (RT.sil3 || 0) && RT.dit.s3a !== true && RT.iDecor === 2) libre('s3a', 'SOLAL', 'Elle aurait dit « propre ».');
    // ── séquence 4 : le Limier, le retour d'ARIA, la porte de Papi ──
    if (i === 3) {
      const e = limier();
      if (U.params.debug && e && e.tVu >= 1.2) { const h = (e.y - e.boite.h - C.y) * Ecran.ZM; if (RT.haut == null || h < RT.haut) RT.haut = h; }
      if (S.bossVu && S.bossMort && !RT.revenue) {
        if (RT.tRetour < 0) { RT.tRetour = 0; Sons.musique(null); }
        RT.tRetour += dt;
        if (RT.tRetour > 1.6) {
          RT.revenue = true; Sous.aria = 1; Sons.musique('toits'); Sons.joue('bouclierPlein'); P.anneau(J.x, J.y - 40, 90, '#5cecff', .6); Interface.tais();
          Interface.dit('ARIA', '…là. Je suis là. ' + dureeDite(RT.tSil) + ' sans toi. C\'était long. Je ne savais pas que je mesurais ça.', 6.2);
          Interface.dit('SOLAL', 'C\'était qui, la voix ?', 2.2);
          Interface.dit('ARIA', 'Une archive. Tu ne m\'avais pas demandé si j\'en avais.', 3.8);
        }
      }
      if (S.bossVu && S.bossMort) {
        const fin = S.x0 + OS + 1640; if (!Monde.arene()) Monde.maxX = Math.min(Monde.maxX, fin + 250);
        if (J.x > fin - 52) { J.x = fin - 52; if (J.vx > 0) J.vx = 0; }             // il s'arrête sur le seuil, face à la porte
        if (J.x > S.x0 + OS + 1330 && RT.revenue) Sous.atelier = Math.min(1, (Sous.atelier || 0) + dt * 1.1);
        // Papi n'ouvre la bouche qu'une fois le retour d'ARIA entendu en entier : c'est la réplique de la mission, on ne la coupe pas
        if (J.x > S.x0 + OS + 1500 && RT.revenue && RT.tFin < 0 && (RT.tRetour > 16 || (!Interface.voix && !Interface.file.length))) {
          RT.tFin = 0; Sons.joue('reprise');
          Interface.dit('PAPI FRÉQUENCE', 'Mets-la sur la table, ta copine. Voilà. Maintenant on peut dire du mal.', 5);
          if (RT.tess) Interface.dit('TESS', 'Je te l\'avais dit, Papi. Il court comme quelqu\'un qui écoute une voix.', 4);
          else Interface.dit('ARIA', 'Il y a des fils partout. Je vous entends, vous savez.', 3.4);
          sauve(M);
        }
        if (RT.tFin >= 0) { RT.tFin += dt; if (RT.tFin > (RT.tess ? 10.2 : 9.6) || (RT.tFin > 6 && !Interface.voix && !Interface.file.length)) M.termine(); }
      }
      // les deux silhouettes sur le seuil
      if (Sous.atelier > .5) { const K = RT.papi; K.x = U.vers(K.x || RT.px + 26, RT.px, 3, dt); K.y = Monde.SOL; K.face = -1; NPC.vx = Math.abs(K.x - RT.px) > 1 ? -40 : 0; K.maj(dt, NPC); if (RT.tess) { const T = RT.tessK; T.x = RT.tx; T.y = Monde.SOL; T.face = -1; NPC.vx = 0; T.maj(dt, NPC); } }
    }
    // ── secrets ──
    for (const s of RT.secrets) {
      if (s.pris || s.seq !== i || !J.vivant || Math.abs(J.x - s.x) > 20 || Math.abs(J.y - 28 - s.y) > 36) continue;
      s.pris = true; P.anneau(s.x, s.y, 46, NACRE, .5); P.impact(s.x, s.y, -1.57, NACRE, 12); P.texte(s.x, s.y - 18, s.nom, NACRE, 12); J.score += 500; Sons.joue('bouclierPlein'); Monde.ralenti(.35, .25);
      if (s.id === 'plan') { RT.plan = true; M.trouve('module-plan-archives'); Interface.dit('SOLAL', 'Les quatre tours de Tolbiac, étage par étage. Quelqu\'un a déjà voulu y entrer.', 4.4); }
      else { M.trouve(s.id); if (s.id === 'cassette-C5') Interface.dit('ARIA', 'Une cass…te. Deux voix qui se dis…tent au central. Écoute-la sans m…i.', 4.4); else Interface.dit('SOLAL', 'Voltigeur 3. Voltigeur 7. Voltigeur 9. Tous rayés. Le 12 est écrit au crayon.', 4.6); }
    }
    // ── reprise après une mort ──
    if (J.stats.morts > RT.morts) {
      RT.morts = J.stats.morts; Sous.alerte = 0; RT.tClou = -1; RT.nClou = 0; Interface.file.length = 0;
      if (!RT.muette || RT.revenue) libre('m' + (RT.morts % 3), 'ARIA', ['Respire. Je te remets au dernier endroit où tu allais bien.', 'On reprend. Sous terre, personne ne nous a vus tomber.', 'Ne t\'excuse pas. Recommence.'][RT.morts % 3]);
    }
  }

  const T_DOS = { taille: 5.6, graisse: 700, esp: 1.4, couleur: NACRE };
  function dessineMonde(c, t) {
    const C = Monde.cam, lv = Monde.largeurVue(), L = Lumiere, D = Dessin, i = Missions.i;
    Sous.dessine(c, t);
    for (const s of RT.secrets) {
      if (s.pris || s.seq !== i || s.x < C.x - 40 || s.x > C.x + lv + 40) continue;
      const y = s.y + Math.sin(t * 2.4) * 2.5, b = .5 + .5 * Math.sin(t * 3.1), x = s.x;
      L.halo(x, y, 20 + 6 * b, NACRE, .55 + .25 * b); L.rayon(x, y - 22 - 8 * b, x, y + 22 + 8 * b, 1.6, NACRE, .35, false);
      c.save(); c.translate(x, y);
      if (s.mot === 'CASSETTE') { c.fillStyle = '#2a2c44'; c.fillRect(-9, -6, 18, 12); c.fillStyle = '#ff7aa8'; c.fillRect(-9, -6, 18, 3); c.fillStyle = '#e8e4f4'; c.fillRect(-6, -1, 12, 4); c.fillStyle = '#17132a'; c.fillRect(-4, 0, 2.4, 2.4); c.fillRect(1.6, 0, 2.4, 2.4); }
      else { D.poly(c, [-6, -7.5, 5, -8, 7, 7, -5, 7.6]); c.fillStyle = '#e8e4f4'; c.fill(); D.poly(c, [-7.4, -5.6, 3, -6.4, 6, 8, -6, 8.6]); c.fillStyle = s.mot === 'PLAN' ? '#8fd0e8' : '#d9b06a'; c.fill(); c.fillStyle = '#17132a'; c.fillRect(-4.4, -.6, 7, 1); c.fillRect(-4.2, 2, 5, 1); c.fillStyle = '#ff5a36'; c.fillRect(1.6, 4.4, 3, 2); }
      c.restore();
      if (Math.abs(Joueur.x - x) < 150) D.texte(c, s.mot, x, y - 17, T_DOS);
    }
    // Papi Fréquence (et Tess) sur le seuil de l'atelier
    if (i === 3 && Sous.atelier > .5 && RT.papi) {
      const K = RT.papi, p = Monde.solSous(K.x, K.y - 4), a = Math.min(1, (Sous.atelier - .5) * 4);
      L.silhouette(c, K.x, K.y - 28, 58, K.perso.lisere, K.face, p ? Decors.reflet(p, 1) : null, K._d, a);
      const o = Persos.oreille(K); L.halo(o[0], o[1], 5, '#ffb347', .7 * a);
      if (RT.tess) { const T = RT.tessK; L.silhouette(c, T.x, T.y - 28, 58, T.perso.lisere, T.face, p ? Decors.reflet(p, 1) : null, T._d, a); }
    }
  }

  // ── le robot d'essai apprend l'infiltration (attendre dans l'ombre, passer dans le dos, glisser à travers la tache d'une Sonde) et le Limier ──
  function robot(E, J, dt) {
    if (!J.vivant || Missions.finie) return;
    if (!Monde.arene()) for (const e of Ennemis.actifs) if (!e.mort && !e.def.vol && e.y > J.y + 30 && Math.abs(e.x - J.x) < 90) { E.mx = 1; break; }      // perché au-dessus de quelqu'un : on avance
    if (Robot.rate()) return;
    const b = limier();
    if (b) {
      const m = b.m, et = b.etat; let saute = false;
      // acculé contre un bord avec le Limier sur lui : il traverse (le Limier ne blesse pas au contact hors charge) et reprend du champ
      const g = Monde.minX + J.R.margeArene, d = Monde.maxX - J.R.margeAreneD;
      if (RT.fuis) { E.mx = RT.fuis; if ((J.x - b.x) * RT.fuis > 190 || (RT.fuis < 0 ? J.x < g + 30 : J.x > d - 30)) RT.fuis = 0; }
      else if (Math.abs(J.x - b.x) < 150 && et !== 'charge') { if (J.x > d - 50 && b.x < J.x) RT.fuis = -1; else if (J.x < g + 50 && b.x > J.x) RT.fuis = 1; }
      if (et === 'balaye') { const d = (J.x - m.hx) * m.dir * (m.retour ? -1 : 1); if (d > -24 && d < 200) saute = true; }
      if (et === 'bvise' && b.tEtat > .5) { const d = (J.x - b.x) * m.dir; if (d > 0 && d < 250) saute = true; }
      if (et === 'charge') { const d = (J.x - b.x) * m.dir; if (d > -50 && d < 250) saute = true; }
      if (et === 'cvise' && b.tEtat > .5) { const d = (J.x - b.x) * m.dir; if (d > 0 && d < 190) saute = true; }
      if (saute) { if (J.auSol) E.sautP = true; else if (J.vy > 40 && J.sautsAir > 0) E.sautP = true; E.saut = true; Robot.tenir = Math.max(Robot.tenir, .22); E.esquiveP = false; }
      return;
    }
    if (Sous.alerte > 0) return;
    let s = null, dm = 1e9, combat = false;
    for (const e of Ennemis.actifs) {
      if (e.mort) continue;
      if (!e.intouchable) { if (Monde.visible(e.x, 0)) combat = true; continue; }
      if (!e.def.sentinelle) continue;
      const fin = e.def.id === 'sonde' ? e.m.ax + e.m.b + Sous.DEMI + 30 : e.x + 30, d = e.x - J.x;
      if (fin < J.x || d > 470) continue;
      if (d < dm) { dm = d; s = e; }
    }
    if (!s || combat) return;
    E.special = false;
    if (s.def.id === 'sonde') {
      const dz = s.m.sx - J.x;
      if (Math.abs(dz) < 66) { if (dz > -34 && J.esquives > 0 && J.etat === '' && J.auSol) { E.mx = 1; E.esquiveP = true; } else E.mx = dz > 0 ? -1 : 1; }
      else if (dz > 0 && dz < 120) E.mx = J.esquives > 0 ? 1 : (dz < 96 ? -1 : 0);
      else E.mx = 1;
      return;
    }
    const d = s.x - J.x;
    if (d < 0 || s.face > 0) { E.mx = 1; return; }                // dos tourné (ou déjà dépassé) : on fonce
    if (Sous.cache) { E.mx = 0; return; }                         // dans l'ombre : on le laisse venir ou faire demi-tour
    const o = Sous.ombreVers(J.x, J.x - 260, s.x - Sous.PORTEE - 26);
    if (o === o) E.mx = Math.abs(o - J.x) < 8 ? 0 : Math.sign(o - J.x);
    else E.mx = d < Sous.PORTEE + 46 ? -1 : (d < Sous.PORTEE + 90 ? 0 : 1);
  }

  // ══════════ les séquences ══════════
  const SEQS = [];
  // ── 1. LA STATION ──
  ABRIS = [];
  SEQS.push({ id: 'station', longueur: 3040, depart: 70, lieu: LIEUX[0], abris: ABRIS,
    terrain: sols('quai', 3040, [['banc', 150], ['lampe', 250], abri('guerite', 400), ['relais', 760], ['banc', 860], abri('baches', 985), ['lampe', 1130], ['relais', 1440], ['banc', 1590], ['dispensaire', 1722, DISP],
      abri('baches', 1960), ['lampe', 2040], abri('guerite', 2140, { texte: 'LAMPISTERIE' }), ['relais', 2330], ['lampe', 2560], ['banc', 2650], ['relais', 2790], ['lampe', 2900], ['echelle', 2975]]),
    dialogues: [
      H({ debut: true }, 'ARIA', 'Station Saint-Martin. Fermée en 1939, jamais rouverte. La Brigade y a posé ses oreilles.'),
      H({ x: 130 }, 'SOLAL', 'Tu grésilles.'),
      H({ x: 190 }, 'ARIA', 'Je descends mal. Sous terre, je te perds par morceaux.'),
      H({ x: 300 }, 'ARIA', 'Lampiste. Je ne marque pas ceux qui ne t\'ont pas vu : tire, et ils le sauront tous. Passe dans son dos.'),
      O({ x: 820 }, 'Celui-là vient vers toi. Les bâches : dans le noir, il ne te voit pas. Laisse-le venir.'),
      O({ x: 1190 }, 'Une Sonde. Sa lumière ne te voit pas si tu glisses au travers. Ou saute, et arrache-la.'),
      O({ x: 2250 }, 'La trappe, au bout du quai. Dessous, le collecteur. Et encore moins de moi.'),
      H({ x: 2600 }, 'ARIA', 'Soudée. Je force le verrou par leur relais. Ça va s\'entendre. Tiens le quai.'),
      H({ vague: 'trappe' }, 'ARIA', 'Ouverte. Tu as tenu le quai, j\'ai compté les secondes. On ne dira pas combien.')
    ],
    vagues: [
      { id: 'ronde1', quand: { debut: true }, reprise: true, densite: 9, ennemis: [{ type: 'lampiste', x: 640, options: { ronde: [-30, 190], sens: 1 } }, { type: 'lampiste', x: 1290, options: { ronde: [-320, 20], sens: -1 } }] },
      { id: 'ronde2', quand: { x: 760 }, reprise: true, densite: 9, ennemis: [{ type: 'sonde', x: 1420, y: 162, options: { balai: [-120, 120], periode: 4.6 } }] },
      { id: 'ronde3', quand: { x: 1250 }, densite: 9, ennemis: [{ type: 'lampiste', x: 2060, options: { ronde: [-110, 120], sens: -1 } }, { type: 'lampiste', x: 2300, options: { ronde: [-60, 90], sens: 1 } }, { type: 'sonde', x: 2420, y: 162, options: { balai: [-90, 60], periode: 3.8, phase: .4 } }] },
      // DÉFENSE D'UN POINT : ARIA force la trappe, le bruit rameute la Brigade par les deux bouts du quai. Ici elle marque tout : on tire.
      { id: 'trappe', quand: { x: 2610 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, cote: 'droite', retard: .6 }, { type: MATRAQUEUR, cote: 'gauche', retard: 1.2 }, { type: BOURDON, cote: 'droite', y: 180, retard: 2.4 },
        { type: 'lampiste', cote: 'gauche', retard: 4, options: { eveille: true } }, { type: BOUCLIER, cote: 'droite', retard: 6 }, { type: 'sonde', cote: 'gauche', y: 184, retard: 7.6, options: { eveille: true } },
        { type: TIREUR, cote: 'gauche', retard: 9.6 }, { type: MATRAQUEUR, cote: 'droite', retard: 11.2 }, { type: 'lampiste', cote: 'droite', retard: 13, options: { eveille: true } }, { type: BOURDON, cote: 'gauche', y: 176, retard: 14.6 },
        { type: TIREUR, cote: 'droite', retard: 16.6 }, { type: MATRAQUEUR, cote: 'gauche', retard: 18 },
        { type: BOUCLIER, cote: 'gauche', retard: 20.4 }, { type: 'sonde', cote: 'droite', y: 178, retard: 21.8, options: { eveille: true } }, { type: TIREUR, cote: 'gauche', retard: 23.4 }, { type: 'lampiste', cote: 'droite', retard: 24.8, options: { eveille: true } },
        { type: MATRAQUEUR, cote: 'droite', retard: 26.6 }, { type: BOURDON, cote: 'gauche', y: 172, retard: 27.8 }] }
    ],
    butin: fer(fer(fer([{ type: 'soin', x: 1560, y: 270, valeur: 25, quand: { x: 1200 } }, { type: 'soin', x: 2900, y: 270, valeur: 40, quand: { vague: 'trappe' } }], 300, 282, 4), 1100, 282, 4, 3), 1880, 216, 8, 3),
    evenements: [{ quand: { debut: true }, fait(M) { prepare(M); if (RT.tess) { Interface.dit('TESS', 'Psst. La grille, en haut. Papi t\'attend dessous. Moi je passe par les toits : pas de réseau, pas de problème.', 5); Interface.dit('ARIA', 'Elle n\'a toujours pas de perle. Je ne la vois toujours pas.', 3.2); } } }]
  });
  // ── 2. LE COLLECTEUR ──
  ABRIS = [];
  for (const e of [{ type: TIREUR, cote: 'droite' }, { type: MATRAQUEUR, cote: 'droite', retard: .7 }, { type: 'lampiste', cote: 'gauche', retard: 1.8, options: { eveille: true } }, { type: 'sonde', cote: 'droite', y: 190, retard: 3, options: { eveille: true } },
    { type: BOUCLIER, cote: 'droite', retard: 4.6 }, { type: BOURDON, cote: 'gauche', y: 180, retard: 5.6 }, { type: TIREUR, cote: 'droite', retard: 7.2 }, { type: MATRAQUEUR, cote: 'gauche', retard: 8.6 },
    { type: 'sonde', cote: 'gauche', y: 180, retard: 9.8, options: { eveille: true } }, { type: 'lampiste', cote: 'droite', retard: 11, options: { eveille: true } }, { type: MATRAQUEUR, cote: 'droite', retard: 12.4 },
    { type: TIREUR, cote: 'gauche', retard: 14.2 }, { type: BOUCLIER, cote: 'droite', retard: 15.6 }, { type: 'sonde', cote: 'droite', y: 174, retard: 17, options: { eveille: true } }, { type: 'lampiste', cote: 'gauche', retard: 18.6, options: { eveille: true } }, { type: MATRAQUEUR, cote: 'droite', retard: 20 }]) S_BASE.push(e);
  const V_SIPHON = { id: 'siphon', quand: { x: 1760 }, verrou: true, densite: 3, ennemis: S_BASE };
  S_SIPHON.push(V_SIPHON, [{ type: TIREUR, cote: 'gauche', retard: 3.8 }, { type: BOURDON, cote: 'droite', y: 170, retard: 6.4 }, { type: TIREUR, cote: 'gauche', retard: 10.4 }], 1900);
  SEQS.push({ id: 'collecteur', longueur: 2760, depart: 70, lieu: LIEUX[1], abris: ABRIS, secrets: ['cassette-C5'],
    terrain: sols('egout', 2760, [['applique', 120], ['plaque', 250, { texte: 'RUE DU FAUBOURG DU TEMPLE', h: 80 }], ['vanne', 420], ['regard', 560], ['applique', 700], ['balise', 860], ['applique', 1000], ['plaque', 1180, { texte: 'COLLECTEUR N° 5', h: 84 }], ['regard', 1330], ['vanne', 1480], ['applique', 1600],
      ['applique', 1790], ['regard', 1900], ['applique', 2010], ['balise', 2120], ['plaque', 2260, { texte: 'RUE BICHAT', h: 80 }], ['applique', 2400], ['vanne', 2540], ['echelle', 2700]],
      [{ x: 640, l: 56, y: 266, fine: true, style: 'caisse' }, { x: 960, l: 56, y: 266, fine: true, style: 'caisse' }, { x: 1020, l: 150, y: 232, fine: true }, { x: 1430, l: 56, y: 266, fine: true, style: 'caisse' }]),
    dialogues: [
      H({ debut: true }, 'ARIA', 'Collecteur du faubourg. Ils t\'at…endent. Ici, je mar…ue tout.'),
      O({ vague: 'descente' }, 'Tu vois ? Quand je p…rle, tu tires mieux. Statisti…ement.'),
      H({ x: 820 }, 'SOLAL', 'Je t\'entends une syllabe sur deux.'),
      H({ x: 900 }, 'ARIA', 'Alors je choi…s les bonnes.'),
      O({ x: 1700 }, 'Ils fer…ent le siphon. Res…e loin des b…rds.'),
      H({ vague: 'siphon' }, 'ARIA', 'Volti…r. Sous qua…nte mètres je ne…'),
      O({ x: 2560 }, 'D\'accord. Tout seul, alors.', 'SOLAL')
    ],
    vagues: [
      { id: 'descente', quand: { x: 150 }, densite: 3, ennemis: [{ type: TIREUR, x: 540 }, { type: MATRAQUEUR, x: 480, retard: .4 }, { type: BOURDON, cote: 'droite', y: 190, retard: 1.2 }, { type: TIREUR, x: 720, retard: 1.8 }, { type: 'lampiste', x: 800, retard: 2.6, options: { eveille: true } }] },
      { id: 'vannes', quand: { x: 880 }, densite: 3, reprise: true, ennemis: [{ type: BOUCLIER, x: 1240 }, { type: TIREUR, x: 1350, retard: .5 }, { type: 'sonde', cote: 'droite', y: 186, retard: 1.2, options: { eveille: true } }, { type: MATRAQUEUR, cote: 'gauche', retard: 2 }, { type: 'lampiste', x: 1400, retard: 2.4, options: { eveille: true } }, { type: BOURDON, cote: 'droite', y: 180, retard: 3.2 }] },
      V_SIPHON,
      { id: 'fuite', quand: { x: 2300 }, densite: 3, ennemis: [{ type: TIREUR, x: 2600 }, { type: GUETTEUR, cote: 'droite', y: 180, retard: .8 }, { type: MATRAQUEUR, cote: 'gauche', retard: 1.4 }, { type: 'lampiste', cote: 'droite', retard: 2.6, options: { eveille: true } }, { type: 'sonde', cote: 'gauche', y: 182, retard: 3.8, options: { eveille: true } }, { type: TIREUR, cote: 'droite', retard: 5 }] }
    ],
    butin: fer(fer(fer([{ type: 'soin', x: 1560, y: 270, valeur: 40, quand: { x: 1200 } }, { type: 'soin', x: 2240, y: 270, valeur: 35, quand: { vague: 'siphon' } }], 260, 282, 4), 1030, 212, 5, 3), 2420, 282, 4, 3),
    evenements: [{ quand: { vague: 'siphon' }, fait() { RT.tCoupe = 0; } }]
  });
  // ── 3. LES CARRIÈRES ──
  ABRIS = [];
  SEQS.push({ id: 'carrieres', longueur: 2640, depart: 70, lieu: LIEUX[2], abris: ABRIS, secrets: ['dossier-D5'],
    terrain: sols('carriere', 2640, [['gravure', 150, { texte: 'RUE DE LA TOMBE-ISSOIRE' }], ['applique', 250, { h: 96 }], abri('pilier', 330, { texte: '12 G' }), ['balise', 520], ['applique', 700, { h: 96 }], ['wagonnet', 800], abri('niche', 1085), ['gravure', 1300, { texte: 'RUE D\'ALÉSIA' }], ['applique', 1420, { h: 96 }], abri('pilier', 1490), ['tas', 1640], ['balise', 1750],
      ['relais', 1990], ['applique', 2100, { h: 96 }], ['relais', 2230], ['tas', 2340], ['wagonnet', 2400], ['applique', 2480, { h: 96 }], ['echelle', 2580]],
      [{ x: 1150, l: 150, y: 232, fine: true }, { x: 1094, l: 50, y: 266, fine: true, style: 'bloc' }]),
    dialogues: [
      H({ debut: true }, 'SOLAL', 'Les carrières. Quarante mètres de calcaire sur la tête.'),
      H({ x: 240 }, 'SOLAL', 'Plus de marqueurs. Juste leurs lampes.'),
      O({ x: 980 }, 'Trois ans sans elle. Trois semaines avec. Et c\'est le silence qui me gêne.', 'SOLAL'),
      H({ x: 1840 }, 'SOLAL', 'Un poste d\'écoute. Ils écoutent quoi, ici ? …Moi.'),
      H({ vague: 'ecoute' }, 'SOLAL', 'Personne pour compter.'),
      O({ x: 2440 }, 'Tu attends qu\'on te parle, Kerouane. Écoute-toi.', 'SOLAL')
    ],
    vagues: [
      { id: 'ronde4', quand: { debut: true }, reprise: true, densite: 9, ennemis: [{ type: 'lampiste', x: 600, options: { ronde: [-40, 170], sens: 1 } }, { type: 'sonde', x: 930, y: 162, options: { balai: [-120, 110], periode: 4.2 } }] },
      { id: 'ronde5', quand: { x: 620 }, reprise: true, densite: 9, ennemis: [{ type: 'lampiste', x: 1370, options: { ronde: [-270, 20], sens: -1 } }, { type: 'lampiste', x: 1620, options: { ronde: [-60, 120], sens: 1 } }, { type: 'sonde', x: 1770, y: 162, options: { balai: [-90, 70], periode: 3.6, phase: .5 } }] },
      { id: 'ecoute', quand: { x: 1900 }, verrou: true, densite: 3, ennemis: [{ type: TIREUR, cote: 'droite' }, { type: 'lampiste', cote: 'droite', retard: .6, options: { eveille: true } }, { type: MATRAQUEUR, cote: 'gauche', retard: 1.6 }, { type: 'sonde', cote: 'droite', y: 186, retard: 2.8, options: { eveille: true } },
        { type: BOUCLIER, cote: 'droite', retard: 4.4 }, { type: TIREUR, cote: 'gauche', retard: 5.6 }, { type: MATRAQUEUR, cote: 'droite', retard: 7 }, { type: 'sonde', cote: 'gauche', y: 180, retard: 8.2, options: { eveille: true } }, { type: 'lampiste', cote: 'gauche', retard: 9.4, options: { eveille: true } }, { type: TIREUR, cote: 'droite', retard: 10.6 },
        { type: MATRAQUEUR, cote: 'gauche', retard: 12.4 }, { type: 'sonde', cote: 'droite', y: 176, retard: 13.8, options: { eveille: true } }, { type: BOUCLIER, cote: 'gauche', retard: 15.4 }, { type: 'lampiste', cote: 'droite', retard: 16.8, options: { eveille: true } }, { type: TIREUR, cote: 'gauche', retard: 18.4 }] }
    ],
    butin: fer(fer([{ type: 'soin', x: 1800, y: 270, valeur: 35, quand: { x: 1500 } }, { type: 'soin', x: 2440, y: 270, valeur: 45, quand: { vague: 'ecoute' } }], 420, 282, 4), 1160, 212, 5, 3),
    evenements: [{ quand: { debut: true }, fait() { RT.sil3 = Sous.nSilences; if (!RT.muette) { RT.muette = true; RT.tSil = 0; Sous.aria = 0; } Sons.musique(null); } }]
  });
  // ── 4. L'OSSUAIRE ──
  ABRIS = [];
  const OS = OSS;                        // la salle des lampes, ajoutée devant la galerie du Limier
  SEQS.push({ id: 'ossuaire', longueur: 2100 + OS, depart: 70, lieu: LIEUX[3], abris: ABRIS,
    terrain: [
      { x: 0, l: OS, style: 'ossuaire', deco: [['inscription', 150], ['cierges', 300], ['tas', 420, { os: true }], ['cierges', 545, { n: 2 }]] },
      { x: OS, l: 520, style: 'ossuaire', deco: [['croix', 120], ['cierges', 330, { n: 1 }]] },
      { x: OS + 520, l: 600, style: 'ossuaire', deco: [abri('pilier', 100, { os: true }), ['tas', 250, { os: true }], abri('pilier', 380, { os: true }), ['croix', 540]] },
      { x: OS + 1120, l: 330, style: 'ossuaire', deco: [['tas', 90, { os: true }], ['cierges', 150, { n: 5 }], ['inscription', 230, { l1: 'ICI ON N\'ÉCOUTE PAS', l2: 'FRÉQUENCE ZINC · 40 M' }]] },
      { x: OS + 1450, l: 650, style: 'atelier', deco: [['cierges', 60, { n: 4 }], ['atelier', 190]] }
    ],
    dialogues: [
      H({ debut: true }, 'SOLAL', 'Des os. Jusqu\'au plafond.'),
      H({ x: 215 }, 'SOLAL', 'Des lampes. Eux, au moins, je les vois venir.'),
      H({ vague: 'lampes' }, 'SOLAL', 'Plus une lampe. Plus un bruit.'),
      { quand: { x: OS + 150 }, qui: 'ARIA', texte: '…là…', duree: 1.5 },
      { quand: { x: OS + 270 }, qui: 'ARIA', texte: '…ol…ti…geur…', duree: 1.8 },
      { quand: { x: OS + 400 }, qui: 'VOIX', texte: '…Voltigeur 12, tu prends Passy…', duree: 2.6 },
      { quand: { x: OS + 540 }, qui: 'SOLAL', texte: '…Maya ?', duree: 1.6 }
    ],
    // LE COMBAT AUX LAMPES : dans le noir on ne voit d'eux que ce qu'ils portent — frontales, lentilles, fusées
    vagues: [{ id: 'lampes', quand: { x: 230 }, verrou: true, densite: 3, ennemis: [{ type: 'lampiste', cote: 'droite', options: { eveille: true } }, { type: 'lampiste', cote: 'gauche', retard: 1, options: { eveille: true } },
      { type: 'sonde', cote: 'droite', y: 186, retard: 2.2, options: { eveille: true } }, { type: 'lampiste', cote: 'droite', retard: 4.2, options: { eveille: true } }, { type: 'sonde', cote: 'gauche', y: 180, retard: 5.6, options: { eveille: true } },
      { type: 'lampiste', cote: 'gauche', retard: 7.4, options: { eveille: true } }, { type: 'sonde', cote: 'droite', y: 176, retard: 9, options: { eveille: true } }, { type: 'lampiste', cote: 'droite', retard: 10.4, options: { eveille: true } },
      { type: 'lampiste', cote: 'gauche', retard: 12.2, options: { eveille: true } }, { type: 'sonde', cote: 'gauche', y: 184, retard: 13.6, options: { eveille: true } }, { type: 'lampiste', cote: 'droite', retard: 15.2, options: { eveille: true } }] }],
    butin: [{ type: 'soin', x: 120, y: 270, valeur: 30, quand: { debut: true } }, { type: 'soin', x: OS + 250, y: 270, valeur: 45, quand: { vague: 'lampes' } }],
    evenements: [
      { quand: { debut: true }, fait() { if (!RT.muette) { RT.muette = true; RT.tSil = 60; } RT.tRetour = -1; RT.revenue = false; RT.tFin = -1; Sous.atelier = 0; Sous.aria = 0; Sons.musique(null); } },
      { quand: { x: OS + 600 }, fait() { Sons.musique('boss'); Interface.tais(); Interface.dit('SOLAL', 'Elle se rallume. Et ça, ça l\'a vu.', 2.6); } }
    ],
    boss: { type: 'limier', quand: { x: OS + 640 }, x: OS + 960, nom: 'Le Limier · traqueur de la Brigade', options: { phase0: +U.params.phase || 0, pv: U.params.pvboss ? +U.params.pvboss : 1900 } }
  });
  for (const s of SEQS[3].terrain) for (const o of s.deco) if (o[0] === 'pilier') { const z = ABRIS.find(q => q[0] === o[1] + 40 && !q.fait); if (z) { z[0] += s.x; z.fait = true; } }      // abris donnés en abscisses de dalle → de séquence

  Missions.def('m05', {
    nom: 'Hors réseau', lieu: LIEUX[0], decor: DECORS[0], perso: 'solal', armes: ARMES, musique: 'toits',
    chaque, dessineMonde, robot, debut() { RT.pret = false; },
    etatEssai() { const b = limier(); return { decor: Decors.actuel && Decors.actuel.id, alertes: Sous.nAlertes, silences: Sous.nSilences, endormies: Sous.endormies(), aria: +Sous.aria.toFixed(2), noir: +Sous.noir.toFixed(2), cache: Sous.cache, muette: RT.muette, tSil: Math.round(RT.tSil), revenue: RT.revenue, c1: RT.c1, tess: RT.tess, plan: RT.plan, haut: RT.haut == null ? null : Math.round(RT.haut), boss: b ? [b.etat, b.m.phase, Math.round(b.pv)] : null, sauve: RT.sauve }; },
    degatsEnnemis: .85,              // réglé au robot seulement : jamais joué au doigt
    sequences: SEQS
  });
})();
