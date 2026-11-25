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
    if (nom === 'parcours') { parcours(); return; }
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

// ?ecran=parcours : enchaîne de vrais touchers à travers tous les écrans et écrit le résultat dans <pre id="parcours"> (essai sans fenêtre)
function parcours() {
  const J = [], av = n => { for (let i = 0; i < n; i++) { Jeu.pas(1 / 60); if (i === (n >> 1) || i === n - 1) Jeu.rendu(1 / 60); } }, ici = () => (Ecrans.sommet() ? Ecrans.sommet().d.id : 'jeu');
  const tap = (x, y, nom, attendu) => { Ecrans.touche(x, y); av(50); J.push((ici() === attendu ? 'ok   ' : 'RATÉ ') + nom + ' → ' + ici() + (ici() === attendu ? '' : ' (attendu ' + attendu + ')')); };
  const L = Ecran.L, bx = (L - 844) / 2;
  Ecrans.ouvre('titre'); av(40);
  tap(300, 200, 'titre : toucher', 'titre');
  tap(L - 150, 190, 'menu : MISSIONS', 'carte');
  tap(30, 29, 'carte : retour', 'titre');
  tap(L - 150, 228, 'menu : ATELIER', 'atelier'); tap(bx + 230, 150, 'atelier : choisir la Cigale', 'atelier');
  const f0 = Sauvegarde.d.ferraille; tap(bx + 450, 340, 'atelier : AMÉLIORER', 'atelier'); J.push('     ferraille ' + f0 + ' → ' + Sauvegarde.d.ferraille + ', palier cigale ' + Sauvegarde.palier('cigale'));
  tap(bx + 700, 340, 'atelier : ÉQUIPER', 'atelier'); J.push('     équipement ' + Sauvegarde.d.equipe.join('+'));
  tap(30, 29, 'atelier : retour', 'titre');
  tap(L - 150, 262, 'menu : GARDE-ROBE', 'garderobe'); tap(bx + 105, 330, 'garde-robe : Tess', 'garderobe'); tap(bx + 600, 345, 'garde-robe : CHOISIR', 'garderobe'); J.push('     perso ' + Sauvegarde.d.perso);
  tap(bx + 48, 330, 'garde-robe : Solal', 'garderobe'); tap(bx + 600, 345, 'garde-robe : CHOISIR', 'garderobe'); J.push('     perso ' + Sauvegarde.d.perso);
  tap(30, 29, 'garde-robe : retour', 'titre');
  tap(L - 150, 297, 'menu : COLLECTION', 'collection'); tap(30, 29, 'collection : retour', 'titre');
  tap(L - 150, 332, 'menu : OPTIONS', 'options');
  tap(bx + 330, 317, 'options : tir MANUEL', 'options'); J.push('     tirManuel ' + Sauvegarde.d.options.tirManuel + ', boutons ' + Entrees.boutons().map(b => b.nom).join(','));
  const a = Armes.liste.moineau; J.push('     moineau.peutTirer sans FEU : ' + (a && a.peutTirer ? a.peutTirer({ J: Joueur }) : '?'));
  tap(bx + 230, 317, 'options : tir AUTOMATIQUE', 'options'); J.push('     tirManuel ' + Sauvegarde.d.options.tirManuel);
  tap(bx + 576, 130, 'options : taille', 'options'); J.push('     taille ' + Sauvegarde.d.options.taille + ', rayon du saut ' + Entrees.boutons()[0].r.toFixed(1));
  tap(bx + 490, 251, 'options : RÉTABLIR', 'options'); J.push('     taille ' + Sauvegarde.d.options.taille);
  tap(30, 29, 'options : retour', 'titre');
  tap(L - 150, 190, 'menu : MISSIONS', 'carte'); tap(bx + 377, 182, 'carte : repère P (m00)', 'carte'); tap(bx + 660, 327, 'carte : LANCER', 'jeu');
  J.push('     mission ' + (Missions.m && Missions.m.id) + ', t = ' + Missions.t.toFixed(1) + ', armes ' + Joueur.armes.map(q => q.id).join('+'));
  Ecrans.ouvre('pause'); av(30); J.push((ici() === 'pause' ? 'ok   ' : 'RATÉ ') + 'pause ouverte');
  tap(190, 253, 'pause : OPTIONS', 'options'); tap(30, 29, 'options : retour (vers la pause)', 'pause'); tap(190, 155, 'pause : REPRENDRE', 'jeu');
  Joueur.pv = 0; Joueur.vivant = false; Joueur.stats.morts++; Ecrans.ouvre('mort'); av(30); tap(400, 200, 'mort : toucher pour reprendre', 'jeu'); J.push('     vivant ' + Joueur.vivant + ', pv ' + Joueur.pv);
  const fa = Sauvegarde.d.ferraille; Ecrans.ouvre('fin', { mission: 'm00', nom: 'Le réveil', temps: 100, score: 9000, ferraille: 80, morts: 0, pvPerdus: 10, comboMax: 30, esquivesParfaites: 4, elimines: 20 }); av(30);
  tap(400, 200, 'fin : toucher pour passer', 'fin'); J.push('     ferraille ' + fa + ' → ' + Sauvegarde.d.ferraille + ', m00 ' + JSON.stringify(Sauvegarde.d.missions.m00));
  tap(bx + 340, 340, 'fin : ATELIER', 'atelier');
  const p = document.createElement('pre'); p.id = 'parcours'; p.textContent = J.join('\n'); document.body.appendChild(p);
}
