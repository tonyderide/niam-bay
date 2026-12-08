// ====================================================================
// KAGÉ — 13 MARÉE : la partie principale (docs/mecanique.md, « Choix final »).
// · Marée : chaque salle se gagne en vagues (montée, pic, accalmie) ; des
//   tireurs d'élite (dessinés deux fois plus grands) posent des rideaux de tirs.
// · Le sang paie : il tombe des démons, se ramasse (aimanté) et paie l'Ombre
//   (entrée + elle boit), l'Éclipse (bouton bombe) et la Transfusion.
// · Série : les morts rapprochées multiplient l'or et le sang ; un coup la casse.
// · Cartes : à chaque niveau, ralenti puis une carte parmi trois ; certaines
//   paires évoluent (Muramasa, Fléau à têtes, Broyeuse, Pluie d'étoiles, Soleil noir).
// · Âmes : à la mort, un bilan court et des âmes à dépenser à l'autel (bonus
//   permanents, sauvegarde à part : kage-meta-1) ; Jin annoncé. Pause.
// Rien ici ne tourne quand G.mode est posé (l'essai 19 garde ses règles).
// ====================================================================
// MONTÉE PROGRESSIVE (06/12, Tony : « les mobs sont au max à chaque fois et c'est pas joli ») :
// n = démons de la vague, cap = plafond de vivants, tir = tireurs d'élite. Les démons n'arrivent plus par paquets :
// un par un, à un débit qui monte en ligne droite pendant la vague (DEBIT), les tireurs un par un, le mini-boss
// seulement quand la dernière vague s'est éclaircie (annoncé par sa bannière).
// tour 2 : vagues raccourcies d'environ 20 % (naissances plus douces = salles plus longues : la partie passait de 12 à 16 min)
const VAGUES={
 rue:{n:[8,12,18,24],cap:[8,12,16,18],tir:[0,0,1,1]},
 s1:{n:[16,24,32],cap:[18,26,34],tir:[1,1,2]},
 s2:{n:[20,28,36,46],cap:[20,28,38,48],tir:[1,1,2,2]},
 s3:{n:[20,30,40],cap:[22,30,42],tir:[1,2,2]},
 s4:{n:[24,32,44,54],cap:[24,34,44,54],tir:[1,2,2,3]},
 s6:{n:[12,18],cap:[10,14],tir:[0,1]}};   // tour 3 : la crypte avait 7 démons posés, la salle la plus calme juste avant le boss ; deux vagues montantes
// débit des naissances (démons par seconde) : de r0 au début de la vague à r1 à la fin, jamais plus de max ;
// +dw par vague, +dz par salle ; si le héros vide la salle plus vite qu'elle ne se remplit (moins de 35 % du plafond), ×vite
// les démons arrivant un par un, les séries sont plus courtes et le sang rentrait moins (mesuré : 70 → 52 de sang moyen au vestibule) : chaque goutte vaut un quart de plus
const SANGK=1.25;
const DEBIT={r0:1.5,r1:3.0,dw:.3,dz:.25,max:3.2,vite:1.5,eliteT:3.5,elites:2};   // elites : tireurs d'élite vivants en même temps au plus (1 dans la rue) ; au-delà, le suivant attend
const ZORD=['rue','s1','s2','s5','s3','s4','s6'];
const SOUSV=['ILS ARRIVENT. ILS ONT FAIM.','ENCORE ? ENCORE.','ILS ONT RAMENÉ LEURS COUSINS.','LA DERNIÈRE. PROMIS.'];
const TIRNOM={1:'LE LAMPION EN CHEF',2:'PÉBROC DE COMBAT',4:'CLOCHE DE GUERRE'};
function CA(id){return G&&G.h.cartes[id]||0}
function diffZ(id){return 1+.08*(G.vagues||0)+.1*max(0,ZORD.indexOf(id))}
// héros de bas niveau entré tôt dans le donjon (débutant qui a sauté la rue) : vagues réduites, pas de tireur à la première
function echelleDebut(id){return id==='rue'?1:clamp(.42+.075*G.h.niv,.5,1)}
// les tireurs d'élite tiennent tête à un héros monté (sinon le milieu de partie n'oppose plus rien)
function forceH(){return 1+.035*max(0,G.h.niv-6)}
function ouvreVague(id,M,w){const V=VAGUES[id],k=echelleDebut(id);M.w=w;M.n0=M.reste=max(6,rond(V.n[w]*k));M.cap=max(5,rond(V.cap[w]*k));M.tir=M.tir0=max(0,V.tir[w]-(k<.75&&w===0?1:0));M.tT=0;M.pT=0;return M}
function demarreMaree(id){if(G.mode||!VAGUES[id]||G.mz[id]||G.fait[id])return false;G.mz[id]=ouvreVague(id,{w:0,ph:'attente',t:0,reste:0,pT:0},0);G.ne[id]=1;return true}
function mareeFinie(id){const M=G.mz[id];return!VAGUES[id]||!!(M&&M.ph==='fin')}
// BUDGET DE TIRS (07/12) : les démons ordinaires puisent dans une réserve commune qui se remplit de FEU.r tirs par seconde
// (r0 dans la rue, +rz par salle de ZORD, +rw par vague) ; une salve ne part que si la réserve est positive, puis la creuse.
// Tant de démons tireurs qu'on veut, la pluie reste à ce débit : plus de seconde à +60 tirs. Une salve d'élite ou de mini-boss
// (annoncée : couronne, anneau rouge, nom) vide la réserve et la creuse de son coût : pendant le rideau, les petits se taisent.
// Tour 2 (07/12, juges) : une salve ne part que si la réserve couvre TOUTE la salve ; la plus grosse en attente est servie avant les petites
// (G.feuAtt, oubliée après 1,5 s) ; plafond de tirs DANGEREUX à l'écran qui monte de salle en salle (d0 + dz par salle) ; débit plus bas au début
// et qui monte salle par salle (rue 5-8 tirs/s … réserve 17-21) au lieu du plateau à 15/s dès la salle 2 ; la salle qu'on a quittée se tait.
const FEU={r0:6.5,rz:2.4,rw:1,cap:10,capz:1.5,d0:12,dz:4};
function feuMaj(dt){if(G.mode)return;const id=G.zone.id,zi=max(0,ZORD.indexOf(id)),M=G.mz[id],w=M?M.w:0;
 G.feuCap=FEU.cap+FEU.capz*zi;G.feu=min(G.feuCap,(G.feu||0)+(FEU.r0+FEU.rz*zi+FEU.rw*w)*dt);G.sdCap=FEU.d0+FEU.dz*zi;
 const h=G.h,c=G.cam;let sd=0;for(let j=0;j<nT;j++){if(bC[j]!==2&&(h.furT>0||bC[j]===h.omb))continue;if(bX[j]>c.x&&bX[j]<c.x+VW&&bY[j]>c.y&&bY[j]<c.y+VH)sd++}G.sdV=sd}
function feuIci(e){return e.zone===G.zone.id||zoneDe(e.x,e.y)===G.zone}
function feuAttend(n){if(n>(G.feuAtt||0)||G.t-(G.feuAttT||0)>1.5){G.feuAtt=n;G.feuAttT=G.t}}
function feuOk(e,n){if(G.mode||!e.mz||!VAGUES[e.zone])return true;   // le budget ne règle que les démons nés de la Marée (les placements de démonstration ?lieu= restent tels quels)
 if(!feuIci(e))return false;if(e.elite||e.mini)return true;
 if(G.mini&&!G.mini.mort&&G.mini.zone===e.zone)return false;   // tour 2 : pendant le duel avec un mini-boss, les petits se taisent (un temps fort, pas une mêlée)
 const f=G.feu||0,att=G.t-(G.feuAttT||0)<1.5?G.feuAtt||0:0,dg=e.ty===4?.5:DEM[e.ty].col!==G.h.omb?1:.15;
 if(f<n||(G.sdV||0)+n*dg>(G.sdCap||99)){feuAttend(n);return false}
 if(n<att&&f-n<att)return false;
 G.feu-=n;if(n>=att)G.feuAtt=0;G.sdV=(G.sdV||0)+n*dg;return true}
// salve d'élite ou de mini-boss : attend que la réserve soit pleine et l'écran pas trop chargé, puis la vide et la creuse de son coût
function feuElite(e,cout){if(G.mode||!e.mz||!VAGUES[e.zone])return true;if(!feuIci(e))return false;const k=G.feuCap||14;
 if((G.feu||0)<k||(G.sdV||0)>min(10,(G.sdCap||99)*.5)){feuAttend(k);return false}/* tour 3 : jamais de rideau sur un écran déjà chargé (plus de 10 tirs dangereux) */G.feuAtt=0;feuSalve(cout);return true}
