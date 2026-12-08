// ====================================================================
// KAGÉ — 16 INTERFACE (toile #u, taille fixe, police de pixels)
// ATH : masque, cœurs, furie, niveau, chaîne de médailles, objectif, or,
// mini-carte, armes, trois boutons près du pouce droit, manettes flottantes.
// Panneaux : titre, sac (inventaire + points), montée de niveau, boutique, mort, fin.
// Les textes du monde (chiffres, bulles) sont dessinés ici pour rester nets au zoom.
// ====================================================================
let VIG=null,ZUI=[];const OBJ={t:'',t0:0};
// ---------- 09/12 : gestionnaire de textes. Tout texte posé à l'écran (chiffres flottants, bulles, bannière, note) demande un rectangle :
// un seul texte par emplacement, jamais sur l'ATH ni sur le héros ; s'il est pris, le texte se décale (au-dessus, à côté) ou attend l'image suivante.
// La colonne du haut (objectif, vague, mini-boss, bannière ou note) est empilée par un curseur (TXH). Affichage seul : rien ici ne touche la partie.
const TXZ=new Float32Array(4*64),TXP=[0,0,0],TXC=[0,0,0,-11,0,-22,0,11,0,-33,1,0,-1,0,1,-11,-1,-11,0,22,0,-44,1,11,-1,11,1.7,0,-1.7,0,0,33,0,-55];let TXn=0,TXH=24,TXV=false,TXQc=null,TXQt=-9;const TXQ=[],TXvu=new WeakMap(),TXM=/\p{L}{3}/u;
function txInterdit(x,y,w,h){if(TXn<64){const i=TXn++*4;TXZ[i]=x;TXZ[i+1]=y;TXZ[i+2]=w;TXZ[i+3]=h}}
function txLibre(x,y,w,h){for(let k=0;k<TXn;k++){const i=k*4;if(x<TXZ[i]+TXZ[i+2]&&x+w>TXZ[i]&&y<TXZ[i+1]+TXZ[i+3]&&y+h>TXZ[i+1])return false}return true}
function txPlace(cx,y,w,h){for(let k=0;k<TXC.length;k+=2){const X=clamp(cx+TXC[k]*(w*.5+22),w/2+2,W-w/2-2),Y=y+TXC[k+1];if(Y<2||Y+h>H-2)continue;if(txLibre(X-w/2-1,Y-1,w+2,h+2)){txInterdit(X-w/2-1,Y-1,w+2,h+2);TXP[0]=X;TXP[1]=Y;TXP[2]=k;return TXP}}return null}
function txDebut(h,hx,hy,r,enJeu){TXn=0;txInterdit(0,0,G.mode?140:84,G.mode?36:24);txInterdit(0,24,36,26);txInterdit(W-82,0,82,31);txInterdit(W-42,80,42,H-80);if(!G.mode&&G.combo>=5)txInterdit(W-40,36,40,30);
 txInterdit(W/2-95,0,190,(G.mode?44:TXH)+(enJeu&&(G.ban.vie>0||G.note.vie>0)?(G.ban.s?24:13):0));if(TACTILE){txInterdit(36,H-80,48,48);txInterdit(W-124,H-80,48,48)}
 if(enJeu&&!h.mort)txInterdit(hx-r,hy-r*1.75,r*2,r*2.1)}

const ZUIT={k:1,ox:0,oy:0};
function zui(x,y,w,h,f){const T=ZUIT;ZUI.push({x:T.ox+x*T.k,y:T.oy+y*T.k,w:w*T.k,h:h*T.k,f})}
// ATH plus petit, collé aux bords (29/11) : un bloc est réduit de HUDK autour de son coin (zones de toucher comprises)
const HUDK=.82;
function blocUi(g,ax,ay,k){k=k||HUDK;ZUIT.k=k;ZUIT.ox=ax*(1-k);ZUIT.oy=ay*(1-k);g.setTransform(k,0,0,k,ZUIT.ox,ZUIT.oy)}
function finBloc(g){ZUIT.k=1;ZUIT.ox=ZUIT.oy=0;g.setTransform(1,0,0,1,0,0)}
// combat dense : tirs proches ou foule ; les textes s'y taisent presque tous
function combatDense(){return!G.mode&&(nT>10||G.nbActifs>6)}
function cadre(g,x,y,w,h,c,f){g.fillStyle=f||'rgba(12,8,24,.86)';g.fillRect(x,y,w,h);g.fillStyle=c||'#5a4a80';g.fillRect(x,y,w,1);g.fillRect(x,y+h-1,w,1);g.fillRect(x,y,1,h);g.fillRect(x+w-1,y,1,h)}
function rondUi(g,x,y,r,c,a){const m=max(12,flo(r*2.4));if(ENV.k<.5){g.globalAlpha=min(1,a*1.3);g.fillStyle='#2a1c30';for(let i=0;i<m;i++){const an=i/m*TAU;g.fillRect(rond(x+cos(an)*(r+1))-1,rond(y+sin(an)*(r+1))-1,3,3)}}   // côté Jour : un cerne sombre sous les points clairs
 g.globalAlpha=a;g.fillStyle=c;for(let i=0;i<m;i++){const an=i/m*TAU;g.fillRect(rond(x+cos(an)*r),rond(y+sin(an)*r),1,1)}g.globalAlpha=1}
