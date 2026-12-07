// ====================================================================
// KAGÉ — 10 HÉROS : déplacement, visée, frappe, bascule Jour/Ombre, roulade,
// bombe (Éclipse), furie, coups reçus, choix de l'animation.
// Le héros lit ses ordres dans h.inp (le joueur, le robot, plus tard le réseau).
// ====================================================================
function nouveauHeros(){return{k:'heros',x:6*TU,y:27*TU,dir:2,aim:0,omb:0,an:'attente',af:0,mv:0,pv:3,furie:0,furT:0,inv:0,roulT:0,roulCd:0,rdx:1,rdy:0,bascCd:0,
 bombes:2,or:0,xp:0,niv:1,pts:0,st:{force:0,adresse:0,vitalite:0,chance:0},armes:{chaine:0,etoiles:0},melee:'chaine',dist:'etoiles',butin:[],cle:0,sang:0,cartes:{},sale:0,
 atkCd:0,atkT:0,atkAn:'',combo:0,comboT:0,sens:1,sw:{t:9,d:0,a:0,sens:1,arme:'',fait:1,mult:1,c:0},chauf:0,sulfT:0,recul:0,elan:0,ex:0,ey:0,
 mort:0,mortT:0,mortV:1,jeu:'',jeuT:0,bloque:0,idle:0,arretT:0,vite:0,chn:0,tues:0,degJ:0,degO:0,cible:null,cibleD:999,inp:inp,frole:0,parleT:0,lx:6*TU,ly:27*TU,sp:0,pa:0,pd:1,dx_:0,dy_:0}}
function pvMax(h){return 3+stat(h,'vitalite')}
function propBloque(x,y,r,moi){for(const p of props){if(!p.r)continue;const dx=x-p.x,dy=(y-p.y)*1.5,q=p.r+r;if(dx*dx+dy*dy<q*q)return true}
 for(const c of COFFRES){if(c.omb&&!G.h.omb)continue;const dx=x-c.x,dy=(y-c.y)*1.5;if(dx*dx+dy*dy<(7+r)*(7+r))return true}
 for(const p of PNJ){if(p===moi||!p.fixe)continue;const dx=x-p.x,dy=(y-p.y)*1.5;if(dx*dx+dy*dy<(5+r)*(5+r))return true}return false}
function bouge(o,dx,dy,r){let b=0;if(dx){if(libre(o.x+dx,o.y,r)&&!propBloque(o.x+dx,o.y,r,o))o.x+=dx;else b=1}if(dy){if(libre(o.x,o.y+dy,r)&&!propBloque(o.x,o.y+dy,r,o))o.y+=dy;else b=1}return b}
function jouer(h,an,d,bloque){h.jeu=an;h.jeuT=d;h.bloque=bloque||0;h.an='';}
function gagneFurie(h,n){if(!G.mode){if(n>0&&!h.mort)donneSang(h,n*.5);return}if(h.furT>0||h.mort)return;h.furie+=n;if(h.furie>=100){h.furie=0;h.furT=8;h.inv=max(h.inv,.8);jouer(h,'furie',.66,0);anneau(h.x,h.y-10,6,90,'#ff8a2a',.5);G.flash=.5;G.secousse=5;chiffre(h.x,h.y-34,'FURIE !','#ffb02e',2,1.4);son('niv');
  for(const e of ENN)if(e.actif&&!e.mort&&e.ty<9&&hyp(e.x-h.x,e.y-h.y)<130)effraie(e)}}
function frole(h,x,y){gagneFurie(h,2);h.frole++;G.froles++;chiffre(x,y-4,'FRÔLÉ','#a8fff0',1,.45);part('etin',x,y+8,8,rr(-30,30),rr(-30,30),50,.3,'#a8fff0',1,0);son('frole')}
// nom de ce qui frappe, pour « TUÉ PAR … »
function nomQui(e){if(!e)return'UN TIR PERDU';if(e.ty===9)return'LA DAME AUX MILLE LANTERNES';if(e.nomV)return e.nomV;if(e.elite)return(typeof TIRNOM!=='undefined'&&TIRNOM[e.ty])||'UN TIREUR À COURONNE';return(DEM[e.ty]&&DEM[e.ty].nom)||'UN DÉMON'}
// la leçon à tirer de ce coup (une ligne sous « TUÉ PAR »)
function conseilCoup(c){if(!c)return'';const fr=TACTILE?'POUCE DROIT':'CLIC GAUCHE';if(tuesJ()<1)return fr+' : VISE ET FRAPPE. ILS NE MEURENT PAS SEULS.';
 if(c.balle&&c.c===2)return'LES LOSANGES ROUGES TOUCHENT TOUJOURS : ESQUIVE OU ROULE.';
 if(c.balle&&c.c===0)return'BALLE CYAN, TOI EN OMBRE : EN JOUR ELLE TRAVERSE. BASCULE !';
 if(c.balle&&c.c===1)return'BALLE VERTE, TOI EN JOUR : EN OMBRE ELLE TRAVERSE. BASCULE !';
 if(c.elite)return'LA COURONNE PRÉVIENT : ANNEAU ROUGE, PUIS RIDEAU. LA BRÈCHE !';
 return'AU CONTACT ILS MORDENT : FRAPPE AVANT, OU ROULE ('+(TACTILE?'TAPE À GAUCHE':'MAJ')+').'}
