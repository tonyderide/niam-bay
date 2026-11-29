// capture d'une page par le protocole de débogage (le --screenshot direct reste bloqué sur cette machine)
// usage : node cap.mjs page.html sortie.png [largeur hauteur]
import {spawn} from 'node:child_process';import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {resolve,join} from 'node:path';
const [html,png,W=1600,H=1000]=process.argv.slice(2),port=9200+Math.floor(Math.random()*700),dir=mkdtempSync(join(tmpdir(),'kage-cap-'));
const b=spawn('/opt/brave.com/brave/brave',['--headless=new','--disable-gpu','--no-sandbox','--hide-scrollbars',`--window-size=${W},${H}`,`--user-data-dir=${dir}`,'--no-first-run',`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
const fin=c=>{try{b.kill('SIGKILL')}catch{}setTimeout(()=>{try{rmSync(dir,{recursive:true,force:true})}catch{}process.exit(c)},400)};
setTimeout(()=>{console.error('délai dépassé');fin(1)},90000);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let t;for(let i=0;i<60&&!t;i++){await sleep(300);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page')}catch{}}
if(!t){console.error('pas de navigateur');fin(1)}
const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const wait={};const ev={};
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&wait[d.id]){wait[d.id](d);delete wait[d.id]}else if(d.method&&ev[d.method])ev[d.method](d.params)};
await new Promise(r=>ws.onopen=r);const send=(method,params={})=>new Promise(r=>{wait[++id]=r;ws.send(JSON.stringify({id,method,params}))});
await send('Page.enable');await send('Runtime.enable');const errs=[];ev['Runtime.exceptionThrown']=p=>errs.push(p.exceptionDetails.exception?.description||p.exceptionDetails.text);ev['Runtime.consoleAPICalled']=p=>{if(p.type=='error')errs.push(p.args.map(a=>a.description||a.value).join(' '))};
await send('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,deviceScaleFactor:1,mobile:false});
const loaded=new Promise(r=>ev['Page.loadEventFired']=r);await send('Page.navigate',{url:'file://'+resolve(html)});await loaded;
// vidéo : captures JPEG en boucle pendant D secondes (argument 5), dans le dossier png (argument 2)
const D=+(process.argv[6]||60);mkdirSync(png,{recursive:true});let n=0;const t0=Date.now();
while(Date.now()-t0<D*1000){const s=await send('Page.captureScreenshot',{format:'jpeg',quality:80});writeFileSync(join(png,String(n++).padStart(5,'0')+'.jpg'),Buffer.from(s.result.data,'base64'))}
console.log('images',n,'fps',(n/D).toFixed(1));if(errs.length)console.log('ERREURS:',errs.join('\n').slice(0,600));fin(0);