function disqueUi(g,x,y,r,c){g.fillStyle=c;for(let j=-r;j<=r;j++){const w=flo(Math.sqrt(r*r-j*j));g.fillRect(x-w,y+j,w*2+1,1)}}
function soleilLune(g,x,y,r,omb){disqueUi(g,x,y,r,'#16122a');g.fillStyle='#ffd24a';for(let j=-r+1;j<r;j++){const w=flo(Math.sqrt(r*r-j*j))-1;g.fillRect(x-w,y+j,w,1)}g.fillStyle='#7a5cf0';for(let j=-r+1;j<r;j++){const w=flo(Math.sqrt(r*r-j*j))-1;g.fillRect(x+1,y+j,w,1)}
 g.fillStyle='#16122a';if(omb){g.fillRect(x-r+2,y-r+2,r-2,r*2-3);g.fillStyle='#5a4420';g.fillRect(x-r+3,y-1,r-4,2)}else{g.fillRect(x+1,y-r+2,r-2,r*2-3);g.fillStyle='#2e2460';g.fillRect(x+2,y-1,r-4,2)}
 g.fillStyle='#ffffff';g.fillRect(omb?x+rond(r/2):x-rond(r/2)-1,y-1,2,2)}
function initUi(){VIG=mkCv(W,H);const g=VIG.getContext('2d'),im=g.createImageData(W,H),d=im.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=(x-W/2)/(W/2),dy=(y-H/2)/(H/2);let v=max(0,(dx*dx*.8+dy*dy*.9)-.5)*.9;if(!PEINT)v=rond(v*12)/12;const i=(y*W+x)*4;d[i]=2;d[i+1]=2;d[i+2]=10;d[i+3]=min(200,255*v)}g.putImageData(im,0,0)}
function interface_(){const g=uix,h=G.h,t=G.t;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);ZUI=[];
 const kx=W/VW,ky=H/VH,ex=x=>(x-CX)*kx,ey=y=>(y-CY)*ky;
 g.drawImage(VIG,0,0);
 if(G.rouge>.02){g.globalAlpha=G.rouge*.5;g.fillStyle='#c01020';g.fillRect(0,0,W,3);g.fillRect(0,H-3,W,3);g.fillRect(0,0,3,H);g.fillRect(W-3,0,3,H);g.globalAlpha=G.rouge*.18;g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(G.flash>.02){g.globalAlpha=G.flash*.35;g.fillStyle='#fff8e0';g.fillRect(0,0,W,H);g.globalAlpha=1}
 if(G.etat==='titre'){titre(g);return}
 if(G.etat==='autel'){autelPanel(g);return}
 if(G.etat==='choix'){choixEssai(g);return}
 // --- textes du monde
 const enJeu=G.etat==='jeu'||G.etat==='fin'||!!G.mode;   // les panneaux (pause, cartes, mort) ne laissent pas passer bulles et notes
 const dense=combatDense();
 // textes flottants : 3 au plus au calme, UN SEUL en combat dense (le plus gros, puis le plus récent) ; en combat les « +N » de sang et « SÉRIE CASSÉE » (déjà dans l'ATH) se taisent ; taille 1,5 au plus (29/11)
 txDebut(h,ex(h.x),ey(h.y),(G.mode?34:27)*kx,enJeu);
 // textes flottants : 3 au plus au calme (4 en essai), UN SEUL en combat dense (le plus gros, puis le plus récent) ; en combat les « +N » de sang et « SÉRIE CASSÉE » (déjà dans l'ATH) se taisent ; taille 1,5 au plus
 if(enJeu){const L=NUMS.length,nm=G.mode?4:dense?1:3,pris=[];for(let i=0;i<L;i++){const q=NUMS[(nI-i+L)%L];if(q.vie<=0)continue;if(!G.mode&&dense&&(q.t[0]==='+'||q.t.startsWith('SÉRIE')))continue;if(G.mode&&TXM.test(q.t)){const v=TXvu.get(q)||0;TXvu.set(q,q.vie);if(q.vie>v+1e-3&&!(TXQc&&TXQc.t===q.t)&&!TXQ.some(m=>m.t===q.t)){if(TXQ.length>=3)TXQ.shift();TXQ.push({t:q.t,c:q.c})}continue}pris.push(q)}   // tour 4 : en essai, les messages (« +1 CŒUR », « CHAÎNE PERDUE », « PASSE ! ») vont dans une file, un seul à la fois sous le bandeau
  if(!G.mode&&dense)pris.sort((a,b)=>b.s-a.s);let k=0;const vus=[];
  for(const q of pris){if(k>=nm)break;if(vus.indexOf(q.t)>=0)continue;vus.push(q.t);const s_=min(G.mode?1.2:dense?1.2:1.5,q.s),p=txPlace(ex(q.x),ey(q.y)-1,tw(q.t)*s_+10,10*s_+1);if(!p)continue;k++;g.globalAlpha=min(1,q.vie*4);drawT(g,q.t,p[0],p[1]+1,q.c,{al:'c',s:s_})}}
 g.globalAlpha=1;
 // les chiffres ont pris leur place ; les bulles (une seule bulle de démon à la fois, courte) se posent ensuite, dessinées par-dessus, opaques
 if(enJeu){let nd=0;for(const b of BULLES){if(b.vie<=0||!b.o)continue;const o=b.o;if(dense&&!(o===G.h||o.ty>=8))continue;   // en pleine vague, les passants et les démons ordinaires se taisent à l'écran
  const dem=o.k==='dem'&&o.ty<8&&!o.elite&&!o.mini;if(dem&&(++nd>1||G.mode&&b.vie>1.1))continue;
  const lg=wrap(dem&&b.t.length>22?b.t.slice(0,20)+'…':b.t,dem?100:130),w=max(...lg.map(tw))+8,hh=lg.length*9+5,x0=clamp(ex(o.x),w/2+3,W-w/2-3),y0=max(hh+24,ey(o.y+(b.dy||-30))),p=txPlace(x0,y0-hh-1,w+2,hh+4);if(!p)continue;
  const x=p[0],y=p[1]+hh+1;g.globalAlpha=min(1,b.vie*7);
  g.fillStyle='#0c0a14';g.fillRect(x-w/2-1,y-hh-1,w+2,hh+2);g.fillStyle='#f4efe6';g.fillRect(x-w/2,y-hh,w,hh);if(!p[2]){g.fillRect(x-2,y,4,2);g.fillRect(x-1,y+2,2,1)}lg.forEach((l,i)=>drawT(g,l,x,y-hh+3+i*9,'#16122a',{al:'c',ol:''}));g.globalAlpha=1}}
 // --- en haut à gauche : masque, cœurs, furie, niveau, chaîne
 blocUi(g,0,0);soleilLune(g,13,13,9,h.omb);drawT(g,'NV '+h.niv,4,26,'#ffe8a0');g.fillStyle='#16122a';g.fillRect(4,35,26,3);g.fillStyle='#40d0e0';g.fillRect(5,36,rond(24*h.xp/xpPour(h.niv)),1);
 const pm=pvMax(h);for(let i=0;i<pm;i++){const s=DEC.coeur;if(i<h.pv)g.drawImage(s.c,26+i*9,3);else{g.globalAlpha=.5;g.drawImage(variant(s,'s'),26+i*9,3);g.globalAlpha=1}}
 if(G.mode){g.fillStyle='#5a4a80';g.fillRect(25,13,70,7);g.fillStyle='#0c0a14';g.fillRect(26,14,68,5);if(h.furT>0){g.fillStyle=(G.n&4)?'#ffe46a':'#ff8a2a';g.fillRect(26,14,rond(68*h.furT/8),5)}
 else{g.fillStyle='#5a20a0';g.fillRect(26,14,rond(68*h.furie/100),5);g.fillStyle='#ffd24a';g.fillRect(26,14,rond(68*h.furie/100),2)}
 drawT(g,h.furT>0?'FURIE !':'FURIE',98,13,h.furT>0?'#ffe46a':'#c8c0e0');   // tour 3 : à droite de sa barre (plus mangé par elle)
 if(h.chn>0){const v=chaineVal(h),k2=v>=16?2:1;g.fillStyle='rgba(12,10,20,.6)';g.fillRect(36,22,tw('×'+v)*k2+tw('CHAÎNE')+10,k2>1?17:11);drawT(g,'×'+v,38,24,v>=32?'#40d0e0':'#ffd24a',{s:v>=16?2:1});drawT(g,'CHAÎNE',38+tw('×'+v)*(v>=16?2:1)+4,24,'#9c9cac',{ol:''})}
 if(h.pts>0&&G.etat==='jeu'&&(G.n&32))drawT(g,'+'+h.pts+' POINT : OUVRE LE SAC',4,42,'#6ad46a');}else hudSang(g,h);finBloc(g);   // partie principale : la jauge de sang remplace la furie et la chaîne
 // --- en haut au centre : objectif ou barre de la Dame
 const e=G.dame;
 if(e&&!e.fini){const bw=min(200,W-250),bx=rond(W/2-bw/2);drawT(g,'LA DAME AUX MILLE LANTERNES',W/2,3,'#ffe8a0',{al:'c'});g.fillStyle='#0c0a14';g.fillRect(bx-1,13,bw+2,6);g.fillStyle=e.col?'#9040e0':'#ffb02e';g.fillRect(bx,14,rond(bw*max(0,e.pv)/e.pvM),4);
  g.fillStyle='#0c0a14';g.fillRect(bx+rond(bw*.33),14,1,4);g.fillRect(bx+rond(bw*.66),14,1,4);drawT(g,'PHASE '+(e.ph+1)+' / 3 - '+(e.col?'SOMBRE : FRAPPE EN JOUR':'CLAIRE : FRAPPE EN OMBRE'),W/2,21,e.col?'#c8a8ff':'#ffd24a',{al:'c'})}
 else if(G.mode)hudEssai(g);
 else{const o=objectif();if(o!==OBJ.t){OBJ.t0=OBJ.t===''&&G.temps>1?-99:G.t;OBJ.t=o}const M=G.mz[G.zone.id],vg=M&&VAGUES[G.zone.id]&&!G.fait[G.zone.id],calme=!vg&&G.nbActifs===0,a=o?(calme?1:clamp(1-(G.t-OBJ.t0-5),0,1)):0;   // l'objectif s'efface pendant le combat (avant : toujours là)
  const pan=G.etat==='cartes'||G.etat==='niveau';   // tour 3 : sous un panneau à titre (cartes, niveau), la colonne du haut se tait
  OBJ.vis=a>0&&!!vg;if(a>0&&!pan){g.globalAlpha=a;drawT(g,'◆ '+o,W/2,3,'#d8ccaa',{al:'c'});g.globalAlpha=1}TXV=false;TXH=pan?3:hudVague(g,a>0)||(a>0?13:3)}
 // --- en haut à droite : or, clé, sac, mini-carte
 blocUi(g,W,0);const mw=50,mh=30,mx=W-mw-4,my=4;const jr=ENV.k<.5;cadre(g,mx-1,my-1,mw+2,mh+2,jr?'#c0904a':'#5a4a80',jr?'rgba(60,42,30,.85)':'rgba(8,6,18,.8)');const ux=clamp(flo(h.x/TU)-mw/2,0,MW-mw),uy=clamp(flo(h.y/TU)-mh/2,0,MH-mh);g.drawImage(jr?MINIJ:MINI,ux,uy,mw,mh,mx,my,mw,mh);
 const pt=(x,y,c,s)=>{const px=mx+flo(x/TU)-ux,py=my+flo(y/TU)-uy;if(px<mx||py<my||px>mx+mw-2||py>my+mh-2)return;g.fillStyle=c;g.fillRect(px,py,s||2,s||2)};
 if(G.quete===0)pt(188,24*TU,'#6ad46a');pt(67*TU,25*TU,'#ffd24a');if(ZVU.boss&&!G.fait.boss)pt(BOSSC.x,BOSSC.y,'#ff3020',3);for(const en of ENN)if(en.actif&&!en.mort)pt(en.x,en.y,'#ff7a6a',1);if(n2())pt(h.x,h.y,'#ffffff');
 drawT(g,''+h.or,mx-6,5,'#ffd24a',{al:'r'});const ow=tw(''+h.or);g.drawImage(sp('m20',()=>mkMedaille(2,0)).c,mx-ow-17,3);
 if(h.cle)g.drawImage(DEC.cle.c,mx-20,26);if(!G.mode&&G.dj&&G.dj.objet)g.drawImage(DJS.ico.c,mx-39,27);
 cadre(g,mx-21,13,14,13,h.pts>0&&(G.n&16)?'#6ad46a':'#5a4a80');g.fillStyle='#c49a5c';g.fillRect(mx-18,18,8,6);g.fillStyle='#7c5230';g.fillRect(mx-17,16,6,2);g.fillStyle='#ffd24a';g.fillRect(mx-15,20,2,2);zui(mx-25,10,22,20,()=>{G.etat='sac'});
 if(!G.mode){cadre(g,mx-39,13,14,13,'#5a4a80');g.fillStyle='#e6dfcf';g.fillRect(mx-35,16,2,7);g.fillRect(mx-30,16,2,7);zui(mx-44,8,22,22,()=>{if(G.etat==='jeu')G.etat='pause'})}   // pause
 finBloc(g);
 // --- en bas au centre : les deux armes
 // les deux armes : dans le coin haut gauche, sous le niveau (29/11 : plus rien au centre bas, entre les pouces)
 blocUi(g,0,0);const ay_=G.mode?50:40;for(let i=0;i<2;i++){const id=i?h.dist:h.melee,x=4+i*18,act=h.sw.t<h.sw.d?!i:h.atkT>0&&!/^(fouet|moulinet|kat)/.test(h.atkAn)?i:-1;cadre(g,x,ay_,16,16,act===1||act===true?'#ffd24a':RARE[min(4,h.armes[id]||0)].c,'rgba(8,6,18,.7)');g.drawImage(ICO[ARMES[id].ico].c,x+1,ay_+1)}
 zui(0,ay_-3,40,22,()=>{G.etat='sac'});finBloc(g);
 // --- boutons près du pouce droit, manettes
 BOUTONS=[{id:'basc',x:W-22,y:H-94,r:15},{id:'bombe',x:W-19,y:H-56,r:11},{id:'roul',x:W-19,y:H-22,r:11}];
 if(G.etat==='jeu'){
  const b=BOUTONS;const sec=!G.mode&&!h.omb&&h.sang<coutOmbre(h);rondUi(g,b[0].x,b[0].y,15,'#ffffff',sec?.2:.5);g.globalAlpha=sec?.45:1;soleilLune(g,b[0].x,b[0].y,10,h.omb);g.globalAlpha=1;
  if(G.mode||h.bombes){rondUi(g,b[1].x,b[1].y,11,'#ffffff',h.bombes?.5:.2);g.globalAlpha=h.bombes?1:.35;g.drawImage(ICO[9].c,b[1].x-7,b[1].y-7);g.globalAlpha=1;drawT(g,''+h.bombes,b[1].x+6,b[1].y+3,'#ffffff');}
  else{const ok=h.sang>=coutEclipse(h);rondUi(g,b[1].x,b[1].y,11,ok?'#ff5a5a':'#ffffff',ok?.75:.2);g.globalAlpha=ok?1:.4;g.drawImage(ICC[0].c,b[1].x-7,b[1].y-7);g.globalAlpha=1;drawT(g,''+coutEclipse(h),b[1].x+5,b[1].y+4,ok?'#ffd0c0':'#8a7f9a')}   // l'Éclipse se paie en sang
  rondUi(g,b[2].x,b[2].y,11,'#ffffff',h.roulCd>0?.2:.5);g.fillStyle='#e6dfcf';for(let i=0;i<3;i++){g.fillRect(b[2].x-5+i*4,b[2].y-2+(i&1),3,1);g.fillRect(b[2].x-4+i*4,b[2].y+(i&1),3,1)}
  const I=h.inp;if(!TACTILE){}else if(AUTO){manette(g,60,H-56,I.mx,I.my,1);manette(g,W-100,H-56,I.tir?cos(h.aim):0,I.tir?sin(h.aim):0,I.tir)}
  else{if(J.l)manette(g,J.l.ox,J.l.oy,(J.l.x-J.l.ox)/22,(J.l.y-J.l.oy)/22,1);else if(G.temps<12&&!SOURIS.vue){manette(g,60,H-56,0,0,0);drawT(g,'BOUGER',60,H-22,'#d8ccaa',{al:'c'})}
   if(J.r)manette(g,J.r.ox,J.r.oy,(J.r.x-J.r.ox)/22,(J.r.y-J.r.oy)/22,1);else if(G.aideP>0&&!(G.guide>0)&&h.cible){const a=atan2(h.cible.y-h.y,h.cible.x-h.x),k=min(1,(G.t*1.4%1)*1.6);manette(g,W-100,H-56,cos(a)*k,sin(a)*k,1);drawT(g,'GLISSE VERS LUI',W-100,H-22,(G.n&16)?'#ffe46a':'#fff3a8',{al:'c'})}   // tour 2 : le pouce droit fantôme montre le geste
   else if(G.temps<12&&!SOURIS.vue&&!(G.guide>0)){manette(g,W-100,H-56,0,0,0);drawT(g,'VISER = FRAPPER',W-100,H-22,'#d8ccaa',{al:'c'})}}
  if(G.boutique)boutique(g);if(!G.mode)hudCombo(g)}
 if(G.guide>0&&enJeu){const c=h.cible,a=c?atan2(c.y-h.y,c.x-h.x):0,k=min(1,(performance.now()/1000*1.4%1)*1.6);   // tour 4 : pause guidée toujours visible (voile, « TU VOIS ? », pouce fantôme), même sans cible
  g.globalAlpha=.5;g.fillStyle='#05040c';g.fillRect(0,0,W,H);g.globalAlpha=1;drawT(g,'TU VOIS ?',W/2,22,'#ffe46a',{al:'c',s:2});drawT(g,'GLISSE LE POUCE DROIT VERS LE DÉMON : TU FRAPPES.',W/2,42,'#fff3a8',{al:'c'});manette(g,W-100,H-56,cos(a)*k,sin(a)*k,1);drawT(g,'ICI',W-100,H-22,'#ffe46a',{al:'c'})}
 // --- bannière et note
 const B=G.ban,mi_=G.mini&&!G.mini.mort?G.mini:null,cbt=!G.mode&&(G.nbActifs>0||nT>0);
 // en combat : bannière en petit, en haut, une ligne, et rien si c'est le nom du mini-boss (déjà au-dessus de sa barre)
 const dbl=TXV&&B.t.slice(0,5)==='VAGUE'||!!G.mode&&B.t.slice(0,5)==='VAGUE',yB=G.dame&&!G.dame.fini?34:G.mode?33:TXH+3;   // 09/12 : « VAGUE n / m » est déjà écrit dans la colonne : la bannière ne le répète pas (elle garde sa seconde ligne)
 if(B.vie>0&&enJeu&&cbt){if(!(mi_&&B.t===mi_.nomV)&&!(dbl&&!B.s)){const a=clamp(min((B.max-B.vie)*6,B.vie*2.5),0,1);g.globalAlpha=a;wrap(dbl?B.s:B.t,(W-190)/.85).forEach((l,i)=>drawT(g,l,W/2,yB+i*8,'#ffe8a0',{al:'c',s:.85}));g.globalAlpha=1}}
 else if(B.vie>0&&enJeu&&!(dbl&&!B.s)){const a=clamp(min((B.max-B.vie)*6,B.vie*2.5),0,1),y=max(yB+2,G.dame&&!G.dame.fini?36:G.mode?35:0),t1=dbl?B.s:B.t,t2=dbl?'':B.s,bw=max(tw(t1),t2?tw(t2):0)+16;g.globalAlpha=a*.62;g.fillStyle='#0c0a14';g.fillRect(rond(W/2-bw/2),y-3,bw,t2?21:12);g.globalAlpha=a;drawT(g,t1,W/2,y,'#ffe8a0',{al:'c'});if(t2)drawT(g,t2,W/2,y+10,'#b8ac90',{al:'c',ol:''});g.globalAlpha=1}   // bandeau réduit (29/11) : une ligne de titre, pas de bande pleine largeur
 const N=G.note;if(N.vie>0&&enJeu&&!(cbt&&B.vie>0)){const yN=cbt?yB:H-12;g.globalAlpha=min(1,N.vie*1.5)*.9;if(cbt)wrap(N.t,(W-190)/.85).forEach((l,i)=>drawT(g,l,W/2,yN+i*8,N.c,{al:'c',s:.85}));else{const lg=wrap(N.t,W-(TACTILE?250:40)),w=max(...lg.map(tw))+8,y0=yN-(lg.length-1)*9;g.fillStyle='rgba(12,10,20,.6)';g.fillRect(rond(W/2-w/2),y0-2,w,lg.length*9+2);lg.forEach((l,i)=>drawT(g,l,W/2,y0+i*9,N.c,{al:'c',ol:''}))}   /* tour 3 : jamais sous le bouton pause ni sous les manettes : la note revient à la ligne */g.globalAlpha=1}   // en combat : en petit en haut ; au calme : en bas, au ras du bord
 if(G.mode&&enJeu){if(G.t<TXQt)TXQt=G.t-9;if((!TXQc||G.t-TXQt>.9)&&(TXQ.length||TXQc)){TXQc=TXQ.shift()||null;TXQt=G.t}
  if(TXQc){const u=G.t-TXQt,y=33+(B.vie>0?(B.s?24:13):N.vie>0&&cbt?11:0);g.globalAlpha=clamp((.9-u)*5,0,1);drawT(g,TXQc.t,W/2,y,TXQc.c,{al:'c'});g.globalAlpha=1}}
 if(G.etat==='cartes')panneauCartes(g);else if(G.etat==='pause')panneauPause(g);else if(G.etat==='niveau')panneauNiveau(g);else if(G.etat==='sac')sac(g);else if(G.etat==='mort')panneauMort(g);else if(G.etat==='fin')panneauFin(g);else if(G.etat==='bilan')bilanEssai(g)}
