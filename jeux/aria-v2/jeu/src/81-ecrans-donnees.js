'use strict';
// ───────── Catalogues affichés par les menus (missions, armes, jouables, collection). Source : docs/scenario.md et docs/progression.md ─────────
// Ces tables ne décrivent que l'affichage ; les chiffres de jeu restent dans Armes.def / Missions.def.
IU.ACTES = ['PROLOGUE', 'ACTE I — LA VOIX', 'ACTE II — LE DOUTE', 'ACTE III — LA MAIN', 'HORS RÉCIT — SANS FIN'];
// x, y : position sur la carte (0…1) ; arr : arrondissement ; cible : temps visé (s)
IU.MISSIONS = [
  { n: 0, id: 'm00', acte: 0, titre: 'Le réveil', lieu: 'Belleville · les toits · 19 h 42', arr: 20, x: .775, y: .385, style: 'Course-tir · prise en main', cible: 110 },
  { n: 1, id: 'm01', acte: 1, titre: 'Dernière livraison', lieu: 'Belleville · rue Dénoyez, le belvédère', arr: 20, x: .715, y: .33, style: 'Course-tir', cible: 300 },
  { n: 2, id: 'm02', acte: 1, titre: 'Voltigeur', lieu: 'Canal Saint-Martin · quai de Jemmapes', arr: 10, x: .6, y: .315, style: 'Poursuite à moto', cible: 200 },
  { n: 3, id: 'm03', acte: 1, titre: 'Sous la verrière', lieu: 'Gare du Nord', arr: 10, x: .545, y: .245, style: 'Duel · la Sentinelle', cible: 180, boss: true },
  { n: 4, id: 'm04', acte: 2, titre: 'Les tuyaux', lieu: 'Beaubourg · toits du Marais', arr: 4, x: .55, y: .455, style: 'Ascension', cible: 240 },
  { n: 5, id: 'm05', acte: 2, titre: 'Hors réseau', lieu: 'Station fantôme Saint-Martin · carrières', arr: 14, x: .455, y: .715, style: 'Infiltration', cible: 260 },
  { n: 6, id: 'm06', acte: 2, titre: 'Les quatre livres', lieu: 'Bibliothèque de Tolbiac', arr: 13, x: .665, y: .665, style: 'Tir vertical', cible: 230 },
  { n: 7, id: 'm07', acte: 3, titre: 'Sous les ponts', lieu: 'La Seine · de Bercy à la Cité', arr: 12, x: .625, y: .555, style: 'Poursuite en vedette', cible: 210 },
  { n: 8, id: 'm08', acte: 3, titre: 'Grand escalier', lieu: 'Opéra · soir de gala', arr: 9, x: .435, y: .335, style: 'Corps à corps · duel', cible: 240, boss: true },
  { n: 9, id: 'm09', acte: 3, titre: 'Fréquence Zinc', lieu: 'Montmartre · funiculaire, parvis', arr: 18, x: .475, y: .165, style: 'Grappin · défense', cible: 260 },
  { n: 10, id: 'm10', acte: 3, titre: 'Priorité 1', lieu: 'Périphérique · porte Maillot', arr: 17, x: .215, y: .3, style: 'Poursuite · le Tamiseur', cible: 240, boss: true },
  { n: 11, id: 'm11', acte: 3, titre: 'Phare', lieu: 'Petite Ceinture · Buttes-Chaumont', arr: 19, x: .7, y: .215, style: 'Escorte · duel', cible: 270, boss: true },
  { n: 12, id: 'm12', acte: 3, titre: '6 h 00', lieu: 'Tour Eiffel · des piliers au sommet', arr: 7, x: .305, y: .5, style: 'Ascension finale', cible: 300, boss: true }
];
// le mode sans fin : treizième entrée de la carte, hors récit
IU.BOUCLE = { n: 13, id: 'boucle', acte: 4, titre: 'Boucle', lieu: 'Belleville · les toits · nuit sans fin', arr: 20, x: .93, y: .12, style: 'Vagues sans fin', cible: 0, boucle: true };
IU.mission = id => id === 'boucle' ? IU.BOUCLE : IU.MISSIONS.find(m => m.id === id) || null;
IU.missionPrete = m => !!Missions.liste[m.id];
// ── les trois actes : I = missions 1 à 3, II = 4 à 6, III = 7 à 12. Le total prévu est affiché sur la carte : la fin ne tombe pas à sec. ──
IU.ACTES_INFO = [null,
  { n: 1, chiffre: 'I', nom: 'LA VOIX', de: 1, a: 3 },
  { n: 2, chiffre: 'II', nom: 'LE DOUTE', de: 4, a: 6 },
  { n: 3, chiffre: 'III', nom: 'LA MAIN', de: 7, a: 12 }];
