'use strict';
// ───────── Essai de bout en bout : ?essai=flux[&mission=m01] ─────────
// Enchaîne, sans fenêtre et sans écrire sur l'appareil réel (clé de sauvegarde d'essai) :
// titre → menu → carte → lancement → le robot joue toute la mission → écran de fin → atelier → achat → relecture de la sauvegarde.
// Le résultat s'écrit dans <pre id="flux"> (./dom.sh "essai=flux" flux).
addEventListener('load', () => setTimeout(() => {
  if (U.params.essai !== 'flux') return;
  const J = [], ici = () => (Ecrans.sommet() ? Ecrans.sommet().d.id : 'jeu');
  const note = (ok, s) => J.push((ok ? 'ok   ' : 'RATÉ ') + s);
  const av = n => { for (let i = 0; i < n; i++) Jeu.pas(1 / 60); Jeu.rendu(1 / 60); };
  const sortie = () => { const p = document.createElement('pre'); p.id = 'flux'; p.textContent = J.join('\n'); document.body.appendChild(p); };
  try {
    const id = U.params.mission || 'm01', L = Ecran.L, bx = (L - 844) / 2;
    Sauvegarde.CLE = 'aria-v2-essai-flux'; try { localStorage.removeItem(Sauvegarde.CLE); } catch (e) { }
    Sauvegarde.essai = false; Sauvegarde.charge(); Jeu.auto = false; Jeu.fige = true; Jeu.ecritEnAuto = true;
    Ecrans.fermeTout(); Ecrans.ouvre('titre'); av(120);
    note(ici() === 'titre', 'démarrage sur l\'écran-titre');
    Ecrans.touche(300, 200); av(60);
    Ecrans.touche(L - 150, 190); av(60); note(ici() === 'carte', 'titre → carte des missions (' + ici() + ')');
    const n = IU.mission(id).n; Ecrans.ferme(); Ecrans.ouvre('carte', { sel: n }); av(60);
    Ecrans.touche(bx + 660, 327); av(80); note(ici() === 'jeu' && Missions.m.id === id, 'carte → mission ' + (Missions.m && Missions.m.id) + ' (' + ici() + '), armes ' + Joueur.armes.map(q => q.id).join('+'));
    // le robot joue
    Jeu.auto = true; let t = 0, pas = 0; const jalons = [];
    let seq = -1;
    while (!Missions.finie && t < 900) {
      Jeu.pas(1 / 60); t += 1 / 60; pas++;
      if (Missions.i !== seq) { seq = Missions.i; jalons.push('séq. ' + seq + ' à ' + Missions.t.toFixed(0) + ' s'); }
      if (pas % 600 === 0) Jeu.rendu(1 / 60);
    }
    Jeu.auto = false; Entrees.robot = false;
    const b = Missions.bilan();
    note(Missions.finie, 'mission finie par le robot en ' + b.temps.toFixed(0) + ' s (' + jalons.join(', ') + ') · morts ' + b.morts + ' · chutes ' + Joueur.stats.chutes + ' · PV perdus ' + Math.round(b.pvPerdus) + ' · éliminés ' + b.elimines + ' · secrets ' + b.secrets + '/' + b.secretsMax);
    av(30); note(ici() === 'fin', 'écran de fin ouvert (' + ici() + ')');
    const lu = () => { try { return JSON.parse(localStorage.getItem(Sauvegarde.CLE)); } catch (e) { return null; } };
    let S = lu();
    note(!!(S && S.missions[id] && S.missions[id].finie), 'sauvegarde écrite : ' + (S ? JSON.stringify(S.missions[id]) + ', ferraille ' + S.ferraille : 'rien'));
    Ecrans.touche(400, 200); av(60);                     // passer l'animation
    Ecrans.touche(bx + 340, 340); av(80); note(ici() === 'atelier', 'fin → atelier (' + ici() + ')');
    const f0 = Sauvegarde.d.ferraille; Ecrans.touche(bx + 450, 340); av(60);
    S = lu(); note(!!S && S.ferraille < f0, 'achat à l\'atelier : ferraille ' + f0 + ' → ' + (S && S.ferraille) + ', paliers ' + JSON.stringify(S && S.paliers));
    // relance : la sauvegarde relue donne la mission suivante et les paliers
    Sauvegarde.charge(); note(Sauvegarde.finie(id), 'sauvegarde relue : mission finie, « continuer » propose ' + IU.missionSuivante().id);
    try { localStorage.removeItem(Sauvegarde.CLE); } catch (e) { }
  } catch (e) { J.push('ERREUR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')); }
  sortie();
}, 0));