function feuSalve(n){if(!G.mode)G.feu=min(0,G.feu||0)-n}
// mises à mort du joueur lui-même (sans celles de la démonstration « TU VOIS ? »)
function tuesJ(){return G.tues-(G.tuesA||0)}
function majVagues(dt){const h=G.h,id=G.zone.id,V=VAGUES[id];
 // tour 3 : le vestibule reste fermé tant que le joueur n'a pas éclaté 3 démons de sa main dans la rue
 if(id==='rue')G.dernRue={x:h.x,y:h.y};else if(id==='s1'&&!G.fait.s1&&!G.mz.s1&&tuesJ()<3&&G.dernRue&&!h.mort){h.x=G.dernRue.x-6;h.y=G.dernRue.y;G.zone=zoneDe(h.x,h.y);if(G.t-(G.noteDT||-99)>4){G.noteDT=G.t;note('LE VESTIBULE ATTEND : ÉCLATE 3 DÉMONS DANS LA RUE ('+tuesJ()+'/3)','#ffe46a')}return}feuMaj(dt);if(G.banQ&&G.t>=G.banQ.at){banniere(G.banQ.t,G.banQ.s,G.banQ.d);G.banQ=null}
 // rue déjà purifiée qu'on retraverse (40 s de marche à vide entre deux ailes du donjon) : quelques errants, 3 au plus, un toutes les 4 s
 if(id!=='rue')G.errN=0;   // tour 3 : 6 errants au plus par traversée (sinon ils retenaient le joueur dans la rue sans fin)
 if(id==='rue'&&G.fait.rue&&!G.fait.boss&&!h.mort&&(G.errN||0)<6&&(G.errT=(G.errT||0)-dt)<=0){G.errT=3;let n=0;for(const e of ENN)if(!e.mort&&e.zone==='rue')n++;if(n<4){G.errN=(G.errN||0)+1;const p=posMaree('rue',150);if(p){const e=nait(rnd()<.5?0:1,p[0],p[1],'rue',0);e.t=.45;e.erre=1;e.mz=1}}}
if(G.fileN&&G.fileN.length&&(G.fileT-=dt)<=0){const[ty,x,y,z]=G.fileN.shift();nait(ty,x*TU,y*TU,z,0);G.fileT=.35}if(!V||G.fait[id]||h.mort)return;
 if(!G.mz[id]){if(id==='rue'&&G.quete<1||id==='s4'&&!COFFRES[1].ouv)return;demarreMaree(id)}
 const M=G.mz[id];M.t+=dt;const viv=vivantsZone(id),nv=V.n.length;G.nbZone0=M.ph==='fin'?99:0;
 if(M.ph==='attente'){if(M.t>1.6){M.ph='monte';M.t=0;banniere('VAGUE '+(M.w+1)+' / '+nv,SOUSV[min(M.w,SOUSV.length-1)],1.8);son('vague')}}
 else if(M.ph==='monte'){const p=1-M.reste/M.n0,zi=max(0,ZORD.indexOf(id));
  // une naissance à la fois, à un débit qui monte en ligne droite du début à la fin de la vague
  // tant que le joueur n'a encore rien tué de la partie (débutant qui ne sait pas frapper) : un démon à la fois, un toutes les trois secondes
  // tour 2 : la protection monte en rampe sur les 5 premières mises à mort (1, 2, 3, 4, 5 démons à la fois) au lieu de sauter à la première
  const kj=tuesJ(),novice=kj<5,cap=novice?min(M.cap,1+kj):M.cap;
  // tour 2 : jamais plus de 10 vivants de plus que le creux des 10 dernières secondes (les juges voyaient +14 à +19 démons en 10 s)
  M.hT=(M.hT||0)+dt;if(!M.hs)M.hs=[];if(M.hT>=1){M.hT=0;M.hs.push(viv);if(M.hs.length>10)M.hs.shift()}let vb=viv;for(const v of M.hs)if(v<vb)vb=v;
  M.pT-=dt;if(M.pT<=0&&M.reste>0&&viv<cap&&viv<vb+10){let r=lerp(DEBIT.r0+DEBIT.dw*M.w*.5,min(DEBIT.max,DEBIT.r1+DEBIT.dw*M.w+DEBIT.dz*zi),p);if(viv<M.cap*.35)r=min(DEBIT.max,r*DEBIT.vite);
   r*=min(1,.5+M.t/8);   // tour 2 : chaque vague démarre à moitié du débit et l'atteint en 5-6 s (plus de +14 démons en 10 s)
   if(novice)r=min(r,(1+kj)/3);if(naitMaree(id,M)){M.reste--;M.pT=1/r}}
  // les tireurs d'élite un par un, répartis dans la vague, jamais deux en moins de DEBIT.eliteT secondes
  M.tT-=dt;if(M.tir>0&&M.tT<=0&&!novice&&p>=(M.tir0-M.tir+1)/(M.tir0+1)){let ne=0;for(const e of ENN)if(e.elite&&!e.mort&&e.zone===id)ne++;
   if(ne>=(id==='rue'?1:DEBIT.elites)){if(M.reste<=0)M.tir=0}else if(naitTireur(id)){M.tir--;M.tT=DEBIT.eliteT}else if(M.tT<-6)M.tir=0}   // celui qui n'a pas pu entrer avant la fin de la vague est abandonné : ils ne s'accumulent plus d'une vague à l'autre
  if(M.reste<=0&&M.tir<=0){M.ph='pic';M.t=0}}
 else if(M.ph==='pic'){
  // le mini-boss : un temps fort annoncé, quand la dernière vague s'est éclaircie (avant : en plein milieu des naissances)
  if(M.w===nv-1&&!M.mini&&ZMINI[id]!==undefined){if((viv<=max(3,M.cap*.35)||M.t>25)&&(naitMini(id)||M.t>30)){M.mini=1;M.t=0}}
  else if(viv<=max(2,M.cap*.2)||M.t>20){G.vagues++;if(M.w>=nv-1){M.ph='fin';M.t=0;note('DERNIERS DÉMONS : FINIS-LES !','#ff9a8a')}else{M.ph='calme';M.t=0;effaceTirs(h.x,h.y,700,false);note('ACCALMIE : RAMASSE LE SANG, ÇA REVIENT.','#ff9a8a')}/* tour 4 : l'accalmie efface les tirs restants (avant : « ACCALMIE » avec 20 balles à l'écran) */}}
 else if(M.ph==='fin'&&M.t>25){M.t=15;   // filet de sécurité : un démon coincé ou intouchable ne bloque jamais la salle
  for(const e of ENN){if(e.mort||e.zone!==id||e.ty>=8||!e.elite&&G.t-(e.tape||0)<8)continue;fumee(e.x,e.y,6,10,'#b48cff');chiffre(e.x,e.y-e.hc*2,'IL S\'ENFUIT PAR LES ÉGOUTS','#c8a8ff',1,1.4);if(e===G.mini)G.mini=null;e.mort='pluie'}}
 else if(M.ph==='calme'){if(M.t>4.5){G.note.vie=0;
ouvreVague(id,M,M.w+1);M.ph='monte';M.t=0;banniere('VAGUE '+(M.w+1)+' / '+nv,SOUSV[min(M.w,SOUSV.length-1)],1.8);son('vague')}}}
function posMaree(id,dmin,rg){rg=rg||7;const h=G.h,z=G.zone;for(let k=0;k<16;k++){let x,y;
  if(id==='rue'){const a=rnd()*TAU,d=rr(dmin,dmin+90);x=h.x+cos(a)*d;y=h.y+sin(a)*d*.55}else if(k<10){x=clamp(h.x+rr(-235,235),(z.x0+1)*TU,z.x1*TU);y=clamp(h.y+rr(-155,155),(z.y0+1)*TU,z.y1*TU)}   // d'abord à portée du héros : un démon né à l'autre bout d'une grande salle restait endormi (inactif au-delà de 250 × 170) et la vague s'empilait
  else{x=rr(z.x0+1,z.x1)*TU;y=rr(z.y0+1,z.y1)*TU}
  if(!libre(x,y,rg)||rg>7&&!libre(x,y-rg*1.6,rg)||propBloque(x,y,rg-1)||zoneDe(x,y)!==z||hyp(x-h.x,y-h.y)<dmin)continue;return[x,y]}return null}
function naitMaree(id,M){const p=posMaree(id,id==='rue'?140:80);if(!p)return null;const r=rnd(),don=id!=='rue';
 let ty=r<.6?0:r<.74?1:r<.84?2:r<.92&&M.w>=1?3:don&&M.w>=2&&r<.95?4:0;
 if(id==='rue'&&(M.w===0&&M.reste>M.n0*.5||ty===2&&M.w<2))ty=M.w?1:0;   // la rue apprend une chose par vague : 1 des tofus (frapper), puis quelques lampions ; 2 lampions et goulus (tirs clairs, charge) ; 3 les pébrocs (tirs sombres : basculer) et un tireur d'élite ; 4 tout, puis Gérard
 if(ty&&ty!==3){let n=0;for(const e of ENN)if(!e.mort&&e.zone===id&&!e.elite&&(e.ty===1||e.ty===2||e.ty===4))n++;if(n>=(id==='rue'?min(2,1+M.w):min(3,1+ZORD.indexOf(id))+M.w))ty=0}   // tireurs ordinaires vivants en même temps : 1 puis 2 dans la rue, 2 + vague au vestibule, 3 + vague ensuite
 const e=nait(ty,p[0],p[1],id,0);e.t=.45;e.mz=1;e.pv=e.pvM=rond(DEM[ty].pv*diffZ(id));return varianteMaree(e,id,M)}
// ---------- les tireurs d'élite : deux fois plus grands, ils posent des rideaux
function naitTireur(id){const p=posMaree(id,id==='rue'?150:96,12);if(!p)return null;const r=rnd(),ty=id==='rue'?1:r<.3?4:r<.62?1:2;   // tour 2 : dans la rue, seulement le lampion en chef (rideau à brèche) : la spirale de 42 tirs y faisait 45 tirs dangereux d'un coup
 const e=nait(ty,p[0],p[1],id,0);e.t=.8;e.mz=1;e.elite=1;e.gros=1;e.r*=2;e.hc*=2;e.pv=e.pvM=rond(DEM[ty].pv*6*diffZ(id)*forceH());e.ia=iaTireur;e.cd=1.6;e.n=0;e.peurFait=1;
 bulle(e,TIRNOM[ty]+' !',1.6,-e.hc-12);fumee(e.x,e.y,8,12,'#ff5a40');anneau(e.x,e.y-10,6,50,'#ff3020',.5);return e}
function iaTireur(e,dt,d,ux,uy,h){const ty=e.ty,M=G.mode?null:G.mz[e.zone],fin=!!(M&&M.ph==='fin'),finT=fin&&M.t>15;
 // tour 2 : tireur resté seul en fin de salle : cadence divisée par deux ; au-delà de 15 s il ne tire plus et s'approche à pas lents, sans mordre
 // (on peut l'achever) ; à 25 s le filet de sécurité le fait fuir par les égouts, même s'il vient d'être touché
 if(finT&&e.st==='marche'&&d>40)bouge(e,ux*26*dt,uy*26*dt,8);
 if(e.st==='marche'&&!finT){const k=d>170?1:d<110?-1:0;if(ty!==4&&sin(e.af*5)>0)bouge(e,(ux*k-uy*.4)*22*dt,(uy*k+ux*.4)*22*dt,8);if(e.cd<=0&&d<250&&G.t-(G.elT||-9)>2.4&&!finT&&feuElite(e,ty===2?42:ty===1?30:39)){G.elT=G.t;etat(e,'ant',.8);e.n++;anneau(e.x,e.y-e.hc,4,30,'#ff3020',.5)}}   // une salve d'élite à la fois : les rideaux se suivent au lieu de s'empiler
 else if(e.st==='ant'){if(e.t<=0){etat(e,'tir',ty===2?2.2:ty===1?2.3:2.5);e.acc=0;e.k2=0;e.ang=atan2(h.y-11-(e.y-e.hc),h.x-e.x)}}
 else if(e.st==='tir'){e.acc+=dt;const c=e.n&1,ox=e.x,oy=mur(e.x,e.y-e.hc+8)?e.y-10:e.y-e.hc;   // poussé contre un mur, il tire d'en bas : ses rideaux ne meurent plus dans la pierre
  // tour 3 : la densité d'un rideau monte en 2-3 s (un rideau, puis deux, puis trois ; une branche de spirale, puis deux, puis trois)
  if(ty===1){while(e.acc>.75&&e.k2<3){e.acc-=.75;rideau(ox,oy,e.ang,c^(e.k2&1));e.k2++}}
  else if(ty===2){while(e.acc>.14){e.acc-=.14;e.ang+=.3;e.k2+=.14;const na=min(3,1+flo(e.k2/.7));for(let a=0;a<na;a++)tir(ox,oy,e.ang+a*TAU/3,46,c)}}   // 2 s de spirale (14 × 3 tirs)
  else{while(e.acc>.8&&e.k2<3){e.acc-=.8;const tr=flo(rnd()*16);for(let i=0;i<16;i++){if(abs(i-tr)<2)continue;tir(ox,oy,i/16*TAU+e.k2*.13,42,c^(e.k2&1))}e.k2++;son('dong')}}   // 3 anneaux de 13 (avant 3 × 17)
  if(e.t<=0){e.st='marche';e.cd=fin?rr(5.2,6.8):rr(2.6,3.4)}}}
// un mur de tirs perpendiculaire à la visée, avec un trou de trois places
function rideau(x,y,ang,c){const px=-sin(ang),py=cos(ang),trou=flo(rnd()*9)-4;for(let i=-6;i<=6;i++){if(abs(i-trou)<=1)continue;tir(x+px*i*11,y+py*i*11,ang,50,c)}}

