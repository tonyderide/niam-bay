'use strict';
// ───────── Modules passifs (progression.md § 3) + économie de l'atelier ─────────
// Un module ramassé en mission agit TOUT DE SUITE et aux missions suivantes. Trois emplacements : Sauvegarde.d.modulesEquipes = [ids]
// s'il existe (écran à faire côté interface), sinon les trois premiers possédés. Essai : ?modules=briquet,bobine,glacon (ou ?modules=tous).
// Le moteur n'offre pas les cinq crochets prévus : ils sont posés ici par enveloppe (Arsenal.avantCoup / apresCoup, Joueur.touche,
// Joueur.meurt, Joueur.ramasse, Missions.lance, Missions.trouve) — voir demandes/tour3-armurier.md.
const Modules = {
  PLACES: 3,
  // acquis() : obtenu autrement que par une caisse de mission (boss, médailles) — les caisses passent par Sauvegarde.d.modules['module-id']
  LISTE: [
    { id: 'briquet', nom: 'Briquet', etiquette: 'Feu', couleur: '#ff8a2a', effet: 'Chaque coup a 15 % de chances d\'enflammer : 8 dégâts/s pendant 3 s', source: 'Caisse · Dernière livraison' },
    { id: 'aimant', nom: 'Aimant', etiquette: 'Butin', couleur: '#5cecff', effet: 'La ferraille vient de trois fois plus loin, et rapporte 15 % de plus', source: 'Secret · Dernière livraison' },
    { id: 'paratonnerre', nom: 'Paratonnerre', etiquette: 'Arc', couleur: '#bfe4ff', effet: 'Une esquive parfaite étourdit 1 s tout ce qui est à 90', source: 'Vaincre le Contrôleur', acquis: () => Sauvegarde.finie('m01') },
    { id: 'bobine', nom: 'Bobine', etiquette: 'Arc', couleur: '#bfe4ff', effet: 'Chaque 6ᵉ coup lance un arc vers deux voisins (20)', source: 'Terminer la poursuite du canal', acquis: () => Sauvegarde.finie('m02') },
    { id: 'ressorts', nom: 'Ressorts', etiquette: 'Élan', couleur: '#8df0b8', effet: 'Une esquive de plus en réserve', source: 'Vaincre Valcourt', acquis: () => Sauvegarde.finie('m03') },
    { id: 'plastron', nom: 'Plastron', etiquette: 'Garde', couleur: '#9ff6ff', effet: 'Bouclier +25, il revient un quart plus tôt', source: '3 médailles', acquis: () => Sauvegarde.nMedailles() >= 3 },
    { id: 'glacon', nom: 'Glaçon', etiquette: 'Givre', couleur: '#bfeaff', effet: 'Les coups ralentissent de 20 % pendant 2 s', source: '5 médailles', acquis: () => Sauvegarde.nMedailles() >= 5 },
    { id: 'poudre', nom: 'Poudre noire', etiquette: 'Feu', couleur: '#ff8a2a', effet: 'Un ennemi en feu qui tombe explose (40, rayon 70)', source: '6 médailles', acquis: () => Sauvegarde.nMedailles() >= 6 },
    { id: 'souffle', nom: 'Second souffle', etiquette: 'Garde', couleur: '#9ff6ff', effet: 'Une fois par mission, un coup mortel laisse 1 PV et 2 s d\'invulnérabilité', source: '7 médailles', acquis: () => Sauvegarde.nMedailles() >= 7 },
    { id: 'contrepied', nom: 'Contre-pied', etiquette: 'Élan', couleur: '#8df0b8', effet: 'Après une esquive, le prochain coup dans la seconde fait +60 %', source: '8 médailles', acquis: () => Sauvegarde.nMedailles() >= 8 },
    { id: 'chalumeau', nom: 'Chalumeau', etiquette: 'Feu', couleur: '#ff8a2a', effet: '+25 % de dégâts à moins de 100', source: '9 médailles', acquis: () => Sauvegarde.nMedailles() >= 9 },
    { id: 'dynamo', nom: 'Dynamo', etiquette: 'Arc', couleur: '#bfe4ff', effet: 'Après 2 s de course, le prochain coup fait +50 %', source: '10 médailles', acquis: () => Sauvegarde.nMedailles() >= 10 },
    { id: 'cristal', nom: 'Cristal', etiquette: 'Givre', couleur: '#bfeaff', effet: 'Ennemis ralentis ou gelés : +30 % de dégâts subis', source: '11 médailles', acquis: () => Sauvegarde.nMedailles() >= 11 },
    { id: 'semelles', nom: 'Semelles', etiquette: 'Élan', couleur: '#8df0b8', effet: '+12 % de vitesse', source: '12 médailles', acquis: () => Sauvegarde.nMedailles() >= 12 },
    { id: 'oreillette', nom: 'Oreillette pirate', etiquette: 'Butin', couleur: '#5cecff', effet: '+20 % de jauge de Surcharge gagnée', source: '13 médailles', acquis: () => Sauvegarde.nMedailles() >= 13 }
  ],
  RESONANCES: { Feu: ['Brasier', 'le feu gagne les voisins à 50'], Arc: ['Court-circuit', 'les arcs étourdissent 0,4 s'], Givre: ['Verglas', 'le ralentissement monte à 40 %'], 'Élan': ['Funambule', 'esquive rechargée 30 % plus vite'], Garde: ['Carapace', 'bouclier plein : 20 % de dégâts en moins'], Butin: ['Chineur', '+10 % de ferraille'] },
  a: {},                    // modules actifs de la mission en cours : a.briquet === true
  res: {},                  // résonances actives : res.Feu === true
  n: 0, nCoups: 0, soufflePris: false, dynamo: 0, cp: 0, reste: 0, jauge0: 0, tBrasier: 0, tAnnonce: -1, base: null,
  par(id) { for (const m of this.LISTE) if (m.id === id) return m; return null; },
  possede(id) {
    const m = this.par(id), d = typeof Sauvegarde !== 'undefined' ? Sauvegarde.d : null; if (!m || !d) return false;
    if (d.modules && d.modules['module-' + id]) return true;
    try { return !!(m.acquis && m.acquis()); } catch (e) { return false; }
  },
  possedes() { return this.LISTE.filter(m => this.possede(m.id)).map(m => m.id); },
  // les modules équipés pour la prochaine mission
  equipes() {
    const P = U.params.modules;
    if (P != null) return P === 'tous' ? this.LISTE.map(m => m.id) : String(P).split(',').filter(id => this.par(id));
    const d = typeof Sauvegarde !== 'undefined' ? Sauvegarde.d : null, eu = this.possedes();
    const choix = d && Array.isArray(d.modulesEquipes) ? d.modulesEquipes.filter(id => eu.indexOf(id) >= 0) : eu;
    return choix.slice(0, this.PLACES);
  },
  // (dés)équipe un module : pour l'écran de l'atelier. Renvoie la liste équipée.
  bascule(id) {
    const d = Sauvegarde.d, L = this.equipes(), i = L.indexOf(id);
    if (i >= 0) L.splice(i, 1); else if (this.possede(id) && L.length < this.PLACES) L.push(id);
    d.modulesEquipes = L; Sauvegarde.ecrit(); return L;
  },
  active(liste) {
    this.a = {}; this.res = {}; this.n = 0; const cpt = {};
    for (const id of liste) { const m = this.par(id); if (!m || this.a[id]) continue; this.a[id] = true; this.n++; cpt[m.etiquette] = (cpt[m.etiquette] || 0) + 1; }
    for (const k in cpt) if (cpt[k] >= 2) this.res[k] = true;
  },
  // réglages du joueur modifiés par les modules (remis à la base avant chaque mission)
  regle() {
    const R = Joueur.R, a = this.a;
    if (!this.base) this.base = { vitesse: R.vitesse, esqCharges: R.esqCharges, bouclier: R.bouclier, bouclierDelai: R.bouclierDelai, esqRecharge: R.esqRecharge };
    Object.assign(R, this.base);
    if (a.ressorts) R.esqCharges += 1;
    if (a.semelles) R.vitesse = Math.round(R.vitesse * 1.12);
    if (a.plastron) { R.bouclier += 25; R.bouclierDelai *= .73; }
    if (this.res['Élan']) R.esqRecharge *= .7;
  },
  prepare() { this.active(this.equipes()); this.regle(); this.brut = 0; this.nCoups = 0; this.soufflePris = false; this.dynamo = 0; this.cp = 0; this.reste = 0; this.tAnnonce = .8; },
  libelle() { let s = ''; for (const m of this.LISTE) if (this.a[m.id]) s += (s ? ' · ' : '') + m.nom.toUpperCase(); return s; }
};