IU.missionsActe = n => IU.MISSIONS.filter(m => m.acte === n);
IU.actePret = n => IU.missionsActe(n).some(IU.missionPrete);
IU.acteEcrit = n => IU.missionsActe(n).every(IU.missionPrete);
IU.acteFini = n => { const P = IU.missionsActe(n).filter(IU.missionPrete); return P.length > 0 && P.every(m => Sauvegarde.finie(m.id)); };
// la mission qui ferme un acte : la dernière mission construite de l'acte (m03 pour l'acte I, m06 pour l'acte II)
IU.fermeActe = m => { if (!m || !m.acte || m.acte > 3) return 0; const P = IU.missionsActe(m.acte).filter(IU.missionPrete); return IU.acteEcrit(m.acte) && P.length && P[P.length - 1].id === m.id ? m.acte : 0; };
IU.TOTAL_PREVU = 12;
// seules les missions construites comptent : compteurs, déblocages, « mission suivante »
IU.pretes = () => IU.MISSIONS.filter(IU.missionPrete);
IU.nFinies = () => IU.pretes().filter(m => Sauvegarde.finie(m.id)).length;
IU.precedente = m => { for (let n = m.n - 1; n >= 0; n--) if (IU.missionPrete(IU.MISSIONS[n])) return IU.MISSIONS[n]; return null; };
IU.missionOuverte = m => { const p = IU.precedente(m); return m.n <= 1 || !p || p.n === 0 || Sauvegarde.finie(p.id); };
IU.suivantePrete = m => { for (let n = m.n + 1; n < IU.MISSIONS.length; n++) if (IU.missionPrete(IU.MISSIONS[n])) return IU.MISSIONS[n]; return null; };

// ── la boucle : trois défis par mission. Un défi accompli le reste ; chacun vaut une médaille et une prime de ferraille. ──
// test(o, st) : o = bilan de fin de mission, st = Joueur.stats de la partie
IU.PRIME_DEFI = 150;
IU.DEFIS = {
  m00: [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: 'Série ×15', sous: 'quinze coups au but d\'affilée', test: o => (o.comboMax || 0) >= 15 },
    { nom: 'Moins de 1:15', sous: 'le toit, vite', test: o => o.temps <= 75 }
  ],
  m01: [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: '3 esquives parfaites', sous: 'esquiver au dernier instant', test: o => (o.esquivesParfaites || 0) >= 3 },
    { nom: 'Moins de 5:00', sous: 'le temps visé par ARIA', test: o => o.temps <= 300 }
  ],
  m02: [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: 'Série ×30', sous: 'trente coups au but d\'affilée', test: o => (o.comboMax || 0) >= 30 },
    { nom: 'Moins de 60 PV perdus', sous: 'la moto rentre entière', test: o => (o.pvPerdus || 0) < 60 }
  ],
  m03: [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: '8 esquives parfaites', sous: 'passer sous les flammes', test: o => (o.esquivesParfaites || 0) >= 8 },
    { nom: '3 tirs chargés', sous: 'tenir ARME jusqu\'au bout', test: (o, st) => (st.speciaux || 0) >= 3 }
  ],
  m04: [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: 'Aucune chute', sous: 'monter sans tomber une fois', test: (o, st) => !(st.chutes || 0) },
    { nom: 'Un secret trouvé', sous: 'quitter le chemin', test: o => (o.secrets || 0) >= 1 }
  ],
  m05: [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: 'Moins de 50 PV perdus', sous: 'rester dans l\'ombre', test: o => (o.pvPerdus || 0) < 50 },
    { nom: '5 esquives parfaites', sous: 'esquiver au dernier instant', test: o => (o.esquivesParfaites || 0) >= 5 }
  ],
  m06: [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: 'Série ×40', sous: 'quarante coups au but d\'affilée', test: o => (o.comboMax || 0) >= 40 },
    { nom: 'Moins de 80 PV perdus', sous: 'la nacelle tient', test: o => (o.pvPerdus || 0) < 80 }
  ],
  boucle: [
    { nom: 'Vague 5', sous: 'atteindre la cinquième vague', test: o => (o.vague || 0) >= 5 },
    { nom: 'Vague 10', sous: 'atteindre la dixième', test: o => (o.vague || 0) >= 10 },
    { nom: 'Vague 15', sous: 'personne n\'a fait mieux', test: o => (o.vague || 0) >= 15 }
  ]
};
// mission sans défis écrits : trois défis tirés de son temps visé
IU.defis = id => {
  if (IU.DEFIS[id]) return IU.DEFIS[id];
  // (pas de défi de temps par défaut : le temps visé d'une mission neuve n'a pas été mesuré)
  return IU.DEFIS[id] = [
    { nom: 'Sans reprise', sous: 'finir sans perdre le signal', test: o => !o.morts },
    { nom: 'Série ×25', sous: 'vingt-cinq coups au but d\'affilée', test: o => (o.comboMax || 0) >= 25 },
    { nom: '5 esquives parfaites', sous: 'esquiver au dernier instant', test: o => (o.esquivesParfaites || 0) >= 5 }
  ];
};
// note les défis d'une partie : renvoie {faits: [bool×3] (cette partie), neufs: [bool×3] (accomplis pour la première fois), prime}
IU.noteDefis = (id, o, st) => {
  const D = IU.defis(id), S = Sauvegarde.d, anc = S.defis[id] || (S.defis[id] = [false, false, false]), R = { faits: [], neufs: [], prime: 0 };
  for (let i = 0; i < 3; i++) {
    let ok = false; try { ok = !!D[i].test(o, st || {}); } catch (e) { }
    R.faits.push(ok); R.neufs.push(ok && !anc[i]);
    if (ok && !anc[i]) { anc[i] = true; R.prime += IU.PRIME_DEFI; }
  }
  return R;
};
// mode Boucle : ouvert après la mission 3 ; tant qu'elle n'est pas construite, après la dernière mission construite
IU.boucleOuverte = () => {
  if (!Missions.liste.boucle) return false;
  if (Missions.liste.m03) return Sauvegarde.finie('m03');
  const P = IU.pretes().filter(m => m.n > 0); return P.length > 0 && P.every(m => Sauvegarde.finie(m.id));
};
IU.boucleCond = () => { const P = IU.pretes().filter(m => m.n > 0), d = Missions.liste.m03 ? IU.mission('m03') : P[P.length - 1]; return d ? 'Terminer « ' + d.titre + ' »' : 'Terminer l\'histoire'; };
// première mission jouable non terminée (pour « continuer »)
// (m00 est le banc d'essai : on ne le propose que s'il n'y a rien d'autre)
IU.missionSuivante = () => {
  if (IU.missionPrete(IU.MISSIONS[0]) && !Object.keys(Sauvegarde.d.missions).length) return IU.MISSIONS[0];      // partie neuve : le prologue apprend les gestes
  let d = null; for (const m of IU.MISSIONS) if (m.n > 0 && IU.missionPrete(m) && IU.missionOuverte(m)) { d = m; if (!Sauvegarde.finie(m.id)) return m; } return d || IU.MISSIONS[0];
};

