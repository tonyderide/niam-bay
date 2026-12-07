// ====================================================================
// KAGÉ — 09 TIRS ET ARMES
// Tirs ennemis : tableaux typés, jusqu'à 800, sans objet créé. Couleur 0 clair
// (perle dorée), 1 sombre (graine violette), 2 rouge (touche toujours).
// Armes du héros : deux de mêlée, deux à distance ; une ligne dans ARMES suffit
// pour en déclarer une nouvelle, plus sa façon de frapper dans frappe().
// ====================================================================
const NTMAX=800,bX=new Float32Array(NTMAX),bY=new Float32Array(NTMAX),bVX=new Float32Array(NTMAX),bVY=new Float32Array(NTMAX),bW=new Float32Array(NTMAX),bAc=new Float32Array(NTMAX),bVie=new Float32Array(NTMAX),
 bC=new Uint8Array(NTMAX),bF=new Uint8Array(NTMAX);let nT=0;
// 07/12 (tour 2) : qui a tiré chaque balle (bS), le démon en train d'agir (TIREUR), la balle qui touche (COUPB) : l'écran de mort dit ce qui a tué ; TIRCAP plafonne les balles vivantes (la Dame, par phase)
const bS=new Array(NTMAX).fill(null);let TIREUR=null,COUPB=-1,TIRCAP=0;
function tir(x,y,ang,v,c,w,ac){if(nT>=NTMAX||TIRCAP&&nT>=TIRCAP)return;const i=nT++;bS[i]=TIREUR;bX[i]=x;bY[i]=y;bVX[i]=cos(ang)*v;bVY[i]=sin(ang)*v;bC[i]=c;bF[i]=0;bW[i]=w||0;bAc[i]=ac||0;bVie[i]=10}
function tirAnneau(x,y,n,v,c,a0,w){for(let i=0;i<n;i++)tir(x,y,a0+i/n*TAU,v,c,w)}
function tirEventail(x,y,ang,n,ec,v,c){for(let i=0;i<n;i++)tir(x,y,ang+(n>1?(i/(n-1)-.5)*ec:0),v,c)}
function retireTir(i){nT--;bX[i]=bX[nT];bY[i]=bY[nT];bVX[i]=bVX[nT];bVY[i]=bVY[nT];bC[i]=bC[nT];bF[i]=bF[nT];bW[i]=bW[nT];bAc[i]=bAc[nT];bVie[i]=bVie[nT];bS[i]=bS[nT];bS[nT]=null}
function effaceTirs(x,y,r,med){let n=0;for(let i=nT-1;i>=0;i--){const dx=bX[i]-x,dy=bY[i]-y;if(dx*dx+dy*dy<r*r){if(med&&(n&3)===0)butin('med',bX[i],bY[i]+8,0);part('etin',bX[i],bY[i]+8,8,0,0,30,.3,bC[i]?'#c080ff':'#ffd24a',1,0);retireTir(i);n++}}return n}
function majTirs(dt){const h=G.h,hx_=h.x,hy_=h.y-11,cm=G.cam;
 for(let i=nT-1;i>=0;i--){if(i>=nT)continue;
  if(bW[i]){const a=bW[i]*dt,c=cos(a),s=sin(a),vx=bVX[i];bVX[i]=vx*c-bVY[i]*s;bVY[i]=vx*s+bVY[i]*c}
  if(bAc[i]){const k=1+bAc[i]*dt;bVX[i]*=k;bVY[i]*=k}
  bX[i]+=bVX[i]*dt;bY[i]+=bVY[i]*dt;bVie[i]-=dt;
  if(bVie[i]<=0||mur(bX[i],bY[i]+8)||bX[i]<cm.x-90||bX[i]>cm.x+VW+90||bY[i]<cm.y-90||bY[i]>cm.y+VH+90){retireTir(i);continue}
  if(h.mort)continue;const dx=bX[i]-hx_,dy=bY[i]-hy_,d2=dx*dx+dy*dy;if(d2>400)continue;
  const c=bC[i],meme=c!==2&&(h.furT>0||c===h.omb);
  if(meme){if(d2<70&&!(bF[i]&1)){bF[i]|=1;gagneFurie(h,1);part('etin',bX[i],bY[i]+10,10,rr(-20,20),rr(-20,20),40,.25,c?'#c080ff':'#ffd24a',1,0)}}
  else if(d2<9){COUPB=i;const n0=nT,tq=heroTouche(h,bVX[i],bVY[i]);COUPB=-1;if(tq&&nT===n0)retireTir(i)}   // tour 4 : heroTouche efface déjà les balles proches (celle-ci comprise) ; la retirer une 2e fois faisait passer nT à −1
  else if(d2<150&&!(bF[i]&2)&&h.inv<=0&&h.roulT<=0){bF[i]|=2;frole(h,bX[i],bY[i])}}}

