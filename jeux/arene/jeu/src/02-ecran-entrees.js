// ====================================================================
// KAGÉ — 02 ÉCRAN ET ENTRÉES
// Deux toiles superposées : #c la scène (pixels du monde, taille variable = zoom),
// #u l'interface (taille fixe). Les deux sont agrandies sans lissage.
// Zoom arrière automatique : la scène est toujours dessinée à 1 pixel = 1 pixel du
// monde ; c'est la fenêtre VW×VH qui grandit (jusqu'à ZMAX), puis le navigateur
// l'étire au plus proche voisin. Aucun rééchantillonnage flou.
// Entrées : pouce gauche = bouger, pouce droit = viser et frapper, trois boutons.
// Tout passe par l'objet « inp » : un second joueur aura simplement le sien.
// ====================================================================
const cv=document.getElementById('c'),ctx=cv.getContext('2d'),ui=document.getElementById('u'),uix=ui.getContext('2d'),pv=document.getElementById('p'),pvx=pv.getContext('2d');
// ?pixel=1 : l'ancien rendu tout en pixels (comparaison) ; sinon personnages, démons et tirs peints (03-peint.js)
const PEINT=Q.get('pixel')!=='1';let DPRP=1,RU=1,SK=1;
// rendu peint : quand on recule au-delà de Z0, la scène (#c) est dessinée réduite de SK = Z0/ZOOM dans une toile de taille fixe
// (W·Z0 × H·Z0) : le zoom arrière ne coûte pas plus de pixels à peindre (29/11). Toute transformation posée sur #c est multipliée par SK.
{const st=ctx.setTransform.bind(ctx);ctx.setTransform=(a,b,c,d,e,f)=>st(a*SK,b*SK,c*SK,d*SK,e*SK,f*SK)}
// l'interface garde ses coordonnées en pixels d'interface (W×H) : toute transformation posée sur #u est multipliée par RU
{const st=uix.setTransform.bind(uix);uix.setTransform=(a,b,c,d,e,f)=>st(a*RU,b*RU,c*RU,d*RU,e*RU,f*RU)}
let W=422,H=195,SCL=2,VW=422,VH=195,ZOOM=1.1,MAXW=572,MAXH=266,LM=null,lmx=null,RF=null,rfx=null,vhAff=0;
const Z0=1.1,ZMAX=1.6;   // vue normale et plafond absolu du zoom automatique (29/11 ; les réglages sont dans 15-rendu.js, tableau ZR)
const PLW=856,PLH=640;
let ROT=false;   // téléphone tenu en portrait : le jeu se tourne tout seul en paysage
function resize(){let iw=innerWidth||844,ih=innerHeight||390;ROT=ih>iw*1.1;const J=document.getElementById('j');if(ROT){const t=iw;iw=ih;ih=t;J.style.transform='translateX('+ih+'px) rotate(90deg)'}else J.style.transform='none';J.style.width=iw+'px';J.style.height=ih+'px';SCL=max(1,rond(min(ih/195,iw/400)));W=Math.ceil(iw/SCL);H=Math.ceil(ih/SCL);
 if(PLANCHE){SCL=max(1,flo(min(iw/PLW,ih/PLH)));W=PLW;H=PLH;cv.style.display='none'}
 else if(MONTRE==='anims'){W=844;H=390;SCL=max(1,flo(min(iw/W,ih/H)));cv.style.display='none'}
 MAXW=Math.ceil(W*ZMAX)+2;MAXH=Math.ceil(H*ZMAX)+2;if(PEINT){cv.width=Math.ceil(W*Z0)+2;cv.height=Math.ceil(H*Z0)+2}else{cv.width=MAXW;cv.height=MAXH}ctx.imageSmoothingEnabled=false;
 // interface et toile peinte à la résolution de l'écran (DPRP pixels par pixel CSS, 2 au plus) : texte lisse, personnages nets
 DPRP=PEINT?min(2,devicePixelRatio||1):1;RU=PEINT?SCL*DPRP:1;
 ui.width=W*RU;ui.height=H*RU;ui.style.width=W*SCL+'px';ui.style.height=H*SCL+'px';uix.imageSmoothingEnabled=false;uix.setTransform(1,0,0,1,0,0);
 cv.style.imageRendering=PEINT?'auto':'pixelated';ui.style.imageRendering=PEINT?'auto':'pixelated';
 if(PEINT){pv.width=rond(W*SCL*DPRP);pv.height=rond(H*SCL*DPRP);pv.style.width=W*SCL+'px';pv.style.height=H*SCL+'px';pv.style.display=PLANCHE||MONTRE==='anims'?'none':''}else pv.style.display='none';
 LM=mkCv(MAXW,MAXH);lmx=LM.getContext('2d');RF=mkCv(MAXW,MAXH);rfx=RF.getContext('2d');vhAff=0;appliqueZoom()}