function heroTouche(h,vx,vy){if(h.inv>0||h.roulT>0||h.mort)return false;if(IMMORTEL){h.inv=.4;return true}
 h.pv--;h.inv=1.5;if(!G.mode)casseCombo(h);
 {const bi=COUPB,e=bi>=0?bS[bi]:TIREUR;   // 07/12 (tour 2) : ce qui a frappé, gardé pour l'écran de mort et le trait vers l'agresseur
  G.coup={qui:nomQui(e),balle:bi>=0,c:bi>=0?bC[bi]:-1,omb:h.omb,elite:!!(e&&(e.elite||e.mini)),dame:!!(e&&e.ty===9),x:e?e.x:bi>=0?bX[bi]-bVX[bi]*.5:h.x-vx,y:e?e.y-(e.hc||8):bi>=0?bY[bi]-bVY[bi]*.5:h.y-vy,t:G.t}}
 if(!G.mode&&tuesJ()<1){const frappe=TACTILE?'POUCE DROIT : VISE ET FRAPPE':'CLIC GAUCHE : VISE ET FRAPPE';   // tant qu'il n'a rien tué (débutant) : on lui dit comment se défendre au moment où ça fait mal
  if(!G.avert){G.avert=1;h.pv++;G.novT=max(G.novT||0,57);banniere('AÏE ! ILS MORDENT.','CE COUP-LÀ EST OFFERT. '+frappe+'.',2.6)}   // 07/12 : le premier coup est un avertissement, il ne coûte pas de cœur
  else if(h.pv===1)banniere('PLUS QU\'UN CŒUR !',frappe+'.',2.6);else if(h.pv>0&&G.t-(G.noteDT||-99)>20){G.noteDT=G.t;note('TOUCHÉ ! '+frappe,'#ff9a8a')}
  if(h.pv>0){h.inv=4;G.passifT=G.t;for(const e of ENN)if(e.actif&&!e.mort&&e.ty<8&&!e.gros&&hyp(e.x-h.x,e.y-h.y)<90)effraie(e)}}   // répit de 4 s et les démons proches reculent : le temps de lire
h.chn=0;G.secousse=7;G.flash=.25;G.rouge=1;G.touches++;if(h.pv===1)jouer(h,'toucheLourd',.72,.3);else jouer(h,'touche',.33,0);son('mal');etincelles(h.x,h.y,12,10,'#ffffff',70);h.sale=min(2.4,h.sale+.5);effaceTirs(h.x,h.y-11,46,false);anneau(h.x,h.y-10,4,50,'#ff4030',.3);
 const d=hyp(vx,vy)||1;bouge(h,vx/d*6,vy/d*6,4);
 if(h.pv<=0){h.mort=1;h.mortT=0;h.mortV=1+flo(rnd()*4);h.an='mort'+h.mortV;h.af=0;h.furT=0;G.gel=.25;bulle(h,pick(['AÏE.','MAMIE VA ME TUER.','C\'EST LE MASQUE QUI GLISSE.','JE FAISAIS EXPRÈS.']),2.2,-36)}
 return true}
function bascule(h,force){if(!force&&(h.bascCd>0||h.mort))return;
 // passer en Ombre coûte du sang (partie principale) ; revenir au Jour est gratuit
 if(!G.mode&&!h.omb&&!force){const c=coutOmbre(h);if(h.sang<c){if(G.t-(G.refusT||-9)>.6){G.refusT=G.t;chiffre(h.x,h.y-36,'PAS ASSEZ DE SANG','#ff5a5a',1,.8);son('refus')}return}h.sang-=c}
 const avant=h.omb;h.omb^=1;h.bascCd=.15;jouer(h,force?'bascule':h.omb?'basculeO':'basculeJ',.27,0);son('basc');G.bascules++;
 anneau(h.x,h.y-10,4,46,h.omb?'#b48cff':'#ffd24a',.3);eclair(h.x,h.y-10,90,h.omb?'violet':'or',.9,.25);
 for(let i=0;i<10;i++)part('etin',h.x+rr(-6,6),h.y+rr(-3,3),rr(2,22),rr(-40,40),rr(-20,20),rr(20,80),.4,h.omb?'#b48cff':'#ffd24a',1,90);
 mondeBascule(h);   // palissade, mur de papier, bassin caillé, pont d'ombre (13-donjon.js)
 // contre-jour : basculer juste avant l'impact renvoie une onde qui efface les tirs
 if(h.furT<=0)for(let i=0;i<nT;i++){if(bC[i]!==h.omb)continue;const dx=bX[i]-h.x,dy=bY[i]-(h.y-11);if(dx*dx+dy*dy<15*15){const n=effaceTirs(h.x,h.y-11,60*(1+.5*CA('contre')),true);if(!G.mode)h.sang=min(sangMax(h),h.sang+(h.omb?coutOmbre(h):0)+(CA('contre')?10:0));anneau(h.x,h.y-10,8,64,'#ffffff',.35);chiffre(h.x,h.y-34,'CONTRE-JOUR ! ×'+n,'#ffffff',1,1);jouer(h,'contreJour',.33,0);gagneFurie(h,8);G.gel=.06;break}}}
