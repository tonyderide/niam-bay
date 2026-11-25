'use strict';
// ───────── Essai des écrans : ?ecran=nom ouvre directement un écran (captures). ─────────
// ?ecran=titre|menu|carte|atelier|garderobe|collection|fin|finboucle|acte (&acte=1|2)|pause|options|mort|hud · &te=3 (secondes d'animation écoulées)
// &demo=0 (vraie sauvegarde au lieu de l'état de démonstration) · &sel=n (élément choisi) · &etoiles=n (écran de fin)
addEventListener('load', () => setTimeout(() => {
  const P = U.params, nom = P.ecran; if (!nom) return;
  try {
    if (P.demo !== '0') Sauvegarde.demonstration();
    if (P.neuf) { Sauvegarde.essai = true; Sauvegarde.d = Sauvegarde.neuve(); }      // &neuf=1 : partie neuve en mémoire, rien n'est écrit sur l'appareil
    const sel = P.sel == null ? null : +P.sel, te = parseFloat(P.te == null ? 4 : P.te);
    Ecrans.fermeTout();
    if (nom === 'hud') { IU.essaiHud && IU.essaiHud(); return; }
    if (nom === 'parcours') { parcours(); return; }
    let o = { sel };
    if (nom === 'menu') { Ecrans.ouvre('titre', { menu: true }); }
    else if (nom === 'fin') {
      const n = P.etoiles == null ? 4 : +P.etoiles;
      o = { mission: P.mission || 'm01', nom: (IU.mission(P.mission || 'm01') || {}).titre || 'Le réveil', temps: n >= 5 ? 172 : 231, score: 18460, ferraille: 162, morts: n >= 4 ? 0 : 2, pvPerdus: n >= 5 ? 0 : n >= 4 ? 34 : 120, comboMax: n >= 4 ? 52 : 17, esquivesParfaites: n >= 4 ? 9 : 2, elimines: 31, essai: true };
      Ecrans.ouvre('fin', o);
    }
    else if (nom === 'finboucle') {      // bilan du mode Boucle (&vague=n)
      const n = P.v == null ? 7 : +P.v;
      Missions.lance('boucle'); for (let i = 0; i < 30; i++) Jeu.pas(1 / 60);
      IU.Boucle.vague = n; IU.Boucle.tenues = n - 1; Missions.t = 40 + n * 21; Joueur.score = n * 2650; Joueur.ferraille = n * 23; Joueur.stats.elimines = n * 8; Joueur.stats.comboMax = 14 + n * 3; Joueur.stats.esquivesParfaites = n;
      Joueur.pv = 0; Joueur.vivant = false; Joueur.etat = 'mort'; Joueur.stats.morts = 1; Ecrans.ouvre('mort');
    }
    else if (nom === 'acte') {           // fin d'acte (&acte=1|2) : l'état de démonstration reçoit l'acte II joué
      if (+P.acte === 2 && P.demo !== '0') { const d = Sauvegarde.d; d.missions.m04 = { finie: true, etoiles: 4, note: 'A', temps: 236, serie: 33 }; d.missions.m05 = { finie: true, etoiles: 3, note: 'B', temps: 281, serie: 19 }; d.missions.m06 = { finie: true, etoiles: 5, note: 'S', temps: 214, serie: 48 }; d.defis.m04 = [true, true, false]; d.defis.m05 = [true, false, false]; d.defis.m06 = [true, true, true]; }
      Ecrans.ouvre('acte', { acte: +P.acte || 1 });
    }
    else if (nom === 'options') Ecrans.ouvre('options', { retour: 'titre' });
    else if (nom === 'mort') {           // le héros tombe vraiment en plein combat de m01, puis l'écran s'ouvre et l'image se fige à &te secondes (défaut 1,2) : la reprise automatique ne le referme plus
      Missions.lance(P.mission || 'm01'); Jeu.auto = true; for (let i = 0; i < 60 * (+P.t0 || 22) && Joueur.vivant; i++) Jeu.pas(1 / 60);
      Joueur.bouclier = 0; Joueur.pv = 1; Joueur.invul = 0; Joueur.touche(60, -Joueur.face, true, null);
      for (let i = 0; i < 400 && !Ecrans.ouvert('mort'); i++) Jeu.pas(1 / 60);
      if (!Ecrans.ouvert('mort')) Ecrans.ouvre('mort');
      Jeu.auto = false; const n = Math.round(60 * Math.min(2.4, P.te == null ? 1.2 : te)); for (let i = 0; i < n; i++) { Ecrans.maj(1 / 60); Interface.maj(1 / 60); }
      Jeu.fige = true; return;
    }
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
  // menu : six lignes de 35,5 à partir de y = 158
  const ym = i => 176 + i * 35.5;
  tap(L - 150, ym(0), 'menu : MISSIONS', 'carte');
  tap(bx + 22 + .455 * 458, 58 + .715 * 284, 'carte : repère 5 (verrouillée)', 'carte'); tap(bx + 660, 340, 'carte : bouton VERROUILLÉE (inerte)', 'carte');
  tap(30, 29, 'carte : retour', 'titre');
  tap(L - 150, ym(2), 'menu : ATELIER', 'atelier'); tap(bx + 231, 155, 'atelier : choisir la Cigale', 'atelier');
  const f0 = Sauvegarde.d.ferraille, p0 = Sauvegarde.palier('cigale'); tap(bx + 450, 340, 'atelier : AMÉLIORER', 'atelier'); J.push((Sauvegarde.palier('cigale') === p0 + 1 && Sauvegarde.d.ferraille < f0 ? 'ok   ' : 'RATÉ ') + '  ferraille ' + f0 + ' → ' + Sauvegarde.d.ferraille + ', palier cigale ' + p0 + ' → ' + Sauvegarde.palier('cigale'));
  tap(bx + 700, 340, 'atelier : ÉQUIPER', 'atelier'); J.push((Sauvegarde.d.equipe[0] === 'cigale' ? 'ok   ' : 'RATÉ ') + '  équipement ' + Sauvegarde.d.equipe.join('+'));
  tap(bx + 90, 100, 'atelier : Moineau', 'atelier'); tap(bx + 700, 340, 'atelier : ÉQUIPER le Moineau', 'atelier'); J.push('     équipement ' + Sauvegarde.d.equipe.join('+'));
  tap(30, 29, 'atelier : retour', 'titre');
  tap(L - 150, ym(3), 'menu : GARDE-ROBE', 'garderobe'); tap(bx + 422, 150, 'garde-robe : Encre', 'garderobe'); tap(bx + 422, 349, 'garde-robe : PORTER', 'garderobe'); J.push((Sauvegarde.d.tenues.solal === 'solal-encre' ? 'ok   ' : 'RATÉ ') + '  tenue ' + Sauvegarde.d.tenues.solal);
  tap(bx + 153, 150, 'garde-robe : Signal', 'garderobe'); tap(bx + 153, 349, 'garde-robe : PORTER', 'garderobe'); J.push((Sauvegarde.d.tenues.solal === 'solal' ? 'ok   ' : 'RATÉ ') + '  tenue ' + Sauvegarde.d.tenues.solal);
  tap(30, 29, 'garde-robe : retour', 'titre');
  tap(L - 150, ym(4), 'menu : COLLECTION', 'collection'); tap(bx + 250, 95, 'collection : médaille → carte', 'carte'); tap(30, 29, 'carte : retour', 'titre');
  tap(L - 150, ym(5), 'menu : OPTIONS', 'options');
  tap(bx + 330, 317, 'options : tir MANUEL', 'options'); J.push('     tirManuel ' + Sauvegarde.d.options.tirManuel + ', boutons ' + Entrees.boutons().map(b => b.nom).join(','));
  const a = Armes.liste.moineau; J.push('     moineau.peutTirer sans FEU : ' + (a && a.peutTirer ? a.peutTirer({ J: Joueur }) : '?'));
  tap(bx + 230, 317, 'options : tir AUTOMATIQUE', 'options'); J.push('     tirManuel ' + Sauvegarde.d.options.tirManuel);
  tap(bx + 576, 130, 'options : taille', 'options'); J.push('     taille ' + Sauvegarde.d.options.taille + ', rayon du saut ' + Entrees.boutons()[0].r.toFixed(1));
  tap(bx + 490, 251, 'options : RÉTABLIR', 'options'); J.push('     taille ' + Sauvegarde.d.options.taille);
  tap(30, 29, 'options : retour', 'titre');
  // la Boucle : du menu à la partie, puis la mort ouvre le bilan (pas de reprise)
  tap(L - 150, ym(1), 'menu : BOUCLE', 'carte'); tap(bx + 660, 340, 'carte : ENTRER DANS LA BOUCLE', 'jeu');
  J.push((Missions.m && Missions.m.id === 'boucle' ? 'ok   ' : 'RATÉ ') + '  mission ' + (Missions.m && Missions.m.id)); av(400); J.push('     boucle : vague ' + IU.Boucle.vague + ', ennemis ' + Ennemis.vivants());
  { const fb = Sauvegarde.d.ferraille, pb = Sauvegarde.d.boucle.parties; Joueur.ferraille = 40; Joueur.pv = 0; Joueur.vivant = false; Joueur.stats.morts++; Ecrans.ouvre('mort'); av(200);
    J.push((ici() === 'mort' && Sauvegarde.d.boucle.parties === pb + 1 ? 'ok   ' : 'RATÉ ') + 'boucle : bilan affiché, pas de reprise (écran ' + ici() + '), ferraille ' + fb + ' → ' + Sauvegarde.d.ferraille + ', parties ' + Sauvegarde.d.boucle.parties);
    tap(bx + 150, 340, 'boucle : RELANCER', 'jeu'); J.push((Joueur.vivant && IU.Boucle.vague <= 1 ? 'ok   ' : 'RATÉ ') + '  relancée : vivant ' + Joueur.vivant + ', vague ' + IU.Boucle.vague); }
  Ecrans.ouvre('titre', { menu: true }); av(40);
  tap(L - 150, ym(0), 'menu : MISSIONS', 'carte'); tap(bx + 22 + .775 * 458, 58 + .385 * 284, 'carte : repère P (m00)', 'carte'); tap(bx + 660, 340, 'carte : LANCER', 'jeu');
  J.push('     mission ' + (Missions.m && Missions.m.id) + ', t = ' + Missions.t.toFixed(1) + ', armes ' + Joueur.armes.map(q => q.id).join('+'));
  Ecrans.ouvre('pause'); av(30); J.push((ici() === 'pause' ? 'ok   ' : 'RATÉ ') + 'pause ouverte');
  tap(190, 253, 'pause : OPTIONS', 'options'); tap(30, 29, 'options : retour (vers la pause)', 'pause'); tap(190, 155, 'pause : REPRENDRE', 'jeu');
  Joueur.pv = 0; Joueur.vivant = false; Joueur.stats.morts++; Ecrans.ouvre('mort'); av(30); tap(400, 200, 'mort : toucher pour reprendre', 'jeu'); J.push('     vivant ' + Joueur.vivant + ', pv ' + Joueur.pv);
  const fa = Sauvegarde.d.ferraille; Ecrans.ouvre('fin', { mission: 'm00', nom: 'Le réveil', temps: 100, score: 9000, ferraille: 80, morts: 0, pvPerdus: 10, comboMax: 30, esquivesParfaites: 4, elimines: 20 }); av(30);
  tap(400, 200, 'fin : toucher pour passer', 'fin'); J.push('     ferraille ' + fa + ' → ' + Sauvegarde.d.ferraille + ', m00 ' + JSON.stringify(Sauvegarde.d.missions.m00));
  J.push('     défis m00 ' + JSON.stringify(Sauvegarde.d.defis.m00) + ', médailles ' + Sauvegarde.nMedailles());
  tap(bx + 340, 340, 'fin : ATELIER', 'atelier');
  // fin d'acte : la mission 3 finie ouvre « FIN DE L'ACTE I », qui lance l'acte II ; la mission 6 ouvre « FIN DE L'ACTE II » (suite : Boucle ou carte)
  const bil = id => ({ mission: id, nom: (IU.mission(id) || {}).titre, temps: 170, score: 9000, ferraille: 60, morts: 0, pvPerdus: 10, comboMax: 30, esquivesParfaites: 4, elimines: 20 });
  Ecrans.fermeTout(); Ecrans.ouvre('fin', bil('m03')); av(30); tap(400, 200, 'fin m03 : passer', 'fin');
  tap(bx + 120, 340, 'fin m03 : FIN DE L\'ACTE I', 'acte'); tap(300, 200, 'acte I : passer', 'acte'); tap(bx + 600, 348, 'acte I : ACTE II', 'jeu');
  J.push((Missions.m && Missions.m.id === 'm04' ? 'ok   ' : 'RATÉ ') + '  acte II lancé : mission ' + (Missions.m && Missions.m.id));
  if (Missions.liste.m06) { Ecrans.fermeTout(); Ecrans.ouvre('fin', bil('m06')); av(30); tap(400, 200, 'fin m06 : passer', 'fin');
    tap(bx + 120, 340, 'fin m06 : FIN DE L\'ACTE II', 'acte'); tap(300, 200, 'acte II : passer', 'acte'); tap(bx + 760, 348, 'acte II : CARTE', 'carte'); }
  const p = document.createElement('pre'); p.id = 'parcours'; p.textContent = J.join('\n'); document.body.appendChild(p);
}
