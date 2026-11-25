'use strict';
// ───────── Mode « Boucle » : vagues sans fin sur un toit de Belleville, branché sur les registres existants ─────────
// Aucune pièce neuve : une Missions.def ordinaire (décor `belleville`, ennemis du registre) dont le crochet `chaque` compose les vagues.
// La partie s'arrête à la mort : l'écran `mort` (87) lit `Missions.m.sansFin` et affiche le bilan (IU.Boucle.bilan()) au lieu de la reprise.
// Essai : ?auto=1&mission=boucle&t=60 · ?vague=9 démarre à la vague 9.
(function () {
  // [type, coût, première vague, volant]
  const TYPES = [['tireur', 1, 1, false], ['guetteur', 1.2, 1, true], ['matraqueur', 1.4, 2, false], ['bourdon', .6, 3, true], ['bouclier', 2, 4, false], ['belier', 2.4, 6, false]]
    .filter(q => Ennemis.liste[q[0]]);
  const MOTS = [
    'Encore. Je ne compte plus, je mesure.', 'Ils reviennent. Ils reviennent toujours : c\'est une boucle.', 'Tu tiens. Je ne sais pas pourquoi, mais tu tiens.',
    'Je pourrais arrêter ça. Je ne le fais pas. Demande-toi pourquoi.', 'Même toit, même pluie. Toi seul changes.', 'Respire entre deux. C\'est le seul moment qui t\'appartient.'
  ];
  const CAM = 760, B = {
    vague: 0, etat: 'pause', t: 0, tv: 0, file: [], tag: '', total: 0, chef: null, tenues: 0,
    raz() { this.vague = Math.max(0, (parseInt(U.params.vague || 1, 10) || 1) - 1); this.etat = 'pause'; this.t = 2.2; this.tv = 0; this.file.length = 0; this.tag = ''; this.total = 0; this.chef = null; this.tenues = 0; },
    plafond() { return Math.min(7, 3 + (this.vague / 3 | 0)); },
    // compose la vague n : un budget qui monte, des types qui s'ouvrent, un chef toutes les cinq vagues
    compose(n) {
      const f = this.file; f.length = 0;
      let budget = Math.min(17, 2.6 + n * 1.3), t = 0, i = 0;
      const pvK = 1 + (n - 1) * .06;
      while (budget > .5 && f.length < 22) {
        const ok = TYPES.filter(q => q[2] <= n && q[1] <= budget + .45); if (!ok.length) break;
        const q = ok[(U.r() * ok.length) | 0], d = Ennemis.liste[q[0]], grappe = q[0] === 'bourdon' ? 3 : 1;
        for (let k = 0; k < grappe; k++) {
          f.push({ type: q[0], cote: (i + k) % 2 ? 'gauche' : 'droite', retard: t + k * .18, y: q[3] ? 120 + U.r() * 70 : undefined, options: { pv: Math.round(d.pv * pvK) } });
        }
        budget -= q[1] * grappe; t += i % 3 === 2 ? 1.5 : .45; i++;
      }
      if (n % 5 === 0 && Ennemis.liste.guetteur) f.push({ type: 'guetteur', cote: 'droite', retard: t + .8, y: 130, chef: true, options: { pv: 420 + n * 45, echelle: 1.7 } });
      this.total = f.length;
    },
    lance(M) {
      this.vague++; this.compose(this.vague); this.tag = 'boucle:' + this.vague; this.tv = 0; this.etat = 'combat'; this.chef = null;
      M.m.lieu = 'VAGUE ' + ('0' + this.vague).slice(-2) + (this.vague % 5 === 0 ? '  ·  SENTINELLE' : '');
      M.m.degatsEnnemis = 1 + Math.min(1, (this.vague - 1) * .05);
      Interface.sequence(0, 1); Sons.joue('vague');
    },
    tenue(M) {
      const J = Joueur, n = this.vague; this.tenues = n; this.etat = 'pause'; this.t = 2.6;
      J.score += 250 * n;
      Particules.texte(J.x, J.y - 86, 'VAGUE ' + n + ' TENUE', '#ffd66a', 15);
      Butin.gerbe(J.x + 60 * (J.sens || 1), J.y - 70, 3 + (n >> 1));
      if (n % 2 === 0) Butin.cree('soin', U.borne(J.x - 80 * (J.sens || 1), CAM + 90, CAM + Monde.largeurVue() - 190), J.y - 60, 20, 0, -60);
      if (n % 3 === 0 || n === 1) Interface.dit('ARIA', MOTS[((n / 3) | 0) % MOTS.length], 3);
      Sons.joue('reprise');
    },
    maj(M, S, dt) {
      Monde.minX = CAM; Monde.maxX = CAM + Monde.largeurVue();           // une seule arène : la caméra ne bouge plus
      if (!Joueur.vivant) return;
      if (this.etat === 'pause') { this.t -= dt; if (this.t <= 0) this.lance(M); return; }
      this.tv += dt * (Ennemis.vivants(this.tag) < 2 ? 3 : 1);            // presque plus personne : les renforts se pressent
      const f = this.file;
      while (f.length && f[0].retard <= this.tv && Ennemis.vivants(this.tag) < this.plafond()) {
        const en = f.shift(), e = M.place(S, en, this.tag, !!en.chef);
        if (e && en.chef) { this.chef = e; Interface.boss(e, 'Sentinelle de boucle'); Sons.joue('boss'); }
      }
      if (this.chef && this.chef.mort) { Interface.boss(null); this.chef = null; }
      if (!f.length && Ennemis.vivants(this.tag) === 0) this.tenue(M);
    },
    // part de la vague déjà abattue (barre du haut de l'écran)
    progres() { return this.etat === 'pause' ? (this.vague ? 1 : 0) : this.total ? U.borne(1 - (this.file.length + Ennemis.vivants(this.tag)) / this.total, 0, 1) : 0; },
    bilan() { const o = Missions.bilan(); o.vague = this.vague; o.tenues = this.tenues; return o; }
  };
  IU.Boucle = B;

  Missions.def('boucle', {
    nom: 'Boucle', lieu: 'Belleville · toits · nuit sans fin', decor: 'belleville', perso: 'solal', armes: ['moineau', 'parapluie'], musique: 'toits',
    sansFin: true, degatsEnnemis: 1,
    progres() { return B.progres(); },
    etatEssai() { return { vague: B.vague, tenues: B.tenues, etat: B.etat, file: B.file.length, plafond: B.plafond() }; },
    debut() { B.raz(); this.degatsEnnemis = 1; this.lieu = 'Belleville · toits · nuit sans fin'; },
    chaque(M, S, dt) { B.maj(M, S, dt); },
    sequences: [{
      id: 'boucle', longueur: 2300, depart: CAM + 250,
      terrain: [
        { x: 0, l: 2300, deco: [['cheminee', 520], ['antenne', 690], ['gardecorps', 800, { l: 110 }], ['lanterneau', 1010], ['enseigne', 1170, { texte: 'ZINC 87.3', couleur: '#ffd66a' }], ['clim', 1330], ['cheminee', 1560, { l: 44, h: 32 }], ['citerne', 1760]] },
        { x: CAM + 110, l: 130, y: 246, fine: true }, { x: CAM + 330, l: 130, y: 246, fine: true }
      ],
      dialogues: [{ quand: { debut: true }, qui: 'ARIA', texte: 'La boucle. Ils viennent tant que tu tiens. Je compte les vagues.', duree: 3.4 }]
    }]
  });
})();