function bombe(h){if(h.mort||h.jeu==='bombe'&&h.jeuT>0)return;let sg=0;
 // une bombe en stock, sinon l'Éclipse se paie en sang (partie principale)
 if(h.bombes>0)h.bombes--;else if(!G.mode&&h.sang>=coutEclipse(h)){h.sang-=coutEclipse(h);sg=1;if(CA('soleil'))G.aspire=2}
 else{if(!G.mode&&G.t-(G.refusT||-9)>.6){G.refusT=G.t;chiffre(h.x,h.y-36,'ÉCLIPSE : '+coutEclipse(h)+' SANG','#ff5a5a',1,.8);son('refus')}return}
 if(sg)pluie(h.x,h.y,30,40,150);jouer(h,'bombe',.6,.3);h.inv=max(h.inv,1.4);G.flash=1;G.secousse=9;son('bombe');G.bombesL++;
 const n=effaceTirs(h.x,h.y,420,true);anneau(h.x,h.y-10,10,200,'#ffffff',.6);anneau(h.x,h.y-10,4,140,h.omb?'#b48cff':'#ffd24a',.5);eclair(h.x,h.y-10,260,'blanc',1,.5);
 chiffre(h.x,h.y-40,'ÉCLIPSE ! '+n+' TIRS','#ffffff',1,1.4);
 for(const e of ENN)if(e.actif&&!e.mort&&hyp(e.x-h.x,e.y-h.y)<260)blesse(e,e.ty===9?40:G.mode?14:(22+2*h.niv)*(CA('soleil')?1.6:1),'bombe',(e.x-h.x)/(hyp(e.x-h.x,e.y-h.y)||1),(e.y-h.y)/(hyp(e.x-h.x,e.y-h.y)||1))}
