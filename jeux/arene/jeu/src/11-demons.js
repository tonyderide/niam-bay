// ====================================================================
// KAGÉ — 11 DÉMONS : cinq espèces, leurs motifs de tirs, leur trouille, leurs
// glissades, leurs quatre façons de mourir (une par arme), et la Dame aux mille
// lanternes en trois phases. Ajouter une espèce : une ligne dans DEM, un dessin
// dans 04, une fonction dans IA.
// ====================================================================
const DEM=[
 {nom:'TOFU MAUDIT',col:0,pv:8,r:6,hc:7,v:48,xp:2,pal:'tofu'},
 {nom:'LAMPION',col:0,pv:20,r:7,hc:11,v:28,xp:3,pal:'lamp'},
 {nom:'PÉBROC',col:1,pv:30,r:7,hc:14,v:30,xp:4,pal:'pebroc'},
 {nom:'GOULU',col:1,pv:110,r:12,hc:15,v:24,xp:10,pal:'goulu'},
 {nom:'CLOCHE',col:0,pv:90,r:9,hc:14,v:7,xp:9,pal:'bronze'}];
const CRIS=['AAAH !','MAMAN !','PAS LE VISAGE !','JE DÉMISSIONNE !',"J'AI UNE FAMILLE !","C'ÉTAIT LUI !",'ON PEUT DISCUTER ?','JE SUIS STAGIAIRE !'];
const ADIEUX=['AÏE.','OH NON.','PAS ENCORE !','MON BEAU CORPS...','DITES À MA MÈRE...','COUIC.','BON.'];
const ENN=[];
function nait(ty,x,y,zone,os){const D=DEM[ty];const e={k:'dem',ty,x,y,vx:0,vy:0,pv:D.pv,pvM:D.pv,col:D.col,r:D.r,hc:D.hc,st:'nait',t:.5+rnd()*.3,T:.5,af:rnd()*3,face:1,zone,os:os|0,vu:0,actif:false,flash:0,cd:rr(.8,2.2),
  peurFait:0,ang:rnd()*TAU,mort:'',mortT:0,mdx:0,mdy:0,n:0,acc:0,rot:0,tape:0,lx:x,ly:y,sp:0,pa:0,pd:1,dx_:0,dy_:0,sgT:0,reac:0,pleure:0,sm:null,colle:0};ENN.push(e);if(!os)fumee(x,y,4,5,'#b48cff');return e}
