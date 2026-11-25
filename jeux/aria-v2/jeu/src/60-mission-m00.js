'use strict';
// ───────── Mission m00 : « Le réveil » — le tutoriel. Un toit de Belleville, la pluie, la voix. 60 à 90 secondes, quatre leçons. ─────────
//   1. saut      : un vide, un mur (saut tenu), un grand vide (double saut). Aucun ennemi.
//   2. esquive   : un tireur. ARIA verrouille l'arme tant que le joueur n'a pas traversé un tir en esquivant (ou 10 s).
//   3. arme      : un essaim n'arrive qu'une fois le Parapluie en main (ou après 6 s), puis une mêlée à deux armes.
//   4. spécial   : la Sentinelle lourde ; ARME tenu = coup chargé.
// Chaque leçon affiche le nom du bouton au-dessus du héros tant qu'elle n'est pas apprise.
//
// ── MesureNiveau : relevé de rythme d'un niveau, pour le concepteur (?mesure=1, avec ?essai=robot ou ?auto=1) ──
// Une mission l'appelle depuis son crochet chaque(M, S, dt). Le relevé s'écrit en JSON dans <pre id="mesure"> :
//   duree, morts, chutes, pvPerdus, elimines · sansEnnemi (% du temps sans ennemi vivant à l'écran) · pireTrou (plus longue durée sans cible, où)
//   trous (> 4 s) · ennemis (% du temps avec 0, 1, 2, 3, 4, 5, 6+ à l'écran) · enCombat : moyenne d'ennemis et de tirs ennemis visibles quand il y a une cible,
//   part du temps de combat avec 3 ennemis ou plus, avec 4 tirs ou plus · parSeq : durée et morts de chaque séquence.
const MesureNiveau = {
  on: !!U.params.mesure, n: 0, t0: -1, vus: [0, 0, 0, 0, 0, 0, 0], nC: 0, sE: 0, sT: 0, n3: 0, n4: 0, maxE: 0, maxT: 0, vide: 0, pire: 0, pireOu: '', trous: [], seq: [], morts: [], m0: 0, el: null,
  raz() { this.n = 0; this.vus.fill(0); this.nC = this.sE = this.sT = this.n3 = this.n4 = this.maxE = this.maxT = this.vide = this.pire = 0; this.pireOu = ''; this.trous.length = 0; this.seq.length = 0; this.morts.length = 0; this.m0 = 0; },
  pas(M, dt) {
    if (!this.on) return;
    if (M.t < this.t0 || this.t0 < 0) this.raz(); this.t0 = M.t;
    const J = Joueur; let k = 0, nt = 0;
    for (const e of Ennemis.actifs) if (!e.mort && Monde.visible(e.x, 0)) k++;
    for (const q of Tirs.p) if (q.on && !q.ami && Monde.visible(q.x, 0)) nt++;
    this.n++; this.vus[Math.min(6, k)]++; this.seq[M.i] = (this.seq[M.i] || 0) + dt;
    if (J.stats.morts > this.m0) { this.morts[M.i] = (this.morts[M.i] || 0) + J.stats.morts - this.m0; this.m0 = J.stats.morts; }
    if (k) { this.nC++; this.sE += k; this.sT += nt; if (k >= 3) this.n3++; if (nt >= 4) this.n4++; if (k > this.maxE) this.maxE = k; if (nt > this.maxT) this.maxT = nt; }
    if (k === 0 && J.vivant) { this.vide += dt; if (this.vide > this.pire) { this.pire = this.vide; this.pireOu = 'séq. ' + M.i + ' x=' + Math.round(J.x - M.seq().x0); } }
    else { if (this.vide > 4) this.trous.push(this.vide.toFixed(1) + ' s avant séq. ' + M.i + ' x=' + Math.round(J.x - M.seq().x0)); this.vide = 0; }
    if (this.n % 30 === 0) this.ecrit(M);
  },
  ecrit(M) {
    if (!this.el) { this.el = document.createElement('pre'); this.el.id = 'mesure'; this.el.style.display = 'none'; document.body.appendChild(this.el); }
    const J = Joueur, p = v => Math.round(100 * v / Math.max(1, this.n)), pc = v => Math.round(100 * v / Math.max(1, this.nC));
    this.el.textContent = JSON.stringify({ mission: M.m.id, fini: M.finie || (M.i === M.seqs.length - 1 && M.seq().bossVu && M.seq().bossMort), duree: +M.t.toFixed(1), morts: J.stats.morts, chutes: J.stats.chutes, pvPerdus: Math.round(J.stats.pvPerdus), elimines: J.stats.elimines,
      sansEnnemi: p(this.vus[0]) + ' %', pireTrou: this.pire.toFixed(1) + ' s (' + this.pireOu + ')', trous: this.trous,
      ennemis: this.vus.map(p).join('/') + ' % (0…6+)', enCombat: { ennemisMoy: +(this.sE / Math.max(1, this.nC)).toFixed(2), tirsMoy: +(this.sT / Math.max(1, this.nC)).toFixed(2), part3ennemis: pc(this.n3) + ' %', part4tirs: pc(this.n4) + ' %', maxEnnemis: this.maxE, maxTirs: this.maxT },
      parSeq: this.seq.map((s, i) => Math.round(s) + ' s' + (this.morts[i] ? ' †' + this.morts[i] : '')).join(', ') });
  }
};