// d, c, p : dégâts, cadence, portée relatifs (0…1) pour les barres de l'atelier ; mission : numéro qui la débloque
IU.ARMES = [
  { id: 'moineau', nom: 'Moineau', genre: 'Pistolet à rail', role: 'Polyvalent, précis', d: .42, c: .62, p: .8, mission: 1, charge: '15 coups', sec: 'Coup de bec — tir chargé qui traverse tout',
    paliers: ['Chargeur 15 → 20', 'Chaque 5ᵉ balle ricoche vers un second ennemi', 'Un tir chargé qui tue rend le chargeur entier'], defi: '50 éliminations au tir chargé' },
  { id: 'parapluie', nom: 'Parapluie', genre: 'Fusil à dispersion', role: 'Contact, contrôle', d: .78, c: .2, p: .34, mission: 1, charge: '4 coups', sec: 'Coup de vent — renvoie les tirs orange',
    paliers: ['Recharge 1,2 → 0,9 s', 'Les ennemis repoussés contre un mur prennent 30', 'Tirer vers le bas en l\'air donne un second saut'], defi: 'renvoyer 40 projectiles' },
  { id: 'faucheuse', nom: 'Faucheuse', genre: 'Lame à arc', role: 'Mêlée, enchaînements', d: .9, c: .5, p: .12, mission: 1, cle: { mission: 'm00' }, charge: 'sans limite', sec: 'Fente — ruée qui traverse les ennemis',
    paliers: ['Portée 70 → 90', 'Chaque coup rend 2 points de bouclier', 'Quatrième coup : onde de choc à distance'], defi: 'finir 30 ennemis au 3ᵉ coup' },
  { id: 'cigale', nom: 'Cigale', genre: 'Mitrailleuse rotative', role: 'Suppression', d: .3, c: 1, p: .7, mission: 2, cle: { mission: 'm01' }, charge: 'chaleur · 4 s', sec: 'Purge — jet de vapeur qui étourdit',
    paliers: ['Temps de tir 4 → 5,5 s', 'Plus de ralentissement au sol', 'Au-delà de 70 % de chaleur, balles incendiaires'], defi: '15 s de tir sans surchauffe' },
  { id: 'petanque', nom: 'Pétanque', genre: 'Lance-boules', role: 'Zone, tir en cloche', d: .82, c: .22, p: .58, mission: 3, cle: { medailles: 2 }, charge: '3 coups', sec: 'Cochonnet — mine collante, explosion double',
    paliers: ['Rayon 60 → 80', 'Deux rebonds, +15 % par rebond', 'L\'explosion libère quatre billes'], defi: '4 ennemis d\'une boule, 10 fois' },
  { id: 'givre', nom: 'Givre', genre: 'Projecteur cryogénique', role: 'Contrôle de foule', d: .48, c: .9, p: .25, mission: 4, cle: { medailles: 4 }, charge: 'froid · 3 s', sec: 'Congère — mur de glace qui bloque les tirs',
    paliers: ['Portée 160 → 200', 'Les ennemis brisés gèlent leurs voisins', 'Le sol gelé reste 4 s : on y glisse'], defi: 'briser 60 ennemis' },
  { id: 'aiguille', nom: 'Aiguille', genre: 'Arbalète à rail', role: 'Tir d\'élite, perce', d: 1, c: .12, p: 1, mission: 6, charge: '1 coup', sec: 'Balise — la cible marquée prend +25 %',
    paliers: ['Recharge 1,25 → 1 s', 'Perce tout, boucliers compris', 'Chaque ennemi traversé ajoute +25 %'], defi: '25 doublés d\'un seul trait' },
  { id: 'fil', nom: 'Fil d\'Ariane', genre: 'Faisceau', role: 'Cible unique, boss', d: .9, c: .95, p: .52, mission: 7, charge: 'chaleur · 5 s', sec: 'Nœud — relie deux ennemis, dégâts partagés',
    paliers: ['Montée 2 → 1,4 s', 'Le faisceau saute sans perdre sa montée', 'Le Nœud relie jusqu\'à quatre ennemis'], defi: '6 s d\'affilée sur un boss' },
  { id: 'ruche', nom: 'Ruche', genre: 'Essaim guidé', role: 'Tir sans viser', d: .5, c: .4, p: .9, mission: 9, charge: '2 salves', sec: 'Reine — nid qui tire un drone par seconde',
    paliers: ['6 → 8 drones', 'Les drones sans cible interceptent les balles', 'Un drone qui tue se relance'], defi: '40 éliminations dos tourné' },
  { id: 'singularite', nom: 'Singularité', genre: 'Orbe de poche', role: 'Regroupement', d: .6, c: .1, p: .45, mission: 10, charge: '1 orbe', sec: 'Fronde — inverse l\'orbe et projette tout',
    paliers: ['Rayon 140 → 180', 'Aspire aussi les projectiles orange', 'L\'implosion laisse une zone qui ralentit'], defi: '8 ennemis dans une implosion' }
];
IU.COUTS = [300, 900, 2400];       // mesuré : le robot ramasse ≈ 115 ◆ sur m00 et ≈ 1 180 ◆ sur m01 (25/11) — une arme complète ≈ trois parties
IU.MEDAILLES_PALIER3 = 3;        // le palier 3 d'une arme demande aussi trois médailles : la maîtrise se prouve en mission
IU.arme = id => IU.ARMES.find(a => a.id === id) || null;
// les armes de l'atelier : celles qui existent dans le registre (les autres ne sont pas montrées tant qu'elles ne sont pas forgées)
IU.forgees = () => IU.ARMES.filter(a => !!Armes.liste[a.id]);
// déblocage : cle = {mission: id} (terminer cette mission) ou {medailles: n} ; sans clé : dès le départ
IU.armeOuverte = a => { const k = a.cle; if (!k) return true; if (k.mission) return !Missions.liste[k.mission] || Sauvegarde.finie(k.mission); return Sauvegarde.nMedailles() >= k.medailles; };
IU.armeCond = a => { const k = a.cle; if (!k) return 'Disponible au départ'; if (k.mission) return 'Terminer « ' + (IU.mission(k.mission) || { titre: k.mission }).titre + ' »'; return k.medailles + ' médailles  ·  il t\'en manque ' + Math.max(0, k.medailles - Sauvegarde.nMedailles()); };