function vivantsZone(id){let n=0;for(const e of ENN)if(e.zone===id&&!e.mort)n++;return n}
function effraie(e){if(e.st==='dos'||e.mort||e.ty>=8)return;e.st='peur';e.t=rr(1.8,2.8);e.peurFait=1;bulle(e,pick(CRIS),1.4,-e.hc*2-8)}
function glisse(e,vx,vy){e.st='dos';e.t=1.3;e.vx=vx;e.vy=vy;bulle(e,pick(['OUPS !','ZUT.','ÇA GLISSE !','WOUAAH !']),1,-e.hc*2-6);fumee(e.x,e.y,1,2,'#8088a0')}
function etat(e,st,t){e.st=st;e.t=e.T=t;e.af=0}
const IA=[
 // tofu : sautille, puis bondit sur le héros
 function(e,dt,d,ux,uy,h){const D=DEM[0];
  if(e.st==='marche'){const air=sin(e.af*8)>0;if(air)bouge(e,ux*D.v*dt,uy*D.v*dt,4);if(d<40&&e.cd<=0)etat(e,'ant',.32)}
  else if(e.st==='ant'){if(e.t<=0){etat(e,'tir',.34);e.vx=ux*150;e.vy=uy*150}}
  else if(e.st==='tir'){bouge(e,e.vx*dt,e.vy*dt,4);if(hyp(h.x-e.x,h.y-5-e.y)<9)heroTouche(h,e.vx,e.vy);if(e.t<=0){e.cd=rr(.7,1.3);e.st=sangT[(e.y>>4)*MW+(e.x>>4)]>1&&rnd()<.5?(glisse(e,e.vx*.6,e.vy*.6),'dos'):'marche'}}},
 // lampion : garde ses distances et crache trois perles claires
 function(e,dt,d,ux,uy,h){const D=DEM[1];
  if(e.st==='marche'){const air=sin(e.af*7)>0,k=d>105?1:d<62?-1:0,sx=k?ux*k:-uy*(e.n&1?1:-1),sy=k?uy*k:ux*(e.n&1?1:-1);if(air)bouge(e,sx*D.v*dt,sy*D.v*dt,5);if(e.cd<=0&&d<190&&feuOk(e,3))etat(e,'ant',.45)}
  else if(e.st==='ant'){if(e.t<=0){etat(e,'tir',.25);tirEventail(e.x+e.face*4,e.y-9,atan2(h.y-11-(e.y-9),h.x-e.x),3,.44,62,0);e.n++}}
  else if(e.st==='tir'){if(e.t<=0){e.st='marche';e.cd=rr(1.7,2.5)}}},
 // pébroc : s'ouvre, tourne, lâche deux anneaux de graines sombres
 function(e,dt,d,ux,uy,h){const D=DEM[2];
  if(e.st==='marche'){const air=sin(e.af*6)>0;if(air&&d>70)bouge(e,ux*D.v*dt,uy*D.v*dt,5);if(e.cd<=0&&d<180&&feuOk(e,10))etat(e,'ant',.5)}
  else if(e.st==='ant'){if(e.t<=0){etat(e,'tir',.9);e.n=0;e.ang+=.3;tirAnneau(e.x,e.y-16,10,50,1,e.ang,.25)}}
  else if(e.st==='tir'){if(!e.n&&e.t<.45){e.n=1;if(feuOk(e,10))tirAnneau(e.x,e.y-16,10,50,1,e.ang+PI/10,-.25)}if(e.t<=0){e.st='marche';e.cd=rr(2.2,3.2)}}},
 // goulu : charge tout droit (annoncée), se cogne, glisse ; parfois crache un éventail
 function(e,dt,d,ux,uy,h){const D=DEM[3];
  if(e.st==='marche'){if(d>44)bouge(e,ux*D.v*dt,uy*D.v*dt,8);if(e.cd<=0&&d<170){if((e.n%3)===2){if(feuOk(e,7)){e.n++;etat(e,'crache',.55)}}else{e.n++;etat(e,'ant',.75);e.vx=ux;e.vy=uy}}}
  else if(e.st==='ant'){if(e.t>.25){e.vx=ux;e.vy=uy}if(e.t<=0){etat(e,'tir',.85);e.face=e.vx<0?-1:1}}
  else if(e.st==='tir'){const b=bouge(e,e.vx*178*dt,e.vy*178*dt,8);if((G.n&3)===0)fumee(e.x-e.vx*8,e.y,1,1,'#8088a0');if(hyp(h.x-e.x,h.y-6-e.y)<15)heroTouche(h,e.vx,e.vy);
   if(b){G.secousse=max(G.secousse,5);glisse(e,-e.vx*40,-e.vy*40);bulle(e,'OUILLE !',1.2,-40);etincelles(e.x+e.vx*10,e.y,8,8,'#ffe46a',80);e.cd=2}
   else if(sangT[(e.y>>4)*MW+(e.x>>4)]>2&&rnd()<dt*5){glisse(e,e.vx*150,e.vy*150);e.cd=2}
   else if(e.t<=0){e.st='marche';e.cd=rr(1.4,2.2)}}
  else if(e.st==='crache'){if(e.t<.3&&e.T){e.T=0;tirEventail(e.x+e.face*8,e.y-12,atan2(h.y-11-(e.y-12),h.x-e.x),7,1.1,72,1)}if(e.t<=0){e.st='marche';e.cd=rr(1.2,2)}}},
 // cloche : tourelle ; double spirale claire, et un anneau sombre de temps en temps
 function(e,dt,d,ux,uy,h){
  if(e.st==='marche'){if(d<200){e.acc+=dt;while(e.acc>.21){e.acc-=.21;e.ang+=.4;if(feuOk(e,2)){tir(e.x,e.y-12,e.ang,44,0);tir(e.x,e.y-12,e.ang+PI,44,0)}}}if(e.cd<=0&&d<200&&feuOk(e,10))etat(e,'ant',.55)}
  else if(e.st==='ant'){if(e.t<=0){etat(e,'tir',.35);tirAnneau(e.x,e.y-12,10,58,1,e.ang);son('dong');anneau(e.x,e.y-12,6,30,'#ffd24a',.3)}}
  else if(e.st==='tir'){if(e.t<=0){e.st='marche';e.cd=3.6}}}];
