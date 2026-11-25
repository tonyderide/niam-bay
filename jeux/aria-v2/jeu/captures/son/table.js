const m = JSON.parse(require('fs').readFileSync(__dirname + '/mesures.json', 'utf8'));
for (const e of m.effets) console.log(e.nom.padEnd(44), String(e.duree).padStart(6), String(e.creteDb).padStart(6), String(e.rmsDb).padStart(6), e.energie);
for (const e of m.musique) console.log(e.theme, e.intensite, JSON.stringify(e.couches), JSON.stringify(e.pasJoues), e.duree, e.creteDb, e.rmsDb, 'g', e.grave, 'm', e.medium, 'a', e.aigu);
for (const e of m.melange) console.log(JSON.stringify(e));
