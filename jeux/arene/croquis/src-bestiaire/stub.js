// Vérification hors navigateur : exécute une planche sur un faux canvas pour repérer erreurs et boucles.
const cnt={};const grad={addColorStop(){}};
const ctx=new Proxy({},{get(t,k){if(k==='measureText')return()=>({width:100});if(k==='createLinearGradient'||k==='createRadialGradient')return()=>grad;if(k==='getImageData')return()=>({data:new Uint8ClampedArray(16)});
  if(k in t)return t[k];return()=>{cnt[k]=(cnt[k]||0)+1;};},set(t,k,v){t[k]=v;return true;}});
global.document={getElementById:()=>({getContext:()=>ctx})};
const fs=require('fs');const t0=Date.now();
eval(fs.readFileSync(__dirname+'/lib.js','utf8')+'\n'+fs.readFileSync(__dirname+'/'+process.argv[2],'utf8'));
console.log('ms',Date.now()-t0,JSON.stringify(cnt));