// un démon sorti de sa salle (Gérard qui bondit jusque dans le vestibule) reste actif là où il se trouve : avant, il devenait intouchable et la rue ne se finissait plus
const DAMECAP=[40,60,80];   // tour 3 : 40 / 60 / 80   // 07/12 (tour 2) : balles vivantes au plus, par phase de la Dame : une marche par phase, pas un mur
function majDemons(dt){const h=G.h,zid=G.zone.id;let nb=0;
 for(let i=ENN.length-1;i>=0;i--){const e=ENN[i];
  if(e.ty===9){TIREUR=e;TIRCAP=DAMECAP[e.ph]||0;majDame(e,dt);TIREUR=null;TIRCAP=0;if(!e.mort||e.mortT<3)nb+=3;continue}
  if(e.ty===8){majNid(e,dt);nb++;continue}
  if(e.mort){majMort(e,dt,i);continue}
  e.vu=abs(e.x-h.x)<VW&&abs(e.y-h.y)<VH;e.actif=(e.zone===zid||zoneDe(e.x,e.y)===G.zone)&&(!e.os||h.omb===1||h.furT>0)&&!h.mort&&(G.mode||abs(e.x-h.x)<250&&abs(e.y-h.y)<170);if(e.flash>0)e.flash-=dt;
  if(!e.actif){e.af+=dt*.3;e.lx=e.x;e.ly=e.y;continue}
  nb++;const x0=e.x,y0=e.y;e.af+=dt;e.t-=dt;e.cd-=dt;const dx=h.x-e.x,dy=h.y-e.y,d=hyp(dx,dy)||1,ux=dx/d,uy=dy/d;if(e.st==='marche'||e.st==='ant')e.face=dx<0?-1:1;
  if(e.st==='nait'){if(e.t<=0)e.st='marche'}
  else if(e.st==='dos'){bouge(e,e.vx*dt,e.vy*dt,e.r*.6);if((G.n&1)&&humide(e.x,e.y)>20&&abs(e.vx)+abs(e.vy)>20)trainee(e.x,e.y,e.vx,e.vy,4,SGC[2]);e.vx*=.93;e.vy*=.93;if(e.t<=0)e.st='marche'}
  else if(e.st==='vomi'){for(let k=0;k<2;k++)part('vomi',e.x+e.face*(e.r*.6),e.y,e.hc*1.1,e.face*rvr(45,85),rvr(-14,14),rvr(5,35),1,VOMC[flo(rv()*3)],2,260);if(e.t<=0)e.st='marche'}
  else if(e.st==='peur'){const v=DEM[e.ty].v*1.9+20;if(e.ty!==4){const b=bouge(e,-ux*v*dt+uy*sin(e.af*5)*20*dt,-uy*v*dt-ux*sin(e.af*5)*20*dt,e.r*.6);e.face=ux>0?-1:1;
    if(sangT[(e.y>>4)*MW+(e.x>>4)]>1&&rnd()<dt*2.5)glisse(e,-ux*v*1.3,-uy*v*1.3)}
   if(e.pleure&&(G.n&7)===0)for(const sd of[-1,1])part('larme',e.x+sd*3,e.y,e.hc*1.5,sd*rvr(20,40),rvr(-5,5),rvr(20,50),.8,'#a8fff0',1,220);
   if(e.t<=0)e.st='marche'}
  else{if(e.st==='marche'&&e.ty!==4&&humide(e.x,e.y)>150&&rnd()<dt*.5){glisse(e,e.face*70,rr(-20,20));continue}TIREUR=e;(e.ia||IA[e.ty])(e,dt,d,ux,uy,h);TIREUR=null}
  // blessé : il boite (à 33 % de vie) et saigne en marchant
  const bl=blessure(e);
  if(bl===2&&e.st==='marche'){const k=.45+.55*abs(sin(e.af*5)),nx=x0+(e.x-x0)*k,ny=y0+(e.y-y0)*k;if(libre(nx,ny,4)){e.x=nx;e.y=ny}}
  if(bl){e.sgT-=dt;if(e.sgT<=0){e.sgT=bl===2?.16:.42;part('sang',e.x+rvr(-e.r*.5,e.r*.5),e.y,rvr(2,e.hc*1.4),rvr(-8,8),rvr(-5,5),rvr(0,15),1,SGC[3],1,300);compteSang(1)}}
  pieds(e,5);
  // les derniers survivants perdent leurs moyens
  if(!e.peurFait&&e.st==='marche'&&e.ty!==4&&G.nbZone<=(e.ty===0?2:1)&&G.nbZone0>2)effraie(e);
  // on ne se marche pas dessus
  for(let j=i-1;j>=0;j--){const o=ENN[j];if(o.mort||o.ty>=8||!o.actif)continue;const ax=e.x-o.x,ay=e.y-o.y,q=e.r+o.r-2,d2=ax*ax+ay*ay;if(d2<q*q&&d2>.01){const dd=Math.sqrt(d2),p=(q-dd)*.5;bouge(e,ax/dd*p,ay/dd*p,3);bouge(o,-ax/dd*p,-ay/dd*p,3)}}}
 G.nbActifs=nb}
function demImage(e){const n=DANIM,ty=e.ty;let an='marche',fr=0;
 if(e.st==='ant'){an='ant';fr=min(n.ant[ty]-1,flo((1-e.t/(e.T||.5))*n.ant[ty]))}else if(e.st==='tir'){an='tir';fr=flo(e.af*10)%n.tir[ty]}else if(e.st==='crache'){an='crache';fr=e.t<.3?1:0}
 else if(e.st==='peur'){an='peur';fr=flo(e.af*10)%n.peur[ty]}else if(e.st==='dos'){an='dos';fr=flo(e.af*6)%2}else fr=flo(e.af*8)%n.marche[ty];
 fr=max(0,fr);if(e.sil)return demEtat(e,vSpr(e.sil,an,fr),ev(e.x,e.y)?vSprO(e.sil,an,fr):null);   // variantes dessinées (04-silhouettes.js)
 return demEtat(e,demSpr(ty,an,fr),ev(e.x,e.y)?demSprO(ty,an,fr):null)}