// ---------- LE SANG QUI PAIE : gouttes au sol (tableaux typés, 420 au plus), aimantées
const NSG=420,sgX=new Float32Array(NSG),sgY=new Float32Array(NSG),sgZ=new Float32Array(NSG),sgVX=new Float32Array(NSG),sgVY=new Float32Array(NSG),sgVZ=new Float32Array(NSG),sgV=new Float32Array(NSG),sgQ=new Float32Array(NSG);let nSG=0;
const SGVIE=8;
function goutteSang(x,y,n,q){for(let k=0;k<n;k++){if(nSG>=NSG)return;const i=nSG++,a=rv()*TAU,v=rvr(15,60);sgX[i]=x;sgY[i]=y;sgZ[i]=rvr(4,12);sgVX[i]=cos(a)*v;sgVY[i]=sin(a)*v*.7;sgVZ[i]=rvr(50,110);sgV[i]=SGVIE;sgQ[i]=q}}
function retireSG(i){nSG--;sgX[i]=sgX[nSG];sgY[i]=sgY[nSG];sgZ[i]=sgZ[nSG];sgVX[i]=sgVX[nSG];sgVY[i]=sgVY[nSG];sgVZ[i]=sgVZ[nSG];sgV[i]=sgV[nSG];sgQ[i]=sgQ[nSG]}
function sangMax(h){return 100}
function coutOmbre(h){return rond(10*(1-.4*CA('econome')))}
function coutEclipse(h){return CA('soleil')?35:50}
function aimantR(h){return G.aspire>0?900:30*(1+.5*CA('aimant')+.25*META.ach.aimant)}
function donneSang(h,q){q*=1+.4*CA('soif');h.sang=min(sangMax(h),h.sang+q);
 if(CA('transfu')&&h.sang>=sangMax(h)&&h.pv<pvMax(h)){h.sang-=40;h.pv++;chiffre(h.x,h.y-38,'TRANSFUSION : +1 CŒUR','#ff5a6a',1,1.2);son('niv')}}
function majSang(dt){const h=G.h,R=aimantR(h),R2=R*R;let gain=0;if(G.aspire>0)G.aspire-=dt;
 for(let i=nSG-1;i>=0;i--){sgV[i]-=dt;if(sgV[i]<=0){retireSG(i);continue}
  if(sgZ[i]>0||sgVZ[i]>0){sgX[i]+=sgVX[i]*dt;sgY[i]+=sgVY[i]*dt;sgZ[i]+=sgVZ[i]*dt;sgVZ[i]-=320*dt;if(sgZ[i]<=0){sgZ[i]=0;sgVZ[i]=0;sgVX[i]=sgVY[i]=0}
   if(solide(sgX[i],sgY[i])===1){sgX[i]-=sgVX[i]*dt*2;sgY[i]-=sgVY[i]*dt*2;sgVX[i]=sgVY[i]=0}}
  if(h.mort||SGVIE-sgV[i]<.3)continue;const dx=h.x-sgX[i],dy=h.y-5-sgY[i],d2=dx*dx+dy*dy;
  if(d2<R2){const d=Math.sqrt(d2)||1;if(d<8){gain+=sgQ[i];retireSG(i);continue}const v=((1-d/R)*240+80)*(G.aspire>0?2.5:1)*dt;sgX[i]+=dx/d*min(d,v);sgY[i]+=dy/d*min(d,v)}}
 if(gain>0){donneSang(h,gain);G.sangGain+=gain;son('goutte')}
 G.sangGainT-=dt;if(G.sangGainT<=0&&G.sangGain>=1){G.sangGainT=.45;chiffre(h.x+8,h.y-30,'+'+rond(G.sangGain*(1+.4*CA('soif'))),'#ff4a4a',1,.6);G.sangGain=0}}
let GOUT=null;
function cuitGouttes(){GOUT=[0,1].map(b=>{const c=mkCv(5,7),g=c.getContext('2d');g.fillStyle='#1a0008';g.fillRect(1,0,3,7);g.fillRect(0,2,5,4);
 g.fillStyle=b?'#ff3050':'#d81c2a';g.fillRect(2,1,1,1);g.fillRect(1,2,3,4);g.fillStyle=b?'#ff90a0':'#ff6a5a';g.fillRect(1,3,1,1);g.fillStyle='#ffe0d8';g.fillRect(1,2,1,1);return c})}
function dessineSang(g){dessineCoffresOr(g);dessineBonus(g);if(!nSG||PON())return;const t=G.t;for(let i=0;i<nSG;i++){if(sgV[i]<1.6&&((G.n>>2)&1))continue;const x=rond(sgX[i]-CX)-2,y=rond(sgY[i]-sgZ[i]-CY)-7-(sgZ[i]>0?0:rond(abs(sin(t*5+i))*1.5));if(x<-6||y<-8||x>VW+6||y>VH+6)continue;g.drawImage(GOUT[sgQ[i]>1.2?1:0],x,y)}}

// ---------- SÉRIE (combo)
const PALC=[[10,'ÉCHAUFFEMENT'],[25,'BOUCHER DE QUARTIER'],[50,'FURIE !'],[75,'MAMIE EST FIÈRE'],[100,'ÇA DEVIENT GÊNANT'],[150,'APPELEZ LA VOIRIE'],[200,'LÉGENDE DU CANIVEAU'],[300,'LES DÉMONS DÉMISSIONNENT'],[500,'ON VA MANQUER DE SEAUX']];
function comboMult(){return 1+min(3,flo(G.combo/10)*.25)}
function fmtMult(m){return(''+(rond(m*100)/100)).replace('.',',')}
function comboFen(){return 2.4*(1+.5*CA('tenace'))}
function ajouteCombo(){const h=G.h;G.combo++;G.comboT=comboFen();G.comboPop=1;if(G.combo>G.comboMax)G.comboMax=G.combo;
 for(const[n,t]of PALC)if(G.combo===n){G.comboTxt=t;G.comboTxtT=2.4;G.flash=max(G.flash,.3);son('niv');arret(.08);G.secousse=max(G.secousse,5);anneau(h.x,h.y-10,6,70,'#ffd24a',.4);pnjCommente()}
 if(G.combo%50===0)entreFurie(h);
 if(CA('karaoke')&&G.combo%25===0){bulle(h,pick(['♪ LA LA LAAA ♪','♪ MAMIE, MAMIIIE ♪','♪ JE SUIS UN DÉMON ♪']),1.4,-36);for(const e of ENN)if(e.actif&&!e.mort&&e.ty<8&&!e.elite&&hyp(e.x-h.x,e.y-h.y)<130){e.peurFait=0;effraie(e);e.pleure=1}}
 if(G.combo%5===0)son('combo')}
function casseCombo(h){if(G.combo<=0)return;if(CA('tenace')&&G.t-G.bouclierT>10){G.bouclierT=G.t;chiffre(h.x,h.y-42,'SÉRIE PROTÉGÉE','#a8fff0',1,1);return}
 if(G.combo>=5)chiffre(h.x,h.y-42,'SÉRIE CASSÉE ('+G.combo+')','#c0c0d0',1,1.3);G.combo=0;G.comboT=0}
function majCombo(dt){if(G.combo>0){G.comboT-=dt;if(G.comboT<=0){if(G.combo>=10)note('SÉRIE DE '+G.combo+' ! OR ET SANG ×'+fmtMult(comboMult()),'#ffd24a');G.combo=0}}if(G.comboTxtT>0)G.comboTxtT-=dt;G.comboPop*=.85}
function entreFurie(h){h.furT=6;h.inv=max(h.inv,.8);jouer(h,'furie',.66,0);anneau(h.x,h.y-10,6,90,'#ff8a2a',.5);G.flash=.5;G.secousse=5;chiffre(h.x,h.y-34,'FURIE !','#ffb02e',2,1.4);son('niv');
 for(const e of ENN)if(e.actif&&!e.mort&&e.ty<8&&!e.elite&&hyp(e.x-h.x,e.y-h.y)<130)effraie(e)}
// arrêt sur image : dans la foule, pas plus d'un tous les 0,18 s (sinon le jeu bégaie)
function arret(d){if(G.mode||d>=.08||G.t-G.arretT>.18){G.arretT=G.t;G.gel=max(G.gel,d)}}

// ---------- quand un démon meurt (crochet à la fin de tue)
const EXQ=[],KQ=[];   // explosions et morts par éclaboussure en attente (traitées au pas suivant : pas de récursion)
function tueMaree(e,arme){const h=G.h;ajouteCombo();
 if(e.var==='kami'&&!e.boum&&EXQ.length<48){e.boum=1;EXQ.push(e.x,e.y)}
 else if(e.var==='glouton'||e.var==='mammouth'){const tofu=e.var==='glouton';eclate(e,2);bulle(e,tofu?'IL AVAIT MANGÉ DES TOFUS !':'BÉBÉS !',1.2,-e.hc-10);
  for(let i=0;i<3;i++){const a=i/3*TAU+rv(),o=nait(0,e.x+cos(a)*10,e.y+sin(a)*6,e.zone,0);o.t=.3;o.pv=o.pvM=rond(DEM[0].pv*diffZ(e.zone)*.6);if(!tofu){o.var='eclair';habille(o,VARS.eclair)}if(!libre(o.x,o.y,4)){o.x=e.x;o.y=e.y}}}
 if(e.mini){G.mini=null;poseCoffreOr(e.x,e.y);banniere(e.nomV+' EST TOMBÉ !','IL A LAISSÉ UN COFFRE. FONCE.',2.4);G.flash=1;G.secousse=12;arret(.25);for(let k=0;k<3;k++)eclate(e,1.8);butin('bonus',e.x,e.y,flo(rnd()*BONUS.length));butin('coeur',e.x,e.y,0);G.minis++}   // 06/12 : un cœur aussi (le milieu de partie oppose plus qu'avant, on arrivait au boss à 2-3 cœurs)
 else if(e.elite&&rnd()<.3)butin('bonus',e.x,e.y,flo(rnd()*BONUS.length));
 goutteSang(e.x,e.y-2,e.mini?15:e.elite?8:e.ty===3||e.ty===4?3:rv()<.6?1:0,comboMult()*SANGK);
 if(CA('muramasa')&&arme==='katana')donneSang(h,1);
 if(e.elite){chiffre(e.x,e.y-e.hc*2-6,'TIREUR ÉCLATÉ !','#ff5a40',2,1.2);arret(.1);G.secousse=max(G.secousse,8);G.flash=max(G.flash,.3);eclate(e,1.4);G.elites++}
 const pt=CA('fleau')&&arme==='chaine'?1:CA('tetes')*.2;if(pt>0&&rv()<pt&&EXQ.length<48)EXQ.push(e.x,e.y);
 if(CA('eclab')){for(const o of ENN){if(o===e||o.mort||o.ty>=8||!o.actif)continue;const ax=o.x-e.x,ay=o.y-e.y;if(ax*ax+ay*ay>34*34)continue;
   o.pv-=4*CA('eclab')*(1+.1*h.niv);o.flash=.1;part('sang',o.x,o.y,o.hc,ax*2,ay*2,rvr(20,60),1,SGC[4],2,300);if(o.pv<=0&&!o.fq&&KQ.length<64){o.fq=1;KQ.push(o)}}}
 if(CA('confettis')){h.or++;for(let i=0;i<5;i++)part('conf',e.x,e.y,e.hc,rvr(-50,50),rvr(-40,40),rvr(40,90),1.2,['#f04a34','#ffd24a','#5af0ff','#c080ff'][i&3],2,160)}}
