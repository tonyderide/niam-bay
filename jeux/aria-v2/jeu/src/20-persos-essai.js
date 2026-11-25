'use strict';
// ───────── Personnages : Solal (héros) et le vigile d'essai. Même squelette, gabarit et tenue différents. ─────────
Persos.def('solal', {
  nom: 'Solal Kerouane', indicatif: 'VOLTIGEUR 12',
  lisere: '#5cecff',                       // liseré cyan : la lumière d'ARIA
  gabarit: { echelle: 1, carrure: 1 },
  couleurs: {
    peau: '#e6ad85', peauO: '#b5755c',
    haut: '#3f66dc', hautO: '#2740a0', haut2: '#e3f04f', bandes: '#f2f8ff',      // blouson d'urgentiste : bleu, empiècement fluo, bandes réfléchissantes
    bas: '#56608f', basO: '#3a4170', bottes: '#221d35', semelle: '#d6d1e3', gants: '#1e1a31',
    coiffe: '#f1eee6', coiffeO: '#b7b1c8', visiere: '#86ecff', visiereO: '#3aa6c9',
    echarpe: '#ec3b52', echarpeO: '#a81f45', sac: '#ec5a30', sacO: '#a8351f'
  },
  tenue: { coiffe: 'casque', bandes: true, empiecement: true, echarpe: true, sac: true, sangle: true, genouilleres: true, barbe: true, perle: true }
});

Persos.def('vigile', {
  nom: 'Vigile Hélianthe',
  lisere: '#ff5a36',                       // liseré rouge-orangé : tous les ennemis
  gabarit: { echelle: 1.03, carrure: 1.16 },
  couleurs: {
    haut: '#4d4864', hautO: '#2f2b3f', haut2: '#746d8c', bandes: '#ff6a3c', accent: '#ff6a3c',
    bas: '#4c4763', basO: '#343046', bottes: '#18151f', semelle: '#57526a', gants: '#16131d',
    coiffe: '#3d384e', coiffeO: '#24212f', visiere: '#ff7a3c'
  },
  tenue: { coiffe: 'integral', plastron: true, genouilleres: true, perle: false }
});