(function () {
  const M = Modules, A = Arsenal, P = Particules, ARC = '#bfe4ff';
  const SON_M = { arme: 'module', geste: 'arc' };
  Object.assign(P.MOTS, { 'EN FEU': '#ff8a2a', 'CHOC THERMIQUE': '#ffd66a', 'CONTRE-PIED': '#8df0b8', 'DYNAMO': ARC, 'SECOND SOUFFLE': '#9ff6ff', 'MODULE': '#ffd66a', 'PARATONNERRE': ARC });
  const dist = e => Math.hypot(e.x - Joueur.x, A.cy(e) - (Joueur.y - 30));
  function boum(e) {                                      // Poudre noire
    const x = e.x, y = A.cy(e); P.explosion(x, y, .9, '#ff8a2a'); A.effet(A.ROND, x, y, 0, .3, 70, '#ffc46a', 1, 1); Monde.secousse(.3); Sons.joue('explosion', SON_M);
    for (const v of Ennemis.actifs) { if (v === e || v.mort || v.intouchable || Math.hypot(v.x - x, A.cy(v) - y) > 70 + v.boite.l * .4) continue; Ennemis.blesse(v, 40, v.x > x ? 1 : -1, 160); if (!v.mort && M.res.Feu) A.enflamme(v, 3, 4); }
  }
  function choc(e) { if (e.mort || e.m.aChoc) return; e.m.aChoc = true; P.texte(e.x, e.y - e.boite.h - 16, 'CHOC THERMIQUE', '#ffd66a', 12); P.anneau(e.x, A.cy(e), 40, '#ffd66a', .3); P.emet(P.ECLAT, e.x, A.cy(e), 0, 0, .12, 20, '#ffffff'); Ennemis.blesse(e, 60, 0, 0); }

  A.avantCoup.push((e, degats, q) => {
    const a = M.a, J = Joueur; let k = 1; if (!M.n) return 1;
    if (a.chalumeau && dist(e) < 100) k *= 1.25;
    if (a.cristal && (e.m.aLent > 0 || e.m.aGel > 0 || e.m.aFroid > 0)) k *= 1.3;
    if (a.souffle && a.chalumeau && J.pv < 25) k *= 1.4;                                   // Dos au mur
    if (a.contrepied && M.cp > 0) { k *= 1.6; M.cp = 0; P.texte(e.x, e.y - e.boite.h - 14, 'CONTRE-PIED +60 %', '#8df0b8', 12); P.emet(P.ECLAT, e.x, A.cy(e), 0, 0, .1, 18, '#8df0b8'); }
    if (a.dynamo && M.dynamo >= 2) { k *= 1.5; M.dynamo = 0; P.texte(e.x, e.y - e.boite.h - 26, 'DYNAMO +50 %', ARC, 12); A.effet(A.ZIG, J.x, J.y - 34, e.x, .22, 10, ARC, 1, A.cy(e)); }
    return k;
  });
  A.apresCoup.push((e, perte, q, mort) => {
    const a = M.a; if (!M.n) return;
    M.nCoups++;
    if (mort) { if (a.poudre && e.m.aFeu > 0) boum(e); return; }
    if (a.briquet && !(e.m.aFeu > 0) && U.r() < .15 * Math.min(1, perte / 10)) {
      A.enflamme(e, 3, 4); P.texte(e.x, e.y - e.boite.h - 10, 'EN FEU', '#ff8a2a', 11); P.emet(P.ECLAT, e.x, A.cy(e), 0, 0, .1, 14, '#ff8a2a'); Sons.joue('impact', A.SON_FEU);
      if (a.glacon && e.m.aLent > 0) choc(e);
    }
    if (a.glacon && !e.mort) { const neuf = !(e.m.aLent > 0); A.ralentit(e, M.res.Givre ? .4 : .2, 2); if (neuf && a.briquet && e.m.aFeu > 0) choc(e); }
    if (a.bobine && M.nCoups % 6 === 0 && !e.mort) {                                       // Bobine : arc vers deux voisins (quatre s'ils sont ralentis : Supraconducteur)
      let n = 0, max = a.glacon && e.m.aLent > 0 ? 4 : 2, de = e;
      for (let tour = 0; tour < max; tour++) {
        let m = null, dm = 150; for (const v of Ennemis.actifs) { if (v === e || v.mort || v.intouchable || v.m.aArcT === Monde.t) continue; const d = Math.hypot(v.x - de.x, A.cy(v) - A.cy(de)); if (d < dm) { dm = d; m = v; } }
        if (!m) break; m.m.aArcT = Monde.t; A.effet(A.ZIG, de.x, A.cy(de), m.x, .22, 9, ARC, 1, A.cy(m)); P.emet(P.ECLAT, m.x, A.cy(m), 0, 0, .08, 12, ARC);
        Ennemis.blesse(m, 20, 0, 0); if (!m.mort && M.res.Arc) m.sonne = Math.max(m.sonne, .4); n++; de = m.mort ? de : m;
      }
      if (n) { P.emet(P.ECLAT, e.x, A.cy(e), 0, 0, .08, 14, '#ffffff'); Sons.joue('pare', SON_M); }
    }
  });
  A.surFeuMort = e => { if (M.a.poudre) { A.enCrochet = true; boum(e); A.enCrochet = false; } };

  // ── Joueur : esquive parfaite, coup mortel, ferraille ──
  const touche0 = Joueur.touche, meurt0 = Joueur.meurt, ramasse0 = Joueur.ramasse;
  Joueur.touche = function (degats, dir, rouge, q) {
    const ep = this.stats.esquivesParfaites;
    if (M.res.Garde && this.bouclier >= this.bouclierMax && this.bouclierMax > 0) degats *= .8;        // Carapace
    const r = touche0.call(this, degats, dir, rouge, q);
    if (this.stats.esquivesParfaites > ep && M.a.paratonnerre) {
      const x = this.x, y = this.y - 30; let n = 0;
      for (const e of Ennemis.actifs) { if (e.mort || e.intouchable || Math.hypot(e.x - x, A.cy(e) - y) > 90 + e.boite.l * .5) continue; e.sonne = Math.max(e.sonne, 1); A.effet(A.ZIG, x, y, e.x, .3, 10, ARC, 1, A.cy(e)); P.texte(e.x, e.y - e.boite.h - 8, 'ÉTOURDI', ARC, 11); n++; }
      A.effet(A.ROND, x, y, 0, .32, 90, ARC, 1, 1); P.anneau(x, y, 90, '#ffffff', .3); if (n) Sons.joue('pare', SON_M);
      if (M.a.contrepied) this.spe[this.iArme] = 0;                                                     // Riposte : le tir spécial est rendu
    }
    return r;
  };
  Joueur.meurt = function (dir) {
    if (M.a.souffle && !M.soufflePris && this.vivant) {
      M.soufflePris = true; this.pv = 1; this.invul = 2; this.etat = ''; this.bouclier = Math.max(this.bouclier, this.bouclierMax * .5);
      P.texte(this.x, this.y - 84, 'SECOND SOUFFLE', '#9ff6ff', 15); P.anneau(this.x, this.y - 30, 120, '#9ff6ff', .6); P.anneau(this.x, this.y - 30, 60, '#ffffff', .4);
      for (const e of Ennemis.actifs) if (!e.mort && !e.boss && Math.hypot(e.x - this.x, e.y - this.y) < 110) { e.sonne = Math.max(e.sonne, .8); e.vx += Math.sign(e.x - this.x) * 200 / e.def.masse; }
      Monde.gel(.12); Monde.ralenti(.4, .5); Monde.secousse(.5); Sons.joue('bouclierPlein'); return;
    }
    return meurt0.call(this, dir);
  };
  // Ferraille : plein rendement jusqu'à ECO.plein ramassés dans la mission, puis ECO.apres, puis ECO.fin au-delà de ECO.haut (une mission très dense ou une série ×3 tenue
  // d'un bout à l'autre ne paie plus trois armes d'un coup) ; l'Aimant et Chineur ajoutent leur part par-dessus.
  Joueur.ramasse = function (q) {
    if (q.type === 'soin') return ramasse0.call(this, q);
    const E = M.ECO, mu = this.multi(), k = (M.brut < E.plein ? 1 : M.brut < E.haut ? E.apres : E.fin) * (1 + (M.a.aimant ? .15 : 0) + (M.res.Butin ? .1 : 0));
    M.brut += q.valeur * mu; M.reste += q.valeur * k; const n = Math.floor(M.reste + 1e-6); M.reste -= n;
    if (n <= 0) { Sons.joue('ferraille'); return; }
    const v0 = q.valeur; q.valeur = n; ramasse0.call(this, q); q.valeur = v0;
  };
  // ── missions : réglages au lancement, module ramassé actif tout de suite ──
  const lance0 = Missions.lance, trouve0 = Missions.trouve;
  Missions.lance = function (id, o) {
    M.prepare();
    if (U.params.armes && !o) { const L = String(U.params.armes).split(',').filter(k => Armes.liste[k]); if (L.length) { o = { armes: L }; Arsenal.regleTout(); } }      // essai : ?armes=aiguille,fil
    return lance0.call(this, id, o);
  };
  Missions.trouve = function (id) {
    const neuf = !this.trouves[id]; trouve0.call(this, id);
    if (!neuf || String(id).indexOf('module-') !== 0) return;
    const k = String(id).slice(7), m = M.par(k); if (!m || M.a[k] || U.params.modules != null) return;
    if (M.n >= M.PLACES) { P.texte(Joueur.x, Joueur.y - 96, 'MODULE ' + m.nom.toUpperCase() + ' · À ÉQUIPER', '#ffd66a', 12); return; }
    const L = []; for (const q of M.LISTE) if (M.a[q.id]) L.push(q.id); L.push(k); M.active(L);
    P.texte(Joueur.x, Joueur.y - 96, 'MODULE ACTIF · ' + m.nom.toUpperCase(), '#ffd66a', 13); P.anneau(Joueur.x, Joueur.y - 30, 70, m.couleur, .5); Sons.joue('bouclierPlein');
  };

  addEventListener('load', () => {
    // ── économie de l'atelier (mesures dans demandes/tour3-armurier.md) : on choisit, on n'achète pas tout ──
    if (typeof IU !== 'undefined') {
      IU.COUTS = Modules.COUTS;
      const cles = { aiguille: { mission: 'm03' }, fil: { medailles: 6 }, ruche: { medailles: 8 }, singularite: { medailles: 10 } };
      for (const id in cles) { const a = IU.arme(id); if (a && !a.cle) a.cle = cles[id]; }
    }
    if (typeof Jeu === 'undefined' || !Jeu.chaquePas) return;
    Jeu.chaquePas.push(dt => {
      const J = Joueur, a = M.a; if (!Missions.m || !J.corps || !M.n || !J.vivant) { M.jauge0 = J.jauge; return; }
      if (M.tAnnonce > 0 && (M.tAnnonce -= dt) <= 0 && !Jeu.auto) P.texte(J.x, J.y - 96, 'MODULES · ' + M.libelle(), '#ffd66a', 11);
      // Contre-pied : armé par une esquive, tient une seconde
      if (a.contrepied) { if (J.etat === 'esquive') M.cp = 1 + J.R.esqDuree; else if (M.cp > 0) M.cp -= dt; }
      // Dynamo : deux secondes de course chargent le prochain coup
      if (a.dynamo) { const av = M.dynamo; M.dynamo = Math.abs(J.vx) > 150 ? Math.min(2.5, M.dynamo + dt) : Math.max(0, M.dynamo - dt * (M.dynamo >= 2 ? .25 : 2)); if (av < 2 && M.dynamo >= 2) { P.anneau(J.x, J.y - 30, 30, ARC, .25); Sons.joue('charge', SON_M); } }
      if ((a.dynamo && M.dynamo >= 2 || a.contrepied && M.cp > 0) && J.arme()) {         // coup chargé : l'arme crépite
        const b = J.corps.bouche(), col = M.cp > 0 && a.contrepied ? '#8df0b8' : ARC; Lumiere.halo(b[0], b[1], 9 + Math.sin(Monde.t * 30) * 2, col, .8);
        if (U.rv() < .4) { const an = U.rv() * U.TAU; P.emet(P.ETINCELLE, b[0], b[1], Math.cos(an) * 90, Math.sin(an) * 90, .14, 1, col, 0); }
      }
      // Aimant : la ferraille vient de trois fois plus loin
      if (a.aimant) for (const q of Butin.p) {
        if (!q.on || q.type === 'soin' || q.t < .45) continue; const dx = J.x - q.x, dy = (J.y - 28) - q.y, d = Math.hypot(dx, dy); if (d < 190 || d > 570) continue;
        const v = 300 + q.t * 500; q.vx = U.vers(q.vx, dx / d * v, 9, dt); q.vy = U.vers(q.vy, dy / d * v, 9, dt) - 900 * dt;
      }
      // Oreillette pirate : +20 % de jauge gagnée
      if (a.oreillette && J.jauge > M.jauge0 && J.jauge < 100) J.jauge = Math.min(100, J.jauge + (J.jauge - M.jauge0) * .2);
      M.jauge0 = J.jauge;
      // Brasier (deux modules Feu) : le feu gagne les voisins
      if (M.res.Feu && (M.tBrasier += dt) > .5) {
        M.tBrasier = 0;
        for (const e of Ennemis.actifs) { if (e.mort || !(e.m.aFeu > .6)) continue; for (const v of Ennemis.actifs) if (v !== e && !v.mort && !v.intouchable && !(v.m.aFeu > 0) && Math.hypot(v.x - e.x, A.cy(v) - A.cy(e)) < 50 + v.boite.l * .4) { A.enflamme(v, 2.4, 4); P.emet(P.ECLAT, v.x, A.cy(v), 0, 0, .1, 12, '#ff8a2a'); } }
      }
    });
  });
})();
// coût des trois paliers d'une arme (remplace IU.COUTS au chargement) ; rendement de la ferraille ramassée en mission
Modules.COUTS = [400, 1200, 3000];
Modules.ECO = { plein: 450, apres: .3, haut: 1800, fin: .12 };     // valeur brute (série comprise) : plein tarif, puis 30 %, puis 12 % au-delà de 1 800
Modules.brut = 0;
