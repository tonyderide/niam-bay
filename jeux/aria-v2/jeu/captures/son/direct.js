// Essai en direct : le robot joue m00 dans Brave sans écran, contexte audio réel ; on sonde la sortie (crête, énergie) et l'état du moteur.
// Usage : node direct.js [paramètres d'URL] [secondes]
const { spawnSync } = require('child_process'), path = require('path');
const params = process.argv[2] || 'auto=1', s = +(process.argv[3] || 20);
const sonde = `(function(){ if(!window.__s){ Sono.cache=false; document.hasFocus=function(){return true;}; Sono.demarre(); Sono.masque(false);
  const B=Sono.B, a=B.c.createAnalyser(); a.fftSize=2048; B.marge.connect(a); const d=new Float32Array(2048);
  window.__s={cr:0,e:0,n:0,t0:performance.now(),voix:0};
  setInterval(function(){ a.getFloatTimeDomainData(d); let c=0,e=0; for(let i=0;i<d.length;i++){const v=Math.abs(d[i]); if(v>c)c=v; e+=v*v;} const S=window.__s; if(c>S.cr)S.cr=c; S.e+=e; S.n+=d.length; if(B.n>S.voix)S.voix=B.n; },20); }
  return performance.now()-window.__s.t0 > ${s * 1000}; })()`;
const rapport = `JSON.stringify({etatCtx:Sono.ctx.state, creteDb:+Sono.db(__s.cr).toFixed(1), rmsDb:+Sono.db(Math.sqrt(__s.e/__s.n)).toFixed(1), voixMax:__s.voix, voixFin:Sono.B.n, erreurs:Sono.erreurs,
  theme:Musique.L&&Musique.L.th.nom, moteur:(typeof Moteur!=="undefined"&&!!Moteur.N), mission:(Missions.m&&Missions.m.id), intensite:+Musique.intensite.toFixed(2), notesParCouche:Musique.L&&Musique.L.notes, etat:(window.__etat?(function(e){return {t:e.t,fini:e.fini,elimines:e.elimines,vie:e.vie,ecran:e.ecran}})(__etat()):null),
  journal:Sons.journal, erreurPage:document.getElementById('err').textContent})`;
const r = spawnSync('node', [path.join(__dirname, 'pilote.js'), 'file://' + path.join(__dirname, '../../index.html') + '?' + params, sonde, rapport, '-', String(s + 30), '--autoplay-policy=no-user-gesture-required'], { encoding: 'utf8' });
process.stdout.write(r.stdout + r.stderr);