function boumTete(x,y){const h=G.h,dg=10+2*h.niv;for(const o of ENN){if(o.mort||!o.actif||o.ty>=8)continue;const ax=o.x-x,ay=o.y-y,d=hyp(ax,ay);if(d>36+o.r)continue;blesse(o,dg,'bombe',ax/(d||1),ay/(d||1))}
 sang(x,y,10,10,110,0,0);tache(x,y,6);anneau(x,y-8,4,40,'#ff4030',.3);eclair(x,y-8,70,'rouge',.8,.15);G.secousse=max(G.secousse,4);son('ploc');if(rv()<.3)chiffre(x,y-20,pick(['BOUM !','POP !','SPLOUTCH !']),'#ff7a6a',1,.7)}
function majFiles(){if(KQ.length){const L=KQ.splice(0,KQ.length);for(const o of L)if(!o.mort)tue(o,'etoiles',rv()-.5,rv()-.5)}
 if(EXQ.length){const L=EXQ.splice(0,EXQ.length);for(let i=0;i<L.length;i+=2)boumTete(L[i],L[i+1])}}
// ---------- chaque pas de la partie principale
function majRun(dt){const h=G.h;majSang(dt);majCombo(dt);majFiles();majVariantes(dt);majCoffresOr(dt);if(h.grosT>0)h.grosT-=dt;
 // débutant : des démons sont là et il ne frappe pas (pouce gauche seul) : on lui dit comment, tant qu'il n'a presque rien tué
 // débutant (tour 2) : un démon est près de lui depuis 6 s et il ne frappe pas : pouce droit animé (sans attendre d'être touché) ;
 // rien tué en 60 s de combat : le katana frappe une fois tout seul (« TU VOIS ? ») ; jusqu'à 3 fois, puis la partie suit son cours
 if(G.autoF>0&&G.tues>G.autoK){G.tuesA=(G.tuesA||0)+G.tues-G.autoK;G.autoF=0}   // ce que la démonstration a tué ne compte pas pour la rampe
 if(tuesJ()<5&&!h.mort){const tire=h.inp&&h.inp.tir,fr=TACTILE?'POUCE DROIT':'CLIC GAUCHE';if(tire||G.nbActifs<1)G.passif=0;else G.passif=(G.passif||0)+dt;
  G.presT=h.cible&&h.cibleD<120&&!tire?(G.presT||0)+dt:0;
  if(G.presT>6&&G.t-(G.aidePT||-99)>10&&G.t-(G.noteDT||-99)>20){G.aidePT=G.noteDT=G.t;G.aideP=3.5;note(TACTILE?'GLISSE LE POUCE DROIT VERS LUI : TU FRAPPES':'CLIC GAUCHE SUR LUI : TU FRAPPES','#ffe46a')}
  else if(G.passif>2.5&&G.t-(G.passifT||-99)>10&&G.t-(G.noteDT||-99)>20&&!(G.aideP>0)){G.passifT=G.noteDT=G.t;note(fr+' : VISE ET FRAPPE !','#ffe46a')}
  if(tuesJ()<3&&(G.tuesA||0)<3&&!tire&&(G.nbActifs>0||G.mz[G.zone.id]&&!G.fait[G.zone.id])&&(G.novT=(G.novT||0)+dt)>60){G.novT=0;G.autoF=4;G.autoK=G.tues;banniere('TU VOIS ?',fr+' = FRAPPER. ESSAIE !',2.6);if(!G.guideFait&&!AUTO&&TACTILE&&h.cible&&h.cibleD<160&&!G.boutique&&G.etat==='jeu'){G.guideFait=1;G.guide=8}/* tour 3 : la 1re fois, pause guidée (8 s au plus) : le pouce fantôme montre le geste, le jeu reprend dès qu'il le fait */
   if(!(h.cible&&h.cibleD<90)){let b=null,bd=1e9;for(const e of ENN){if(e.mort||e.elite||e.mini||e.zone!==G.zone.id)continue;const d=hyp(e.x-h.x,e.y-h.y);if(d<bd){bd=d;b=e}}   // le démon est coincé loin (débutant collé à un mur) : il vient à lui
    if(b)for(let k=0;k<12;k++){const a=k/12*TAU,x=h.x+cos(a)*44,y=h.y+sin(a)*30;if(libre(x,y,6)){fumee(b.x,b.y,4,8,'#b48cff');b.x=b.lx=x;b.y=b.ly=y;fumee(x,y,4,8,'#b48cff');break}}}}}
 if(G.aideP>0)G.aideP-=dt;if(G.autoF>0)G.autoF-=dt;
 // dans la foule, trois bulles au plus (sinon un mur de cris cache le combat) ; celles du héros d'abord
 {let nb=0;for(const b of BULLES){if(b.vie<=0||b.o===h)continue;if(++nb>1||b.o.x!==undefined&&abs(b.o.x-h.x)<36&&b.o.y<h.y+20&&b.o.y>h.y-50&&b.o.k==='dem')b.vie=0}}   // et jamais par-dessus le héros

 if(h.mort)return;
 // l'Ombre boit le sang ; à sec, elle te recrache en Jour
 if(h.omb&&h.furT<=0){h.sang-=dt*2*(1-.3*CA('econome'));if(h.sang<=0){h.sang=0;bascule(h,1);chiffre(h.x,h.y-36,'L\'OMBRE TE RECRACHE','#c8a8ff',1,1.2)}}
 if(CA('chaussette')){G.chausT-=dt;if(G.chausT<=0){G.chausT=6;let n=0;for(const e of ENN){if(e.mort||!e.actif||e.ty>=8||e.elite||hyp(e.x-h.x,e.y-h.y)>48)continue;etat(e,'vomi',1.3);if(!n++)bulle(e,pick(['ÇA SENT LA CHAUSSETTE !','BEUARK, MAMIE !','QUI A ENLEVÉ SES SANDALES ?']),1.2,-e.hc*2-6)}
   for(let i=0;i<10;i++)part('fum',h.x+rr(-10,10),h.y+rr(-4,4),rr(2,14),rr(-20,20),rr(-10,10),rr(5,20),1,'#9ac040',3,0)}}}

// ---------- CARTES DE NIVEAU
// t : arme | effet | drole | evo ; ic : icône (n < 100 : ICO, sinon ICC[n-100]) ; ok : condition d'une évolution
const ARMC={katana:1,chaine:0,sulf:3,etoiles:2};
const CARTES=[
 {id:'katana',t:'arme',ic:1,nom:'KATANA'},{id:'chaine',t:'arme',ic:0,nom:'CHAÎNE-FOUET'},{id:'sulf',t:'arme',ic:3,nom:'SULFATEUSE'},{id:'etoiles',t:'arme',ic:2,nom:'ÉTOILES'},
 {id:'bombe',t:'arme',ic:9,nom:'BOMBES ÉCLIPSE',max:3,d:'+2 BOMBES. UNE BOMBE NE COÛTE PAS DE SANG.'},
 {id:'tetes',t:'effet',ic:105,nom:'TÊTES EXPLOSIVES',max:3,d:'UNE MORT SUR CINQ FAIT BOUM. ÇA PEUT S\'ENCHAÎNER.'},
 {id:'aimant',t:'effet',ic:101,nom:'AIMANT À SANG',max:3,d:'LE SANG VIENT À TOI DE 50 % PLUS LOIN.'},
 {id:'soif',t:'effet',ic:100,nom:'SOIF',max:3,d:'CHAQUE GOUTTE DE SANG VAUT 40 % DE PLUS.'},
 {id:'frenesie',t:'effet',ic:102,nom:'FRÉNÉSIE',max:4,d:'TU FRAPPES ET TU TIRES 15 % PLUS VITE.'},
 {id:'critique',t:'effet',ic:103,nom:'ŒIL DU BOUCHER',max:3,d:'+8 % DE COUPS CRITIQUES, ET ILS FONT PLUS MAL.'},
 {id:'vitesse',t:'effet',ic:104,nom:'SANDALES DE COURSE',max:3,d:'TU COURS 10 % PLUS VITE.'},
 {id:'coeur',t:'effet',ic:6,nom:'BOL DE NOUILLES',max:4,d:'UN CŒUR DE PLUS, ET TOUS LES CŒURS REVIENNENT.'},
 {id:'econome',t:'effet',ic:106,nom:'OMBRE ÉCONOME',max:2,d:'PASSER EN OMBRE COÛTE 40 % DE MOINS, ET ELLE BOIT MOINS VITE.'},
 {id:'contre',t:'effet',ic:107,nom:'CONTRE-JOUR SAIGNANT',max:2,d:'BASCULER JUSTE AVANT L\'IMPACT EFFACE PLUS LARGE ET RAPPORTE 10 SANG.'},
 {id:'tenace',t:'effet',ic:108,nom:'SÉRIE TENACE',max:2,d:'LA SÉRIE DURE 50 % PLUS LONGTEMPS. UN COUP TOUTES LES 10 S NE LA CASSE PAS.'},
 {id:'eclab',t:'effet',ic:100,nom:'ÉCLABOUSSURES',max:3,d:'CHAQUE MORT ÉCLABOUSSE ET BLESSE SES VOISINS.'},
 {id:'transfu',t:'effet',ic:100,nom:'TRANSFUSION',max:1,d:'JAUGE DE SANG PLEINE : 40 SANG DEVIENNENT UN CŒUR.'},
 {id:'portee',t:'effet',ic:1,nom:'BRAS LONGS',max:2,d:'LA MÊLÉE PORTE 15 % PLUS LOIN.'},
 {id:'chaussette',t:'drole',ic:7,nom:'CHAUSSETTE DE MAMIE',max:1,d:'TOUTES LES 6 S, LES DÉMONS COLLÉS À TOI VOMISSENT. ILS NE FONT RIEN D\'AUTRE.'},
 {id:'confettis',t:'drole',ic:109,nom:'CANON À CONFETTIS',max:1,d:'CHAQUE MORT EST UNE FÊTE. +1 OR. C\'EST TOUT. C\'EST BEAU.'},
 {id:'parapluie',t:'drole',ic:110,nom:'PARAPLUIE DE MAMIE',max:2,d:'LA ROULADE EFFACE LES TIRS AUTOUR DE TOI.'},
 {id:'karaoke',t:'drole',ic:111,nom:'MICRO DE KARAOKÉ',max:1,d:'TOUS LES 25 DE SÉRIE TU CHANTES. LES DÉMONS PROCHES S\'ENFUIENT EN PLEURANT.'},
 {id:'muramasa',t:'evo',ic:1,nom:'MURAMASA',d:'KATANA ÉVOLUÉ : CHAQUE COUP TRANCHE LES TIRS, PLUS LARGE. CHAQUE MORT BOIT 1 SANG.',ok:h=>(h.armes.katana||0)>=3&&CA('soif'),req:'KATANA NIV 3 + SOIF'},
 {id:'fleau',t:'evo',ic:0,nom:'FLÉAU À TÊTES',d:'CHAÎNE ÉVOLUÉE : TOUTE MORT À LA CHAÎNE FAIT EXPLOSER LA TÊTE.',ok:h=>(h.armes.chaine||0)>=3&&CA('tetes'),req:'CHAÎNE NIV 3 + TÊTES EXPLOSIVES'},
 {id:'broyeuse',t:'evo',ic:3,nom:'BROYEUSE',d:'SULFATEUSE ÉVOLUÉE : PLUS DE CHAUFFE, LES BALLES TRAVERSENT DEUX DÉMONS.',ok:h=>(h.armes.sulf||0)>=3&&CA('frenesie'),req:'SULFATEUSE NIV 3 + FRÉNÉSIE'},
 {id:'pluieEt',t:'evo',ic:2,nom:'PLUIE D\'ÉTOILES',d:'ÉTOILES ÉVOLUÉES : CINQ À LA FOIS, ET ELLES TRAVERSENT.',ok:h=>(h.armes.etoiles||0)>=3&&CA('critique'),req:'ÉTOILES NIV 3 + ŒIL DU BOUCHER'},
 {id:'soleil',t:'evo',ic:107,nom:'SOLEIL NOIR',d:'L\'ÉCLIPSE COÛTE 35 SANG, FRAPPE PLUS FORT ET ASPIRE TOUT LE SANG DE LA SALLE.',ok:h=>CA('bombe')>=1&&CA('econome'),req:'BOMBES + OMBRE ÉCONOME'}];