function n2(){return(G.n&16)>0}
function manette(g,ox,oy,kx,ky,act){const d=hyp(kx,ky);if(d>1){kx/=d;ky/=d}rondUi(g,ox,oy,20,'#ffffff',act?.45:.22);if(ENV.k<.5)disqueUi(g,rond(ox+kx*14),rond(oy+ky*14),7,act?'rgba(42,28,48,.6)':'rgba(42,28,48,.3)');disqueUi(g,rond(ox+kx*14),rond(oy+ky*14),6,act?'rgba(255,250,230,.75)':'rgba(255,250,230,.3)')}
function bouton(g,x,y,w,h,t,c,f){cadre(g,x,y,w,h,c||'#ffd24a','rgba(30,20,50,.95)');drawT(g,t,x+w/2,y+rond(h/2)-3,c||'#ffd24a',{al:'c'});zui(x-3,y-3,w+6,h+6,f)}
function boutique(g){const h=G.h,cw=min(128,flo((W-16)/3)-4),x0=rond(W/2-(cw*3+8)/2),y=40;drawT(g,'LE MARCHAND AMBULANT : TOUCHE POUR ACHETER (OU 1 2 3)',W/2,y-10,'#ffe8a0',{al:'c'});
 BOUT.forEach((b,i)=>{const x=x0+i*(cw+4),ok=h.or>=b.p;cadre(g,x,y,cw,26,ok?'#ffd24a':'#5a4a80');g.drawImage(ICO[b.ico].c,x+3,y+6);drawT(g,b.n,x+20,y+3,ok?'#ffe8a0':'#9c9cac',{ol:''});drawT(g,b.d,x+20,y+13,'#9c9cac',{ol:''});drawT(g,b.p+' OR',x+cw-3,y+3,ok?'#ffd24a':'#ff7a6a',{al:'r',ol:''});zui(x,y,cw,26,()=>achete(i))})}
