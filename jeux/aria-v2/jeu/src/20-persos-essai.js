'use strict';
// ───────── Personnages : Solal et ses trois tenues, le vigile générique. Même squelette, même règle graphique (07-persos.js). ─────────
// Tenue de départ — « Signal » : capuche, masque d'os à fente vermillon, cape courte, jambes claires. Trois couleurs.
Persos.def('solal', {
  nom: 'Solal Kerouane', indicatif: 'VOLTIGEUR 12',
  lisere: '#5cecff',                       // liseré cyan : la lumière d'ARIA, sur le haut et le dos seulement
  lueur: '#ff4a2b',
  tenue: { coiffe: 'capuche', drape: 'cape', garrot: true }
});
// « Encre » : long manteau doublé d'orange, casque blanc d'urgentiste à visière cyan.
Persos.def('solal-encre', {
  nom: 'Solal Kerouane', indicatif: 'VOLTIGEUR 12', lisere: '#5cecff', lueur: '#63f0ff',
  couleurs: {
    encre: '#1b2133', encre2: '#34405c', os: '#2f3a57', os2: '#161b2b', sig: '#63f0ff', sig2: '#2c8fa0',
    loin: '#10131f', loinOs: '#1c2233', loinOs2: '#10131f', botte: '#090b13', semelle: '#b9b2a6', ceinture: '#0b0e19', gant: '#d2cbbd', gantLoin: '#8b8684',
    manche: '#34405c', avant: '#27304a', avantO: '#161b2b', epaule: '#52617f', bassin: '#161b2b',
    drape: '#1b2133', drapeO: '#34405c', drapeFil: '#ff9455', drapeLoin: '#d9512c', drapeLoinO: '#8f2f24',
    coiffe: '#ece6da', coiffe2: '#a9a39f', masqueO: '#0a1220', fente: '#63f0ff', col: '#0b0e19'
  },
  tenue: { coiffe: 'casque', drape: 'manteau', garrot: false, filDos: true }
});
// « Affiche » : tête nue, blouson d'urgentiste à bandes réfléchissantes, longue écharpe rouge, oreillette d'ARIA.
Persos.def('solal-affiche', {
  nom: 'Solal Kerouane', indicatif: 'VOLTIGEUR 12', lisere: '#5cecff', lueur: '#5ff0e0',
  couleurs: {
    encre: '#1f4458', encre2: '#3d6e86', os: '#585d72', os2: '#2e303c', sig: '#5ff0e0', sig2: '#7c1433',
    loin: '#122838', loinOs: '#2a2c38', loinOs2: '#181922', botte: '#27232a', semelle: '#4a444c', ceinture: '#122838', gant: '#24262d', gantLoin: '#111216',
    manche: '#3d6e86', avant: '#2c566c', avantO: '#1a3a4c', epaule: '#4f86a0', bassin: '#2e303c',
    drape: '#ff5a5f', drapeO: '#d42f49', drapeLoin: '#7c1433', bande: '#e9f4ff',
    peau: '#e0a37a', peauO: '#b97a57', cheveux: '#16121a', fente: '#5ff0e0'
  },
  tenue: { coiffe: 'nue', drape: 'echarpe', garrot: false, bandes: true }
});

// Vigile générique (les vrais Tireur et Porte-bouclier ont leur propre corps dans 52-ennemis-vigiles.js, même langage).
Persos.def('vigile', {
  nom: 'Vigile Hélianthe',
  lisere: '#ff5a36', lueur: '#ff5a36',
  gabarit: { echelle: 1.06, carrure: 1.22 },
  couleurs: {
    encre: '#2b2839', encre2: '#3e3b52', os: '#4a4760', os2: '#34324a', sig: '#ff5a36', sig2: '#7d2a1c',
    loin: '#1b1926', loinOs: '#262335', loinOs2: '#1b1926', botte: '#17151f', semelle: '#37344a', ceinture: '#15131f', gant: '#15131f', gantLoin: '#15131f',
    manche: '#3e3b52', avant: '#2b2839', avantO: '#1d1b29', epaule: '#514e69', bassin: '#262335',
    coiffe: '#262335', coiffe2: '#37344a', fente: '#ff5a36', col: '#15131f', plastron: '#514e69', epauliere: '#b8842b'
  },
  tenue: { coiffe: 'integral', drape: null, garrot: false, plastron: true, epaulieres: true }
});
