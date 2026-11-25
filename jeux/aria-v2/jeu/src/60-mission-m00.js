'use strict';
// ───────── Mission d'essai m00 : « Le réveil » — un toit de Belleville, la pluie, la voix. Prouve toute la chaîne. ─────────
Missions.def('m00', {
  nom: 'Le réveil', lieu: 'Belleville · toits · 19 h 42', decor: 'belleville', perso: 'solal', armes: ['moineau', 'parapluie'], musique: 'toits',
  sequences: [
    { id: 'eveil', longueur: 1250, depart: 70,
      terrain: [
        { x: 0, l: 540, deco: [['cheminee', 70], ['lanterneau', 210], ['antenne', 330], ['enseigne', 440, { texte: 'TABAC', couleur: '#ff5a8a' }]] },
        { x: 620, l: 320, deco: [['clim', 60], ['cheminee', 220, { l: 40, h: 30 }]] },
        { x: 1010, l: 240, y: 272, deco: [['citerne', 60], ['antenne', 190]] }
      ],
      dialogues: [
        { quand: { debut: true }, qui: 'ARIA', texte: 'Voltigeur. Respire. Je te vois.' },
        { quand: { x: 330 }, qui: 'ARIA', texte: 'Le vide fait deux mètres dix. Tu as sauté plus large.' },
        { quand: { vague: 'un' }, qui: 'SOLAL', texte: 'Bilan : un drone au tapis. Tu m\'expliques ?' }
      ],
      vagues: [{ id: 'un', quand: { x: 560 }, ennemis: [{ type: 'guetteur', x: 900, y: 150 }] }]
    },
    { id: 'vigiles', longueur: 1400,
      terrain: [
        { x: 70, l: 600, deco: [['gardecorps', 80, { l: 110 }], ['cheminee', 250], ['lanterneau', 420]] },
        { x: 740, l: 150, y: 262, fine: true },
        { x: 960, l: 440, deco: [['enseigne', 120, { texte: 'HÔTEL', couleur: '#7ff2ff' }], ['clim', 300], ['antenne', 400]] }
      ],
      dialogues: [
        { quand: { x: 120 }, qui: 'ARIA', texte: 'Deux agents d\'Hélianthe. Leur visée s\'allume avant le tir : esquive à ce moment-là.' },
        { quand: { vague: 'deux' }, qui: 'ARIA', texte: 'Quatre étoiles. La cinquième, c\'était pour le style.' }
      ],
      vagues: [
        { id: 'un', quand: { x: 150 }, ennemis: [{ type: 'tireur', x: 470 }, { type: 'tireur', x: 560, retard: .5 }, { type: 'tireur', x: 650, retard: 1.1 }] },
        { id: 'deux', quand: { x: 800 }, ennemis: [{ type: 'tireur', x: 1290 }, { type: 'tireur', x: 1370, retard: .4 }, { type: 'guetteur', x: 1180, y: 160, retard: .6 }, { type: 'guetteur', x: 1330, y: 130, retard: 1.4 }] }
      ],
      butin: [{ type: 'soin', x: 815, y: 236, valeur: 15 }]
    },
    { id: 'arene', longueur: 1100,
      terrain: [{ x: 80, l: 940, deco: [['cheminee', 110], ['citerne', 330], ['lanterneau', 520], ['cheminee', 700, { l: 44, h: 32 }], ['antenne', 860]] }],
      dialogues: [
        { quand: { x: 380 }, qui: 'ARIA', texte: 'Ils referment le toit. Huit signatures. Je compte pour toi.' },
        { quand: { vague: 'siege' }, qui: 'ARIA', texte: 'Je note.' }
      ],
      vagues: [{ id: 'siege', quand: { x: 420 }, verrou: true, ennemis: [
        { type: 'tireur', cote: 'droite' }, { type: 'tireur', cote: 'droite', retard: .7 }, { type: 'tireur', cote: 'gauche', retard: 1.6 },
        { type: 'guetteur', cote: 'droite', y: 150, retard: 3 }, { type: 'guetteur', cote: 'gauche', y: 170, retard: 3.6 },
        { type: 'tireur', cote: 'droite', retard: 6 }, { type: 'tireur', cote: 'gauche', retard: 6.6 }, { type: 'guetteur', cote: 'droite', y: 140, retard: 7.5 }] }]
    },
    { id: 'sentinelle', longueur: 1200,
      terrain: [
        { x: 90, l: 290, deco: [['clim', 80], ['cheminee', 210]] },
        { x: 460, l: 740, y: 282, deco: [['antenne', 60], ['lanterneau', 240], ['enseigne', 470, { texte: 'RÉGIE', couleur: '#bff8ff' }], ['citerne', 660]] }
      ],
      dialogues: [
        { quand: { x: 480 }, qui: 'ARIA', texte: 'Sentinelle lourde. Tiens le bouton ARME : le coup chargé traverse son blindage.' },
        { quand: { boss: true }, qui: 'ARIA', texte: 'Maya est vivante, Voltigeur. Aide-moi, je t\'aide.', duree: 5 }
      ],
      butin: [{ type: 'soin', x: 500, y: 250, valeur: 50 }],
      boss: { type: 'guetteur', quand: { x: 560 }, x: 980, y: 130, nom: 'Sentinelle lourde', options: { pv: 900, echelle: 1.9 } }
    }
  ]
});