(function () {
  const CYAN = '#5cecff', ORANGE = '#ffb060';
  const duree = t => 1.6 + t.length * .045;
  const H = (quand, qui, texte) => ({ quand, qui, texte, duree: duree(texte) });
  const a = (id, repli) => Ennemis.liste[id] ? id : repli;
  const MATRAQUEUR = a('matraqueur', 'tireur'), BOURDON = a('bourdon', 'guetteur');
  // état des leçons (remis à zéro au lancement ; une leçon apprise le reste après une mort)
  const L = { esquive: false, tEsq: 0, esq0: 0, arme: false, tArme: 0, special: false, spe0: 0, dit: {}, t: 0 };
  function dis(cle, qui, texte) { if (L.dit[cle]) return; L.dit[cle] = true; Interface.tais(); Interface.dit(qui, texte, duree(texte)); }
  const OPT = { taille: 10, graisse: 800, esp: 2.2, couleur: CYAN, ombre: '#0a0720', epOmbre: 2.6 };
  const OPT2 = { taille: 6.5, graisse: 700, esp: 1.6, couleur: '#e8f6ff', ombre: '#0a0720', epOmbre: 2 };
  const OPT_P = { taille: 8, graisse: 800, esp: 2.4, couleur: '#bff8ff', ombre: '#0a0720', epOmbre: 2.2 };

  function chaque(M, S, dt) {
    const J = Joueur, id = S.def.id; L.t += dt;
    MesureNiveau.pas(M, dt);
    M.m.degatsEnnemis = id === 'esquive' && !L.esquive ? .3 : .75;        // un tutoriel ne tue pas : arme verrouillée, les tirs piquent à peine
    if (id === 'esquive') {
      const v = S.vagues.tir;
      if (v && !v.finie && !L.esquive) {
        L.tEsq += dt;
        let vise = false;
        for (const e of Ennemis.actifs) { if (e.mort) continue; e.intouchable = true; if (e.etat === 'vise' || e.etat === 'rafale') vise = true; }
        if (vise) dis('esq1', 'ARIA', 'Son trait s\'allume, puis il tire. ESQUIVE : tu passes à travers.');
        if (J.stats.esquives > L.esq0 && L.tEsq > .5) { L.esquive = true; dis('esq2', 'ARIA', J.parfaite ? 'Parfaite. Au dernier moment, le temps ralentit. Arme libre.' : 'Voilà. Arme libre. Au dernier moment, c\'est encore mieux.'); }
        else if (L.tEsq > 10) { L.esquive = true; dis('esq2', 'ARIA', 'Bon. Arme libre. Mais retiens le bouton ESQUIVE.'); }
        if (L.esquive) { for (const e of Ennemis.actifs) e.intouchable = false; Particules.anneau(J.x, J.y - 30, 44, CYAN, .4); Sons.joue('bouclierPlein'); }
      } else if (!v) { L.esq0 = J.stats.esquives; L.tEsq = 0; }
    } else if (id === 'arme') {
      const v = S.vagues.essaim;
      if (v && !L.arme) {
        L.tArme += dt;
        if (J.iArme !== 0) { L.arme = true; dis('arme2', 'ARIA', 'Le Parapluie. Laisse-les venir, il arrose large.'); Particules.anneau(J.x, J.y - 30, 44, ORANGE, .4); }
        else if (L.tArme > 4.5) { L.arme = true; dis('arme2', 'ARIA', 'Ils arrivent. Le bouton ARME change d\'arme : essaie-le.'); }
      }
    } else if (id === 'special') {
      if (!S.bossVu) L.spe0 = J.stats.speciaux;
      else if (!L.special && J.stats.speciaux > L.spe0) { L.special = true; dis('spe2', 'ARIA', 'Voilà. Il se recharge : garde-le pour les gros.'); }
    }
  }

  // consigne au-dessus du héros : le nom du bouton, tant que la leçon n'est pas apprise
  function consigne(c, t, mot, sous, col) {
    const J = Joueur, b = .5 + .5 * Math.sin(t * 6), y = J.y - 96 - 2 * b;
    OPT.couleur = col || CYAN; c.globalAlpha = .75 + .25 * b; Dessin.texte(c, mot, J.x, y, OPT);
    if (sous) { c.globalAlpha = .9; Dessin.texte(c, sous, J.x, y + 11, OPT2); }
    c.globalAlpha = 1; c.fillStyle = col || CYAN; Dessin.poly(c, [J.x - 4, y + 19, J.x + 4, y + 19, J.x, y + 24]); c.fill();
  }
  // panneau peint dans le monde : un mot et une flèche en arc au-dessus d'un vide
  function panneau(c, t, x, y, mot, portee, haut) {
    if (!Monde.visible(x, 120)) return;
    const b = .5 + .5 * Math.sin(t * 4 + x);
    c.globalAlpha = .55 + .35 * b; Dessin.texte(c, mot, x + portee / 2, y - haut - 16, OPT_P);
    c.strokeStyle = '#bff8ff'; c.lineWidth = 1.3; c.setLineDash([5, 5]); c.lineDashOffset = -t * 22;
    c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(x + portee / 2, y - haut * 2 + 8, x + portee, y - 8); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#bff8ff'; Dessin.poly(c, [x + portee - 7, y - 14, x + portee + 3, y - 12, x + portee - 2, y - 3]); c.fill(); c.globalAlpha = 1;
    Lumiere.halo(x + portee / 2, y - haut - 16, 26, '#5cecff', .12 + .08 * b);
  }
  function dessineMonde(c, t) {
    const M = Missions, S = M.seq(), J = Joueur; if (!S || !J.vivant) return;
    const id = S.def.id, x0 = M.seqs[0].x0;
    if (M.i <= 1) { panneau(c, t, x0 + 404, 300, 'SAUT', 152, 44); panneau(c, t, x0 + 776, 300, 'TENIR SAUT', 80, 62); panneau(c, t, x0 + 1010, 244, 'SAUT · SAUT', 196, 50); }
    if (id === 'esquive' && S.vagues.tir && !S.vagues.tir.finie && !L.esquive) consigne(c, t, 'ESQUIVE', 'ARME VERROUILLÉE', CYAN);
    else if (id === 'arme' && S.vagues.essaim && !L.arme) consigne(c, t, 'ARME', 'TOUCHER : PARAPLUIE', ORANGE);
    else if (id === 'special' && S.bossVu && !S.bossMort && !L.special && J.spe[J.iArme] <= 0) consigne(c, t, 'TENIR ARME', 'COUP CHARGÉ', '#ffffff');
  }
  const retardArme = base => ({ get() { return L.arme ? base : 1e9; }, enumerable: true });
  const apresArme = (o, base) => Object.defineProperty(o, 'retard', retardArme(base));
  const fer = (x, y, n, arc) => { const l = []; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : .5; l.push({ type: 'ferraille', x: x + i * 26, y: y - (arc || 0) * 4 * u * (1 - u), valeur: 2, quand: { x: x - 420 } }); } return l; };

  Missions.def('m00', {
    nom: 'Le réveil', lieu: 'Belleville · toits · 19 h 42', decor: 'belleville', perso: 'solal', armes: ['moineau', 'parapluie'], musique: 'toits',
    chaque, dessineMonde, lecons: L,
    debut() { L.esquive = L.arme = L.special = false; L.tEsq = L.tArme = L.esq0 = L.spe0 = L.t = 0; L.dit = {}; },
    sequences: [
      // ══ 1. SAUT : un vide (saut simple), un mur (saut tenu), un grand vide (double saut) ══
      { id: 'saut', longueur: 1560, depart: 70, lieu: 'Leçon 1 · le saut',
        terrain: [
          { x: 0, l: 410, deco: [['cheminee', 70], ['lanterneau', 190], ['enseigne', 320, { texte: 'TABAC', couleur: '#ff5a8a' }]] },
          { x: 550, l: 280, deco: [['clim', 60], ['antenne', 200]] },
          { x: 830, l: 185, y: 244, deco: [['cheminee', 60, { l: 40, h: 30 }]] },
          { x: 1205, l: 355, deco: [['citerne', 80], ['gardecorps', 240, { l: 110 }]] }
        ],
        dialogues: [
          H({ debut: true }, 'ARIA', 'Voltigeur. Respire. Je te vois.'),
          H({ x: 190 }, 'ARIA', 'Le vide fait deux mètres dix. SAUT.'),
          H({ x: 600 }, 'ARIA', 'Un mur. Tiens SAUT plus longtemps : tu montes plus haut.'),
          H({ x: 880 }, 'ARIA', 'Trois mètres de vide. SAUT, puis SAUT encore, en l\'air.'),
          H({ x: 1260 }, 'SOLAL', 'Tu comptes me parler à chaque pas ?'),
          H({ x: 1261 }, 'ARIA', 'Seulement quand tu risques de tomber.')
        ],
        butin: fer(432, 262, 4, 9).concat(fer(850, 214, 3), fer(1040, 214, 6, 12))
      },
      // ══ 2. ESQUIVE : l'arme est verrouillée tant qu'un tir n'a pas été traversé ══
      { id: 'esquive', longueur: 1000, lieu: 'Leçon 2 · l\'esquive',
        terrain: [{ x: 0, l: 1000, deco: [['lanterneau', 130], ['cheminee', 330], ['enseigne', 560, { texte: 'HÔTEL', couleur: '#7ff2ff' }], ['clim', 760], ['antenne', 900]] }],
        dialogues: [
          H({ x: 150 }, 'ARIA', 'Un agent d\'Hélianthe. Je verrouille ton arme : apprends d\'abord à ne pas mourir.'),
          H({ vague: 'renfort' }, 'SOLAL', 'Bilan : trois au tapis. Ils respirent.')
        ],
        vagues: [
          { id: 'tir', quand: { x: 330 }, verrou: true, ennemis: [{ type: 'tireur', x: 660 }] },
          { id: 'renfort', quand: { vague: 'tir' }, verrou: true, densite: 3, ennemis: [{ type: 'tireur', cote: 'droite' }, { type: 'tireur', cote: 'gauche', retard: .8 }, { type: 'tireur', cote: 'droite', retard: 2.2 }, { type: 'guetteur', cote: 'droite', y: 170, retard: 3 }] }
        ]
      },
      // ══ 3. ARME : l'essaim n'arrive qu'une fois le Parapluie en main ══
      { id: 'arme', longueur: 1000, lieu: 'Leçon 3 · changer d\'arme',
        terrain: [{ x: 0, l: 1000, deco: [['gardecorps', 110, { l: 110 }], ['citerne', 330], ['cheminee', 540], ['lanterneau', 730], ['antenne', 900]] }],
        dialogues: [
          H({ x: 250 }, 'ARIA', 'Essaim de bourdons en approche. Touche ARME : prends le Parapluie.'),
          H({ vague: 'melee' }, 'ARIA', 'Le Moineau pour loin, le Parapluie pour près. Tu choisis, je compte.')
        ],
        vagues: [
          { id: 'essaim', quand: { x: 330 }, verrou: true, densite: 4, ennemis: [
            { type: BOURDON, cote: 'droite', y: 190 }, apresArme({ type: BOURDON, cote: 'droite', y: 150 }, 0), apresArme({ type: BOURDON, cote: 'gauche', y: 170 }, 0), apresArme({ type: BOURDON, cote: 'droite', y: 210 }, 0)] },
          { id: 'melee', quand: { vague: 'essaim' }, verrou: true, densite: 3, ennemis: [
            { type: MATRAQUEUR, cote: 'droite' }, { type: 'tireur', cote: 'gauche', retard: .5 }, { type: BOURDON, cote: 'droite', y: 170, retard: 1.4 }, { type: BOURDON, cote: 'gauche', y: 150, retard: 1.7 }, { type: MATRAQUEUR, cote: 'gauche', retard: 3 },
            { type: 'tireur', cote: 'droite', retard: 4.5 }, { type: BOURDON, cote: 'gauche', y: 160, retard: 5.5 }, { type: BOURDON, cote: 'droite', y: 180, retard: 5.8 }] }
        ],
        butin: [{ type: 'soin', x: 520, y: 262, valeur: 30, quand: { vague: 'essaim' } }]
      },
      // ══ 4. TIR SPÉCIAL : la Sentinelle lourde ══
      { id: 'special', longueur: 1200, lieu: 'Leçon 4 · le coup chargé',
        terrain: [{ x: 0, l: 1200, deco: [['clim', 90], ['cheminee', 260], ['enseigne', 520, { texte: 'RÉGIE', couleur: '#bff8ff' }], ['citerne', 760], ['antenne', 980]] }],
        dialogues: [
          H({ x: 200 }, 'ARIA', 'Sentinelle lourde. TIENS le bouton ARME : le coup chargé part seul.'),
          { quand: { boss: true }, qui: 'ARIA', texte: 'Maya est vivante, Voltigeur. Aide-moi, je t\'aide.', duree: 4.5 }
        ],
        butin: [{ type: 'soin', x: 300, y: 262, valeur: 40 }],
        boss: { type: 'guetteur', quand: { x: 340 }, x: 760, y: 140, nom: 'Sentinelle lourde', options: { pv: 640, echelle: 1.8 } }
      }
    ]
  });
})();