function voile(g,a){g.fillStyle='rgba(6,4,16,'+a+')';g.fillRect(0,0,W,H)}
function panneauNiveau(g){const h=G.h;voile(g,.72);drawT(g,'NIVEAU '+h.niv+' !',W/2,14,'#ffd24a',{al:'c',s:2});drawT(g,'UN POINT À RÉPARTIR (TOUCHE UNE CARTE, OU 1 2 3 4)',W/2,34,'#d8ccaa',{al:'c'});
 const ks=['force','adresse','vitalite','chance'],cw=min(98,flo((W-30)/4)),x0=rond(W/2-(cw*4+18)/2);
 ks.forEach((k,i)=>{const x=x0+i*(cw+6),y=52;cadre(g,x,y,cw,96,['#ff7a6a','#5aa8ff','#6ad46a','#ffd24a'][i]);drawT(g,STN[k],x+cw/2,y+6,'#ffe8a0',{al:'c'});drawT(g,''+stat(h,k),x+cw/2,y+22,'#ffffff',{al:'c',s:3});drawT(g,'> '+(stat(h,k)+1),x+cw/2,y+48,'#6ad46a',{al:'c'});
  wrap(STD[k],cw-8).forEach((l,j)=>drawT(g,l,x+cw/2,y+62+j*9,'#9c9cac',{al:'c',ol:''}));zui(x,y,cw,96,()=>repartir(k))})}