function appliqueZoom(){VH=rond(H*ZOOM);VW=rond(W*ZOOM);if(VH===vhAff)return;vhAff=VH;SK=PEINT?min(1,(rond(H*Z0))/VH):1;ctx.imageSmoothingEnabled=SK<1;const s=H*SCL/(VH*SK);cv.style.width=(cv.width*s)+'px';cv.style.height=(cv.height*s)+'px'}

// ---------- entrées
const inp={mx:0,my:0,ax:0,ay:0,tir:false,basc:false,roul:false,bombe:false,sac:false,touche:0,pause:false};
const J={l:null,r:null},KEY={},SOURIS={x:0,y:0,bas:false,vue:false};
// manettes tactiles : cachées sur ordinateur tant qu'aucun doigt n'a touché l'écran (téléphone : pointeur « grossier », montrées d'emblée)
let TACTILE=Q.get('tactile')==='1'||(Q.get('tactile')!=='0'&&!!(window.matchMedia&&matchMedia('(pointer: coarse)').matches));
let BOUTONS=[];                                    // rempli par l'interface : {id,x,y,r}
function versJeu(e){return ROT?[e.clientY/SCL,(innerWidth-e.clientX)/SCL]:[e.clientX/SCL,e.clientY/SCL]}
ui.addEventListener('pointerdown',e=>{e.preventDefault();sonInit();if(e.pointerType==='touch')TACTILE=true;const[x,y]=versJeu(e);if(uiTape(x,y))return;
 if(e.pointerType==='mouse'){SOURIS.x=x;SOURIS.y=y;SOURIS.vue=true;if(e.button===2)inp.roul=true;else SOURIS.bas=true;return}
 try{ui.setPointerCapture(e.pointerId)}catch(_){}
 if(x<W/2&&!J.l)J.l={id:e.pointerId,ox:x,oy:y,x,y,t:performance.now(),mv:0};
 else if(x>=W/2&&!J.r)J.r={id:e.pointerId,ox:x,oy:y,x,y,t:performance.now(),mv:0}});
ui.addEventListener('pointermove',e=>{const[x,y]=versJeu(e);if(e.pointerType==='mouse'){SOURIS.x=x;SOURIS.y=y;SOURIS.vue=true;return}
 for(const k of['l','r']){const j=J[k];if(j&&j.id===e.pointerId){j.x=x;j.y=y;const dx=x-j.ox,dy=y-j.oy,d=hyp(dx,dy);j.mv=max(j.mv,d);if(d>22){j.ox=x-dx/d*22;j.oy=y-dy/d*22}}}});
function leve(e){if(e.pointerType==='mouse'){SOURIS.bas=false;return}
 if(J.l&&J.l.id===e.pointerId){if(performance.now()-J.l.t<200&&J.l.mv<6)inp.roul=true;J.l=null}      // tape brève à gauche : roulade
 if(J.r&&J.r.id===e.pointerId){if(performance.now()-J.r.t<180&&J.r.mv<6)inp.basc=true;J.r=null}}     // tape brève à droite : bascule
ui.addEventListener('pointerup',leve);ui.addEventListener('pointercancel',leve);ui.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.repeat)return;KEY[e.code]=true;sonInit();
 if(e.code==='Space'){inp.basc=true;e.preventDefault()}if(e.code==='ShiftLeft'||e.code==='ShiftRight')inp.roul=true;if(e.code==='KeyE')inp.bombe=true;
 if(e.code==='KeyI'||e.code==='Tab'){inp.sac=true;e.preventDefault()}
 const n=['Digit1','Digit2','Digit3','Digit4','Numpad1','Numpad2','Numpad3','Numpad4'].indexOf(e.code);if(n>=0)inp.touche=n%4+1;if(e.code==='Enter')inp.touche=9;if(e.code==='Escape'||e.code==='KeyP')inp.pause=true;if(e.code==='KeyH'&&PEINT&&typeof changeHeros==='function')changeHeros()});
