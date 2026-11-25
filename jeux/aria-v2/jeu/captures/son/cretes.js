// Recopie les crêtes brutes mesurées (mesures.json) dans src/71-son-effets.js, entre /*CRETES*/ et /*FIN*/.
const fs = require('fs'), path = require('path');
const m = JSON.parse(fs.readFileSync(path.join(__dirname, 'mesures.json'), 'utf8')), o = {};
for (const e of m.effets) if (e.creteBrute > 0) o[e.nom] = +e.creteBrute.toFixed(3);
const f = path.join(__dirname, '../../src/71-son-effets.js');
fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(/\/\*CRETES\*\/[\s\S]*?\/\*FIN\*\//, '/*CRETES*/' + JSON.stringify(o).replace(/"([a-zA-Z]+)":/g, '$1:').replace(/,/g, ', ') + '/*FIN*/'));
console.log(Object.keys(o).length + ' crêtes recopiées');