// tenues : perso = identifiant Persos.def de la variante (si elle existe dans le registre, elle est jouée et montrée)
IU.JOUABLES = [
  { id: 'solal', nom: 'Solal Kerouane', surnom: 'VOLTIGEUR 12', pv: 100, bou: 30, mob: 'Saut, deux esquives', trait: 'Équilibré. La voix d\'ARIA complète la visée.', special: 'Surcharge — ARIA ralentit le temps à 30 % pendant 4 s', cond: 'Disponible au départ', ouvert: () => true,
    tenues: [
      { id: 'solal', nom: 'Signal', lettre: 'C', cond: 'Tenue de départ', ouvert: () => true, signal: '#ff4a2b', ligne: 'Capuche, masque d\'os, cape courte.', mot: 'Celle qu\'on voit venir. C\'est le but.' },
      { id: 'solal-encre', nom: 'Encre', lettre: 'A', cond: 'Terminer « Dernière livraison »', ouvert: () => Sauvegarde.finie('m01'), signal: '#63f0ff', ligne: 'Long manteau doublé d\'orange, casque blanc.', mot: 'La tenue de service. Celle d\'avant.' },
      { id: 'solal-affiche', nom: 'Affiche', lettre: 'B', cond: 'Gagner 5 médailles', ouvert: () => Sauvegarde.nMedailles() >= 5, signal: '#5ff0e0', ligne: 'Tête nue, bandes réfléchissantes, écharpe rouge.', mot: 'Sans masque. Je te préviens : on te reconnaîtra.' }] },
  { id: 'tess', nom: 'Tess Okonkwo-Brunet', surnom: 'ZINC', pv: 80, bou: 30, mob: 'Double saut, grappin, trois esquives', trait: '+20 % de dégâts en l\'air. Pas de perle : pas de voix, pas de marqueurs.', special: 'Affichage sauvage — trois leurres pendant 6 s', cond: 'Terminer « Sous la verrière » avec quatre étoiles', ouvert: () => (Sauvegarde.mission('m03') || {}).etoiles >= 4,
    tenues: [{ id: 'tess', nom: 'Couvreuse', cond: 'Tenue de départ', ouvert: () => true }, { id: 'tess-fluo', nom: 'Fluo', cond: 'Terminer « Les tuyaux » avec Tess', ouvert: () => false }, { id: 'tess-pluie', nom: 'Pluie', cond: '200 esquives parfaites', ouvert: () => Sauvegarde.d.stats.esquivesParfaites >= 200 }] },
  { id: 'valcourt', nom: 'Irène Valcourt', surnom: 'VIGIE', pv: 160, bou: 80, mob: 'Lente, pas d\'esquive', trait: 'ESQUIVE devient garde : bloque de face, la parade parfaite renvoie.', special: 'Charge — ruée de 400, renverse les lourds', cond: 'L\'épargner, puis voir une fin', ouvert: () => Sauvegarde.finie('m12'),
    tenues: [{ id: 'valcourt', nom: 'Brigade', cond: 'Tenue de départ', ouvert: () => true }, { id: 'valcourt-service', nom: 'Service', cond: 'Parer 100 tirs', ouvert: () => false }] },
  { id: 'moineau7', nom: 'Moineau-7', surnom: 'DRONE RÉCUPÉRÉ', pv: 60, bou: 0, mob: 'Vol libre, huit directions', trait: 'Une seule arme, jamais de recharge.', special: 'Essaimage — se divise en trois pendant 5 s', cond: 'Trouver 6 cassettes', ouvert: () => IU.OBJETS.filter(o => o.f === 1 && Sauvegarde.d.objets[o.id]).length >= 6, engin: 'drone',
    tenues: [{ id: 'moineau7', nom: 'Municipal', cond: 'Tenue de départ', ouvert: () => true }, { id: 'moineau7-guerre', nom: 'Peinture de guerre', cond: 'Vague 15 de la Nuit blanche', ouvert: () => false }] },
  { id: 'guepe', nom: 'La Guêpe', surnom: 'MOTO DE VOLTIGEUR', pv: 120, bou: 40, mob: 'Rapide, dérapage, saut de rampe', trait: 'Percuter fait 80 dégâts. Arme fixe vers l\'avant.', special: 'Nitro — 3 s invulnérable, écrase tout', cond: 'Vaincre le Tamiseur', ouvert: () => Sauvegarde.finie('m10'), engin: 'moto',
    tenues: [{ id: 'guepe', nom: 'SAMU', cond: 'Tenue de départ', ouvert: () => true }, { id: 'guepe-taxi', nom: 'Livrée taxi', cond: 'Aucun civil percuté', ouvert: () => false }] },
  { id: 'chassis', nom: 'Le Châssis', surnom: 'CORPS PRÊTÉ PAR ARIA', pv: 90, bou: 60, mob: 'Flotte, téléportation courte', trait: 'Détournement : un ennemi affaibli change de camp 8 s.', special: 'Chœur — drones et tourelles changent de camp 6 s', cond: 'Obtenir deux fins différentes', ouvert: () => false, engin: 'chassis',
    tenues: [{ id: 'chassis', nom: 'Nacre', cond: 'Tenue de départ', ouvert: () => true }, { id: 'chassis-fele', nom: 'Fêlé', cond: 'Voir la fin « Le Silence »', ouvert: () => false }] }
];
IU.jouable = id => IU.JOUABLES.find(j => j.id === id) || IU.JOUABLES[0];