const CARTEC={arme:'#ff9a5a',effet:'#5aa8ff',drole:'#6ad46a',evo:'#ffd24a'},CARTET={arme:'ARME',effet:'POUVOIR',drole:'BIZARRE',evo:'ÉVOLUTION !'};
let OUV=[],OUVT=0;
function nivCarte(h,c){if(c.t==='arme'&&c.id!=='bombe')return h.armes[c.id]===undefined?-1:h.armes[c.id];return CA(c.id)}
function dispoCarte(h,c){if(c.t==='evo')return!CA(c.id)&&c.ok(h);const n=nivCarte(h,c);return c.t==='arme'&&c.id!=='bombe'?n<5:n<c.max}
function descCarte(h,c){if(c.t!=='arme'||c.id==='bombe')return c.d;const n=nivCarte(h,c),A=ARMES[c.id];return n<0?'NOUVELLE ARME. '+A.desc:'+18 % DE DÉGÂTS'+(n+1===3?'. NIVEAU 3 : PEUT ÉVOLUER.':'.')}
function tireCartes(){const h=G.h,n=3+(META.ach.carte?1:0),L=CARTES.filter(c=>dispoCarte(h,c)),out=[];
 const evo=L.filter(c=>c.t==='evo');if(evo.length)out.push(evo[flo(rnd()*evo.length)]);
 const poids=c=>c.t==='evo'?0:c.t==='arme'?(c.id===h.melee||c.id===h.dist?1.6:1.1):c.t==='drole'?.6:1;
 while(out.length<n){let s=0;for(const c of L)if(!out.includes(c))s+=poids(c);if(s<=0)break;let r=rnd()*s,ch=null;for(const c of L){if(out.includes(c))continue;r-=poids(c);if(r<=0){ch=c;break}}if(!ch)break;out.push(ch)}
 return out}
function ouvreCartes(){OUV=tireCartes();OUVT=performance.now();G.etat='cartes';son('carte')}
function choisitCarte(i){const h=G.h,c=OUV[i];if(!c||G.etat!=='cartes'||performance.now()-OUVT<(AUTO||ESSAI?0:420))return;
 if(c.t==='arme'&&c.id!=='bombe'){const k=c.id;h.armes[k]=h.armes[k]===undefined?1:h.armes[k]+1;if(ARMES[k].melee)h.melee=k;else h.dist=k}
 else{h.cartes[c.id]=(h.cartes[c.id]||0)+1;if(c.id==='bombe')h.bombes+=2;else if(c.id==='coeur'){h.st.vitalite++;h.pv=pvMax(h)}}
 G.cartes.push(c.id);h.pts--;son('carte');G.flash=.35;anneau(h.x,h.y-10,6,70,CARTEC[c.t],.5);chiffre(h.x,h.y-40,c.nom+(c.t==='evo'?' !!':' !'),CARTEC[c.t],c.t==='evo'?2:1,1.4);
 if(c.t==='evo'){G.secousse=8;eclair(h.x,h.y-10,160,'or',1,.6);banniere(c.nom,'ÉVOLUTION !',2.2)}
 if(h.pts>0){OUV=tireCartes();OUVT=performance.now()}else{G.etat='jeu';h.inv=max(h.inv,1.2);G.cartesTitre=''}sauver()}
function robotCarte(){const h=G.h;if(!OUV.length)return;let b=0,bs=-1;OUV.forEach((c,i)=>{const s=c.t==='evo'?9:c.id==='coeur'&&h.pv<pvMax(h)?6:c.t==='arme'&&(c.id===h.melee||c.id===h.dist)?5:c.id==='soif'||c.id==='tetes'?4:c.t==='arme'&&c.id!=='bombe'?3.5:c.t==='effet'?3:1;if(s>bs){bs=s;b=i}});choisitCarte(b)}
function icoCarte(c){return c.ic>=100?ICC[c.ic-100]:ICO[c.ic]}
const ICC=[];
function mkIcoC(i){const S=new Spr(14,14),P=PAL;
 const arc=(cx,cy,r,a0,a1,w,R)=>{for(let a=a0;a<=a1+.01;a+=.15)S.ball(cx+cos(a)*r,cy+sin(a)*r,w,w,R,{b:.2})};
 if(i===0){S.ball(7,9,3.8,3.8,P.sang,{b:.3});S.seg(7,2.5,7,7,1.3,P.sang,{b:.3});S.raw(5,8,P.sang.s[4])}                       // goutte
 else if(i===1){arc(7,6,4.2,0,PI,1.3,P.rouge);S.rect(1,1,3,5,P.rouge.s[3],P.rouge.o);S.rect(10,1,3,5,P.rouge.s[3],P.rouge.o);S.rect(1,1,3,2,P.gris.s[4],P.gris.o);S.rect(10,1,3,2,P.gris.s[4],P.gris.o)} // aimant
 else if(i===2){S.seg(9,1,5,7,1.1,P.or,{b:.3});S.seg(5,7,9,7,1.1,P.or,{b:.3});S.seg(9,7,5,13,1.1,P.or,{b:.3})}               // éclair
 else if(i===3){S.ball(7,7,5.5,3.6,P.os,{b:.3});S.ball(7,7,2.4,2.4,P.rouge,{b:.1});S.ball(7,7,1,1,P.nuit)}                   // œil
 else if(i===4){S.ball(7,8,3,5.5,P.bois,{b:.2});S.seg(4,6,10,6,.7,P.rouge);S.seg(7,6,7,9,.6,P.rouge)}                       // sandale
 else if(i===5){S.ball(7,7,4.5,4.2,P.os,{b:.2});S.rect(5,10,5,2,P.os.s[3],P.os.o);S.raw(5,7,NOIR);S.raw(6,7,NOIR);S.raw(8,7,NOIR);S.raw(9,7,NOIR);S.raw(7,9,NOIR);S.seg(10,3,12,1,.6,P.paille);S.raw(12,0,P.feu.s[4])} // crâne-bombe
 else if(i===6){S.ball(7,7,5,5,P.violet,{b:.2,clip:(x,y)=>hyp(x+.5-9.5,y+.5-5)>4.2})}                                     // croissant
 else if(i===7){S.ball(7,7,3.4,3.4,P.or,{b:.3});for(let k=0;k<8;k++){const a=k*PI/4;S.seg(7+cos(a)*4.6,7+sin(a)*4.6,7+cos(a)*6.2,7+sin(a)*6.2,.6,P.or)}} // soleil
 else if(i===8){S.ball(7,5.5,5,3.8,P.acier,{b:.25});S.ball(7,8.5,3.2,4,P.acier,{b:.25});S.seg(7,3,7,11,.6,P.cyan)}          // bouclier
 else if(i===9){for(let k=0;k<11;k++){const R=[P.rouge,P.or,P.cyan,P.violet][k&3];S.rect(1+flo(hash(k,1)*11),1+flo(hash(k,2)*11),2,1+(k&1),R.s[3],R.o)}} // confettis
 else if(i===10){S.ball(7,6,6,4.5,P.kim1,{clip:(x,y)=>y<6,b:.2});S.seg(7,5,7,12,.5,P.bois);S.seg(7,12,5,12,.5,P.bois)}         // parapluie
 else if(i===11){S.ball(7,4.5,2.8,2.8,P.gris,{b:.35});S.seg(7,7,7,12,1,P.nuit);S.seg(5,12,9,12,.6,P.nuit)}                   // micro
 else{S.ball(7,8,3.6,3.6,P.cyan,{b:.3});S.seg(7,8,5,2,1.5,P.cyan,{b:.3});S.raw(6,8,NOIR);S.raw(8,8,NOIR)}                    // âme
 return S.fin(7,7)}
function initMaree(){for(let i=0;i<13;i++)ICC.push(mkIcoC(i));cuitGouttes();chargeMeta()}

// ---------- ÂMES ET AUTEL (progression permanente, à part de la partie en cours)
const CLE_META='kage-meta-1';
const META={ames:0,total:0,parties:0,best:{tues:0,serie:0,niv:0,temps:0},ach:{coeur:0,sang:0,aimant:0,lame:0,carte:0},son:1};
function chargeMeta(){if(ESSAI)return;try{const d=JSON.parse(localStorage.getItem(CLE_META)||'null');if(d&&d.ach){META.ames=d.ames|0;META.total=d.total|0;META.parties=d.parties|0;META.son=d.son===0?0:1;Object.assign(META.best,d.best||{});Object.assign(META.ach,d.ach)}}catch(_){}}
function sauveMeta(){if(ESSAI)return;try{localStorage.setItem(CLE_META,JSON.stringify(META))}catch(_){}}
const AUTEL=[{id:'coeur',nom:'CŒUR DE PLUS',d:'+1 CŒUR AU DÉPART',prix:[40,110],ic:6},{id:'sang',nom:'SANG DE DÉPART',d:'+20 SANG AU DÉPART',prix:[25,55,100],ic:100},
 {id:'aimant',nom:'AIMANT DES ANCÊTRES',d:'LE SANG VIENT DE 25 % PLUS LOIN',prix:[30,80],ic:101},{id:'lame',nom:'LAME AFFÛTÉE',d:'+10 % DE DÉGÂTS, TOUTES ARMES',prix:[35,80,150],ic:1},
 {id:'carte',nom:'QUATRIÈME CARTE',d:'CHOISIS PARMI QUATRE CARTES',prix:[160],ic:112}];
const JIN_AMES=300;
function prixAutel(a){const n=META.ach[a.id]||0;return n<a.prix.length?a.prix[n]:0}
function acheteAutel(i){const a=AUTEL[i],p=prixAutel(a);if(!a||!p){return}if(META.ames<p){son('refus');return}META.ames-=p;META.ach[a.id]++;son('carte');sauveMeta()}
function appliqueMeta(h){h.st.vitalite+=META.ach.coeur;h.pv=pvMax(h);h.sang=30+20*META.ach.sang}
function finRun(gagne){if(G.mode||G.runFin)return;G.runFin=1;const h=G.h,zones=ZORD.filter(z=>G.fait[z]).length,B=META.best;
 const a=flo(G.tues/8+h.niv*2+G.comboMax/6+zones*6+(gagne?60:0)),rec={tues:G.tues>B.tues&&B.tues>0,serie:G.comboMax>B.serie&&B.serie>0,niv:h.niv>B.niv&&B.niv>0};
 B.tues=max(B.tues,G.tues);B.serie=max(B.serie,G.comboMax);B.niv=max(B.niv,h.niv);B.temps=max(B.temps,flo(G.temps));
 const avant=META.ames,tot0=META.total;META.ames+=a;META.total+=a;META.parties++;
 const neuf=AUTEL.filter(x=>{const p=prixAutel(x);return p&&p<=META.ames&&p>avant}).map(x=>x.nom);
 G.bilan={ames:a,rec,neuf,jin:tot0<JIN_AMES&&META.total>=JIN_AMES,zones};
 if(ESSAI){(window.__runs=window.__runs||[]).push((gagne?'GAGNÉ':'MORT')+' '+flo(G.temps)+'s tues='+G.tues+' nv='+h.niv+' salles='+zones+' serie='+G.comboMax);window.__info=window.__runs.join(' ; ')}sauveMeta();effacerSauvegarde()}