// ---------- coups reçus et morts
function blesse(e,deg,arme,dx,dy){const h=G.h;if(e.mort||e.inv>0)return;
 const opp=h.furT>0||e.col!==h.omb&&G.mode!=='mains',crit=rnd()<.05+.03*stat(h,'chance')+.08*CA('critique');let d=deg*(opp?2:1)*(h.furT>0?1.5:1)*(crit?2+.25*CA('critique'):1)*(e.ty===9&&e.st==='tombe'?1.5:1);
 if(!G.mode)d=bouclier(e,d,arme,dx,dy);
 e.pv-=d;e.flash=.1;e.tape=G.t;if(h.omb)h.degO+=d;else h.degJ+=d;
 if(G.mode?(arme!=='sulf'||(G.n&1)):crit)chiffre(e.x,e.y-e.hc*2-2,(opp?'×2 ':'')+rond(d)+(crit?'!':''),crit?'#ff8a50':opp?'#ffd24a':'#ffffff',1,.6);
 const an=atan2(dy,dx),mel=ARMES[arme]&&ARMES[arme].melee;
 if(arme==='sulf')gerbe(e.x+dx*e.r*.6,e.y+dy*e.r*.3,e.hc,3,an,130,.45);else gerbe(e.x+dx*e.r*.4,e.y,e.hc,mel?10:6,an,arme==='katana'?160:120,mel?.8:.55);
 if(mel)sang(e.x,e.y,e.hc,3,45,-dx*.5,-dy*.5);const pr=hyp(e.x-h.x,e.y-h.y)<50;if(pr&&ARMES[arme]&&ARMES[arme].melee)h.sale=min(2.4,h.sale+.06);
 if(e.ty>=8){if(e.pv<=0&&!e.mort){if(e.ty===9)dameMeurt(e);else nidMeurt(e)}return}
 if(e.st!=='tir'&&e.st!=='dos')bouge(e,dx*(arme==='chaine'?7:3),dy*(arme==='chaine'?7:3),e.r*.6);
 if(e.pv<=0)tue(e,arme,dx,dy);
 else{if(e.ty===4&&(G.n%5)===0){bulle(e,'DONG',.5,-36);son('dong')}if(!e.peurFait&&e.pv<e.pvM*.35&&e.ty!==4&&e.st!=='tir')effraie(e)}}
function tue(e,arme,dx,dy){const h=G.h,D=DEM[e.ty];e.mort=arme==='bombe'?'pluie':ARMES[arme]?ARMES[arme].mort:'crible';e.mortT=0;e.mdx=dx;e.mdy=dy;e.rot=0;arret(.045);G.secousse=max(G.secousse,3);h.tues++;G.tues++;
 if(G.pm<0){G.pm=G.t;G.pfx=e.x;G.pfy=e.y-e.hc}
 gagneXp(e.xp||(e.elite?15:D.xp));
if(G.mode)gagneFurie(h,2);const nm=G.mode?(e.ty>=3?3:1+(rnd()<.3?1:0)):(e.ty>=3?2:1);for(let i=0;i<nm;i++)butin('med',e.x+rr(-6,6),e.y+rr(-4,4),0);
 if(G.mode){if(rnd()<.07+.02*stat(h,'chance'))butin('objet',e.x,e.y,tireButin());else if(rnd()<.06)butin('coeur',e.x,e.y,0)}
 else if(rnd()<.008+.004*stat(h,'chance')+(e.elite?.4:0))butin('coeur',e.x,e.y,0);   // plus de butin « +1 » : le sang et les cartes le remplacent
 if(rnd()<.3)bulle(e,pick(ADIEUX),.9,-e.hc*2-6);
 // l'image figée au moment du coup (déjà retournée si besoin) sert à toute la mort
 const s0=demImage(e);e.sm=e.face<0?(s0.fm||(s0.fm={c:variant(s0,'f'),ox:s0.c.width-s0.ox,oy:s0.oy})):s0;const an=atan2(dy,dx);
 if(e.mort==='ballon'){for(let d=6;d<70;d+=4)if(mur(e.x+dx*d,e.y+dy*d)){e.mort='cloue';break}}
 if(e.mort==='ballon')bulle(e,'PFFFFT...',.8,-e.hc*2-6);else if(e.mort==='cloue')bulle(e,pick(['TCHAK !','ÉPINGLÉ !','PAS LE MUR !']),.9,-e.hc*2-6);
 if(e.mort==='vole'&&rv()<(CA('fleau')?2:.7)){e.mort='tete';const dc=decoupe(e.sm,COU[e.ty]);morceau(dc.t,e.x,e.y+1,dc.h,dx*rvr(160,220),dy*rvr(120,170),rvr(110,160),rvr(-22,22),1.6);gerbe(e.x,e.y,dc.h,14,an,150,.5);e.ang=rv()*TAU;
  if(rv()<.5)bulle(e,pick(['OÙ EST MA TÊTE ?','JE VOIS PLUS RIEN !','HÉ ! REVIENS !']),1,-dc.h-12)}
 else if(e.mort==='vole'){morceau(morcSpr(D.pal,6),e.x,e.y,e.hc,dx*200,dy*150,140,rvr(-25,25),1.5);gerbe(e.x,e.y,e.hc,10,an,140,.4)}
 else if(e.mort==='tranche'){const sens=e.mdx<0?-1:1;moities(e.sm,sens);gerbe(e.x,e.y,e.hc,12,an,170,.25);eclair(e.x,e.y-e.hc,40,'blanc',.6,.08)}
 else if(e.mort==='pluie'){pluie(e.x,e.y,e.hc,60,95);eclate(e,1.6);bulle(e,pick(['SPLOTCH.','IL PLEUT DU MOI.']),1,-e.hc*2-6)}
 // les survivants proches réagissent au carnage : certains vomissent, d'autres pleurent et s'enfuient
 let nr=0;for(const o of ENN){if(nr>=1)break;if(o===e||o.mort||!o.actif||o.ty>=8||o.reac)continue;const d=hyp(o.x-e.x,o.y-e.y);if(d>110)continue;const r=rnd();if(r<.5)nr++;
  if(r<.28&&o.ty!==4&&(o.st==='marche'||o.st==='peur')){o.reac=1;etat(o,'vomi',1.1);bulle(o,pick(['BEUARK !','BLEUARGH...','J\'AVAIS MANGÉ DES NOUILLES...','PAS SUR MES PIEDS !']),1.2,-o.hc*2-6)}
  else if(r<.5){o.reac=1;o.pleure=1;if(o.ty!==4&&o.st!=='tir')effraie(o);bulle(o,pick(['OUIIIN !','IL ÉTAIT GENTIL !','SNIF... KEVIN !','MAMAAAN !']),1.4,-o.hc*2-6)}}
 if(G.mode)tueEssai(e,arme,dx,dy);else tueMaree(e,arme)}