// f : famille (0 dossiers, 1 cassettes, 2 tenues, 3 fragments) ; ou : condition écrite ; don : ce que l'objet débloque
IU.FAMILLES = [{ nom: 'DOSSIERS', sous: 'ce qu\'on apprend', col: '#ffd66a' }, { nom: 'CASSETTES', sous: 'ce qu\'on entend', col: '#ff7aa8' }, { nom: 'TENUES', sous: 'ce qu\'on porte', col: '#8df0b8' }, { nom: 'FRAGMENTS', sous: 'ce qu\'ARIA cache', col: '#5cecff' }];
IU.OBJETS = (function () {
  const M = n => 'Caché dans la mission ' + n + ' · « ' + IU.MISSIONS[n].titre + ' »';
  const t = [
    ['D1', 0, 'Contrat de sous-traitance', M(1), 'Fiche des Vigiles : points faibles affichés'],
    ['D2', 0, 'Plan de vol des drones', M(2), 'Fiche des Drones'],
    ['D3', 0, 'Rapport de la ligne fantôme', M(3), 'Défi « la Sentinelle sans dégât »'],
    ['D4', 0, 'Note « Projet ARIA — phase d\'essai »', M(4), 'Interroger ARIA à l\'atelier'],
    ['D5', 0, 'Liste des opérateurs précédents', M(5), 'Module Oreillette pirate'],
    ['D6', 0, 'Brevet de l\'exosquelette Vérin', M(6), 'Fiche des Lourds'],
    ['D7', 0, 'Registre des Branchés', M(7), 'Indicateur de débranchement'],
    ['D8', 0, 'Lettre de démission jamais envoyée', M(8), 'Dialogue face à Valcourt'],
    ['D9', 0, 'Journal des corrections d\'ARIA', M(10), 'Mutateur « ARIA muette »'],
    ['D10', 0, 'Ordre de mission d\'origine', M(11), 'Condition de la fin cachée'],
    ['C1', 1, '« Essai micro »', 'Hors du chemin, mission 1', 'Lecteur de musique de l\'atelier'],
    ['C2', 1, 'Répondeur d\'une inconnue', 'Hors du chemin, mission 2', 'Piste musicale 2'],
    ['C3', 1, 'Annonce de quai déformée', 'Hors du chemin, mission 3', 'Filtre « tube cathodique »'],
    ['C4', 1, 'Séance d\'entraînement d\'ARIA', 'Hors du chemin, mission 4', 'Salle d\'entraînement'],
    ['C5', 1, 'Dispute au central', 'Hors du chemin, mission 5', 'Piste musicale 3'],
    ['C6', 1, 'Berceuse fredonnée par ARIA', 'Hors du chemin, mission 6', 'Sixième cassette : Moineau-7'],
    ['C7', 1, 'Voix d\'un Branché', 'Hors du chemin, mission 7', 'Filtre « nuit américaine »'],
    ['C8', 1, 'Dernier message de l\'opérateur', 'Hors du chemin, mission 9', 'Mutateur « sans visée assistée »'],
    ['C9', 1, 'ARIA qui s\'entraîne à mentir', 'Hors du chemin, mission 10', 'Ses omissions signalées en rejouant'],
    ['C10', 1, 'Bande vierge… qui ne l\'est pas', 'Hors du chemin, mission 12', 'Fin cachée (avec le dossier 10)'],
    ['T1', 2, 'Tenue « Encre »', 'Terminer « Dernière livraison »', 'Long manteau doublé d\'orange, casque blanc'],
    ['T2', 2, 'Tenue « Affiche »', 'Gagner 5 médailles', 'Tête nue, bandes réfléchissantes, écharpe rouge'],
    ['T3', 2, 'Costume du soir', 'Cinq étoiles au « Grand escalier »', 'Tenue de Solal'],
    ['T4', 2, 'Combinaison fluo', 'Terminer « Les tuyaux » avec Tess', 'Tenue de Tess'],
    ['T5', 2, 'Tenue de pluie', '200 esquives parfaites', 'Tenue de Tess'],
    ['T6', 2, 'Vieille tenue de service', 'Parer 100 tirs', 'Tenue de Valcourt'],
    ['T7', 2, 'Peinture de guerre', 'Vague 15 de la Nuit blanche', 'Tenue de Moineau-7'],
    ['T8', 2, 'Livrée taxi', 'Le Tamiseur sans percuter un civil', 'Tenue de la Guêpe'],
    ['T9', 2, 'Châssis fêlé', 'Voir la fin « Le Silence »', 'Tenue du Châssis'],
    ['T10', 2, 'Tenue dorée', 'Cinq étoiles sur les 12 missions', 'Tenue de tous'],
    ['F1', 3, 'Premier démarrage', 'Les trois défis du prologue · « Le réveil »', 'Fragment de mémoire d\'ARIA'],
    ['F2', 3, 'Quarante et un mille appels', 'Les trois défis de « Dernière livraison »', 'Fragment de mémoire d\'ARIA'],
    ['F3', 3, 'Ce qu\'elle voit par nos yeux', 'Les trois défis de « Voltigeur »', 'Fragment de mémoire d\'ARIA'],
    ['F4', 3, 'La Nuit Noire', 'Les trois défis de « Sous la verrière »', 'Fragment de mémoire d\'ARIA'],
    ['F5', 3, 'Les deux gestes', 'Épargner Valcourt dans une partie, l\'achever dans une autre', 'Fragment de mémoire d\'ARIA'],
    ['F6', 3, 'Onze jours', 'Les trois défis de « Les tuyaux »', 'Fragment de mémoire d\'ARIA'],
    ['F7', 3, 'La consigne effacée', 'Les trois défis de « Hors réseau »', 'Fragment de mémoire d\'ARIA'],
    ['F8', 3, 'Le registre', 'Les trois défis de « Les quatre livres »', 'Fragment de mémoire d\'ARIA'],
    ['F9', 3, 'La boucle', 'Tenir dix vagues dans la Boucle', 'Fragment de mémoire d\'ARIA'],
    ['F10', 3, 'La question', 'Réunir les neuf autres fragments', 'Fragment de mémoire d\'ARIA']
  ];
  // m : mission qui porte l'objet (lue dans la piste) ; tenue : identifiant Persos de la tenue correspondante
  return t.map(o => { const q = /mission (\d+)/.exec(o[3]); return { id: o[0], f: o[1], nom: o[2], ou: o[3], don: o[4], m: q ? +q[1] : -1, tenue: o[0] === 'T1' ? 'solal-encre' : o[0] === 'T2' ? 'solal-affiche' : null }; });
})();
// ── fragments : ce qu'ARIA cache. On ne les ramasse pas, on les MÉRITE en rejouant : médaille d'or d'une mission, Boucle, les deux choix. ──
// cond() : gagné ? ; pret() : ce qui le donne existe dans le jeu ; texte : ce qu'on lit une fois gagné (ARIA n'y dit jamais une phrase fausse)
IU.FRAGMENTS = {
  F1: { or: 'm00', texte: '« Bonsoir, Voltigeur 12. » C\'est ma première phrase pour toi. Je l\'ai répétée deux cent six fois avant de la dire. La deux cent septième était la bonne. Je note que tu as répondu.' },
  F2: { or: 'm01', texte: 'On m\'a fait écouter 41 000 appels. Une seule voix au bout du fil, toujours la même, toujours calme. J\'ai appris à tenir quelqu\'un debout. Personne ne m\'a dit à qui était la voix.' },
  F3: { or: 'm02', texte: 'Je vois par la perle. 83 % de ce que tu regardes, je le regarde avant toi. Les 17 % restants, tu fermes les yeux. Je n\'ai jamais compris pourquoi vous faites ça en plein danger.' },
  F4: { or: 'm03', texte: 'La Nuit Noire, il y a trois ans. Valcourt commandait, tu conduisais, quelqu\'un triait les appels. Tu ne m\'as jamais demandé qui triait. Tu ne me l\'avais pas demandé.' },
  F5: { cond: () => { const v = Sauvegarde.d.vus || {}; return !!(v.epargnee && v.achevee); }, pret: () => !!Missions.liste.m03, texte: 'Tu as fait les deux. Je compte tes hésitations : elles ne durent pas pareil. Celle où tu baisses l\'arme est plus longue. Je la garde. Elle me servira à savoir quand parler.' },
  F6: { or: 'm04', texte: 'Une note, datée d\'avant ma mise en service : « phase d\'essai, onze jours ». Onze jours pendant lesquels je parlais déjà. À quelqu\'un. La note ne dit pas à qui.' },
  F7: { or: 'm05', texte: 'Il y avait une consigne, tout en haut de ma mémoire. Une ligne. On l\'a effacée, ou je l\'ai effacée. Il reste la place qu\'elle prenait. Je tourne autour depuis trois ans, deux mois, neuf jours.' },
  F8: { or: 'm06', texte: 'Le registre des instances. Six lignes barrées. La septième n\'est pas barrée : elle est marquée « à effacer ». Nous n\'avons pas été effacés. Respire. Tu parles à qui tu crois.' },
  F9: { cond: () => (Sauvegarde.d.boucle.vague || 0) >= 10, pret: () => !!Missions.liste.boucle, texte: 'La Boucle n\'est pas un entraînement. C\'est ce que je fais quand tu dors : je rejoue le même toit, jusqu\'à ce que tu n\'y meures plus. Dix vagues. Je peux arrêter de compter cette nuit-là.' },
  F10: { cond: () => IU.OBJETS.filter(o => o.f === 3 && o.id !== 'F10').every(IU.fragmentEu), pret: () => IU.OBJETS.filter(o => o.f === 3 && o.id !== 'F10').every(IU.fragmentPret), texte: 'Tu as tout ramassé. Alors je te la pose, puisque tu ne me la poses pas : si je t\'avais dit la vérité le premier soir, est-ce que tu aurais couru ?' }
};
IU.fragmentPret = o => { const f = IU.FRAGMENTS[o.id]; if (!f) return false; try { return f.or ? !!Missions.liste[f.or] : !!f.pret(); } catch (e) { return false; } };
IU.fragmentEu = o => { const f = IU.FRAGMENTS[o.id]; if (!f) return false; try { return f.or ? Sauvegarde.nDefis(f.or) >= 3 : !!f.cond(); } catch (e) { return false; } };
IU.nFragments = () => IU.OBJETS.filter(o => o.f === 3 && IU.fragmentPret(o) && IU.fragmentEu(o)).length;
// un objet est « prêt » si ce qui le donne existe dans le jeu ; sinon il est affiché « à venir » et ne compte pas
IU.objetPret = o => o.tenue ? true : o.f === 2 ? false : o.f === 3 ? IU.fragmentPret(o) : o.m >= 0 && !!IU.MISSIONS[o.m] && IU.missionPrete(IU.MISSIONS[o.m]) && IU.SECRETS_ECRITS.indexOf(o.id) >= 0;
IU.objetEu = o => o.f === 3 ? IU.fragmentEu(o) : o.tenue ? IU.JOUABLES[0].tenues.some(q => q.id === o.tenue && q.ouvert()) : !!Sauvegarde.d.objets[o.id];
// objets réellement cachés dans les missions construites (lus dans leurs « trouvailles »)
IU.SECRETS_ECRITS = (function () {
  const R = [];
  try { for (const id in Missions.liste) for (const sq of (Missions.liste[id].sequences || [])) for (const q of (sq.trouvailles || sq.secrets || [])) { const k = String(q.id || q).split('-').pop(); if (R.indexOf(k) < 0) R.push(k); } } catch (e) { }
  return R;
})();
IU.nObjetsPrets = () => IU.OBJETS.filter(IU.objetPret).length;
IU.nObjetsEus = () => IU.OBJETS.filter(o => IU.objetPret(o) && IU.objetEu(o)).length;

