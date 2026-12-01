// KAGÉ — test de fumée « avec carte graphique », à lancer avant chaque livraison.
// usage : node outils/fumee.mjs [page.html] [largeur hauteur]      (défaut : kage.html 1661 650)
// env   : DETAIL=1 mesure aussi rue, donjon, mêlée, Ombre, boss, Marée ; FUMEE_SANS_GPU=1 accepte un navigateur sans accélération (sinon : échec), DPR=2, SECONDES=12 (mesure en partie)
// Échoue (code 1) si : contrôle statique KO ; carte graphique inactive ; fps < 50 ou pire image > 100 ms (titre, partie) ;
// page qui ne répond plus (Runtime.evaluate sans réponse en 8 s) ; relectures getImageData sur des toiles en mémoire graphique.
// Le bug du 30/11 (jeu gelé dans Chrome avec carte graphique) venait de centaines de petites toiles cachées relues
// (getImageData) en mémoire graphique ; le profil --disable-gpu de cap.mjs ne pouvait pas le voir.
import {spawn} from 'node:child_process';import {mkdtempSync,rmSync,readFileSync} from 'node:fs';import {tmpdir} from 'node:os';import {resolve,join,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const ICI=dirname(fileURLToPath(import.meta.url));
const [html=join(ICI,'..','kage.html'),W=1661,H=650]=process.argv.slice(2);
const SEC=+(process.env.SECONDES||12),DPR=+(process.env.DPR||1),SANSGPU=!!process.env.FUMEE_SANS_GPU;
const echecs=[],note=s=>console.log(s),rate=s=>{echecs.push(s);console.log('ÉCHEC : '+s)};

// ── 1. contrôle statique : toute toile cachée (getContext('2d') hors DOM) doit passer par le correctif willReadFrequently
{const src=readFileSync(html,'utf8'),s=src.indexOf('<script>'),script=src.slice(s);
 const patch=script.search(/HTMLCanvasElement\.prototype\.getContext\s*=\s*function[^]*?willReadFrequently\s*:\s*true/),premier=script.search(/\.getContext\(\s*['"]2d/);
 if(patch<0)rate("statique : correctif willReadFrequently (src/00-base.js) absent");
 else if(premier>=0&&premier<patch)rate("statique : un getContext('2d') s'exécute avant le correctif willReadFrequently");
 else note('statique : correctif willReadFrequently présent, avant tout getContext(2d)');
 if(/OffscreenCanvas/.test(script))rate('statique : OffscreenCanvas contourne le correctif (le passer en willReadFrequently explicitement)');
 if(/willReadFrequently\s*:\s*false/.test(script))rate('statique : willReadFrequently:false explicite');
 // relecture des toiles affichées (#c, #p, #u : ctx, pvx, uix) = relecture en mémoire graphique à chaque fois
 const m=script.match(/\b(ctx|pvx|uix)\.getImageData\(/g);if(m)rate('statique : getImageData sur une toile affichée : '+m.join(' '));}

// ── 2. navigateur headless, profil temporaire, carte graphique réelle (ANGLE sur Vulkan : seul réglage qui active
// le 2d accéléré en headless sur cette machine ; --use-angle=gl retombe en logiciel)
const port=9200+Math.floor(Math.random()*700),dir=mkdtempSync(join(tmpdir(),'kage-fumee-'));
const b=spawn(process.env.NAVIGATEUR||'/opt/brave.com/brave/brave',['--headless=new','--enable-gpu','--ignore-gpu-blocklist','--use-angle=vulkan','--enable-features=Vulkan',
 '--no-sandbox','--hide-scrollbars','--disable-background-timer-throttling','--disable-renderer-backgrounding',`--window-size=${W},${H}`,`--user-data-dir=${dir}`,'--no-first-run','--no-default-browser-check',`--remote-debugging-port=${port}`,'about:blank'],{stdio:'ignore'});
let fini=false;const fin=()=>{if(fini)return;fini=true;try{b.kill('SIGKILL')}catch{}
 setTimeout(()=>{try{rmSync(dir,{recursive:true,force:true})}catch{}console.log(echecs.length?`\nFUMÉE : ÉCHEC (${echecs.length})\n- `+echecs.join('\n- '):'\nFUMÉE : OK');process.exit(echecs.length?1:0)},400)};
setTimeout(()=>{rate('délai global dépassé (180 s)');fin()},180000);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let t;for(let i=0;i<60&&!t;i++){await sleep(300);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page')}catch{}}
if(!t){rate('pas de navigateur');fin()}
const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const wait={},ev={};
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&wait[d.id]){wait[d.id](d);delete wait[d.id]}else if(d.method&&ev[d.method])ev[d.method](d.params)};
await new Promise(r=>ws.onopen=r);
const send=(method,params={},ms=8000)=>new Promise(r=>{const k=++id;wait[k]=r;ws.send(JSON.stringify({id:k,method,params}));setTimeout(()=>{if(wait[k]){delete wait[k];r({delai:true})}},ms)});
const evalue=async(expr,ms=8000)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},ms);if(r.delai)return{delai:true};return{v:r.result?.result?.value}};

// le navigateur a-t-il vraiment la carte graphique ?
{const v=await(await fetch(`http://127.0.0.1:${port}/json/version`)).json(),bw=new WebSocket(v.webSocketDebuggerUrl);await new Promise(r=>bw.onopen=r);
 const info=await Promise.race([new Promise(r=>{bw.onmessage=m=>r(JSON.parse(m.data));bw.send(JSON.stringify({id:1,method:'SystemInfo.getInfo'}))}),sleep(8000).then(()=>({}))]);bw.close();
 const g=info.result?.gpu,f=g?.featureStatus||{},nom=g?.auxAttributes?.glRenderer||g?.devices?.[0]?.deviceString||'?';
 note(`carte : ${nom} — 2d_canvas=${f['2d_canvas']} rasterization=${f.rasterization}`);
 if(f['2d_canvas']!=='enabled'){if(SANSGPU)note('(FUMEE_SANS_GPU : on continue sans accélération, le test perd son intérêt)');else rate('le 2d accéléré n\'est pas actif : ce test ne verrait pas le bug du 30/11 (FUMEE_SANS_GPU=1 pour passer outre)')}}

await send('Page.enable');await send('Runtime.enable');const errs=[];
ev['Runtime.exceptionThrown']=p=>errs.push(p.exceptionDetails.exception?.description||p.exceptionDetails.text);
ev['Runtime.consoleAPICalled']=p=>{if(p.type=='error')errs.push(p.args.map(a=>a.description||a.value).join(' '))};
// sonde : compte les relectures getImageData selon que la toile est en mémoire vive (willReadFrequently) ou graphique
await send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const P=CanvasRenderingContext2D.prototype,o=P.getImageData;window.__lect={vive:0,gpu:0,gpuPx:0};
 P.getImageData=function(x,y,w,h,s){const a=this.getContextAttributes?this.getContextAttributes():{};if(a.willReadFrequently)__lect.vive++;else{__lect.gpu++;__lect.gpuPx+=w*h}return o.apply(this,arguments)}})()`});
await send('Emulation.setDeviceMetricsOverride',{width:+W,height:+H,deviceScaleFactor:DPR,mobile:false});

const mesure=n=>`new Promise(r=>{let n=0,t0=0,mx=0,last=0;function f(t){if(!t0){t0=last=t;return requestAnimationFrame(f)}mx=Math.max(mx,t-last);last=t;if(++n<${n})requestAnimationFrame(f);else r({fps:+(n*1000/(t-t0)).toFixed(1),pire:+mx.toFixed(0)})}requestAnimationFrame(f)})`;
async function scene(nom,q,secondes){
 const url='file://'+resolve(html)+q,t0=Date.now();
 const charge=new Promise(r=>ev['Page.loadEventFired']=r);await send('Page.navigate',{url});
 const ok=await Promise.race([charge.then(()=>true),sleep(60000).then(()=>false)]);if(!ok){rate(`${nom} : page non chargée en 60 s`);return}
 let pret=false;for(let i=0;i<150&&!pret;i++){const r=await evalue('window.__fini===true');if(r.delai){rate(`${nom} : la page ne répond plus pendant le démarrage`);return}pret=r.v;if(!pret)await sleep(200)}
 if(!pret){rate(`${nom} : première image jamais prête (__fini) en 30 s`);return}
 note(`${nom} : prête en ${((Date.now()-t0)/1000).toFixed(1)} s`);await sleep(1500);
 let fpsMin=1e9,pireMax=0;const fin_=Date.now()+secondes*1000;
 while(Date.now()<fin_){const r=await evalue(mesure(120),12000);if(r.delai){rate(`${nom} : la page ne répond plus (Runtime.evaluate sans réponse)`);return}
  fpsMin=Math.min(fpsMin,r.v.fps);pireMax=Math.max(pireMax,r.v.pire)}
 const l=(await evalue('JSON.stringify(window.__lect)')).v,ti=(await evalue('document.title.replace(/ morts=.*/,"")+(window.__info?" | "+__info:"")')).v;
 note(`${nom} : fps min ${fpsMin} (par fenêtres de 120 images), pire image ${pireMax} ms, getImageData vive/gpu ${l} — « ${ti} »`);
 if(fpsMin<50)rate(`${nom} : fps ${fpsMin} < 50`);if(pireMax>100)rate(`${nom} : pire image ${pireMax} ms > 100`);
 const L=JSON.parse(l||'{}');if(L.gpu>20)rate(`${nom} : ${L.gpu} relectures getImageData sur des toiles en mémoire graphique (${L.gpuPx} px)`);
}
await scene('titre','',Math.min(SEC,5));
await scene('partie','?auto=1&graine=7',SEC);
// DETAIL=1 : mesures par lieu (où le jeu saccade) — informatif, mêmes seuils
// ici le navigateur headless plafonne à 60 images/s : le coût par image (&perf=1 : « pas » = simulation, « rendu » = dessin,
// mesurés sur 200 images au démarrage, et le détail du rendu par étape) dit la marge qui reste ; budget 16,7 ms.
if(process.env.DETAIL)for(const[nom,q]of[['rue','?lieu=rue&t=4'],['donjon (interrupteur)','?lieu=inter&t=4'],['mêlée Jour','?lieu=melee&immortel=1&t=4'],['mêlée Ombre','?lieu=melee&ombre=1&immortel=1&t=4'],
 ['boss (Dame)','?lieu=boss&immortel=1&t=4'],['donjon Ombre','?lieu=inter&ombre=1&t=4'],['partie t=300','?auto=1&graine=7&t=300'],['Marée dense','?essai=maree&auto=1&t=75']])await scene(nom,q+'&perf=1',6);
if(errs.length)rate('erreurs JavaScript : '+errs.join(' | ').slice(0,400));
fin();