// 0 intact, 1 abîmé (< 66 %), 2 en morceaux (< 33 %)
function blessure(e){return e.pv<e.pvM*.33?2:e.pv<e.pvM*.66?1:0}
const COU=[.72,.6,.64,.5,.6];   // où passe le cou (fraction de la hauteur), par espèce
const VOMC=['#7a9a28','#a8d040','#d8f060'];
// en morceaux : tête (si f ≥ 1), bras, œil, tripes, os, chair ; puis la gerbe et la flaque
function eclate(e,f){const D=DEM[e.ty]||{pal:'dame'},n=flo((4+e.r*.4)*f*(SANG?1:.5));
 if(f>=1&&e.sm&&e.ty!==9){const dc=decoupe(e.sm,COU[e.ty]);morceau(dc.t,e.x,e.y+1,dc.h,e.mdx*rvr(60,120)+rvr(-30,30),e.mdy*rvr(50,90)+rvr(-20,20),rvr(120,170))}
 for(let i=0;i<n;i++){const a=rv()*TAU,v=rvr(30,130)*f,k=i===0?6:i===1?8:i===2?7:i===3?6:flo(rv()*6);morceau(morcSpr(D.pal,k),e.x,e.y,e.hc,cos(a)*v+e.mdx*50,sin(a)*v*.7+e.mdy*50,rvr(60,170))}
 sang(e.x,e.y,e.hc,flo(14*f),110,e.mdx,e.mdy);gerbe(e.x,e.y,e.hc,flo(10*f),atan2(e.mdy,e.mdx),150,.6);tache(e.x,e.y,5+e.r*.45);eclair(e.x,e.y-e.hc,60,'rouge',.7,.15);G.secousse=max(G.secousse,3+f*2);son('ploc');
 const h=G.h;if(hyp(e.x-h.x,e.y-h.y)<44)h.sale=min(2.4,h.sale+.3)}
