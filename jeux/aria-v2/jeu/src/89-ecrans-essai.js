'use strict';
// ───────── Essai des écrans : ?ecran=nom ouvre directement un écran (captures). ─────────
// ?ecran=titre|menu|carte|atelier|garderobe|collection|fin|pause|options|mort|hud · &te=3 (secondes d'animation écoulées)
// &demo=0 (vraie sauvegarde au lieu de l'état de démonstration) · &sel=n (élément choisi) · &etoiles=n (écran de fin)
addEventListener('load', () => setTimeout(() => {
  const P = U.params, nom = P.ecran; if (!nom) return;
  try {
    if (P.demo !== '0') Sauvegarde.demonstration();
    const sel = P.sel == null ? null : +P.sel, te = parseFloat(P.te == null ? 4 : P.te);
    Ecrans.fermeTout();
    if (nom === 'hud') { IU.essaiHud && IU.essaiHud(); return; }
    let o = { sel };
    if (nom === 'menu') { Ecrans.ouvre('titre', { menu: true }); }
    else if (nom === 'fin') {
      const n = P.etoiles == null ? 4 : +P.etoiles;
      o = { mission: P.mission || 'm00', nom: 'Le réveil', temps: n >= 5 ? 92 : 131, score: 18460, ferraille: 162, morts: n >= 4 ? 0 : 2, pvPerdus: n >= 5 ? 0 : n >= 4 ? 34 : 120, comboMax: n >= 4 ? 52 : 17, esquivesParfaites: n >= 4 ? 9 : 2, elimines: 31, essai: true };
      Ecrans.ouvre('fin', o);
    }
    else if (nom === 'options') Ecrans.ouvre('options', { retour: 'titre' });
    else Ecrans.ouvre(nom, o);
    for (let i = 0; i < te * 60; i++) Ecrans.maj(1 / 60);
  } catch (e) { U.erreur('ecran : ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 3).join('\n')); }
}, 0));