// ───────── Essai de campagne : ?essai=campagne[&maladroit=1] ─────────
// Une partie neuve, de vrais touchers, sans jamais forcer un écran : titre → COMMENCER (m00) → fin → MISSION SUIVANTE → m01 → m02 → m03
// (écran du choix touché) → fin → CONTINUER → carte → Boucle ouverte ; puis atelier (achat, équipement), garde-robe (tenue portée en mission),
// et relecture de la sauvegarde. Résultat dans <pre id="flux"> (./dom.sh "essai=campagne" flux).
addEventListener('load', () => setTimeout(() => {
  if (U.params.essai !== 'campagne') return;
  const J = [], ici = () => (Ecrans.sommet() ? Ecrans.sommet().d.id : 'jeu');
  const note = (ok, s) => J.push((ok ? 'ok   ' : 'RATÉ ') + s);
  const av = n => { for (let i = 0; i < n; i++) Jeu.pas(1 / 60); Jeu.rendu(1 / 60); };
  const lu = () => { try { return JSON.parse(localStorage.getItem(Sauvegarde.CLE)); } catch (e) { return null; } };
  try {
    const L = Ecran.L, bx = (L - 844) / 2, ORDRE = ['m00', 'm01', 'm02', 'm03'];
    Sauvegarde.CLE = 'aria-v2-essai-campagne'; try { localStorage.removeItem(Sauvegarde.CLE); } catch (e) { }
    Sauvegarde.essai = false; Sauvegarde.charge(); Jeu.auto = false; Jeu.fige = true; Jeu.ecritEnAuto = true; U.params.ecranchoix = 1;
    Ecrans.fermeTout(); Ecrans.ouvre('titre'); av(120);
    note(ici() === 'titre', 'partie neuve : écran-titre');
    Ecrans.touche(300, 200); av(60);
    Ecrans.touche(L - 147, 127); av(90);                      // COMMENCER
    let totalMorts = 0;
    for (let k = 0; k < ORDRE.length; k++) {
      const id = ORDRE[k];
      note(Missions.m && Missions.m.id === id && (ici() === 'jeu' || ici() === 'rideau'), (k ? 'MISSION SUIVANTE' : 'COMMENCER') + ' → ' + (Missions.m && Missions.m.id) + ' (' + ici() + '), armes ' + Joueur.armes.map(q => q.id).join('+') + ', tenue ' + Joueur.corps.perso.id);
      Jeu.auto = true; let t = 0, pas = 0, choix = false; const jalons = []; let seq = -1;
      while (!Missions.finie && t < 900) {
        Jeu.pas(1 / 60); t += 1 / 60; pas++;
        if (Missions.i !== seq) { seq = Missions.i; jalons.push(seq + ' à ' + Missions.t.toFixed(0) + ' s'); }
        if (ici() === 'choix-m03') { av(70); const s = Ecrans.sommet(); Ecrans.touche(L / 2 - 80, 190); av(10); choix = true; note(ici() !== 'choix-m03', 'm03 : écran du choix touché (ÉPARGNER) → ' + JSON.stringify(Sauvegarde.d.choix)); }
        if (pas % 600 === 0) Jeu.rendu(1 / 60);
      }
      Jeu.auto = false; Entrees.robot = false;
      const b = Missions.bilan(); totalMorts += b.morts;
      note(Missions.finie, id + ' finie en ' + b.temps.toFixed(0) + ' s (séq. ' + jalons.join(', ') + ') · morts ' + b.morts + ' · chutes ' + Joueur.stats.chutes + ' · PV perdus ' + Math.round(b.pvPerdus) + ' · éliminés ' + b.elimines + ' · secrets ' + b.secrets + '/' + b.secretsMax);
      if (id === 'm03') note(choix, 'm03 : l\'écran du choix s\'est ouvert');
      av(30); note(ici() === 'fin', id + ' : écran de fin (' + ici() + ')');
      const S = lu(); note(!!(S && S.missions[id] && S.missions[id].finie), id + ' : sauvegarde ' + (S ? JSON.stringify(S.missions[id]) + ', ferraille ' + S.ferraille + ', médailles ' + Sauvegarde.nMedailles() : 'rien'));
      Ecrans.touche(400, 200); av(60);                        // passer l'animation
      Ecrans.touche(bx + 120, 340); av(90);                   // MISSION SUIVANTE (ou CONTINUER après la dernière)
    }
    note(ici() === 'carte', 'après m03 : CONTINUER → ' + ici());
    note(IU.boucleOuverte(), 'Boucle ouverte après la mission 3');
    note(IU.nFinies() === 4, 'missions finies : ' + IU.nFinies() + ' / ' + IU.pretes().length + ' · morts sur toute la campagne : ' + totalMorts);
    // atelier : achat d'un palier, puis équipement
    IU.va('atelier'); av(80);
    const f0 = Sauvegarde.d.ferraille; Ecrans.touche(bx + 450, 340); av(60);
    let S = lu(); note(ici() === 'atelier' && !!S && S.ferraille < f0, 'atelier : achat, ferraille ' + f0 + ' → ' + (S && S.ferraille) + ', paliers ' + JSON.stringify(S && S.paliers));
    const ouvertes = IU.ARMES.filter(a => IU.armeOuverte(a)).map(a => a.id);
    note(ouvertes.length >= 3, 'atelier : armes ouvertes ' + ouvertes.join(', '));
    // garde-robe : porter Encre, lancer une mission, vérifier la tenue en jeu
    IU.va('garderobe'); av(80);
    Ecrans.touche(bx + 422, 150); av(40); Ecrans.touche(bx + 422, 349); av(40);
    S = lu(); const tenue = S && S.tenues.solal;
    note(ici() === 'garderobe', 'garde-robe : tenue demandée Encre → enregistrée « ' + tenue + ' »' + (tenue === 'solal-encre' ? '' : ' (verrouillée ?)'));
    IU.lanceMission('m01'); av(90);
    note(Missions.m.id === 'm01' && Joueur.corps.perso.id === (tenue || 'solal'), 'mission relancée avec la tenue ' + Joueur.corps.perso.id + ', armes ' + Joueur.armes.map(q => q.id).join('+') + ', palier moineau ' + (typeof Arsenal !== 'undefined' ? Arsenal.paliers.moineau : '?'));
    Sauvegarde.charge(); note(Sauvegarde.finie('m03') && IU.missionSuivante().id === 'm03', 'sauvegarde relue : « continuer » propose ' + IU.missionSuivante().id);
    try { localStorage.removeItem(Sauvegarde.CLE); } catch (e) { }
  } catch (e) { J.push('ERREUR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')); }
  const p = document.createElement('pre'); p.id = 'flux'; p.textContent = J.join('\n'); document.body.appendChild(p);
}, 0));