function sac(g){const h=G.h;voile(g,.84);drawT(g,'SAC DU VEILLEUR',10,6,'#ffd24a',{s:2});bouton(g,W-58,5,50,14,'FERMER','#ffe8a0',()=>{G.etat='jeu'});
 // caractéristiques
 drawT(g,'NV '+h.niv+' - '+h.pts+' POINT'+(h.pts>1?'S':''),10,26,h.pts?'#6ad46a':'#d8ccaa');
 ['force','adresse','vitalite','chance'].forEach((k,i)=>{const y=38+i*16;drawT(g,STN[k],10,y+3,'#ffe8a0');drawT(g,''+stat(h,k),78,y+3,'#ffffff',{al:'r'});if(h.pts>0)bouton(g,84,y,14,12,'+','#6ad46a',()=>repartir(k))});
 drawT(g,'CŒURS '+h.pv+'/'+pvMax(h),10,104,'#d8ccaa');drawT(g,'OR '+h.or+'  BOMBES '+h.bombes,10,113,'#d8ccaa');
 drawT(g,'DÉGÂTS EN JOUR '+rond(h.degJ),10,130,'#8a7fb0',{ol:''});drawT(g,'EN OMBRE '+rond(h.degO),10,139,'#8a7fb0',{ol:''});
 // armes
 const x0=108,cw=136;drawT(g,'ARMES À ÉQUIPER',x0,26,'#d8ccaa');
 ['chaine','katana','etoiles','sulf'].forEach((id,i)=>{const A=ARMES[id],y=38+i*27,a=h.armes[id],eq=h.melee===id||h.dist===id;
  if(a===undefined){cadre(g,x0,y,cw,24,'#3c3c4c');drawT(g,'???',x0+20,y+8,'#6a6a7c',{ol:''});drawT(g,A.melee?'MÊLÉE':'DISTANCE',x0+cw-4,y+8,'#6a6a7c',{al:'r',ol:''});return}
  cadre(g,x0,y,cw,24,eq?'#ffd24a':RARE[min(4,a)].c,eq?'rgba(60,44,20,.9)':undefined);g.drawImage(ICO[A.ico].c,x0+3,y+5);drawT(g,A.nom,x0+20,y+3,'#ffe8a0',{ol:''});drawT(g,RARE[min(4,a)].n+(eq?'  - ÉQUIPÉ':''),x0+20,y+13,RARE[min(4,a)].c,{ol:''});drawT(g,rond(degats(h,id)*10)/10+'',x0+cw-4,y+3,'#ffffff',{al:'r',ol:''});
  zui(x0,y,cw,24,()=>{if(A.melee)h.melee=id;else h.dist=id;son('med');sauver()})});
 wrap(ARMES[h.melee].desc,cw).forEach((l,j)=>drawT(g,l,x0,150+j*9,'#9c9cac',{ol:''}));wrap(ARMES[h.dist].desc,cw).forEach((l,j)=>drawT(g,l,x0,170+j*9,'#9c9cac',{ol:''}));
 // butin
 const bx=x0+cw+8;drawT(g,'BUTIN ('+h.butin.length+')',bx,26,'#d8ccaa');if(!h.butin.length)drawT(g,'RIEN. LES DÉMONS EN ONT PLEIN LES POCHES.',bx,40,'#6a6a7c',{ol:''});
 h.butin.slice(-6).reverse().forEach((bi,i)=>{const b=BUTIN[bi],y=38+i*21;g.drawImage(ICO[b.ico].c,bx,y);drawT(g,b.n,bx+16,y,RARE[b.r].c,{ol:''});drawT(g,'+'+b.v+' '+STN[b.st]+' - '+RARE[b.r].n,bx+16,y+9,'#9c9cac',{ol:''});if(i===0)wrap(b.d,W-bx-6).forEach((l,j)=>drawT(g,l,bx,H-22+j*9,'#8a7fb0',{ol:''}))})}
