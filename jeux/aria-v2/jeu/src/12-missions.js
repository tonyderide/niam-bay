'use strict';
// ───────── Missions : registre + déroulé (séquences : terrain, vagues, dialogues, événements, boss, reprise) ─────────
// Missions.def(id, {…}) — format complet dans ARCHITECTURE.md
const Missions = {
  liste: {},
  m: null, seqs: [], i: 0, finie: false, tFin: 0, t: 0, longueur: 0,
  trouves: {}, nSecrets: 0, tenue: null,        // secrets ramassés cette partie ; équipement de lancement (rejouer)
  def(id, d) { d.id = id; return this.liste[id] = d; },
  // o facultatif : {armes: [ids], perso: id} remplace l'équipement prévu par la mission
  lance(id, o) {
    const m = this.liste[id]; if (!m) { U.erreur('Mission inconnue : ' + id); return false; }
    this.m = m; this.seqs = []; this.i = 0; this.finie = false; this.tFin = 0; this.finAttente = false; this.t = 0; this.tenue = o || null;
    this.trouves = {}; this.nSecrets = 0;
    for (const s of m.sequences) this.nSecrets += (s.secrets || s.trouvailles || []).length;
    Monde.reset(); Ennemis.vide(); Tirs.vide(); Butin.vide(); Particules.vide();
    let x0 = 0, n = 0;
    for (const s of m.sequences) {
      const S = { def: s, x0, x1: x0 + s.longueur, t: 0, items: [], vagues: {}, bossVu: false, bossMort: !s.boss, boss: null };
      for (const p of (s.terrain || [])) Monde.plateformes.push({ x: x0 + p.x, y: p.y == null ? Monde.SOL : p.y, l: p.l, fine: !!p.fine, deco: p.deco || null, style: p.style || null, graine: 1000 + (n++) * 37, tampon: null });
      for (const v of (s.vagues || [])) S.items.push({ sorte: 'vague', d: v, fait: false });
      for (const v of (s.dialogues || [])) S.items.push({ sorte: 'dialogue', d: v, fait: false });
      for (const v of (s.evenements || [])) S.items.push({ sorte: 'evenement', d: v, fait: false });
      for (const v of (s.butin || [])) S.items.push({ sorte: 'butin', d: v, fait: false });
      if (s.boss) S.items.push({ sorte: 'boss', d: s.boss, fait: false });
      this.seqs.push(S); x0 += s.longueur;
    }
    this.longueur = x0; Monde.minX = 0; Monde.maxX = x0;
    Decors.charge(m.decor);
    const d = this.depart(0);
    Joueur.nouveau((o && o.perso) || m.perso || 'solal', (o && o.armes) || m.armes || [], d.x, d.y);
    Interface.reset(); Sons.musique(m.musique || null);
    if (m.sequences[0].lieu) m.lieu = m.sequences[0].lieu;
    if (m.debut) m.debut(this);
    // essai : ?seq=k démarre à la séquence k
    const k = parseInt(U.params.seq || 0, 10);
    if (k > 0 && k < this.seqs.length && !this._sautFait) { this._sautFait = true; this.i = k; this.reprend(); Interface.sequence(k, this.seqs.length); if (this.seqs[k].def.lieu) m.lieu = this.seqs[k].def.lieu; }
    return true;
  },
  seq() { return this.seqs[this.i]; },
  // point de reprise de la séquence k
  depart(k) {
    const S = this.seqs[k], x = S.x0 + (S.def.depart == null ? 50 : S.def.depart), p = Monde.solSous(x, -9999);
    return { x, y: p ? p.y : Monde.SOL };
  },
  ok(q, S) {
    if (!q || q.debut) return true;
    if (q.x != null) return Joueur.x - S.x0 >= q.x;
    if (q.t != null) return S.t >= q.t;
    if (q.vague != null) { const v = S.vagues[q.vague]; return !!(v && v.finie); }
    if (q.boss) return S.bossVu && S.bossMort;
    if (q.si) return !!q.si(this, S);
    return false;
  },
  // place un ennemi décrit par {type, x, y, cote, retard, options}
  place(S, en, tag, boss) {
    const d = Ennemis.liste[en.type]; if (!d) { U.erreur('Ennemi inconnu : ' + en.type); return null; }
    const C = Monde.cam, lv = Monde.largeurVue();
    let x = en.x != null ? S.x0 + en.x : (en.cote === 'gauche' ? C.x - 30 : C.x + lv + 30), y = en.y;
    if (y == null) {
      if (d.vol) y = Monde.cam.sol - 120;
      else {
        // marcheur : posé sur le toit hors champ ; si le toit s'arrête avant, il est largué depuis le haut de l'écran, dans le champ
        // entrée par un bord : on prend l'appui le plus proche de la hauteur du joueur (pas un balcon perché hors champ)
        let p = null;
        if (en.x == null) { let dm = 1e9; for (const q of Monde.plateformes) if (x >= q.x && x <= q.x + q.l) { const dd = Math.abs(q.y - Monde.cam.sol) + (q.fine ? 30 : 0); if (dd < dm) { dm = dd; p = q; } } }
        if (!p) p = Monde.solSous(x, -9999) || Monde.solSous(Joueur.x, -9999);
        y = p ? p.y : Monde.SOL;
        if (p) { const nx = U.borne(x, p.x + 14, p.x + p.l - 14); if (nx !== x && en.x == null) { x = U.borne(nx, C.x + 24, C.x + lv - 24); y = C.y - 30; } else x = nx; }
      }
    }
    // jamais dans un bloc plein (caisse, conteneur) : un marcheur entré par un bord est décalé vers l'intérieur du champ, puis posé sur le bloc
    if (!d.vol && en.x == null && en.y == null) { const dir = en.cote === 'gauche' ? 1 : -1; for (let k = 0; k < 12 && Monde.plein(x, y - 10); k++) x += dir * 30; if (Monde.plein(x, y - 10)) { const q = Monde.solSous(x, -9999); if (q) y = q.y; } }
    const o = Object.assign({ vague: tag, boss: !!boss, face: x > Joueur.x ? -1 : 1 }, en.options || {});
    return Ennemis.cree(en.type, x, y, o);
  },
  maj(dt) {
    if (!this.m || this.finie) { if (this.finie) { this.tFin += dt; if (this.finAttente && this.tFin >= this.DELAI_FIN) { this.finAttente = false; Ecrans.ouvre('fin', this.bilanFin); } } return; }
    const S = this.seq(), J = Joueur; S.t += dt; this.t += dt;
    let verrou = false;
    for (const it of S.items) {
      const d = it.d;
      if (!it.fait && this.ok(d.quand, S)) {
        it.fait = true;
        if (it.sorte === 'dialogue') { if (!d.libre || (!Interface.voix && !Interface.file.length)) Interface.dit(d.qui || 'ARIA', d.texte, d.duree); }      // libre : abandonnée si quelqu'un parle
        else if (it.sorte === 'evenement') d.fait(this, S);
        else if (it.sorte === 'butin') Butin.cree(d.type || 'ferraille', S.x0 + d.x, d.y == null ? Monde.SOL - 40 : d.y, d.valeur || 5, 0, 0);
        else if (it.sorte === 'vague') { it.tag = S.def.id + ':' + d.id; it.t = 0; it.reste = (d.ennemis || []).slice(); S.vagues[d.id] = it; it.finie = false; if (d.verrou) { it.camX = Monde.cam.x; } Sons.joue('vague'); }
        else if (it.sorte === 'boss') { S.boss = this.place(S, d, S.def.id + ':boss', true); S.bossVu = true; it.camX = Monde.cam.x; Interface.boss(S.boss, d.nom || S.boss.def.nom); Sons.joue('boss'); }
      }
      if (it.fait && it.sorte === 'vague' && !it.finie) {
        it.t += dt * (it.reste.length && Ennemis.vivants(it.tag) < (d.densite || 2) ? 5 : 1);        // moins de « densite » vivants (2 par défaut) : les renforts arrivent 5 fois plus vite
        for (let k = it.reste.length - 1; k >= 0; k--) if ((it.reste[k].retard || 0) <= it.t) { this.place(S, it.reste[k], it.tag, false); it.reste.splice(k, 1); }
        if (!it.reste.length && Ennemis.vivants(it.tag) === 0) { it.finie = true; if (d.verrou) Interface.avance(); if (d.reprise || (d.verrou && d.reprise !== false)) S.repAttente = true; }
        else if (d.verrou) { verrou = true; Monde.minX = Math.max(0, it.camX); Monde.maxX = it.camX + Monde.largeurVue(); }
      }
      if (it.fait && it.sorte === 'boss' && !S.bossMort) {
        if (S.boss && S.boss.mort) { S.bossMort = true; Interface.avance(); Monde.ralenti(.3, .9); }
        else { verrou = true; Monde.minX = Math.max(0, it.camX); Monde.maxX = it.camX + Monde.largeurVue(); }
      }
    }
    if (!verrou) { Monde.minX = 0; Monde.maxX = this.longueur; }
    // point de reprise dans la séquence (vague marquée reprise: true, une fois terminée) : pris dès que le héros a un appui plein sous les pieds
    if (S.repAttente && J.vivant && J.auSol) {
      const p = Monde.solSous(J.x, J.y - 4);
      if (p && !p.fine && p.l > 60) { S.repAttente = false; const faits = []; for (const it of S.items) faits.push(!!it.fait && it.sorte !== 'boss' && (it.sorte !== 'vague' || !!it.finie)); S.rep = { x: U.borne(J.x, p.x + 24, p.x + p.l - 24), y: p.y, t: S.t, faits }; }
    }
    // passage à la séquence suivante
    let libre = S.bossMort;
    for (const it of S.items) if (it.sorte === 'vague' && it.d.verrou && !(it.fait && it.finie)) libre = false;
    if (libre && J.x >= S.x1 - (this.i === this.seqs.length - 1 ? 220 : 0) && J.vivant) {
      if (this.i < this.seqs.length - 1) { this.i++; Interface.sequence(this.i, this.seqs.length); Sons.joue('reprise'); const l = this.seq().def.lieu; if (l) this.m.lieu = l; }
      else { this.finie = true; Sons.joue('victoire'); this.ouvreFin(); }
    }
    if (this.m.chaque && !this.finie) this.m.chaque(this, this.seq(), dt);
  },
  // après une mort : on rejoue la séquence en cours
  reprend() {
    const S = this.seq(), R = S.rep || null; if (!Joueur.vivant) S.morts = (S.morts || 0) + 1;
    S.t = R ? R.t : 0; S.vagues = {}; S.bossVu = false; S.bossMort = !S.def.boss; S.boss = null; S.repAttente = false;
    for (let k = 0; k < S.items.length; k++) {
      const it = S.items[k]; if (it.sorte === 'dialogue' || it.sorte === 'butin') continue;
      if (R && R.faits[k]) { if (it.sorte === 'vague') S.vagues[it.d.id] = it; continue; }       // déjà fait au point de reprise : on ne le rejoue pas
      it.fait = false;
    }
    Ennemis.vide(); Tirs.vide(); Butin.vide(); Monde.minX = 0; Monde.maxX = this.longueur;
    const d = R || this.depart(this.i); Joueur.ressuscite(d.x, d.y); Interface.boss(null);
  },
  // un secret (objet de collection, salle cachée) vient d'être trouvé ; id = identifiant libre de la mission
  trouve(id) { if (this.trouves[id]) return; this.trouves[id] = true; if (typeof Sauvegarde !== 'undefined' && Sauvegarde.trouve) Sauvegarde.trouve(id); },
  // dureté : dégâts reçus × (séquence, sinon mission) × clémence (−15 % par mort dans la séquence en cours, plancher 50 % ; clemence: false la coupe)
  durete() {
    const m = this.m; if (!m) return 1; const S = this.seqs[this.i], k = (S && S.def.degatsEnnemis) || m.degatsEnnemis || 1;
    return k * (m.clemence === false || !S ? 1 : Math.max(.5, 1 - .15 * (S.morts || 0)));
  },
  // fin décidée par la mission elle-même (boss épargné, fuite…) ; boss qui quitte la scène sans mourir
  // la pose de victoire du héros se voit 0,8 s avant l'écran de fin (demande de l'animateur, tour 3) ; le bilan est figé à l'instant de la victoire
  DELAI_FIN: .8, finAttente: false, bilanFin: null,
  ouvreFin() { this.bilanFin = this.bilan(); this.tFin = 0; this.finAttente = true; Monde.ralenti(.45, .5); Joueur.invul = Math.max(Joueur.invul, 3); },
  termine() { if (this.finie) return; this.finie = true; Sons.joue('victoire'); this.ouvreFin(); },
  bossParti(S) { S = S || this.seq(); if (S.boss) { const k = Ennemis.actifs.indexOf(S.boss); if (k >= 0) Ennemis.actifs.splice(k, 1); } S.bossVu = true; S.bossMort = true; Interface.boss(null); },
  bilan() {
    const J = Joueur, objets = Object.keys(this.trouves);
    return { mission: this.m.id, nom: this.m.nom, temps: this.t, score: J.score, ferraille: J.ferraille, morts: J.stats.morts, pvPerdus: J.stats.pvPerdus, comboMax: J.stats.comboMax, esquivesParfaites: J.stats.esquivesParfaites, elimines: J.stats.elimines,
      secrets: objets.length, secretsMax: this.nSecrets, objets, stats: Object.assign({}, J.stats) };
  }
};
