// mesures.json → mesures.md
const fs = require('fs'), m = JSON.parse(fs.readFileSync(__dirname + '/mesures.json', 'utf8'));
let s = `# Son — mesures par rendu hors ligne

**Personne n'a écouté ces sons.** Ni l'auteur (une IA, sans oreilles) ni un humain. Ce qui suit prouve seulement que chaque son existe, dure, porte de l'énergie et ne sature pas ; cela ne dit rien de sa beauté ni de sa justesse à l'oreille. Premier test humain à faire : casque, puis haut-parleur du téléphone.

Méthode : \`./mesure.sh\` ouvre \`mesure.html\` dans Brave sans écran ; chaque recette est rendue par un \`OfflineAudioContext\` (44,1 kHz) à travers la chaîne complète du jeu (gain de la recette → bus effets → volume général → compresseur → limiteur → marge 0,86), aux volumes par défaut (général 0,8 ; musique 0,7 ; effets 0,9). Durée = portion au-dessus de −60 dB. Crête et efficace en dB pleine échelle (0 dB = saturation). Énergie = somme des carrés des échantillons. Planche des formes d'onde : \`ondes.png\` (regardée).

Mesuré le ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC. Fichiers : \`src/70-son-moteur.js\`, \`71-son-effets.js\`, \`72-son-musique.js\`.

## Effets (${m.effets.length} rendus)

| Son | Durée (s) | Crête (dB) | Efficace (dB) | Énergie | Verdict |
|---|---:|---:|---:|---:|---|
`;
let ko = 0;
for (const e of m.effets) { const ok = e.duree > 0 && e.creteDb < 0 && e.energie > 0; if (!ok) ko++; s += `| ${e.nom} | ${e.duree} | ${e.creteDb} | ${e.rmsDb} | ${e.energie} | ${ok ? 'conforme' : '**À REVOIR**'} |\n`; }
s += `\n${m.effets.length - ko} conformes sur ${m.effets.length} (durée > 0, crête < 0 dB, énergie > 0).\n
Les noms \`tir:<arme>\` sont les dix tirs de progression.md ; \`geste:<arme>:<geste>\` les sons propres à une arme (ricochet, coup large, purge…) ; les noms génériques (\`tir\`, \`tirLourd\`, \`explosion…\`) sont des alias non remesurés.

## Musique

Un tour de 8 mesures par thème, intensité fixe. « Couches » = niveau de chaque couche (0…1) ; « pas joués » = nombre de pas du séquenceur où la couche a réellement créé des notes.

| Thème | Tempo | Intensité | Couches | Pas joués | Durée (s) | Crête (dB) | Efficace (dB) | Grave 30–200 Hz | Médium 0,2–2 kHz | Aigu 2–12 kHz |
|---|---:|---:|---|---|---:|---:|---:|---:|---:|---:|
`;
for (const e of m.musique) s += `| ${e.theme} | ${e.bpm} | ${e.intensite} | ${e.couches.join(' / ')} | ${e.pasJoues.join(' / ')} | ${e.duree} | ${e.creteDb} | ${e.rmsDb} | ${e.grave} | ${e.medium} | ${e.aigu} |\n`;
s += `\nLecture : sur « toits », les couches 1, 2 et 3 n'entrent qu'à partir des intensités 0,08 / 0,38 / 0,68, et le niveau efficace monte d'environ 9 dB entre le calme et l'assaut. Le thème du boss a son socle rythmique dès l'intensité 0.

Les thèmes du tour 3 : « canal » (mission 2, mi mineur, 126), « doute » (acte II, do mineur, 92, à demi-temps), « boss2 » (boss de l'acte II : le thème du boss un ton plus bas, 146).

## Moteur de la moto (mission 2)

Voix continue (\`Moteur\`, 72) rendue 6 s à régime fixe à travers la chaîne complète ; la première seconde est écartée.

| Cas | Régime | Crête (dB) | Efficace (dB) | Grave 30–200 Hz | Médium 0,2–2 kHz | Aigu 2–12 kHz |
|---|---:|---:|---:|---:|---:|---:|
`;
for (const e of (m.moteur || [])) s += `| ${e.cas} | ${e.regime} | ${e.creteDb} | ${e.rmsDb} | ${e.grave} | ${e.medium} | ${e.aigu} |\n`;
s += `
## Pire cas de mixage

Musique à fond + huit secondes de rafale de tous les effets bruyants superposés (bien plus dense qu'une partie réelle).

| Cas | Durée (s) | Crête (dB) | Efficace (dB) | Échantillons saturés |
|---|---:|---:|---:|---:|
`;
for (const e of m.melange) s += `| ${e.cas} | ${e.duree} | ${e.creteDb} | ${e.rmsDb} | ${e.echantillonsSatures} |\n`;
s += fs.existsSync(__dirname + '/direct.md') ? '\n' + fs.readFileSync(__dirname + '/direct.md', 'utf8') : '';
fs.writeFileSync(__dirname + '/mesures.md', s);
console.log('non conformes :', ko, '/', m.effets.length);