const ARMES={
 chaine:{nom:'CHAÎNE-FOUET',desc:"L'ANTIVOL DU VÉLO. BALAIE LARGE, FAIT VOLER.",melee:1,ico:0,deg:6,cad:.44,portee:56,arc:2.5,mort:'vole'},
 katana:{nom:'KATANA DE GRAND-PÈRE',desc:'TROIS COUPS. LE TROISIÈME TRANCHE MÊME LES TIRS.',melee:1,ico:1,deg:8,cad:.25,portee:38,arc:1.9,mort:'tranche'},
 etoiles:{nom:'ÉTOILES DE LANCER',desc:'TROIS EN ÉVENTAIL. LES DÉMONS SE DÉGONFLENT.',ico:2,deg:2.4,cad:.3,mort:'ballon'},
 sulf:{nom:'SULFATEUSE',desc:'TRÈS LOURDE. TRÈS BRUYANTE. TRÈS BIEN.',ico:3,deg:1.25,cad:.075,mort:'crible'}};
function stat(h,k){let v=h.st[k];for(const i of h.butin)if(BUTIN[i].st===k)v+=BUTIN[i].v;return v}
function degats(h,arme){const A=ARMES[arme];return A.deg*(1+.18*(h.armes[arme]||0))*(1+.1*stat(h,A.melee?'force':'adresse'))*(G&&!G.mode?(1+.1*META.ach.lame)*(G.h&&G.h.grosT>0?1.5:1):1)}
// projectiles du héros
const HT=reserve(110,()=>({x:0,y:0,vx:0,vy:0,vie:0,k:0,deg:0,arme:'',perc:0,dj:null}));let hI=0;
function tirHeros(h,arme,ang,v,k){const s=HT[hI=(hI+1)%HT.length];s.x=h.x+cos(ang)*8;s.y=h.y-12+sin(ang)*5;s.vx=cos(ang)*v;s.vy=sin(ang)*v;s.vie=k?.7:.85;s.k=k;s.deg=degats(h,arme);s.arme=arme;s.perc=G.mode?0:arme==='sulf'&&CA('broyeuse')?2:arme==='etoiles'&&CA('pluieEt')?1:0;s.dj=null}
function majTirsHeros(dt){const h=G.h;for(const s of HT){if(s.vie<=0)continue;s.vie-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(mur(s.x,s.y+8)){s.vie=0;etincelles(s.x,s.y+8,8,3,'#ffe46a',50);continue}
  if(!G.mode&&tirDecor(s.x,s.y)){s.vie=0;continue}

  if(!INTER.on&&abs(s.x-INTER.x)<7&&abs(s.y-(INTER.y-12))<10){s.vie=0;etincelles(s.x,s.y,8,4,'#ffffff',60);if(G.t-INTER.tg>1.5){INTER.tg=G.t;bulle(INTER,'TING ! (IL SE TIRE À LA MAIN, SUR L\'ÎLOT)',1.6,-34)}continue}
  for(const e of ENN){if(e.mort||!e.actif||e===s.dj)continue;const dx=s.x-e.x,dy=s.y-(e.y-e.hc),r=e.r+3;if(e.gros?abs(dx)<r&&s.y>e.y-e.hc*1.9&&s.y<e.y+3:dx*dx+dy*dy<r*r){   // les grands : une colonne des pieds à la tête
const d=hyp(s.vx,s.vy);blesse(e,s.deg,s.arme,s.vx/d,s.vy/d);if(s.perc>0){s.perc--;s.dj=e}else s.vie=0;break}}}}
// ---------- frappe de mêlée : tout ce qui est dans l'arc devant le héros
function frappe(h,arme,mult){const A=ARMES[arme],x=h.x,y=h.y-8,a=h.sw.a,pm=A.portee*(1+.15*CA('portee')),arc=A.arc*(arme==='katana'&&CA('muramasa')?1.35:1);let n=0;
 for(const e of ENN){if(e.mort||!e.actif)continue;const dx=e.x-x,dy=e.y-e.hc-y,d=hyp(dx,dy);if(d>pm+e.r)continue;if(d>12&&abs(angDiff(a,atan2(dy,dx)))>arc/2)continue;
  blesse(e,degats(h,arme)*mult,arme,dx/(d||1),dy/(d||1));n++}
 if(!G.mode)frappeDecor(x,y,a,pm,arc);
 if(arme==='katana'&&(mult>1.5||CA('muramasa'))){const k=effaceTirs(x+cos(a)*20,y+sin(a)*16,30,true);if(k)chiffre(x,y-22,'TRANCHÉ ×'+k,'#8fd6ff',1,.8)}
 if(n){arret(arme==='katana'?.05:.035);G.secousse=max(G.secousse,arme==='chaine'?2.5:2);eclair(x+cos(a)*24,y+sin(a)*18,50,'blanc',.6,.1)}
 return n}