function relance(){nouvellePartie();G.etat='jeu';centreCamera();son('dong')}
function salleGagnee(id){const h=G.h;banniere('SALLE PURIFIÉE !',pick(['LE MÉNAGE, C\'EST TOI QUI LE FAIS ?','MAMIE SERAIT FIÈRE. UN PEU.','IL RESTE DES MORCEAUX PARTOUT.']),2.4);
 for(let i=0;i<14;i++)goutteSang(h.x+rr(-50,50),h.y+rr(-30,30),1,2);gagneXp(10);G.flash=.4;son('niv');if(h.jeuT<=0&&!h.mort)jouer(h,'victoire2',1.1,0);anneau(h.x,h.y-10,6,110,'#ffd24a',.6)}

// ---------- ATH de la partie principale (appelé par interface_, 16)
function hudSang(g,h){const x=25,y=13,w=70,sm=sangMax(h),co=coutOmbre(h),ce=coutEclipse(h),fw=rond((w-2)*clamp(h.sang/sm,0,1));
 g.fillStyle=h.omb&&(G.n&16)?'#a02040':'#5a1020';g.fillRect(x,y,w,8);g.fillStyle='#14060c';g.fillRect(x+1,y+1,w-2,6);
 g.fillStyle='#8f0f1a';g.fillRect(x+1,y+1,fw,6);g.fillStyle='#e83a30';g.fillRect(x+1,y+1,fw,2);
 // repères : le prix de l'Ombre (violet) et celui de l'Éclipse (or)
 g.fillStyle=h.sang>=co?'#d0b0ff':'#4a3a70';g.fillRect(x+1+rond((w-2)*co/sm),y-1,1,10);g.fillStyle=h.sang>=ce?'#ffd24a':'#5a4a20';g.fillRect(x+1+rond((w-2)*ce/sm),y-1,1,10);
 drawT(g,'SANG '+flo(h.sang),x+w/2,y+1,'#ffe8e0',{al:'c'});
 if(h.furT>0){g.fillStyle=(G.n&4)?'#ffe46a':'#ff8a2a';g.fillRect(x,y+9,rond(w*min(1,h.furT/6)),2);drawT(g,'FURIE !',x+9,y+12,(G.n&4)?'#ffe46a':'#ff8a2a')}
 }   // en Ombre, la barre qui baisse suffit (le texte clignotant est retiré)
function hudVague(g,obj){const id=G.zone.id,M=G.mz[id],V=VAGUES[id];if(!M||!V||G.fait[id]||G.dame)return;const nv=V.n.length;let t;
 if(M.ph==='attente')t='';else if(M.ph==='calme')t='ACCALMIE '+Math.ceil(max(0,4.5-M.t));else if(M.ph==='fin')t='DERNIERS : '+G.nbZone;else t='VAGUE '+(M.w+1)+'/'+nv+' - '+G.nbZone;
 const yv=obj?12:3;let bas=yv;if(t){drawT(g,t,W/2,yv,M.ph==='calme'?'#a8fff0':'#ff9a8a',{al:'c'});if(t[0]==='V')TXV=true}
 const mi=G.mini;if(mi&&!mi.mort){const bw=110,bx=rond(W/2-bw/2);drawT(g,mi.nomV,W/2,yv+16,'#ffd24a',{al:'c',s:.8});g.fillStyle='#0c0a14';g.fillRect(bx-1,yv+24,bw+2,4);g.fillStyle=(mi.flash>0)?'#ffffff':'#ffb02e';g.fillRect(bx,yv+25,rond(bw*max(0,mi.pv)/mi.pvM),2);bas=yv+18}   // mini-boss : nom et barre en petit, collés en haut (29/11)
 for(let i=0;i<nv;i++){const x=rond(W/2-nv*4+i*8);
g.fillStyle='#1a0810';g.fillRect(x,yv+9,7,3);g.fillStyle=i<M.w||M.ph==='fin'?'#e83a30':i===M.w?'#ff7a6a':'#3a2030';g.fillRect(x+1,yv+10,5,1)}return bas+14}
function hudCombo(g){const c=G.combo;if(c<2&&G.comboTxtT<=0)return;const x=W-6,col=c>=100?'#40d0e0':c>=50?'#ff8a2a':c>=25?'#ffd24a':'#ffe8a0',s=1.5,p=G.comboPop>.4?1:0;   // série plus petite (29/11 : 2 → 1,5)
 if(c>=5){drawT(g,''+c,x,40-p,col,{al:'r',s});const y=40+7*s+2,mu=comboMult();if(mu>1)drawT(g,'×'+fmtMult(mu),x,y,'#d8ccaa',{al:'r'});
  g.fillStyle='#1a1424';g.fillRect(x-30,y+(mu>1?9:0),30,2);g.fillStyle=col;g.fillRect(x-30,y+(mu>1?9:0),rond(30*clamp(G.comboT/comboFen(),0,1)),2)}   // série allégée (29/11) : le chiffre dès 5, ×N seulement s'il multiplie
 if(G.comboTxtT>0){g.globalAlpha=min(1,G.comboTxtT*1.5);drawT(g,G.comboTxt,x,72,col,{al:'r',s:.85});g.globalAlpha=1}}
// la main : armes et cartes prises, en petites icônes
function mainIcones(g,x,y,w){const h=G.h,L=[[ICO[ARMES[h.melee].ico],h.armes[h.melee]],[ICO[ARMES[h.dist].ico],h.armes[h.dist]]];
 for(const k in h.cartes){const c=CARTES.find(q=>q.id===k);if(c)L.push([icoCarte(c),h.cartes[k],c.t==='evo'])}
 const per=max(1,flo(w/17));L.forEach((q,i)=>{const px=x+(i%per)*17,py=y+flo(i/per)*17;cadre(g,px-1,py-1,16,16,q[2]?'#ffd24a':'#3c3c5c','rgba(8,6,18,.7)');g.drawImage(q[0].c,px,py);if(q[1]>1)drawT(g,''+q[1],px+15,py+9,'#ffffff',{al:'r'})})}