function couche(e,s,rot){const m=morceau(s,e.x,e.y,0,0,0,0,0,0);m.repos=1;m.couche=1;m.rot=rot;tache(e.x,e.y,4+e.r*.3)}
function majMort(e,dt,i){e.mortT+=dt;const k=e.mort,q=e.mortT;
 if(k==='vole'){const b=bouge(e,e.mdx*270*dt,e.mdy*270*dt,e.r*.5);e.rot+=dt*22;if((G.n&1)===0)tache(e.x+rvr(-3,3),e.y+rvr(-2,2),1.5);if(b||q>.42){if(b){murTache(e.x+e.mdx*4,e.y-e.hc,4);tache(e.x+e.mdx*8,e.y+e.mdy*8-6,7);G.secousse=max(G.secousse,5)}eclate(e,b?1.4:1);ENN.splice(i,1)}}
 else if(k==='tete'){const dc=decoupe(e.sm,COU[e.ty]);
  if(q<1){e.ang+=rvr(-.3,.3);bouge(e,cos(e.ang)*55*dt,sin(e.ang)*40*dt,e.r*.5);if(G.n&1)geyser(e.x,e.y,dc.h,1,.8);e.face=cos(e.ang)<0?-1:1}
  else if(q>1.25){couche(e,dc.c,(e.face||1)*PI/2);geyser(e.x,e.y,4,6,.6);ENN.splice(i,1)}}
 else if(k==='tranche'){const mo=moities(e.sm,e.mdx<0?-1:1),sens=e.mdx<0?-1:1;
  if(q>.08&&q<1.05&&(G.n&1))geyser(e.x,e.y,e.sm.oy-mo.m,1,.7);
  if(q>=.5&&!e.colle){e.colle=1;const kq=1;morceau(mo.a,e.x+sens*8,e.y+2,e.sm.oy-mo.a.oy+3,sens*rvr(30,50),rvr(5,15),20,sens*2.5,1.2);
   morceau(morcSpr(DEM[e.ty].pal,7),e.x,e.y,e.sm.oy-mo.m,rvr(-20,20),rvr(5,20),30,rvr(-6,6),1);tache(e.x+sens*6,e.y+2,4)}
  if(q>1.15){couche(e,mo.b,-sens*PI/2*.9);ENN.splice(i,1)}}
 else if(k==='cloue'){
  if(!e.colle){const b=bouge(e,e.mdx*300*dt,e.mdy*300*dt,2);if(b){e.colle=1;e.mortT=.0001;G.secousse=max(G.secousse,3);murTache(e.x,e.y-e.hc,3);gerbe(e.x,e.y,e.hc,8,atan2(-e.mdy,-e.mdx),80,.9)}else if(q>.45)e.mort='ballon'}
  else{if((G.n&3)===0)part('sang',e.x+rvr(-4,4),e.y+1,rvr(4,e.hc*1.4),0,0,0,1,SGC[3],1,200);
   if(q>1.6){const s=e.sm;solx.drawImage(s.c,rond(e.x-s.ox),rond(e.y-5-s.oy));for(let j=0;j<3;j++)solx.drawImage(ETOILE[j&3],rond(e.x-4+(j-1)*5),rond(e.y-5-e.hc-4+j*3));
    murTache(e.x,e.y-6,3);murTache(e.x-3,e.y-4,2);ENN.splice(i,1)}}}
 else if(k==='ballon'){const a=e.mortT*34+e.ang;bouge(e,cos(a)*150*dt,sin(a*1.3)*110*dt,3);if(G.n&1)gerbe(e.x,e.y,e.hc,1,a+PI,90,.2);if(q>.75){eclate(e,.5);etincelles(e.x,e.y,e.hc,8,'#ffffff',90);ENN.splice(i,1)}}
 else if(k==='pluie'){ENN.splice(i,1)}
 else{ // criblé : il danse sous les impacts, puis tombe en morceaux
  if(G.n&1)gerbe(e.x,e.y,rvr(3,e.hc*1.7),2,rv()*TAU,120,.3);if((G.n&7)===0)G.secousse=max(G.secousse,1.5);
  if(q>.75){const dc=decoupe(e.sm,COU[e.ty]);couche(e,dc.c,(rv()<.5?-1:1)*PI/2);eclate(e,1.1);ENN.splice(i,1)}}}
// ---------- LA DAME AUX MILLE LANTERNES
const DAME_PV=3200;
function naitDame(){const e={k:'dem',ty:9,x:BOSSC.x,y:BOSSC.y-60,pv:DAME_PV,pvM:DAME_PV,col:1,r:28,hc:40,st:'entre',t:2.6,T:2.6,af:0,face:1,zone:'boss',os:0,vu:1,actif:true,flash:0,cd:0,ph:0,ang:0,ang2:0,acc:0,acc2:0,cyc:0,n:0,
  mort:'',mortT:0,mdx:0,mdy:1,inv:1,lant:[],bx:BOSSC.x,by:BOSSC.y-30,tape:0,tomb:0,coulT:0,murN:0};
 for(let i=0;i<12;i++)e.lant.push({x:e.x,y:e.y,vie:1,c:i&1,a:i/12*TAU,t:rnd()*3});ENN.push(e);G.dame=e;
 banniere('LA DAME AUX MILLE LANTERNES','ELLE A TRÈS FAIM. ET TU AS SÉCHÉ TA GARDE.',3.2);G.secousse=6;return e}
function dameImage(e){const s=dameBase(e);return ev(e.x,e.y)?demO(s,e.col?1:0):demT(s)}
function dameBase(e){if(e.mort)return dameSpr(e.ph,'mort',min(5,flo(e.mortT*2.4)));
 if(e.st==='mal'||e.st==='entre'&&e.t>2)return dameSpr(e.ph,'mal',flo(e.af*10)&1);if(e.st==='tombe')return dameSpr(e.ph,'mort',2+(flo(e.af*6)&1));
 if(e.ph===2&&e.st==='court')return dameSpr(2,'course',flo(e.af*11)%4);if(e.st==='ant')return dameSpr(e.ph,'ant',min(2,flo((1-e.t/e.T)*3)));if(e.st==='tir')return dameSpr(e.ph,'tir',flo(e.af*8)&1);
 return dameSpr(e.ph,'attente',flo(e.af*4)%4)}
