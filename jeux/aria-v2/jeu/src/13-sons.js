'use strict';
// ───────── Sons : interface vide. Le moteur appelle Sons.joue('nom') ; un autre fichier branchera le vrai moteur audio. ─────────
// Pour brancher : Sons.branche({ joue(nom, o) {…}, musique(nom) {…}, coupe(vrai/faux) {…} })
const Sons = {
  moteur: null,
  journal: {},             // nombre d'appels par nom (utile aux tests et pour connaître les noms attendus)
  // noms émis par le moteur de jeu
  NOMS: ['tir', 'tirLourd', 'tirEnnemi', 'impact', 'pare', 'explosion', 'explosionGrosse', 'chute', 'saut', 'doubleSaut', 'reception', 'pas',
    'esquive', 'esquiveParfaite', 'degat', 'bouclierCasse', 'bouclierPlein', 'mort', 'recharge', 'chargeurVide', 'armeSuivante', 'charge', 'special',
    'ferraille', 'soin', 'vague', 'boss', 'reprise', 'victoire', 'dialogue', 'menu', 'alerte',
    'explosionPetite', 'alerteRouge', 'gain', 'bip', 'laser', 'menuValide', 'menuRetour', 'menuRefus', 'surchauffe', 'gel', 'renvoi', 'coeur',
    'poincon', 'railCasse', 'bossPhase', 'acte'],
  branche(m) { this.moteur = m; },
  joue(nom, o) { this.journal[nom] = (this.journal[nom] || 0) + 1; if (this.moteur && this.moteur.joue) this.moteur.joue(nom, o); },
  musique(nom) { if (this.moteur && this.moteur.musique) this.moteur.musique(nom); },
  coupe(v) { if (this.moteur && this.moteur.coupe) this.moteur.coupe(v); }
};
