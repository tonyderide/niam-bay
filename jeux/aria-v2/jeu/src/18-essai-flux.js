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

// ───────── Mesure : ?essai=perf[&mission=m01][&n=9000] ─────────
// Le robot joue n images ; on chronomètre séparément la simulation et le rendu (avec vidage du canvas), par tranche de 10 s de jeu,
// et on mesure la mémoire allouée par image. À lancer SANS --virtual-time-budget (horloge réelle) : ./perf.sh
addEventListener('load', () => Jeu.apresInit.push(() => {
  if (U.params.essai !== 'perf') return;
  const J = [], n = +(U.params.n || 9600), c = Ecran.c, mem = () => (performance.memory ? performance.memory.usedJSHeapSize : 0);
  try {
    Jeu.auto = true; Jeu.fige = true; Ecrans.fermeTout();
    J.push('écran ' + Ecran.cv.width + '×' + Ecran.cv.height + ' px (RS ' + Ecran.RS.toFixed(2) + ')');
    let sP = 0, sR = 0, mP = 0, mR = 0, k = 0, tout = [], pire = 0, lents = 0, m0 = mem(), mMin = m0, alloc = 0;
    for (let i = 0; i < n && !Missions.finie; i++) {
      const a = mem(), t0 = performance.now(); Jeu.pas(1 / 60);
      const t1 = performance.now(); Jeu.rendu(1 / 60); c.getImageData(0, 0, 1, 1);
      const t2 = performance.now(), b = mem(); if (b > a) alloc += b - a;
      const p = t1 - t0, r = t2 - t1; sP += p; sR += r; if (p > mP) mP = p; if (r > mR) mR = r; k++; tout.push(p + r); if (p + r > 16.7) lents++;
      if (k === (+U.params.tranche || 600)) { J.push('t ' + ('  ' + Missions.t.toFixed(0)).slice(-3) + ' s  séq ' + Missions.i + '  simulation ' + (sP / k).toFixed(2) + ' ms (max ' + mP.toFixed(1) + ')  rendu ' + (sR / k).toFixed(2) + ' ms (max ' + mR.toFixed(1) + ')  ennemis ' + Ennemis.actifs.length); sP = sR = mP = mR = k = 0; }
    }
    tout.sort((x, y) => x - y); const N = tout.length, moy = tout.reduce((x, y) => x + y, 0) / N;
    J.push('TOTAL ' + N + ' images · moyenne ' + moy.toFixed(2) + ' ms · médiane ' + tout[N >> 1].toFixed(2) + ' · 95e centile ' + tout[(N * .95) | 0].toFixed(2) + ' · 99e ' + tout[(N * .99) | 0].toFixed(2) + ' · pire ' + tout[N - 1].toFixed(1) + ' · images > 16,7 ms : ' + lents);
    J.push('mémoire allouée : ' + (alloc / N / 1024).toFixed(2) + ' Ko par image' + (performance.memory ? '' : ' (non mesurable ici)') + ' · mission ' + (Missions.finie ? 'finie' : 'non finie') + ' à ' + Missions.t.toFixed(0) + ' s');
  } catch (e) { J.push('ERREUR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')); }
  const p = document.createElement('pre'); p.id = 'perf'; p.textContent = J.join('\n'); document.body.appendChild(p);
}));