function majDame(e,dt){const h=G.h;e.af+=dt;moignon(e);e.t-=dt;if(e.flash>0)e.flash-=dt;e.inv-=dt;const bx=e.x,by=e.y-46;
 // les lanternes : en arc derrière elle (phase 0), en orbite large ensuite ; elles éclatent quand elle faiblit
 const vivantes=max(0,Math.ceil(12*e.pv/e.pvM));
 for(let i=0;i<12;i++){const l=e.lant[i];if(l.vie&&i>=vivantes){l.vie=0;etincelles(l.x,l.y+20,20,10,'#ffd24a',90);butin('med',l.x,l.y+26,0);part('conf',l.x,l.y+26,22,rr(-30,30),rr(-20,20),60,1,'#f04a34',2,200)}
  l.a+=dt*(e.ph?1.1:.25)*(i&1&&e.ph===2?-1:1);const R=e.ph?74+sin(e.af*1.3+i)*10:56,a=e.ph?l.a:-PI/2+(i-5.5)*.27+sin(e.af*1.2+i)*.05;
  const tx_=e.x+cos(a)*R,ty_=e.y-(e.ph?40:64)+sin(a)*R*(e.ph?.55:.8);l.x+=(tx_-l.x)*min(1,dt*5);l.y+=(ty_-l.y)*min(1,dt*5);
  if(l.vie&&e.ph===1&&e.st!=='mal'&&!e.mort){l.t-=dt;if(l.t<=0){l.t=3.2;tir(l.x,l.y+8,atan2(h.y-11-(l.y+8),h.x-l.x),66,l.c)}}}
 if(e.mort){e.mortT+=dt;if(e.mortT<2.6){if((G.n%9)===0){fusee(e.x+rvr(-30,30),e.y+rvr(-6,6),rvr(30,100),rvr(-50,50),rvr(-30,30));gerbe(e.x,e.y,rvr(20,90),6,rv()*TAU,140,.6);G.secousse=max(G.secousse,3)}
   if((G.n%14)===0){const x=e.x+rr(-30,30),y=e.y-rr(10,90);etincelles(x,y,20,8,'#ffd24a',120);eclair(x,y,70,'feu',.8,.2)}}
  else if(!e.fini){e.fini=1;e.hc=30;e.r=30;for(let k=0;k<3;k++)eclate(e,2.2);pluie(e.x,e.y,90,170,190);for(let k=0;k<6;k++)fusee(e.x+rvr(-20,20),e.y,60,rvr(-90,90),rvr(-60,60));tache(e.x,e.y,22);tache(e.x-14,e.y+6,14);tache(e.x+16,e.y-4,14);G.flash=1;G.secousse=12;for(let i=0;i<26;i++)butin('med',e.x+rr(-40,40),e.y+rr(-26,26),0);butin('objet',e.x,e.y+6,9);victoire();ENN.splice(ENN.indexOf(e),1)}
  return}
 if(h.mort)return;
 // changement de phase
 const ph=e.pv>e.pvM*.66?0:e.pv>e.pvM*.33?1:2;
 if(ph!==e.ph&&e.st!=='mal'){perdMorceau(e,ph);e.ph=ph;etat(e,'mal',2.2);e.inv=2.2;const n=effaceTirs(e.x,e.y,600,true);G.secousse=8;G.flash=.6;sang(e.x,e.y,60,30,160,0,0);e.cyc=0;
  G.banQ={t:ph===1?'PHASE 2':'PHASE 3',s:ph===1?'SON VENTRE S\'OUVRE. IL A FAIM AUSSI.':'SA TÊTE PREND FEU. ELLE PANIQUE.',d:2.4,at:G.t+1.9};bulle(e,ph===1?'MON KIMONO !':'AU FEU ! AU FEU !',1.8,-130);return}
 if(e.st==='entre'){e.y+=dt*22;if(e.t<=0){e.st='att';e.inv=0}return}
 if(e.st==='mal'){if((G.n&7)===0)anneau(e.x,e.y-50,6,24+50*(1-e.t/2.2),e.ph===1?'#ffd24a':'#ff7a30',.35);if(e.t<=0)e.st=e.ph===2?'court':'att';return}   // tour 3 : 2,2 s d'annonce, la lanterne gonfle avant le nouveau motif
 if(e.st==='tombe'){if(e.t<=0)e.st='court';return}
 // couleur : sombre, puis claire, puis elle clignote de l'une à l'autre
 e.col=e.ph===0?1:e.ph===1?0:(flo(e.af/4)&1);
 if(hyp(h.x-e.x,h.y-e.y)<24)heroTouche(h,h.x-e.x,h.y-e.y);
 e.cyc+=dt;
 // montée dans chaque phase (06/12) : q va de 0 (début de la phase) à 1 (juste avant la suivante) ; les rideaux s'épaississent avec lui au lieu d'arriver au maximum
 const q=clamp(e.ph===0?(1-e.pv/e.pvM)/.34:e.ph===1?(.66-e.pv/e.pvM)/.33:(.33-e.pv/e.pvM)/.33,0,1);
 if(e.ph===0){e.x+=((BOSSC.x+sin(e.af*.5)*90)-e.x)*dt*.8;e.y+=((BOSSC.y-34+sin(e.af*.8)*18)-e.y)*dt*.8;const c=e.cyc%6;
  if(c<3.2){e.st=c<.5?'ant':'tir';e.T=.5;e.t=.5-c;e.acc+=dt;if(c>.5&&e.acc>.8-.1*q){e.acc=0;e.n++;e.ang+=.13;tirAnneau(bx,by,rond(6+6*q),42,e.n&1,e.ang)}}   // tour 3 : phase 1 au niveau de la réserve (≈ 10 tirs dangereux visibles)
  else if(c<3.8){e.st='ant';e.T=.6;e.t=3.8-c;e.n=0}
  else if(c<5.2){e.st='tir';const k=flo((c-3.8)/.45);if(k>=e.n){e.n=k+1;tirEventail(bx,by,atan2(h.y-11-by,h.x-bx),5,.9,80,1)}}
  else e.st='att'}
 else if(e.ph===1){const dx=h.x-e.x,dy=h.y+30-e.y,d=hyp(dx,dy)||1;if(d>80){e.x+=dx/d*16*dt;e.y+=dy/d*16*dt}e.st='tir';
  const pc=.3-.08*q;e.acc+=dt;while(e.acc>pc){e.acc-=pc;e.ang+=.2*pc/.1;e.ang2-=.24*pc/.1;tir(bx,by,e.ang,50,0);tir(bx,by,e.ang+PI,50,0);tir(bx,by,e.ang2,46,1);tir(bx,by,e.ang2+PI,46,1)}
  e.acc2+=dt;if(e.acc2>4.2){e.acc2=0;tirEventail(bx,by,atan2(h.y-11-by,h.x-bx),3,.5,96,2);anneau(bx,by,6,40,'#ff3020',.3)}}
 else{ // phase 3 : elle court partout, glisse dans le sang, et balaie le parvis de rideaux alternés
  e.st='court';if(e.cd<=0||hyp(e.bx-e.x,e.by-e.y)<10){e.cd=rr(1.2,2.2);e.bx=BOSSC.x+rr(-150,150);e.by=BOSSC.y+rr(-90,110)}e.cd-=dt;
  const dx=e.bx-e.x,dy=e.by-e.y,d=hyp(dx,dy)||1;e.x+=dx/d*74*dt;e.y+=dy/d*74*dt;e.face=dx<0?-1:1;if((G.n&7)===0)part('braise',e.x+rr(-10,10),e.y,rr(100,116),rr(-10,10),0,rr(20,50),.7,'#ffb02e',1,0);
  if(sangT[(e.y>>4)*MW+(e.x>>4)]>3&&rnd()<dt*.5){etat(e,'tombe',1.3);bulle(e,pick(['OUPS !','MES LANTERNES !','QUI A MIS ÇA LÀ ?']),1.2,-90);G.secousse=7;fumee(e.x,e.y,2,8,'#8088a0');return}
  e.acc+=dt;if(e.acc>1.6-.25*q){e.acc=0;const c=e.murN&1,vert=(e.murN>>1)&1;e.murN++;
   if(vert){const x=e.murN&2?95.5*TU:121.5*TU,v=e.murN&2?58:-58;for(let y=14*TU;y<34*TU;y+=18)tir(x,y,v>0?0:PI,58,c)}
   else{const y=e.murN&4?13.2*TU:33.5*TU;for(let x=95.5*TU;x<122*TU;x+=18)tir(x,y,e.murN&4?PI/2:-PI/2,58,c)}}
  e.acc2+=dt;if(e.acc2>2.4){e.acc2=0;e.ang+=.4;tirAnneau(bx,by,8,64,2,e.ang);anneau(bx,by,6,40,'#ff3020',.3)}}}