// la mort finit la partie : bilan court, âmes gagnées, déblocages ; une tape n'importe où relance
function panneauMort(g){const h=G.h,k=clamp((h.mortT-1.3)/.5,0,1),B=G.bilan;if(k<=0)return;voile(g,.8*k);g.globalAlpha=k;
 drawT(g,h.mortV===1?'RAIDE MORT.':'PLANTÉ.',W/2,5,'#ff4030',{al:'c',s:3});
 const cp=G.coup;   // 07/12 (tour 2) : ce qui a tué, et la leçon
 if(cp&&!G.mode)drawT(g,'TUÉ PAR : '+cp.qui+(cp.balle?(cp.c===2?' - LOSANGE ROUGE':cp.c===0?' - BALLE CYAN':' - BALLE VERTE'):' - AU CONTACT'),W/2,29,'#ff9a6a',{al:'c'});
 else drawT(g,pick2(['MAMIE TSURU FAIT SEMBLANT DE NE PAS TE CONNAÎTRE.','LES DÉMONS ONT RI. MÊME LE TOFU.','TON MASQUE A ROULÉ JUSQU\'AU CANIVEAU.','C\'ÉTAIT TON TOUR DE GARDE. ENCORE.'],META.parties),W/2,29,'#d8ccaa',{al:'c'});
 const m=flo(G.temps/60),s=flo(G.temps%60),R=[['TEMPS',m+':'+(s<10?'0':'')+s,0],['DÉMONS ÉCLATÉS',typeof tuesJ==='function'&&!G.mode?tuesJ():G.tues,B&&B.rec.tues],['SÉRIE MAX',G.comboMax,B&&B.rec.serie],['NIVEAU',h.niv,B&&B.rec.niv],
  ['SALLES PURIFIÉES',(B?B.zones:0)+' / '+ZORD.length,0],['TIREURS ÉCLATÉS',G.elites,0],['SANG VERSÉ',litres(G.sang),0]];
 const xl=max(6,rond(W/2-200)),xr=rond(W/2-58);
 R.forEach((r,i)=>{const y=43+i*10;drawT(g,r[0],xl,y,i===6?'#ff7a6a':'#9c9cac');drawT(g,''+r[1],xr,y,i===6?'#ff5a40':'#ffe8a0',{al:'r'});if(r[2])drawT(g,'RECORD',xr+4,y,(G.n&16)?'#ffd24a':'#fff3a8')});
 if(B){const xc=rond(W/2+96);g.drawImage(ICC[12].c,xc-58,42);drawT(g,'+'+B.ames+' ÂMES',xc+6,43,'#5af0ff',{al:'c',s:2});drawT(g,'RÉSERVE : '+META.ames+' ÂMES',xc,62,'#a8fff0',{al:'c'});let y=74;
  for(const nm of B.neuf.slice(0,2)){drawT(g,'À L\'AUTEL : '+nm,xc,y,(G.n&16)?'#6ad46a':'#b0ffa0',{al:'c'});y+=10}
  if(!B.neuf.length){let nx=null;for(const a of AUTEL){const p=prixAutel(a);if(p&&(!nx||p<prixAutel(nx)))nx=a}if(nx){drawT(g,'PROCHAIN : '+nx.nom+' ('+prixAutel(nx)+')',xc,y,'#8a7fb0',{al:'c',ol:''});y+=10}}
  const jk=min(1,META.total/JIN_AMES);drawT(g,B.jin?'JIN SE RÉVEILLE !':'JIN, LE GRAND FRÈRE, DORT ENCORE',xc,y+3,B.jin?'#ffd24a':'#c8a8ff',{al:'c'});
  g.fillStyle='#1a1424';g.fillRect(xc-60,y+13,120,4);g.fillStyle='#b48cff';g.fillRect(xc-60,y+13,rond(120*jk),4);drawT(g,min(META.total,JIN_AMES)+' / '+JIN_AMES+' ÂMES GAGNÉES',xc,y+19,'#8a7fb0',{al:'c',ol:''})}
 if(!G.mode){drawT(g,'TON BUILD',xl,118,'#8a7fb0',{ol:''});mainIcones(g,xl,128,rond(W/2-30-xl))}
 if(cp&&!G.mode)drawT(g,conseilCoup(cp),W/2,H-42,(G.n&32)?'#ffe46a':'#fff3a8',{al:'c'});else drawT(g,blagueSang(G.sang),W/2,H-42,'#e83a30',{al:'c'});

 if(G.ckMort)drawT(g,'LA DAME T\'A EU. ON REPREND À SA PORTE.',W/2,62,'#ffd24a',{al:'c'});
 if(h.mortT>1.9){bouton(g,rond(W/2-80),H-30,160,22,G.ckMort?'REPRENDRE':'REJOUER','#ffd24a',renaitre);bouton(g,rond(W/2+92),H-26,90,16,'AUTEL','#c8a0ff',()=>{G.etat='autel'});zui(0,0,W,H,renaitre);
  if(G.n&32)drawT(g,'TOUCHE N\'IMPORTE OÙ',rond(W/2-86),H-23,'#8a7fb0',{al:'r',ol:''})/* tour 3 : à gauche du bouton, plus rogné dessous */}
 g.globalAlpha=1}