function panneauCartes(g){const h=G.h,n=OUV.length;voile(g,.78);if(!n)return;const ap=ESSAI?1:clamp((performance.now()-OUVT)/260,0,1),e=1-(1-ap)*(1-ap);
 drawT(g,G.cartesTitre||'NIVEAU '+h.niv+' !',W/2,4,'#ffd24a',{al:'c',s:2});drawT(g,(h.pts>1?'ENCORE '+h.pts+' CARTES. ':'')+'CHOISIS UNE CARTE : TOUCHE-LA (OU 1 2 3)',W/2,21,'#d8ccaa',{al:'c'});
 const gap=6,cw=min(124,flo((W-16-gap*(n-1))/n)),ch=min(136,H-58),x0=rond(W/2-(cw*n+gap*(n-1))/2),y0=32;
 OUV.forEach((c,i)=>{const x=x0+i*(cw+gap),y=y0+rond((1-e)*(H-y0+10)*(1+i*.3)),col=CARTEC[c.t],ev=c.t==='evo';
  cadre(g,x,y,cw,ch,col,ev?'rgba(52,34,8,.97)':'rgba(22,14,34,.97)');if(ev){cadre(g,x+2,y+2,cw-4,ch-4,(G.n&8)?'#fff3a8':'#a07820','rgba(0,0,0,0)')}
  g.fillStyle=col;g.fillRect(x+1,y+1,cw-2,10);drawT(g,CARTET[c.t],x+cw/2,y+2,'#16122a',{al:'c',ol:''});
  const ic=icoCarte(c);if(ev){g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(LS.or,rond(x+cw/2-24),y+8,48,40);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
  g.drawImage(ic.c,rond(x+cw/2-ic.c.width),y+14,ic.c.width*2,ic.c.height*2);
  const L=wrap(c.nom,cw-8).slice(0,2);L.forEach((l,j)=>drawT(g,l,x+cw/2,y+45+j*9,'#ffe8a0',{al:'c'}));
  const nv=nivCarte(h,c),yl=y+45+L.length*9+1;
  drawT(g,ev?'COMBINAISON !':nv<0||nv===0&&c.t!=='arme'?'NOUVEAU':'NIV '+nv+' > '+(nv+1),x+cw/2,yl,ev?'#ffd24a':nv<0||nv===0&&c.t!=='arme'?'#6ad46a':'#8fd6ff',{al:'c',ol:''});
  wrap(descCarte(h,c),cw-10).slice(0,6).forEach((l,j)=>drawT(g,l,x+cw/2,yl+11+j*9,'#cfc4a8',{al:'c',ol:''}));
  drawT(g,''+(i+1),x+4,y+ch-10,col,{ol:''});zui(x,y,cw,ch,()=>choisitCarte(i))});
 drawT(g,'TA MAIN',8,H-13,'#8a7fb0',{ol:''});mainIcones(g,48,H-17,W-56)}
function panneauPause(g){const h=G.h;voile(g,.82);drawT(g,'PAUSE',W/2,6,'#ffe8a0',{al:'c',s:3});
 const bx=max(8,rond(W/2-190)),by=38;bouton(g,bx,by,140,22,'REPRENDRE','#ffd24a',()=>{G.etat='jeu'});bouton(g,bx,by+30,140,18,'RECOMMENCER','#ff7a6a',()=>relance());
 bouton(g,bx,by+56,140,18,'SON : '+(META.son?'OUI':'NON'),'#a8fff0',()=>{META.son=META.son?0:1;sauveMeta()});bouton(g,bx,by+82,140,18,'ÉCRAN-TITRE','#9c9cac',()=>{sauver(1);G.etat='titre'});if(PEINT&&!BRON)bouton(g,bx,by+108,140,18,'HÉROS : '+(PHERO==='A'?'KAGÉ':'LE RÔNIN'),'#c8b0ff',()=>changeHeros());
 const x=bx+160,m=flo(G.temps/60),s=flo(G.temps%60);drawT(g,'TA MAIN',x,by,'#d8ccaa');mainIcones(g,x,by+10,W-x-8);
 [['NIVEAU',h.niv],['DÉMONS ÉCLATÉS',G.tues],['SÉRIE MAX',G.comboMax],['SALLES PURIFIÉES',ZORD.filter(z=>G.fait[z]).length+' / '+ZORD.length],['TEMPS',m+':'+(s<10?'0':'')+s],['ÂMES EN RÉSERVE',META.ames]].forEach((r,i)=>{const y=by+50+i*10;drawT(g,r[0],x,y,'#9c9cac');drawT(g,''+r[1],W-10,y,'#ffe8a0',{al:'r'})})}
function autelPanel(g){voile(g,.88);drawT(g,'AUTEL DES ÂMES',W/2,4,'#a8fff0',{al:'c',s:2});drawT(g,META.ames+' ÂMES À DÉPENSER. CE QUE TU ACHÈTES RESTE POUR TOUJOURS.',W/2,22,'#5af0ff',{al:'c'});
 const x0=8,w=min(262,W-150);AUTEL.forEach((a,i)=>{const y=34+i*25,n=META.ach[a.id]||0,p=prixAutel(a),ok=p&&META.ames>=p,ic=icoCarte(a);cadre(g,x0,y,w,22,p?(ok?'#5af0ff':'#3c3c5c'):'#ffd24a','rgba(10,14,26,.95)');g.drawImage(ic.c,x0+3,y+4);
  drawT(g,a.nom,x0+20,y+3,'#ffe8a0',{ol:''});drawT(g,a.d,x0+20,y+12,'#9c9cac',{ol:''});for(let j=0;j<a.prix.length;j++){g.fillStyle=j<n?'#5af0ff':'#2a2a3c';g.fillRect(x0+w-52+j*7,y+4,5,4)}
  drawT(g,p?p+' ÂMES':'AU MAX',x0+w-4,y+12,p?(ok?'#5af0ff':'#6a6a8c'):'#ffd24a',{al:'r',ol:''});zui(x0,y,w,22,()=>acheteAutel(i))});
 const jx=x0+w+8,jw=W-jx-8,s=heroSpr('attente',0,2,1,0,0),jk=min(1,META.total/JIN_AMES);cadre(g,jx,34,jw,122,'#b48cff','rgba(20,10,34,.95)');drawT(g,'JIN',jx+jw/2,38,'#c8a8ff',{al:'c',s:2});
 g.globalAlpha=.35+.25*jk;g.drawImage(variant(s,'e'),rond(jx+jw/2-s.ox),56);g.globalAlpha=1;g.fillStyle='#ff3020';if(jk>=1||(G.n&32)){g.fillRect(rond(jx+jw/2-3),56+rond(s.oy*.25),2,1);g.fillRect(rond(jx+jw/2+2),56+rond(s.oy*.25),2,1)}
 const ty=min(56+s.c.height+2,104);wrap(jk>=1?'LE GRAND FRÈRE DE HARU EST RÉVEILLÉ. JOUABLE DANS LA PROCHAINE VERSION.':'LE GRAND FRÈRE DE HARU. IL SE RÉVEILLE À '+JIN_AMES+' ÂMES GAGNÉES.',jw-8).slice(0,4).forEach((l,j)=>drawT(g,l,jx+jw/2,ty+j*9,'#d8ccaa',{al:'c',ol:''}));
 g.fillStyle='#1a1424';g.fillRect(jx+6,148,jw-12,3);g.fillStyle='#b48cff';g.fillRect(jx+6,148,rond((jw-12)*jk),3);
 bouton(g,rond(W/2-50),H-22,100,16,'RETOUR','#9c9cac',()=>{G.etat='titre'})}

// ====================================================================
// VARIÉTÉ (demande de Tony : « pas assez de sprites, pas assez de choses fun »)
// 5 démons de base + 7 variantes à la silhouette différente (taille, teinte,
// accessoire, façon de bouger) + 3 mini-boss nommés = 15 sortes d'ennemis.
// Tout est dessiné à partir des sprites existants (cuits une fois, en cache).
// ====================================================================
const VITE={};
function iaVite(k){return VITE[k]||(VITE[k]=function(e,dt,d,ux,uy,h){const x0=e.x,y0=e.y;IA[e.ty](e,dt,d,ux,uy,h);if(k!==1)bouge(e,(e.x-x0)*(k-1),(e.y-y0)*(k-1),e.r*.6)})}
function iaKami(e,dt,d,ux,uy,h){
 if(e.st==='marche'){bouge(e,ux*78*dt,uy*78*dt,4);if((G.n&3)===0)part('etin',e.x,e.y,e.hc*2+2,rr(-10,10),rr(-10,10),rr(10,30),.3,'#ffb02e',1,0);if(d<20){etat(e,'ant',.55);bulle(e,pick(['TIC TAC !','POUR LA DAME !','ADIEU MAMAN !','JE REVIENS PAS !']),.8,-24)}}
 else if(e.st==='ant'){e.flash=(G.n&2)?.1:0;if(e.t<=0)kamiBoum(e)}}
function kamiBoum(e){if(e.mort||e.boum)return;e.boum=1;const h=G.h;if(hyp(h.x-e.x,h.y-e.y)<26)heroTouche(h,h.x-e.x,h.y-e.y);
 for(const o of ENN){if(o===e||o.mort||!o.actif||o.ty>=8)continue;const ax=o.x-e.x,ay=o.y-e.y,d=hyp(ax,ay);if(d<42)blesse(o,30,'bombe',ax/(d||1),ay/(d||1))}
 anneau(e.x,e.y-6,4,50,'#ffb02e',.35);eclair(e.x,e.y-6,110,'feu',1,.25);G.secousse=max(G.secousse,7);son('bombe');e.pv=0;tue(e,'bombe',0,1)}
function iaRampant(e,dt,d,ux,uy,h){const k=max(0,sin(e.af*6));bouge(e,ux*58*k*dt,uy*58*k*dt,5);if((G.n&7)===0)tache(e.x,e.y,1.6);if(d<e.r+5&&e.cd<=0){heroTouche(h,ux,uy);e.cd=1}}
function iaRoi(e,dt,d,ux,uy,h){
 if(e.st==='marche'){bouge(e,ux*18*dt,uy*18*dt,8);if(e.cd<=0&&d<230){etat(e,'ant',.75);e.tx=h.x;e.ty2=h.y;bulle(e,pick(['À GENOUX !','JE SUIS TON ROI !','GÉRARD ÉCRASE !']),.9,-e.hc-14)}}
 else if(e.st==='ant'){if(e.t<=0){etat(e,'tir',.55);const dx=e.tx-e.x,dy=e.ty2-e.y,dd=hyp(dx,dy)||1,v=min(dd/.55,280);e.vx=dx/dd*v;e.vy=dy/dd*v}}
 else if(e.st==='tir'){bouge(e,e.vx*dt,e.vy*dt,10);if(d<17)heroTouche(h,ux,uy);/* tour 2 : 22 → 17 px, son bond s’esquive d’un pas */if(e.t<=0){e.st='marche';e.cd=2.2;e.n++;feuSalve(20);tirAnneau(e.x,e.y-12,20,50,e.n&1,rnd());G.secousse=max(G.secousse,7);fumee(e.x,e.y,4,12,'#d8ccaa');anneau(e.x,e.y-4,6,60,'#ffd24a',.4);son('bombe')}}}
// b : démon de base ; sc : taille ; pv, xp ; ia ; tint : teinte (variant) ; deco : accessoire dessiné
const VARS={
 eclair:{b:0,nom:'TOFU-ÉCLAIR',sc:1,sil:'eclair',r:5,hc:8,pv:.5,xp:2,vite:2.1},
 kami:{b:0,nom:'TOFU KAMIKAZE',sc:1,sil:'kami',r:6,hc:8,pv:.6,xp:3,ia:'kami'},
 mammouth:{b:0,nom:'TOFU-MAMMOUTH',sc:1,sil:'mammouth',gros:1,r:16,hc:14,pv:5,xp:10,vite:.6},
 volant:{b:1,nom:'LAMPION VOLANT',sc:1,sil:'volant',r:7,hc:12,pv:.7,xp:3,vite:2.2,vol:1},
 bouclier:{b:2,nom:'PÉBROC À BOUCLIER',sc:1.1,pv:1.6,xp:6,deco:'bouclier'},
 rampant:{b:3,nom:'GOULU RAMPANT',sc:1,sil:'rampant',r:9,hc:6,pv:.35,xp:4,ia:'rampant'},
 glouton:{b:3,nom:'GOULU GLOUTON',sc:1,sil:'glouton',gros:1,r:15,hc:20,pv:2.4,xp:16,vite:.7}};
const VLIST=Object.keys(VARS);
const MINIS=[{b:0,nom:'GÉRARD, ROI DES TOFUS',sc:1,sil:'roi',r:15,hc:22,pv:40,ia:'roi'},{b:2,nom:'MADAME PARAPLUIE',sc:2.3,pv:14,ia:'tireur'},{b:4,nom:'LA CLOCHE DU DIMANCHE',sc:2.1,pv:5,ia:'tireur'}];   // 06/12 : 45 → 40, 22 → 14 et 12 → 5, ils arrivent maintenant seuls, après la vague (plus de foule pour les explosions en chaîne)
const ZMINI={rue:0,s2:1,s4:2};
const IAV={kami:iaKami,rampant:iaRampant,roi:iaRoi,tireur:iaTireur};
function habille(e,V){e.sc=V.sc;if(V.sc!==1){e.gros=1;e.r=max(4,rond(e.r*V.sc));e.hc=rond(e.hc*V.sc)}e.pv=e.pvM=rond(e.pv*V.pv);e.xp=V.xp;
 if(V.sil){e.sil=V.sil;e.r=V.r;e.hc=V.hc;if(V.gros)e.gros=1}e.ia=V.ia?IAV[V.ia]:V.vite?iaVite(V.vite):null;e.tint=V.tint||'';e.deco=V.deco||'';e.vol=V.vol||0;e.rampe=V.rampe||0;e.nomV=V.nom;if(V.deco==='bouclier')e.sa=0;return e}
function varianteMaree(e,id,M){const zi=max(0,ZORD.indexOf(id)),p=.12+.07*M.w+.04*zi;if(rnd()>p)return e;
 const L=VLIST.filter(k=>VARS[k].b===e.ty&&(k!=='mammouth'&&k!=='glouton'||M.w>=1)&&(k!=='kami'||zi>=1||M.w>=2));if(!L.length)return e;
 const k=L[flo(rnd()*L.length)];e.var=k;habille(e,VARS[k]);if(G.vus[k]!==1){G.vus[k]=1;bulle(e,VARS[k].nom+' !',1.4,-e.hc*2-8)}return e}
function naitMini(id){const k=ZMINI[id],D=MINIS[k],p=posMaree(id,id==='rue'?150:96,16);if(!p)return null;if(G.h.pv<=1)butin('coeur',G.h.x+rr(-24,24),G.h.y+rr(-14,14),0);   // tour 2 : on n'aborde pas un mini-boss avec un seul cœur (le robot mourait sous Gérard à 1 PV)
 const e=nait(D.b,p[0],p[1],id,0);e.t=1.2;e.pv=rond(DEM[D.b].pv*diffZ(id));
 habille(e,{sc:D.sc,pv:D.pv,xp:40,ia:D.ia,nom:D.nom,tint:'',deco:D.sil?'':'couronne',sil:D.sil,r:D.r,hc:D.hc,gros:1});e.mini=1;e.mz=1;e.peurFait=1;e.cd=2;e.n=0;G.mini=e;
 banniere(D.nom,'MINI-BOSS. IL A UNE COURONNE, DONC IL A RAISON.',2.6);G.secousse=7;fumee(e.x,e.y,10,16,'#ffd24a');anneau(e.x,e.y-10,8,80,'#ffd24a',.6);son('vague');return e}
// le bouclier tourne lentement vers le héros : de face il encaisse, il faut le contourner (roulade)
function bouclier(e,d,arme,dx,dy){if(e.deco!=='bouclier'||arme==='bombe')return d;const a=atan2(-dy,-dx);if(abs(angDiff(e.sa,a))>1.05)return d;
 if(G.n-(e.tonk||0)>20){e.tonk=G.n;chiffre(e.x,e.y-e.hc*2-4,'TONK !','#c0c8d8',1,.5);etincelles(e.x+cos(e.sa)*8,e.y-e.hc,8,5,'#ffffff',70);son('med')}return d*.12}
function majVariantes(dt){const h=G.h;for(const e of ENN){if(e.mort||!e.actif)continue;if(e.deco==='bouclier'){const a=atan2(h.y-e.y,h.x-e.x);e.sa+=clamp(angDiff(e.sa,a),-1.1*dt,1.1*dt)}}}
// accessoires et teintes, dessinés juste après le sprite (dans la même échelle que lui)
function decoDemon(g,o,s,m){const x=rond(o.x-CX),top=rond(o.y-CY-s.oy),t=G.t;
 if(o.tint){g.globalAlpha=.42;img(g,s,o.x,o.y-(o.vol?volH(o):0),m,o.tint);g.globalAlpha=1}
 if(o.deco==='couronne'||o.elite){const y=top-5,c=o.elite?'#ff5040':'#ffd24a';g.fillStyle='#3a2008';g.fillRect(x-5,y,11,5);g.fillStyle=c;g.fillRect(x-4,y+1,9,3);g.fillRect(x-4,y-1,1,2);g.fillRect(x,y-2,1,3);g.fillRect(x+4,y-1,1,2);g.fillStyle=(G.n&8)?'#ffffff':'#5af0ff';g.fillRect(x,y+2,1,1)}
 else if(o.deco==='meche'){g.fillStyle='#3a2a14';g.fillRect(x,top-4,1,4);g.fillStyle=(G.n&2)?'#ffe46a':'#ff5a1c';g.fillRect(x-1+((G.n>>1)&1),top-6,2,2)}
 else if(o.deco==='ailes'){const f=(flo(t*14+o.x)&1),y=rond(o.y-CY-o.hc*1.2-volH(o));g.fillStyle='#2a1020';for(const sd of[-1,1]){g.fillRect(x+sd*5-(sd<0?4:0),y-(f?3:0),5,2);g.fillRect(x+sd*8-(sd<0?2:0),y-(f?5:1),3,2)}}
 else if(o.deco==='bouclier'){const bx=rond(o.x+cos(o.sa)*7-CX),by=rond(o.y-o.hc*.9+sin(o.sa)*3-CY);g.fillStyle='#1a1424';g.fillRect(bx-3,by-6,7,12);g.fillStyle='#8a6424';g.fillRect(bx-2,by-5,5,10);g.fillStyle='#d0d0dc';g.fillRect(bx-2,by-5,5,1);g.fillRect(bx,by-4,1,8)}}
function volH(o){return 7+rond(sin(G.t*5+o.x)*3)}

// ---------- décor qu'on casse : tonneaux, caisses, pots (rue et donjon) ; ils lâchent or, sang, bonus
const CASSABLE={tonneau:1,caisse:1,pot0:1,pot1:1};let CASS=[];
function ajouteDecor(){   // appelé juste après construire() : les versions Jour et Ombre se font ensuite comme pour le reste du mobilier
 for(const[n,x,y,r]of[['pot0',360,31.4,4],['tonneau',780,31.3,6],['caisse',860,23.5,6],['pot1',990,31.4,4],['tonneau',236,31.4,6],['pot0',150,23.2,4],['caisse',640,31.5,6],
  ['pot1',72*TU,21*TU,4],['pot0',85.5*TU,21*TU,4],['tonneau',72.5*TU,27*TU,6],['caisse',85.5*TU,27*TU,6],['pot0',73*TU,7.5*TU,4],['pot1',84*TU,7.5*TU,4],['tonneau',73*TU,14*TU,6],
  ['pot0',70.8*TU,41*TU,4],['caisse',86.5*TU,41*TU,6],['pot1',75*TU,44.5*TU,4],['pot0',92*TU,37.5*TU,4],['tonneau',99.5*TU,44*TU,6]])
  meuble(n,x,y<100?y*TU:y,r)
 CASS=props.filter(p=>CASSABLE[p.nom]);for(const p of CASS)p.r0=p.r}
function remetDecor(){for(const p of CASS){p.casse=0;p.r=p.r0}}
function casse(p){const h=G.h;p.casse=1;p.r=0;const eo=ev(p.x,p.y);
 for(let i=0;i<14;i++)part('conf',p.x+rr(-5,5),p.y,rr(2,12),rr(-60,60),rr(-40,40),rr(40,110),rr(.6,1.2),eo?SGC[3]:['#7c5230','#a07040','#c49a5c'][i%3],2,260);
 fumee(p.x,p.y,4,5,'#a09070');for(let i=0;i<8;i++){solx.fillStyle=eo?SGC[2]:'#5a3828';solx.fillRect(rond(p.x+rr(-8,8)),rond(p.y+rr(-3,4)),2,1)}
 if(eo){sang(p.x,p.y,8,10,90,0,0);chiffre(p.x,p.y-18,'IL SAIGNAIT AUSSI','#ff7a6a',1,.8)}else if(rnd()<.4)chiffre(p.x,p.y-16,pick(['CRAC !','MON TONNEAU !','PAS LES POTS !','SCRONCH !']),'#ffe8a0',1,.7);
 G.secousse=max(G.secousse,3);son('ploc');G.casses++;
 const r=rnd();goutteSang(p.x,p.y-4,2+flo(rnd()*3),1);for(let i=0;i<2+flo(rnd()*3);i++)butin('med',p.x+rr(-4,4),p.y+rr(-3,3),0);
 if(r<.16)butin('bonus',p.x,p.y,flo(rnd()*BONUS.length));else if(r<.22)butin('coeur',p.x,p.y,0)}
function frappeDecor(x,y,a,pm,arc){for(const p of CASS){if(p.casse)continue;const dx=p.x-x,dy=p.y-6-y,d=hyp(dx,dy);if(d>pm+6)continue;if(d>12&&abs(angDiff(a,atan2(dy,dx)))>arc/2)continue;casse(p)}}
function tirDecor(x,y){for(const p of CASS){if(p.casse)continue;if(abs(p.x-x)<7&&abs(p.y-6-y)<10){casse(p);return true}}return false}

// ---------- bonus temporaires (drôles) : ils tombent des caisses, des élites, des mini-boss
const BONUS=[{nom:'AIMANT GÉANT',d:'TOUT LE SANG ARRIVE',ic:101,f:h=>{G.aspire=4}},{nom:'FRÉNÉSIE',d:'',ic:102,f:h=>entreFurie(h)},
 {nom:'GROSSE TÊTE',d:'+50 % DE DÉGÂTS. LES CHEVILLES AUSSI.',ic:105,f:h=>{h.grosT=10}},{nom:'BOUDIN DE MAMIE',d:'+1 CŒUR, +30 SANG',ic:6,f:h=>{h.pv=min(pvMax(h),h.pv+1);donneSang(h,30)}}];
function prendBonus(h,v){const B=BONUS[v];B.f(h);banniere(B.nom+' !',B.d,1.6);G.flash=max(G.flash,.3);son('carte');anneau(h.x,h.y-10,6,60,'#5af0ff',.4);jouer(h,'ramasse',.3,.1)}
// ---------- coffre d'or des mini-boss : le jackpot (pièces, feu d'artifice, une carte offerte)
const GCOF=reserve(3,()=>({x:0,y:0,vie:0,ouv:0,t:0}));
function poseCoffreOr(x,y){const c=GCOF.find(q=>q.vie<=0)||GCOF[0];c.x=x;c.y=y;c.vie=999;c.ouv=0;c.t=0;anneau(x,y-6,6,60,'#ffd24a',.5)}
function majCoffresOr(dt){const h=G.h;for(const c of GCOF){if(c.vie<=0)continue;c.t+=dt;if(c.ouv){c.vie-=dt;continue}
  if(!h.mort&&c.t>.8&&hyp(h.x-c.x,h.y-c.y)<16){c.ouv=1;c.vie=6;G.flash=1;G.secousse=9;arret(.12);son('niv');for(let i=0;i<5;i++)fusee(c.x+rvr(-20,20),c.y,20,rvr(-70,70),rvr(-50,50));
   for(let i=0;i<24;i++)butin('med',c.x+rr(-6,6),c.y+rr(-4,4),0);goutteSang(c.x,c.y-6,12,2);if(rnd()<.6)butin('bonus',c.x,c.y,flo(rnd()*BONUS.length));
   eclair(c.x,c.y-10,200,'or',1,.8);anneau(c.x,c.y-10,8,120,'#ffd24a',.7);banniere('COFFRE D\'OR !','UNE CARTE EN CADEAU. ET DE L\'OR. BEAUCOUP.',2.4);h.pts++;G.cartesTitre='COFFRE D\'OR !';G.niveauT=.6}}}
function dessineCoffresOr(g){for(const c of GCOF){if(c.vie<=0)continue;const x=rond(c.x-CX),y=rond(c.y-CY),b=c.ouv?0:rond(abs(sin(c.t*4))*3);if(x<-40||x>VW+40||y<-40||y>VH+40)continue;
  g.globalCompositeOperation='lighter';g.globalAlpha=(c.ouv?min(1,c.vie/3):1)*(.5+.25*sin(c.t*6));g.drawImage(LS.or,x-30,y-40,60,50);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const s=DEC[c.ouv?'coffreO':'coffre'];g.drawImage(s.c,x-s.ox*2,y-s.oy*2-b,s.c.width*2,s.c.height*2);if(!c.ouv&&(G.n&16))drawT(g,'OUVRE-MOI',x,y-s.oy*2-14-b,'#ffd24a',{al:'c'})}}
// bonus au sol : dessinés après la lumière, ils brillent même dans l'Ombre
function dessineBonus(g){for(const b of BUTINS){if(b.vie<=0||b.k!=='bonus')continue;const x=rond(b.x-CX),y=rond(b.y-b.z-CY-4+sin(b.af*4)*2);if(x<-20||x>VW+20||y<-20||y>VH+20)continue;if(b.vie<3&&(G.n&4))continue;
  g.globalCompositeOperation='lighter';g.globalAlpha=.6+.3*sin(b.af*8);g.drawImage(LS.or,x-14,y-14,28,28);g.globalAlpha=1;g.globalCompositeOperation='source-over';const B=BONUS[b.v],ic=B.ic>=100?ICC[B.ic-100]:ICO[B.ic];g.drawImage(ic.c,x-7,y-7)}}
// les habitants commentent la boucherie
const COMM=['BRAVO PETIT !','MON DIEU, LE TROTTOIR...','QUELQU\'UN APPELLE LA VOIRIE ?','C\'EST LE PETIT-FILS DE TSURU !','J\'AI RIEN VU. RIEN.','ENCORE ! ENCORE !','MES NOUILLES ONT DU SANG DEDANS.'];
function pnjCommente(){const h=G.h;if(h.omb)return;for(const p of PNJ){if(hyp(p.x-h.x,p.y-h.y)<240&&rnd()<.6){bulle(p,pick(COMM),2,-38);return}}}