// ---------- le héros attaque tant que le pouce droit est posé
function attaque(h,dt){const cib=h.cible,M=ARMES[h.melee];
 let melee=cib&&h.cibleD<M.portee*(1+.15*CA('portee'))*.92+cib.r;
 if(G.mode)melee=armeEssai(h,melee);
 if(AUTO&&ARMEF){const F=ARMEF==='sulfateuse'?'sulf':ARMEF;if(F==='etoiles'||F==='sulf'){melee=false;h.dist=F}else if(F==='katana'||F==='chaine'){if(!melee)return;h.melee=F}else if(F==='bombe')return}
 if(melee){h.chauf=0;h.sulfT=0;if(h.atkCd>0)return;
  if(h.melee==='chaine'){h.sens=-h.sens;h.sw.t=0;h.sw.d=.36;h.sw.a=h.aim;h.sw.sens=h.sens;h.sw.arme='chaine';h.sw.fait=0;h.sw.mult=1;h.nch=(h.nch||0)+1;h.atkAn=h.nch%4===0?'moulinet':h.sens>0?'fouet':'fouetRetour';h.atkT=.375;h.atkCd=M.cad;son('fouet')}
  else{if(h.comboT<=0)h.combo=0;const c=h.combo;h.sw.t=0;h.sw.d=c===2?.34:.22;h.sw.a=h.aim;h.sw.sens=c===1?-1:1;h.sw.arme='katana';h.sw.fait=0;h.sw.mult=c===2?2.4:1;h.sw.c=c;
   h.atkAn='katana'+(c+1);h.atkT=c===2?.375:.25;h.atkCd=c===2?.5:M.cad;h.combo=(c+1)%3;h.comboT=.7;if(c===2){h.elan=.16;h.ex=cos(h.aim);h.ey=sin(h.aim)}son('lame')}
  return}
 if(h.dist==='sulf'){h.chauf=CA('broyeuse')?1:min(1,h.chauf+dt*2.8);h.sulfT=.12;h.atkAn=h.chauf<1?'sulfChauffe':'sulfateuse';h.atkT=.1;
  if(h.chauf>=1&&h.atkCd<=0){const a=h.aim+rr(-.075,.075);tirHeros(h,'sulf',a,340,1);h.atkCd=ARMES.sulf.cad/(1+.03*stat(h,'adresse'));h.recul=1;
   const px=-sin(h.aim),py=cos(h.aim);part('douille',h.x+px*4,h.y,12,px*rr(30,60)-cos(h.aim)*20,py*rr(20,40)-sin(h.aim)*14,rr(50,90),7,'#ffd24a',1,420);
   eclair(h.x+cos(h.aim)*16,h.y-10+sin(h.aim)*10,44,'feu',.8,.06);G.secousse=max(G.secousse,1.1);son('tir')}}
 else if(h.atkCd<=0){const ne=CA('pluieEt')?2:1;for(let i=-ne;i<=ne;i++)tirHeros
(h,'etoiles',h.aim+i*.17,235,0);h.net=(h.net||0)+1;h.atkAn=h.vite&&h.mv?'lancerCourse':(h.net&1)?'etoiles':'eventail';h.atkT=.25;h.atkCd=ARMES.etoiles.cad/(1+.04*stat(h,'adresse'));son('tir')}}