// le compteur de sang : des litres, puis une comparaison idiote
function litres(l){return l<10?(rond(l*10)/10+' L').replace('.',','):flo(l)+' L'}
function blagueSang(l){if(l<1)return'À PEINE DE QUOI SALER UNE SOUPE MISO.';if(l<12)return'DE QUOI REMPLIR '+max(1,rond(l/1.2))+' THÉIÈRES DE MAMIE TSURU.';if(l<150)return'SOIT '+max(1,rond(l/10))+' SEAUX. LA VOIRIE A DÉMISSIONNÉ.';
 if(l<1500)return'SOIT '+max(1,rond(l/150))+' BAIGNOIRE'+(l>=300?'S':'')+'. LE QUARTIER PORTE PLAINTE.';return'SOIT '+rond(l/1500)+' PISCINES GONFLABLES. BRAVO ?'}
function pick2(a,i){return a[i%a.length]}
function panneauFin(g){const h=G.h;voile(g,.8);drawT(g,'LA DAME EST '+G.fin+'.',W/2,10,G.fin==='PURIFIÉE'?'#ffd24a':'#b48cff',{al:'c',s:2});drawT(g,'FIN DE LA TRANCHE. LA SUITE : LE PORT ET GRAND-GUEULE DES BRUMES.',W/2,32,'#d8ccaa',{al:'c'});
 const m=flo(G.temps/60),s=flo(G.temps%60),R=[['TEMPS',m+':'+(s<10?'0':'')+s],['DÉMONS ÉCLATÉS',G.tues],['TIRS FRÔLÉS',G.froles],['BASCULES',G.bascules],['COUPS REÇUS',G.touches],['MORTS RIDICULES',G.morts],['NIVEAU',h.niv],['OR',h.or],['BALANCE JOUR / OMBRE',rond(100*h.degJ/max(1,h.degJ+h.degO))+' % / '+rond(100*h.degO/max(1,h.degJ+h.degO))+' %'],['SANG DE DÉMON VERSÉ',litres(G.sang)],['MORCEAUX SHOOTÉS',G.shoots]];
 R.forEach((r,i)=>{drawT(g,r[0],W/2-90,46+i*10,i===9?'#ff7a6a':'#9c9cac');drawT(g,''+r[1],W/2+90,46+i*10,i===9?'#ff5a40':'#ffe8a0',{al:'r'})});
 drawT(g,blagueSang(G.sang),W/2,46+R.length*10+2,'#e83a30',{al:'c'});
 bouton(g,rond(W/2-150),H-26,140,18,'CONTINUER À EXPLORER','#ffd24a',()=>{G.etat='jeu'});bouton(g,rond(W/2+10),H-26,140,18,'NOUVELLE PARTIE','#ff7a6a',()=>{effacerSauvegarde();relance()});if(G.bilan)drawT(g,'+'+G.bilan.ames+' ÂMES',W-6,4,'#5af0ff',{al:'r'})}