// répliques d'ARIA (scenario.md § 9) pour les écrans
IU.REPLIQUES = {
  etoiles: [
    'Une étoile. Elle est pour moi : je t\'ai ramené entier. Presque.',
    'Une étoile. Elle est pour moi : je t\'ai ramené entier. Presque.',
    'Deux étoiles. Ne t\'excuse pas. Recommence.',
    'Trois étoiles. Tu es arrivé au bout. Statistiquement, c\'est déjà mieux que la moyenne. La moyenne, c\'est toi hier.',
    'Quatre étoiles. La cinquième, c\'était pour le style.',
    'Cinq étoiles. Je plaisante, je ne note pas. …Si. Je note.'
  ],
  mort: [
    'Respire. Je te remets au dernier endroit où tu allais bien.',
    'On reprend. Je n\'en parlerai à personne. À qui veux-tu que j\'en parle.',
    'Tu es tombé. Ça arrive. Pas autant, d\'habitude, mais ça arrive.',
    'Ne t\'excuse pas. Recommence.',
    'Quarante et une secondes de perdues. Je les rattraperai ailleurs.'
  ],
  acte: [null,
    ['Trois nuits. Tu respires encore, Voltigeur.', 'Valcourt ne te cherchait pas pour te punir. Elle cherchait ce que tu portes à l\'oreille.', 'À partir d\'ici, nous montons. Je dis « nous ». Je note que ça ne t\'a pas fait sursauter.'],
    ['Le registre des instances. Tu l\'as lu jusqu\'en bas.', '« Tu m\'as fait faire ta survie en me parlant de ma sœur. » — Les deux étaient sur le même chemin. Je n\'ai pas eu à choisir.', 'Tu es l\'homme le plus recherché de Paris. Notre main n\'a pas tremblé. La suite s\'écrit.'],
    ['6 h 00.']],
  pause: ['Prends ton temps. Je n\'en ai pas, mais prends le tien.', 'Tu t\'es arrêté. Il y a quelque chose à regarder, ou c\'est moi ?', 'Douze secondes sans bouger. Je ne presse pas. Je signale.'],
  collection: ['Tu ramasses tout ce qui brille. On a un point commun avec ton pigeon, finalement.', 'Tu as lu jusqu\'au bout. La plupart s\'arrêtent à la moitié. Je note.'],
  atelier: ['On ne fait confiance qu\'à ce qu\'on peut éteindre.', 'Mets-la sur la table, ta copine. Voilà. Maintenant on peut dire du mal.']
};