function majHeros(dt){const h=G.h,I=h.inp;
 if(h.mort){h.mortT+=dt;h.af+=dt;I.basc=I.roul=I.bombe=false;return}
 h.inv-=dt;h.bascCd-=dt;h.roulCd-=dt;h.atkCd-=dt*(1+.15*CA('frenesie'));h.atkT-=dt;h.comboT-=dt;h.jeuT-=dt;h.bloque-=dt;h.arretT-=dt;h.sulfT-=dt;h.recul*=.8;h.sale=max(0,h.sale-dt*.012);
 if(h.furT>0){h.furT-=dt;if((G.n&3)===0)part('etin',h.x+rr(-6,6),h.y,rr(4,24),rr(-10,10),rr(-6,6),rr(30,70),.4,'#ffb02e',1,0)}
 if(I.basc)bascule(h);if(I.bombe)bombe(h);
 let mx=I.mx,my=I.my,m=hyp(mx,my);if(m>1){mx/=m;my/=m;m=1}if(h.bloque>0){mx=my=m=0}
 if(I.roul&&h.roulCd<=0&&h.bloque<=0){h.saut=m<=.2&&!G.mode?1:0;if(m>.2){h.rdx=mx/m;h.rdy=my/m}else if(h.saut){h.rdx=h.rdy=0}else{h.rdx=cos(h.dir*PI/4);h.rdy=sin(h.dir*PI/4)}h.roulT=.34;h.roulCd=.6;if(CA('parapluie')){const n=effaceTirs(h.x,h.y-11,26+12*CA('parapluie'),false);if(n)chiffre(h.x,h.y-34,'PARAPLUIE ! ×'+n,'#ff9ab0',1,.7)}
h.jeuT=0;h.atkT=0;fumee(h.x,h.y,2,3,'#8088a0')}
 I.basc=I.roul=I.bombe=false;
 // cible la plus proche (pour choisir mêlée ou distance, et viser seul si le pouce ne penche pas)
 let cb=null,cd=1e9;for(const e of ENN){if(e.mort||!e.actif)continue;const d=hyp(e.x-h.x,e.y-e.hc-(h.y-8));if(d<cd){cd=d;cb=e}}h.cible=cb;h.cibleD=cd;
 const vise=hyp(I.ax,I.ay)>.2,auto=!G.mode&&G.autoF>0&&G.tues===G.autoK&&cb&&cd<90,tirA=I.tir||auto;   // tour 2 : débutant qui n'a rien tué en 60 s : le katana frappe une fois tout seul (« TU VOIS ? »)
 if(auto&&cd>34&&!(h.elan>0)){h.elan=.2;h.ex=(cb.x-h.x)/(hyp(cb.x-h.x,cb.y-h.y)||1);h.ey=(cb.y-h.y)/(hyp(cb.x-h.x,cb.y-h.y)||1)}
 if(vise)h.aim=atan2(I.ay,I.ax);else if(tirA&&cb&&cd<230)h.aim=atan2(cb.y-cb.hc-(h.y-10),cb.x-h.x);else if(I.tir&&!INTER.on&&hyp(INTER.x-h.x,INTER.y-h.y)<70)h.aim=atan2(INTER.y-10-(h.y-8),INTER.x-h.x);else if(m>.2&&!I.tir)h.aim=atan2(my,mx);
 // déplacement
 let v=86*(h.furT>0?1.15:1)*(1+.1*CA('vitesse'));if(h.sulfT>0)v*=.5;
 if(h.roulT>0){h.roulT-=dt;bouge(h,h.rdx*205*dt,h.rdy*205*dt,4);if(h.roulT<=0&&h.saut){h.saut=0;jouer(h,'atterrit',.24,0);fumee(h.x,h.y,1,3,'#8088a0')}}
 else{bouge(h,mx*v*dt-cos(h.aim)*h.recul*18*dt,my*v*dt-sin(h.aim)*h.recul*18*dt,4);if(h.elan>0){h.elan-=dt;bouge(h,h.ex*120*dt,h.ey*120*dt,4)}}
 pieds(h,6);
 // frappe
 if(tirA&&h.bloque<=0&&h.roulT<=0)attaque(h,dt);else h.chauf=max(0,h.chauf-dt*3);
 const s=h.sw;if(s.t<s.d+.2){s.t+=dt;if(!s.fait&&s.t>=s.d*.42){s.fait=1;frappe(h,s.arme,s.mult)}}
 // direction du corps : la visée quand on frappe, sinon la marche
 const fa=(I.tir||h.atkT>0)?h.aim:m>.2?atan2(my,mx):null;if(fa!==null&&h.roulT<=0)h.dir=((rond(fa/(PI/4))%8)+8)%8;
 // animation
 let an;h.mv=m>.2?1:0;
 if(I.tir||h.atkT>0)h.idle=0;
 if(h.roulT>0)an=h.saut?'saut':h.omb?'ruee':'roulade';else if(h.jeuT>0)an=h.jeu;else if(h.atkT>0)an=h.atkAn;
 else if(m>.2){const md=atan2(my,mx),dd=I.tir?cos(angDiff(md,h.aim)):1;an=h.furT>0&&m>.7?'sprint':dd<-.35?'reculons':dd<.4?'pasCote':m>.7?'course':'marche';
  if(h.vite&&m>.7&&h.lastMv!==undefined&&abs(angDiff(h.lastMv,md))>2.5){jouer(h,'demiTour',.22,0);an='demiTour'}h.lastMv=md;h.vite=m>.7?1:0;h.idle=0}
 else{if(h.vite){h.vite=0;h.arretT=.28;fumee(h.x,h.y,1,2,'#8088a0')}
  if(h.arretT>0)an='arret';else if(h.parleT>0){an='parle';h.parleT-=dt}else{h.idle+=dt;an=h.idle>22?'dort':h.idle>14?'assis':(h.idle%9)>7.2?((flo(h.idle/9)&1)?'attente3':'attente2'):'attente'}}
 if(an!==h.an){h.an=an;h.af=0}else h.af+=dt;
 if(h.an==='course'&&(G.n%14)===0)part('eclab',h.x,h.y+1,0,rr(-8,8),rr(-4,4),rr(14,26),.3,'#8fa0d0',1,90);
 if(h.furie>=100)gagneFurie(h,0)}
function heroImage(h){const an=ANIMS[h.an]?h.an:h.jeuT>0&&ANIMS[h.jeu]?h.jeu:'attente',A=ANIMS[an],f=flo(h.af*A.fps),fr=A.once?min(A.n-1,f):f%A.n;return heroSpr(an,fr,h.dir,h.furT>0?((G.n>>2)&1):h.omb,h.mv&&ATKMV[an]?1:0,min(2,flo(h.sale)))}
