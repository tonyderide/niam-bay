// KAGÉ — captures d'adresses de démonstration, dans un navigateur headless à profil temporaire.
// usage : node outils/vues.mjs dossier W H nom='?requête' [nom2='?requête' …]
//         node outils/vues.mjs --non-regression [dossier]   (la liste de docs/non-regression.md, 1661×650)
// env   : MOBILE=1 émule un téléphone tactile (pointeur grossier, toucher) ; TOUCHE=1 pose un doigt (glissé à gauche)
//         avant la capture ; GPU=1 carte graphique (ANGLE Vulkan) ; ATTENTE=ms après la première image (défaut 600).
// EVAL='expression' imprime aussi sa valeur (ex. EVAL='[G.fin,G.temps]').
// Chaque capture imprime aussi document.title (l'état court) : c'est ce qu'on compare d'une version à l'autre.
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,writeFileSync,mkdirSync} from 'node:fs';import {tmpdir} from 'node:os';import {resolve,join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const ICI=dirname(fileURLToPath(import.meta.url)),PAGE=join(ICI,'..','kage.html');
// mécaniques à ne pas casser (docs/non-regression.md) : une adresse de démonstration par mécanique
const NR=[
 ['01-bascule-jour','?lieu=melee&t=2&fige=1&bulles=0'],['02-bascule-ombre','?lieu=melee&ombre=1&t=2&fige=1&bulles=0'],['03-bascule-onde','?lieu=melee&t=2&onde=.45&fige=1&bulles=0'],
 ['04-tirs-sa-couleur-et-rideau','?essai=maree&auto=1&t=40&fige=1&bulles=0'],['05-rideau-dense','?essai=maree&auto=1&t=75&fige=1&bulles=0'],
 ['06-point-impact','?lieu=melee&immortel=1&t=6&fige=1&bulles=0'],['07-zoom-auto-calme','?lieu=rue&t=3&fige=1&bulles=0'],['08-zoom-auto-foule','?lieu=melee&auto=1&t=12&fige=1&bulles=0'],
 ['09-roulade','?montre=anims'],['10-cartes-niveau','?montre=cartes'],['11-titre','?montre=titre']];
let a=process.argv.slice(2),dos,W,H,liste;
if(a[0]==='--non-regression'){dos=a[1]||join(ICI,'..','captures','non-regression');W=1661;H=650;liste=NR}
else{[dos,W,H]=a;liste=a.slice(3).map(s=>{const i=s.indexOf('=');return[s.slice(0,i),s.slice(i+1)]})}
if(!dos||!liste.length){console.error("usage : node outils/vues.mjs dossier W H nom='?requête' …  |  --non-regression [dossier]");process.exit(2)}
mkdirSync(dos,{recursive:true});
const MOB=!!process.env.MOBILE,port=9200+Math.floor(Math.random()*700),dir=mkdtempSync(join(tmpdir(),'kage-vues-'));
const b=spawn(process.env.NAVIGATEUR||'/opt/brave.com/brave/brave',[...(process.env.GPU?['--headless=new','--enable-gpu','--ignore-gpu-blocklist','--use-angle=vulkan','--enable-features=Vulkan']:['--headless=new','--disable-gpu']),
 '--no-sandbox','--hide-scrollbars',`--window-size=${W},${H}`,`--user-data-dir=${dir}`,'--no-first-run',`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
let code=0;const fin=()=>{try{b.kill('SIGKILL')}catch{}setTimeout(()=>{try{rmSync(dir,{recursive:true,force:true})}catch{}process.exit(code)},400)};
setTimeout(()=>{console.error('délai global dépassé');code=1;fin()},60000+liste.length*45000);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let t;for(let i=0;i<60&&!t;i++){await sleep(300);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page')}catch{}}
if(!t){console.error('pas de navigateur');code=1;fin()}
const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const wait={},ev={};
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&wait[d.id]){wait[d.id](d);delete wait[d.id]}else if(d.method&&ev[d.method])ev[d.method](d.params)};
await new Promise(r=>ws.onopen=r);const send=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await send('Page.enable');await send('Runtime.enable');const errs=[];ev['Runtime.exceptionThrown']=p=>errs.push(p.exceptionDetails.exception?.description||p.exceptionDetails.text);
await send('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,deviceScaleFactor:MOB?2:1,mobile:MOB});
if(MOB){await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await send('Emulation.setEmitTouchEventsForMouse',{enabled:true,configuration:'mobile'})}
for(const[nom,q]of liste){
 const charge=new Promise(r=>ev['Page.loadEventFired']=r);await send('Page.navigate',{url:'file://'+resolve(PAGE)+q});await charge;
 for(let i=0;i<150;i++){const r=await send('Runtime.evaluate',{expression:'window.__fini===true'});if(r.result?.result?.value)break;await sleep(200)}
 if(process.env.TOUCHE){const x=Math.round(W*.15),y=Math.round(H*.7);await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let k=1;k<=6;k++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+k*5,y:y-k*3}]});await sleep(30)}}
 await sleep(+(process.env.ATTENTE||600));
 const s=await send('Page.captureScreenshot',{format:'png'}),f=join(dos,nom+'.png');writeFileSync(f,Buffer.from(s.result.data,'base64'));
 if(process.env.TOUCHE)await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const ti=(await send('Runtime.evaluate',{expression:'document.title'})).result?.result?.value;console.log(resolve(f),'—',ti);if(process.env.EVAL)console.log('  EVAL :',JSON.stringify((await send('Runtime.evaluate',{expression:process.env.EVAL,returnByValue:true})).result?.result?.value));
}
if(errs.length){console.log('ERREURS:',errs.join('\n').slice(0,600));code=1}
fin();