addEventListener('keyup',e=>{KEY[e.code]=false});
addEventListener('blur',()=>{for(const k in KEY)KEY[k]=false;SOURIS.bas=false;J.l=J.r=null});
function lireEntrees(){let mx=0,my=0;if(KEY.KeyW||KEY.KeyZ)my-=1;if(KEY.KeyS)my+=1;if(KEY.KeyA||KEY.KeyQ)mx-=1;if(KEY.KeyD)mx+=1;const m=hyp(mx,my);if(m>0){mx/=m;my/=m}
 if(J.l){mx=(J.l.x-J.l.ox)/22;my=(J.l.y-J.l.oy)/22;if(hyp(mx,my)<.15)mx=my=0}inp.mx=mx;inp.my=my;
 let ax=0,ay=0;if(KEY.ArrowUp)ay-=1;if(KEY.ArrowDown)ay+=1;if(KEY.ArrowLeft)ax-=1;if(KEY.ArrowRight)ax+=1;inp.ax=inp.ay=0;inp.tir=false;
 if(ax||ay){const d=hyp(ax,ay);inp.ax=ax/d;inp.ay=ay/d;inp.tir=true}
 if(J.r){const dx=(J.r.x-J.r.ox)/22,dy=(J.r.y-J.r.oy)/22;if(hyp(dx,dy)>.25){inp.ax=dx;inp.ay=dy}inp.tir=performance.now()-J.r.t>120||J.r.mv>=6}
 else if(SOURIS.bas&&G&&G.h){const h=G.h,wx=G.cam.x+SOURIS.x*VW/W,wy=G.cam.y+SOURIS.y*VH/H,dx=wx-h.x,dy=wy-(h.y-11),d=hyp(dx,dy)||1;inp.ax=dx/d;inp.ay=dy/d;inp.tir=true}}

// ---------- son : trois oscillateurs et un souffle, rien d'importé
let AC=null,bruit=null;
function sonInit(){if(AC||ESSAI)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();const b=AC.createBuffer(1,AC.sampleRate*.3,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;bruit=b}catch(_){AC=null}}
let sonT=0;const SONK={};
// dans la foule les mêmes sons partent par dizaines : un même son pas plus d'une fois tous les 35 ms
function son(k){if(!AC||!META.son)return;try{const t=AC.currentTime;if(t-sonT<.012&&k==='tir')return;if(t-(SONK[k]||-9)<(k==='goutte'?.07:.035))return;SONK[k]=t;sonT=t;const g=AC.createGain();g.connect(AC.destination);
 const osc=(ty,f0,f1,d,v)=>{const o=AC.createOscillator();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(20,f1),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);o.start(t);o.stop(t+d)};
 const sfl=(d,v,f)=>{const s=AC.createBufferSource(),fl=AC.createBiquadFilter();s.buffer=bruit;fl.type='bandpass';fl.frequency.value=f;s.connect(fl);fl.connect(g);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.start(t);s.stop(t+d)};
 if(k==='tir')sfl(.05,.12,2400);else if(k==='fouet')sfl(.14,.25,1400);else if(k==='lame')sfl(.09,.22,4200);else if(k==='ploc')sfl(.18,.3,500);
 else if(k==='basc')osc('sine',300,900,.12,.15);else if(k==='med')osc('square',900,1500,.05,.05);else if(k==='mal')osc('sawtooth',200,60,.3,.25);
 else if(k==='bombe')osc('sine',120,30,.7,.5);else if(k==='niv')osc('triangle',440,1320,.5,.2);else if(k==='dong')osc('sine',220,200,.6,.25);else if(k==='frole')osc('sine',1800,2400,.04,.04);
 else if(k==='goutte')osc('sine',700,1400,.06,.05);else if(k==='combo'){const f=300+min(900,(G?G.combo:0)*6);osc('triangle',f,f*1.5,.12,.1)}else if(k==='carte')osc('triangle',523,1046,.3,.18);
 else if(k==='refus')osc('square',180,120,.12,.06);else if(k==='vague')osc('sawtooth',90,60,.6,.14)}catch(_){}}