// la Dame perd un bras à chaque phase (gauche, puis droit) : il part en vol, le moignon saigne
function perdMorceau(e,ph){if(ph<1||ph<=e.ph)return;const sd=ph===1?-1:1,s=brasDame(sd),wx=e.x+(s.ox-66)*(e.face<0&&e.ph===2?-1:1),z=128-s.oy;
 morceau(s,wx,e.y+4,z,sd*rvr(90,130),rvr(20,50),rvr(150,190),sd*6,3);
 gerbe(wx,e.y,z,40,sd>0?0:PI,190,.7);geyser(wx,e.y,z,20,1.2);tache(wx,e.y+10,10);G.sang+=4;bulle(e,ph===1?'MON BRAS ! MON BEAU BRAS !':'ET L\'AUTRE AUSSI ?!',1.6,-140)}
function moignon(e){if(e.ph<1||e.mort||(G.n%5))return;for(let p=1;p<=e.ph;p++){const sd=p===1?-1:1,x=e.x+sd*16*(e.face<0&&e.ph===2?-1:1);
 part('sang',x,e.y,62,rvr(-30,30)+(p===1?-20:20),rvr(-10,10),rvr(20,70),1.2,SGC[4],rv()<.5?2:1,300);compteSang(1)}}
function dameMeurt(e){e.mort='dame';e.mortT=0;e.st='meurt';const h=G.h;if(G.pm<0){G.pm=G.t;G.pfx=e.x;G.pfy=e.y-60}
 for(const l of e.lant)if(l.vie){l.vie=0;fusee(l.x,e.y,max(10,e.y-l.y),rvr(-40,40),rvr(-30,30))}effaceTirs(e.x,e.y,800,true);G.gel=.3;G.flash=1;G.secousse=10;G.fin=h.omb?'DÉTRUITE':'PURIFIÉE';
 bulle(e,h.omb?'MAIS... J\'AVAIS MILLE LANTERNES...':'OH. IL FAIT BON, TOUT À COUP.',2.6,-130);gagneXp(60)}