function titre(g){const t=G.t;voile(g,.45);const om=(flo(t/3)&1);drawT(g,'KAGÉ',W/2+2,20,'#16122a',{al:'c',s:8,ol:''});drawT(g,'KAGÉ',W/2,18,om?'#b48cff':'#ffd24a',{al:'c',s:8});
 drawT(g,'LA VILLE AUX DEUX VISAGES',W/2,82,'#f4efe6',{al:'c'});
 drawT(g,'POUCE GAUCHE : BOUGER.  POUCE DROIT : VISER, ET ÇA FRAPPE.',W/2,96,'#d8ccaa',{al:'c'});
 drawT(g,'LE SANG SE RAMASSE : IL PAIE L\'OMBRE ET L\'ÉCLIPSE.',W/2,106,'#ff8a7a',{al:'c'});
 drawT(g,PEINT?'TIR CYAN : RESTE EN JOUR.  TIR VERT : PASSE EN OMBRE.  LOSANGE ROUGE : ESQUIVE.':'TIR DORÉ : RESTE EN JOUR.  TIR VIOLET : PASSE EN OMBRE.  ROUGE : ESQUIVE.',W/2,116,'#d8ccaa',{al:'c'});
 if(!TACTILE){drawT(g,'CLAVIER : ZQSD BOUGER, FLÈCHES OU SOURIS VISER, ESPACE BASCULE',W/2,128,'#c8bce8',{al:'c'});drawT(g,'MAJ ROULADE, E ÉCLIPSE, P PAUSE, I SAC',W/2,137,'#c8bce8',{al:'c'})}/* tour 3 : pas d'aide clavier sur téléphone */;

 const yE=min(174,H-20),yJ=yE-25;
 if(aSauvegarde()){bouton(g,rond(W/2-150),yJ,140,20,'CONTINUER','#ffd24a',()=>{if(!charger())nouvellePartie();G.etat='jeu';centreCamera()});bouton(g,rond(W/2+10),yJ,140,20,'NOUVELLE PARTIE','#ff7a6a',()=>{effacerSauvegarde();relance()})}
 else bouton(g,rond(W/2-70),yJ,140,20,'JOUER','#ffd24a',()=>{relance()});
 bouton(g,rond(W/2-90),yE,180,16,'AUTEL DES ÂMES : '+META.ames,'#5af0ff',()=>{G.etat='autel'});
 if(META.best.tues)drawT(g,'RECORDS : '+META.best.tues+' DÉMONS, SÉRIE '+META.best.serie+', NIVEAU '+META.best.niv,W/2,H-6,'#6a6a8c',{al:'c',ol:''})}
// une tape : d'abord les panneaux et boutons ; rend vrai si elle est consommée
function uiTape(x,y){if(!G)return true;for(const z of ZUI)if(x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h){z.f();return true}
 if(G.etat!=='jeu')return true;
 for(const b of BOUTONS){const dx=x-b.x,dy=y-b.y;if(dx*dx+dy*dy<(b.r+5)*(b.r+5)){if(b.id==='basc')inp.basc=true;else if(b.id==='bombe')inp.bombe=true;else inp.roul=true;return true}}
 return false}
