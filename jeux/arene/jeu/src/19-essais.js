// ====================================================================
// KAGÉ — 19 ESSAI DES MÉCANIQUES (docs/mecanique.md, section 4)
// Trois règles jouables deux minutes chacune dans le parvis du sceau, toutes
// derrière G.mode : 'maree' (un nid crache une foule, les gros lâchent une arme),
// 'boucherie' (six gros démons qu'on découpe, on lance leurs têtes),
// 'mains' (Jour = katana, Ombre = sulfateuse, ils tirent trois fois plus, série).
// La tranche normale (G.mode vide) ne passe par aucune de ces fonctions.
// Crochets ailleurs : pas()/touchesPanneaux()/demarre() 18, titre()/interface_() 16,
// attaque() 09, effraie/majDemons/blesse/tue 11, rendu 15, lumière 07, robot 14,
// gagneXp/sauver 12. Accès direct : ?essai=maree|boucherie|mains · ?montre=choix.
// ====================================================================
const ESSQ=Q.get('essai')||'';
const MODES={
 maree:{nom:'LA MARÉE',c:'#ff8a5a',dur:240,sous:'CASSE LE NID. LES GROS LÂCHENT UNE ARME.',
  l:"UN NID CRACHE DES DÉMONS SANS ARRÊT, JUSQU'À SOIXANTE. LES GROS LÂCHENT UNE ARME POUR 40 S. MARCHER DANS LE SANG REMPLIT LA FURIE. CASSE LE NID."},
 boucherie:{nom:'LA BOUCHERIE',c:'#ff4a3a',dur:180,sous:'SIX GROS. À MI-VIE ILS PERDENT UN MORCEAU.',
  l:'SIX DÉMONS DEUX FOIS PLUS GRANDS, QUATRE FOIS PLUS SOLIDES. À MI-VIE : UN BRAS OU LES JAMBES EN MOINS. RAMASSE LES TÊTES, TON PROCHAIN TIR LES LANCE.'},
 mains:{nom:'DEUX MAINS',c:'#c8a0ff',dur:120,sous:'JOUR = KATANA. OMBRE = SULFATEUSE.',
  l:"DEUX MINUTES DE VAGUES. JOUR = KATANA, OMBRE = SULFATEUSE. LES DÉMONS TIRENT TROIS FOIS PLUS. SANS ÊTRE TOUCHÉ, LA SÉRIE MULTIPLIE L'OR. 25 D'AFFILÉE = UNE BOMBE."}};
const ORDRE=['maree','boucherie','mains'];
const COURT={katana:'KATANA',chaine:'CHAÎNE-FOUET',sulf:'SULFATEUSE',etoiles:'ÉTOILES'},ARMES4=['katana','chaine','sulf','etoiles'];
// la salle : le parvis du sceau (une seule porte, à l'ouest) ; le nid au fond, à l'est
const SALLE={x0:89*TU,y0:12*TU,x1:123*TU,y1:35*TU,hx:100*TU,hy:24*TU+8,nx:114*TU,ny:24*TU+6};
let ES=null;          // état de l'essai en cours (créé au lancement, jamais par image)
let ESC=1;
const ZESS=1.6;      // plafond du zoom arrière dans l'essai : le parvis touche le bord est de la carte, au-delà la caméra le colle à droite            // échelle du démon en train d'être dessiné (2 pour les gros de la Boucherie)
// réserves fixes : objets au sol (arme, tête, membre), têtes lancées, morts par éclaboussure en attente
const PK=reserve(16,()=>({k:'',a:'',s:null,x:0,y:0,z:0,vx:0,vy:0,vz:0,vie:0,af:0}));
const PJ=reserve(6,()=>({s:null,x:0,y:0,z:0,vx:0,vy:0,vie:0,max:1,rot:0}));
const FQ=[];for(let i=0;i<96;i++)FQ.push(null);let nFQ=0;
// le sang de l'essai ne doit pas rester dans la vraie partie : photo du sol de la salle, remise à chaque lancement
let SNAP=null,SNAPH=null,SNAPT=null;
function photoSalle(){if(SNAP)return;SNAP=mkCv(SALLE.x1-SALLE.x0,SALLE.y1-SALLE.y0);SNAP.getContext('2d').drawImage(SOL,SALLE.x0,SALLE.y0,SNAP.width,SNAP.height,0,0,SNAP.width,SNAP.height);SNAPH=HUM.slice();SNAPT=sangT.slice()}
function remetSalle(){if(!SNAP)return;solx.clearRect(SALLE.x0,SALLE.y0,SNAP.width,SNAP.height);solx.drawImage(SNAP,SALLE.x0,SALLE.y0);HUM.set(SNAPH);sangT.set(SNAPT)}
function videEffets(){for(const p of PART)p.vie=0;for(const m of MORC)m.vie=0;for(const e of EMP)e.vie=0;for(const n of NUMS)n.vie=0;for(const b of BULLES)b.vie=0;for(const a of ANN)a.vie=0;
 for(const f of FUS)f.vie=0;for(const f of ECL)f.vie=0;for(const p of PK)p.vie=0;for(const p of PJ)p.vie=0;for(let i=0;i<nFQ;i++)FQ[i]=null;nFQ=0}

// ---------- lancement, sortie
function lanceEssai(mode){if(!MODES[mode])return;photoSalle();nouvellePartie();ENN.length=0;nT=0;videEffets();remetSalle();
 G.mode=mode;G.etat='jeu';G.fait.boss=1;G.quete=6;setPorte('boss',0);
 const h=G.h;h.x=SALLE.hx;h.y=SALLE.hy;h.lx=h.x;h.ly=h.y;h.dir=0;h.aim=0;h.st.vitalite=3;h.pv=pvMax(h);h.bombes=mode==='mains'?0:2;
 G.check.x=h.x;G.check.y=h.y;G.zone=zoneDe(h.x,h.y);decouvre(G.zone);G.nbZone0=0;
 ES={mode,t:0,tFin:0,issue:'',finT:0,nid:null,vagueT:1.2,grosT:8,derniere:'',armeK:'',armeT:0,armeS:-1,armeTxt:'',ramasse:0,vivants:0,maxEcran:0,
  vague:0,gros:0,membres:0,lances:0,mun:0,munS:[null,null,null],lanceCd:0,furAcc:0,
  serie:0,serieMax:0,tues0:0,touches0:0,or0:0,orBonus:0,eclipses:0,sec:-1,tTxt:''};
 if(mode==='maree')ES.nid=naitNid();
 else if(mode==='boucherie')vagueBoucherie();
 else{h.armes.katana=2;h.armes.sulf=2;h.melee='katana';h.dist='sulf';vagueMains()}
 banniere(MODES[mode].nom,MODES[mode].sous,2.6);centreCamera();son('dong')}
function retourTitre(){ES=null;videEffets();remetSalle();nouvellePartie();G.etat='titre';centreCamera()}
function quitteEssai(){if(ES&&!ES.issue){ES.issue='ABANDON';ES.tFin=ES.t}G.etat='choix'}
function finit(issue,d){if(ES.issue)return;ES.issue=issue;ES.finT=d;ES.tFin=ES.t}
// appelé par demarre() : accès direct par l'adresse
function demarreEssai(){if(ESSQ&&MODES[ESSQ])lanceEssai(ESSQ);if(MONTRE==='choix')G.etat='choix'}
function touchesEssai(k){
 if(G.etat==='choix'){if(k>=1&&k<=3)lanceEssai(ORDRE[k-1]);else if(k===4)retourTitre();return true}
 if(G.etat==='bilan'&&ES){if(k===1||k===9)lanceEssai(ES.mode);else if(k===2)G.etat='choix';else if(k===3)retourTitre();return true}
 if(G.etat==='titre'&&k===2){G.etat='choix';return true}
 return false}

// ---------- chaque pas de simulation (à la place de majZones)
function majEssai(dt){const h=G.h,E=ES;if(!E)return;
 if(!E.issue)E.t+=dt;
 let viv=0,tir=0,gros=0;for(const e of ENN){if(e.mort||e.ty>=8)continue;viv++;if(e.ty===1||e.ty===2)tir++;if(e.gros)gros++}
 E.vivants=viv;E.gros=gros;if(viv>E.maxEcran)E.maxEcran=viv;G.nbZone=viv;
 // morts en attente (éclaboussures qui ont achevé quelqu'un)
 if(nFQ){const n=nFQ;nFQ=0;for(let i=0;i<n;i++){const o=FQ[i];FQ[i]=null;if(o&&!o.mort)tue(o,'etoiles',rv()-.5,rv()-.5)}}
 if(E.mode==='maree')majMaree(dt,viv,tir);else if(E.mode==='boucherie')majBoucherie(dt,gros);else majMains(dt,viv);
 // le sang frais au sol remplit la Furie quand on marche dedans (Marée, Boucherie)
 if(E.mode!=='mains'&&!h.mort){const w=humide(h.x,h.y),mv=abs(h.dx_)+abs(h.dy_);
  if(w>30&&mv>.25&&h.furT<=0){E.furAcc+=dt*15*min(1,w/140);if(E.furAcc>=1){const n=flo(E.furAcc);E.furAcc-=n;gagneFurie(h,n)}if((G.n&7)===0)part('etin',h.x+rr(-4,4),h.y,2,0,0,rr(20,40),.35,'#ff5a40',1,0)}
  // « frais » : le sang de la salle sèche (la maille HUM s'efface doucement)
  if((G.n&3)===0){const c0=SALLE.x0>>3,c1=SALLE.x1>>3,r0=SALLE.y0>>3,r1=SALLE.y1>>3;for(let r=r0;r<r1;r++){const b=r*HMW;for(let c=c0;c<c1;c++)if(HUM[b+c])HUM[b+c]--}}}
 majPK(dt);majPJ(dt);
 // dans la foule, trois bulles au plus (sinon un mur de cris cache le combat)
 if(E.mode==='maree'){let nb=0;for(const b of BULLES)if(b.vie>0&&++nb>3)b.vie=0}
 if(E.lanceCd>0)E.lanceCd-=dt;
 if(E.mun>0&&h.inp.tir&&!h.mort&&E.lanceCd<=0&&h.roulT<=0){E.lanceCd=.45;E.mun--;const s=E.munS[E.mun];E.munS[E.mun]=null;lance(h,s)}
 // fin : temps, mort, ou victoire (posée par chaque mode)
 if(!E.issue&&E.t>=MODES[E.mode].dur)finit(E.mode==='mains'?'DEUX MINUTES TENUES':'TEMPS ÉCOULÉ',1.2);
 if(h.mort&&!E.issue)finit('TOMBÉ AU COMBAT',1);
 if(E.issue){E.finT-=dt;if(E.finT<=0){G.etat='bilan';h.inp.tir=false}}}

// ---------- LA MARÉE
function naitNid(){const e={k:'dem',ty:8,x:SALLE.nx,y:SALLE.ny,vx:0,vy:0,pv:NIDPV,pvM:NIDPV,col:0,r:15,hc:26,st:'nid',t:0,T:1,af:0,face:-1,zone:'boss',os:0,vu:1,actif:true,flash:0,cd:0,
  mort:'',mortT:0,mdx:0,mdy:1,inv:0,tape:0,lx:0,ly:0,sp:0,pa:0,pd:1,dx_:0,dy_:0,crache:0,n:0,sgT:0};ENN.push(e);return e}
function majNid(e,dt){e.af+=dt;if(e.flash>0)e.flash-=dt;if(e.crache>0)e.crache-=dt;e.vu=1;e.actif=!G.h.mort;
 if(e.mort){const i=ENN.indexOf(e);if(i>=0)ENN.splice(i,1);return}
 e.col=ES?flo(ES.t/8)&1:0;
 e.sgT-=dt;if(e.sgT<=0&&e.pv<e.pvM*.66){e.sgT=e.pv<e.pvM*.33?.05:.14;part('sang',e.x+rvr(-8,8),e.y,rvr(4,30),rvr(-20,20),rvr(-10,10),rvr(0,30),1,SGC[3],1,300);compteSang(1)}}
function nidMeurt(e){e.mort='nid';G.flash=1;G.secousse=12;G.gel=.25;son('bombe');for(let k=0;k<3;k++)eclate(e,2);pluie(e.x,e.y,40,120,170);tache(e.x,e.y,20);
 for(let k=0;k<5;k++)fusee(e.x+rvr(-20,20),e.y,40,rvr(-90,90),rvr(-60,60));anneau(e.x,e.y-20,8,160,'#ffffff',.6);eclair(e.x,e.y-20,240,'rouge',1,.6);
 finit('LE NID EST BRISÉ !',3.2);G.h.inv=9;banniere('LE NID EST BRISÉ !','LA FOULE ÉCLATE AVEC LUI.',3)}
const NIDPV=2900;
const cibleMaree=t=>t<12?18:t<35?32:t<60?46:60;
function majMaree(dt,viv,tir){const E=ES,N=E.nid;
 // la Furie… et les armes ramassées
 if(E.armeK){E.armeT-=dt;const s=Math.ceil(E.armeT);if(s!==E.armeS){E.armeS=s;E.armeTxt=COURT[E.armeK]+' '+s+' S'}
  if(E.armeT<=0){const h=G.h;h.armes[E.armeK]=E.armeK==='chaine'||E.armeK==='etoiles'?0:h.armes[E.armeK];E.armeK='';h.melee='chaine';h.dist='etoiles';chiffre(h.x,h.y-34,'ARME RENDUE','#9c9cac',1,1)}}
 if(E.issue){if(N&&N.mort&&(G.n%3)===0){for(const e of ENN)if(!e.mort&&e.ty<8){tue(e,'etoiles',rv()-.5,rv()-.5);break}}return}
 if(!N||N.mort)return;
 // vagues : le nid crache par paquets jusqu'à la cible du moment (18, 32, 46, puis 60)
 E.vagueT-=dt;if(E.vagueT<=0){E.vagueT=1.2;const c=cibleMaree(E.t);let n=min(c-viv,8+flo(E.t/5));let t2=tir;
  for(let i=0;i<n;i++){const ty=t2<4&&i===0?(E.t>50&&rnd()<.35?2:1):0;if(ty)t2++;naitPres(ty,N.x-10,N.y,58)}
  if(n>0){N.crache=.3;son('ploc');for(let k=0;k<8;k++)part('etin',N.x+rr(-6,6),N.y,rr(30,50),rr(-60,20),rr(-30,30),rr(20,60),.5,N.col?'#c080ff':'#ffd24a',1,90)}}
 // un gros toutes les quinze secondes : il porte une arme (au hasard, jamais deux fois la même de suite)
 E.grosT-=dt;if(E.grosT<=0){E.grosT=15;const e=naitPres(3,N.x-24,N.y,40);if(e){let k;do k=ARMES4[flo(rnd()*4)];while(k===E.derniere);E.derniere=k;e.arme=k;bulle(e,'À QUI LE '+COURT[k]+' ?',1.6,-40)}}}
function naitPres(ty,x,y,R){for(let k=0;k<10;k++){const a=rnd()*TAU,d=R*(.35+rnd()*.65),px=x+cos(a)*d,py=y+sin(a)*d*.8;
  if(px<96*TU||px>121*TU||py<14*TU||py>33*TU||!libre(px,py,6))continue;const e=nait(ty,px,py,'boss',0);e.t=.35;return e}return null}
function prendArme(k){const h=G.h,E=ES;E.armeK=k;E.armeT=40;E.armeS=-1;E.ramasse++;h.armes[k]=3;if(ARMES[k].melee)h.melee=k;else h.dist=k;
 jouer(h,'ramasse',.3,.1);eclair(h.x,h.y-10,110,'or',1,.4);anneau(h.x,h.y-10,4,60,'#ffd24a',.4);son('niv');banniere(ARMES[k].nom+' !','À TOI POUR 40 SECONDES.',1.8)}
// l'arme du moment décide seule entre mêlée et distance (crochet dans attaque)
function armeEssai(h,melee){const E=ES;if(!E)return melee;
 if(E.mode==='mains'){if(h.omb){h.dist='sulf';return false}h.melee='katana';return true}
 if(E.mode==='maree'&&E.armeK)return!!ARMES[E.armeK].melee;
 return melee}

// ---------- LA BOUCHERIE
const BOUCH=9;     // « quatre fois plus solides » (au robot, la Boucherie dure ~40 s : monter ici pour l'allonger)
function naitGros(ty,tx,ty_){const D=DEM[ty],e=nait(ty,tx*TU,ty_*TU,'boss',0);e.gros=1;e.pv=e.pvM=D.pv*BOUCH;e.r=D.r*2;e.hc=D.hc*2;e.sg2=0;e.tr=0;
 fumee(e.x,e.y,8,12,'#b48cff');anneau(e.x,e.y-10,6,40,'#ff3020',.4);return e}
function vagueBoucherie(){const E=ES;E.vague++;
 if(E.vague===1){naitGros(3,112,20);naitGros(2,113,29);naitGros(0,107,24)}
 else{naitGros(1,117,17);naitGros(4,118,24.5);naitGros(2,110,31);banniere('ET DE TROIS !','LES SUIVANTS ARRIVENT.',1.8);G.secousse=5;son('dong')}}
function majBoucherie(dt,gros){const E=ES,h=G.h;
 if(!E.issue){if(E.vague===1&&(gros===0||E.t>60))vagueBoucherie();else if(E.vague===2&&gros===0&&!nFQ)finit('BOUCHERIE TERMINÉE',2.4)}
 for(const e of ENN){if(!e.gros||e.mort)continue;
  if(!e.mut&&e.pv<e.pvM*.5)mutile(e);
  if(e.mut){e.sg2-=dt;if(e.sg2<=0){e.sg2=.06;const z=e.rampe?3:e.hc*1.15;part('sang',e.x+e.face*-e.r*.3,e.y,z,rvr(-30,30)-e.face*20,rvr(-14,14),rvr(10,60),1,SGC[rv()<.5?4:3],rv()<.4?2:1,300);compteSang(1)}
   e.tr-=dt;if(e.tr<=0){e.tr=.22;tache(e.x+rvr(-3,3),e.y+rvr(-2,2),e.rampe?3.2:2.2)}}}}
function mutile(e){const E=ES,D=DEM[e.ty],tireur=e.ty===1||e.ty===2||e.ty===4;e.mut=1;E.membres++;e.st='marche';e.t=0;e.cd=1;
 const s=tireur?morcSpr(D.pal,6):morcSpr(D.pal,4);posePK('membre','',s,e.x,e.y,e.hc,rvr(-70,70),rvr(-40,40),rvr(110,160));
 if(tireur){e.ia=iaDesarme;bulle(e,pick(['MON BRAS !','RENDS-MOI ÇA !','JE TIRAIS BIEN, POURTANT...']),1.5,-e.hc*2-8)}
 else{e.rampe=1;e.ia=iaRampe;bulle(e,pick(['MES JAMBES !','JE RAMPE ET JE TE MORDS !','ATTENDS-MOI !']),1.5,-e.hc-8)}
 gerbe(e.x,e.y,e.hc,30,rv()*TAU,170,.9);geyser(e.x,e.y,e.hc,18,1.2);tache(e.x,e.y,9);G.secousse=max(G.secousse,6);G.gel=max(G.gel,.08);son('ploc');
 chiffre(e.x,e.y-e.hc*2-10,tireur?'DÉSARMÉ !':'DÉMEMBRÉ !','#ff5a40',2,1.1)}
// sans arme : il fonce et cogne ; sans jambes : il rampe en laissant une traînée
function iaDesarme(e,dt,d,ux,uy,h){const v=max(22,DEM[e.ty].v*1.3);if(sin(e.af*7)>-.3)bouge(e,ux*v*dt,uy*v*dt,6);if(d<e.r+5)heroTouche(h,ux,uy)}
function iaRampe(e,dt,d,ux,uy,h){const k=max(0,sin(e.af*4));bouge(e,ux*30*k*dt,uy*30*k*dt,5);if(d<e.r+3)heroTouche(h,ux,uy)}
function lance(h,s){let p=null;for(const q of PJ)if(q.vie<=0){p=q;break}if(!p)return;const a=h.aim;
 p.s=s;p.x=h.x+cos(a)*8;p.y=h.y+sin(a)*4;p.z=12;p.vx=cos(a)*250;p.vy=sin(a)*250;p.vie=p.max=.8;p.rot=0;ES.lances++;jouer(h,'etoiles',.25,0);son('fouet');
 chiffre(h.x,h.y-34,'ET UNE TÊTE !','#ffe46a',1,.6)}
function majPJ(dt){for(const p of PJ){if(p.vie<=0)continue;p.vie-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=dt*16;p.z=12+sin((1-p.vie/p.max)*PI)*16;
  if((G.n&1)===0)part('sang',p.x,p.y,p.z,rvr(-10,10),rvr(-6,6),rvr(0,20),1,SGC[3],1,300);
  let tape=p.vie<=0||mur(p.x,p.y);if(!tape)for(const e of ENN){if(e.mort||!e.actif)continue;const dx=p.x-e.x,dy=p.y-e.y,r=e.r+5;if(dx*dx+dy*dy<r*r){tape=true;break}}
  if(tape){p.vie=0;explose(p.x,p.y)}}}
function explose(x,y){for(const e of ENN){if(e.mort||!e.actif)continue;const ax=e.x-x,ay=e.y-y,d=hyp(ax,ay);if(d>50+e.r)continue;blesse(e,42,'bombe',ax/(d||1),ay/(d||1))}
 pluie(x,y,14,40,80);sang(x,y,10,16,120,0,0);tache(x,y,10);anneau(x,y-8,4,60,'#ff4030',.35);eclair(x,y-8,120,'rouge',1,.25);G.secousse=max(G.secousse,7);G.gel=max(G.gel,.05);son('bombe');
 chiffre(x,y-26,'BOUM !','#ff7a6a',2,.9)}

// ---------- DEUX MAINS
const VMAINS=[[0,0,0,1,1,2,0],[0,0,1,1,2,2,3,0],[0,0,0,1,2,2,4,1],[1,1,2,2,4,3,0,0]];
function vagueMains(){const E=ES,L=VMAINS[E.vague++%VMAINS.length],h=G.h;
 for(let i=0;i<L.length;i++)for(let k=0;k<20;k++){const x=rr(97,120)*TU,y=rr(14.5,32.5)*TU;if(!libre(x,y,7)||hyp(x-h.x,y-h.y)<130)continue;nait(L[i],x,y,'boss',0);break}
 E.vagueT=40;banniere('VAGUE '+E.vague,E.vague===1?'TAPE À DROITE : JOUR KATANA, OMBRE SULFATEUSE.':'',1.8)}
function majMains(dt,viv){const E=ES,h=G.h;
 if(!E.issue){E.vagueT-=dt;if(viv<=1||E.vagueT<=0)vagueMains()}
 // ils tirent trois fois plus : les délais filent trois fois plus vite ; les tofus crachent des anneaux clairs et sombres
 for(const e of ENN){if(e.mort||e.ty>=8||!e.actif||e.st!=='marche')continue;e.cd-=dt*2;if(e.ty===4)e.acc+=dt*2;
  if(e.ty===0){if(e.mt===undefined){e.mt=rr(.5,1.5);e.n2=0}e.mt-=dt;if(e.mt<=0&&hyp(e.x-h.x,e.y-h.y)<220){e.mt=rr(1.3,2.1);e.n2++;tirAnneau(e.x,e.y-6,6,48,e.n2&1,rnd()*TAU)}}}
 // la série : les morts sans être touché ; elle multiplie l'or ; tous les 25, une bombe
 const dk=G.tues-E.tues0;E.tues0=G.tues;
 for(let i=0;i<dk;i++){E.serie++;if(E.serie%25===0){h.bombes++;E.eclipses++;banniere(E.serie+' D\'AFFILÉE !','UNE ÉCLIPSE EN PLUS : BOUTON BOMBE.',2.2);son('niv');anneau(h.x,h.y-10,6,90,'#ffffff',.5)}}
 if(E.serie>E.serieMax)E.serieMax=E.serie;
 if(G.touches!==E.touches0){E.touches0=G.touches;if(E.serie>=3)chiffre(h.x,h.y-40,'SÉRIE CASSÉE','#9c9cac',1,1.2);E.serie=0}
 const mult=1+flo(E.serie/10),dor=h.or-E.or0;if(dor>0&&mult>1){h.or+=dor*(mult-1);E.orBonus+=dor*(mult-1)}E.or0=h.or}

// ---------- quand un démon meurt (crochet à la fin de tue)
function tueEssai(e,arme,dx,dy){const E=ES;if(!E)return;
 // pas de butin « +1 » dans l'essai (il gonflerait les cœurs) : celui que tue() vient de poser est retiré
 // dans la Marée, une seule médaille par mort (la foule en lâcherait 170 à la fois, chacune avec sa lumière)
 let med=E.mode==='maree'?1:9;for(const p of BUTINS){if(p.k==='objet'&&p.vie>9000)p.vie=0;else if(p.k==='med'&&p.vie===4.2&&--med<0)p.vie=0}
 if(E.mode==='maree'){
  if(e.arme){posePK('arme',e.arme,null,e.x,e.y,8,rvr(-30,30),rvr(-20,20),120);e.arme=''}
  // chaque mort éclabousse et blesse un peu les voisins (une mort peut en appeler une autre, au pas suivant)
  let n=0;for(const o of ENN){if(o===e||o.mort||o.ty>=8||!o.actif)continue;const ax=o.x-e.x,ay=o.y-e.y;if(ax*ax+ay*ay>32*32)continue;
   o.pv-=3;o.flash=.1;n++;part('sang',o.x,o.y,o.hc,ax*2,ay*2,rvr(20,60),1,SGC[4],2,300);if(o.pv<=0&&!o.fq&&nFQ<FQ.length){o.fq=1;FQ[nFQ++]=o}}
  if(n)sang(e.x,e.y,e.hc,4+n*2,100,0,0)}
 if(e.gros){e.mort='tete';e.mortT=0;e.ang=rv()*TAU;e.colle=0;const dc=decoupe(e.sm,COU[e.ty]);
  posePK('tete','',dc.t,e.x,e.y,e.hc*1.4,dx*rvr(60,110)+rvr(-30,30),dy*rvr(50,90)+rvr(-20,20),rvr(120,170));
  geyser(e.x,e.y,e.hc*1.4,30,1.4);gerbe(e.x,e.y,e.hc,24,atan2(dy,dx),180,.8);tache(e.x,e.y,12);G.secousse=max(G.secousse,8);G.gel=max(G.gel,.1);
  bulle(e,pick(['OÙ EST MA TÊTE ?','JE VOIS PLUS RIEN !','PRENDS-LA, ELLE EST À TOI.']),1.3,-e.hc-10)}}

// ---------- objets au sol : arme (Marée), tête ou membre (Boucherie) ; on les prend en passant dessus
function posePK(k,a,s,x,y,z,vx,vy,vz){let p=null;for(const q of PK)if(q.vie<=0){p=q;break}if(!p)return null;p.k=k;p.a=a;p.s=s;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;p.vie=k==='arme'?25:60;p.af=0;return p}
function majPK(dt){const h=G.h,E=ES;for(const p of PK){if(p.vie<=0)continue;p.vie-=dt;p.af+=dt;
  if(p.z>0||p.vz>0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=380*dt;if(solide(p.x,p.y)){p.x-=p.vx*dt;p.y-=p.vy*dt;p.vx=-p.vx*.5;p.vy=-p.vy*.5}
   if(p.z<=0){p.z=0;if(abs(p.vz)>40){p.vz=-p.vz*.4;p.vx*=.6;p.vy*=.6;if(p.k!=='arme')tache(p.x,p.y,2)}else{p.vz=0;p.vx=p.vy=0}}}
  if(p.k!=='arme'&&(G.n&15)===0&&p.af<6)part('sang',p.x,p.y,1,rvr(-6,6),rvr(-4,4),rvr(0,10),.8,SGC[3],1,300);
  if(h.mort||p.af<.4||p.z>6)continue;const dx=h.x-p.x,dy=h.y-p.y;if(dx*dx+dy*dy>13*13)continue;
  if(p.k==='arme'){p.vie=0;prendArme(p.a)}
  else if(E.mun<3){p.vie=0;E.munS[E.mun++]=p.s;chiffre(h.x,h.y-32,p.k==='tete'?'TÊTE PRISE':'MORCEAU PRIS','#ffe46a',1,.8);son('med')}}}

// ---------- dessin
// le gros de la Boucherie : tout son dessin (même sa mort) passe par une échelle 2 autour de ses pieds ;
// sans jambes, il est couché et rampe tête en avant
function grosTransform(g,o){const ax=rond(o.x-CX),ay=rond(o.y-CY),S=o.sc||2;ESC=S;   // o.sc : taille des variantes de la partie principale (13)
 if(o.rampe&&!o.mort){const a=(o.face<0?-1:1)*1.35,c=cos(a)*S,s=sin(a)*S;g.setTransform(c,s,-s,c,ax-(c*ax-s*ay),ay-2-(s*ax+c*ay))}
 else g.setTransform(S,0,0,S,(1-S)*ax,(1-S)*ay)}

// le nid : une lanterne géante, son œil, ses gouttes ; elle enfle quand elle crache
// 09/12 : le Nid sombre n'est plus cyan (couleur réservée aux tirs) : sa lanterne est reteinte en violet d'Ombre, une fois
let NIDT=null;function nidTeinte(s){if(!NIDT){NIDT=mkCv(s.c.width,s.c.height);const x=NIDT.getContext('2d');x.filter='hue-rotate(105deg)';x.drawImage(s.c,0,0)}return NIDT}
function dessineNid(g,e){const s=e.col?sp('la01',()=>mkLanterne(0,1)):sp('la20',()=>mkLanterne(2,0)),k=e.crache>0?6:5,w=s.c.width*k,hh=s.c.height*k,bob=rond(sin(e.af*2)*2),x=rond(e.x-CX-w/2),y=rond(e.y-CY-hh-8+bob);
 g.fillStyle='rgba(4,2,12,.5)';g.fillRect(rond(e.x-CX-20),rond(e.y-CY-2),40,4);g.fillRect(rond(e.x-CX-14),rond(e.y-CY-3),28,6);
 const sil=variant(s,'s');for(let i=0;i<4;i++)g.drawImage(sil,x+(i===0?-2:i===1?2:0),y+(i===2?-2:i===3?2:0),w,hh);
 g.drawImage(e.col&&Q.get('braise')!=='0'?nidTeinte(s):s.c,x,y,w,hh);if(e.flash>0){g.globalAlpha=.6;g.drawImage(variant(s,'w'),x,y,w,hh);g.globalAlpha=1}
 const cx=rond(e.x-CX),cy=y+rond(hh*.47);g.fillStyle='#0c0408';g.fillRect(cx-9,cy-5,18,10);g.fillStyle=e.col?'#c080ff':'#ffe46a';g.fillRect(cx-7,cy-3,14,6);
 const px=clamp(rond((G.h.x-e.x)/40),-4,4);g.fillStyle='#0c0408';g.fillRect(cx-2+px,cy-3,4,6);g.fillStyle='#ff3020';g.fillRect(cx-1+px,cy-1,2,2)}
// par-dessus la lumière : objets au sol, têtes en vol, arme portée par les gros
function dessineEssai(g){const t=G.t;
 for(const p of PK){if(p.vie<=0)continue;if(p.vie<4&&(G.n&4))continue;const x=rond(p.x-CX),y=rond(p.y-p.z-CY);if(x<-30||y<-30||x>VW+30||y>VH+30)continue;
  if(p.k==='arme'){const b=rond(sin(p.af*4)*2);g.globalCompositeOperation='lighter';g.globalAlpha=.55+.2*sin(p.af*6);g.drawImage(LS.or,x-18,y-24+b,36,36);g.globalAlpha=1;g.globalCompositeOperation='source-over';
   const ic=ICO[ARMES[p.a].ico];g.drawImage(ic.c,x-ic.ox,y-ic.oy-6+b);if((G.n&16))drawT(g,COURT[p.a],x,y-26+b,'#ffe46a',{al:'c'})}
  else{const s=p.s;g.drawImage(s.c,x-s.ox*2,y-s.oy*2,s.c.width*2,s.c.height*2);if(p.z<=0&&(G.n&32)){g.fillStyle='#ffe46a';g.fillRect(x-1,y-s.oy*2-6,2,2)}}}
 for(const p of PJ){if(p.vie<=0||!p.s)continue;const s=tourne(p.s,flo(p.rot)&7),x=rond(p.x-CX),y=rond(p.y-p.z-CY);g.drawImage(s.c,x-s.ox*2,y-s.oy*2,s.c.width*2,s.c.height*2)}
 if(ES&&ES.mode==='maree')for(const e of ENN){if(!e.arme||e.mort)continue;const ic=ICO[ARMES[e.arme].ico],b=rond(sin(t*5)*2);g.drawImage(ic.c,rond(e.x-CX-ic.ox),rond(e.y-CY-e.hc*2-16-ic.oy+b))}}

// ---------- interface : bandeau de l'essai, choix, bilan
function mmss(s){s=flo(s);return flo(s/60)+':'+(s%60<10?'0':'')+(s%60)}
function hudEssai(g){const E=ES;if(!E)return;const M=MODES[E.mode],h=G.h,tt=E.issue?E.tFin:E.t,sec=flo(tt);
 if(sec!==E.sec||E.mode==='maree'&&(G.n&15)===0){E.sec=sec;E.tTxt=M.nom+'   '+mmss(sec)+(E.mode==='maree'?'   '+E.vivants+' DÉMONS':'')}
 drawT(g,E.tTxt,W/2,3,M.c,{al:'c'});
 if(E.mode==='maree'){const N=E.nid,bw=min(170,W-250),bx=rond(W/2-bw/2);
  if(N){g.fillStyle='#0c0a14';g.fillRect(bx-1,13,bw+2,6);g.fillStyle=N.col?'#9040e0':'#ffb02e';g.fillRect(bx,14,rond(bw*max(0,N.pv)/N.pvM),4);
   drawT(g,N.mort?'NID BRISÉ':N.col?'NID SOMBRE : FRAPPE EN JOUR':'NID CLAIR : FRAPPE EN OMBRE',W/2,21,N.col?'#c8a8ff':'#ffd24a',{al:'c'})}
  if(E.armeK){const ax=rond(W/2)+22,y=H-18,A=ARMES[E.armeK];const fw=max(92,tw(E.armeTxt)+24);cadre(g,ax,y,fw,16,'#ffd24a','rgba(30,18,8,.85)');g.drawImage(ICO[A.ico].c,ax+1,y+1);
   drawT(g,E.armeTxt,ax+18,y+2,'#ffe8a0',{ol:''});g.fillStyle='#3a2a10';g.fillRect(ax+18,y+11,fw-22,3);g.fillStyle=E.armeT<8&&(G.n&8)?'#ff5a40':'#ffd24a';g.fillRect(ax+18,y+11,rond((fw-22)*E.armeT/40),3)}}
 else if(E.mode==='boucherie'){drawT(g,'GROS DÉMONS : '+(E.gros+(E.vague<2?3:0))+' / 6',W/2,13,'#ff9a8a',{al:'c'});
  const ax=rond(W/2)-22;if(E.mun>0)drawT(g,'PROCHAIN TIR',ax-4,H-27,'#ffe46a',{al:'r',ol:''});
  for(let i=0;i<3;i++){const x=ax-12-i*20,y=H-17;cadre(g,x-8,y,18,16,i<E.mun?'#ffe46a':'#3c3c4c','rgba(8,6,18,.7)');const s=E.munS[i];if(s)g.drawImage(s.c,x+1-s.ox,y+8-((s.c.height)>>1))}}
 else{const mult=1+flo(E.serie/10);
  if(E.serie>=2){drawT(g,'SÉRIE '+E.serie,W/2,15,E.serie>=25?'#40d0e0':E.serie>=10?'#ffd24a':'#ffe8a0',{al:'c',s:E.serie>=10?3:2});if(mult>1)drawT(g,'OR ×'+mult,W/2,E.serie>=10?38:32,'#ffd24a',{al:'c'})}
  else drawT(g,'VAGUE '+E.vague,W/2,13,'#c8a8ff',{al:'c'});
  drawT(g,h.omb?'OMBRE : SULFATEUSE':'JOUR : KATANA',W/2,H-28,h.omb?'#c8a8ff':'#ffd24a',{al:'c'})}
 bouton(g,W-56,38,52,11,'QUITTER','#8a7fb0',quitteEssai)}
function choixEssai(g){voile(g,.8);drawT(g,'ESSAI DES MÉCANIQUES',W/2,7,'#ffd24a',{al:'c',s:2});
 drawT(g,'DEUX MINUTES CHACUN. JOUE LES TROIS, DIS LAQUELLE TU RELANCES.',W/2,26,'#d8ccaa',{al:'c'});
 const gap=4,cw=flo((W-8-gap*2)/3),ch=min(124,H-64),x0=rond(W/2-(cw*3+gap*2)/2),y=38;
 for(let i=0;i<3;i++){const k=ORDRE[i],M=MODES[k],x=x0+i*(cw+gap);cadre(g,x,y,cw,ch,M.c,'rgba(26,14,34,.95)');drawT(g,M.nom,x+cw/2,y+7,M.c,{al:'c',s:tw(M.nom)*2<=cw-1?2:1});
  const L=wrap(M.l,cw-10);for(let j=0;j<L.length;j++)drawT(g,L[j],x+cw/2,y+27+j*9,'#d8ccaa',{al:'c',ol:''});
  drawT(g,'TOUCHE POUR JOUER',x+cw/2,y+ch-11,M.c,{al:'c',ol:''});zui(x,y,cw,ch,()=>lanceEssai(k))}
 bouton(g,rond(W/2-40),min(H-18,y+ch+6),80,13,'RETOUR','#9c9cac',retourTitre)}
function bilanEssai(g){const E=ES;if(!E)return;const M=MODES[E.mode],h=G.h;voile(g,.82);
 drawT(g,E.issue,W/2,7,E.issue==='TOMBÉ AU COMBAT'||E.issue==='ABANDON'?'#ff5a40':M.c,{al:'c',s:tw(E.issue)*2<W-20?2:1});drawT(g,M.nom+' - BILAN',W/2,26,'#d8ccaa',{al:'c'});
 const R=[['DÉMONS TUÉS',''+G.tues],['SANG VERSÉ',litres(G.sang)],['TEMPS',mmss(E.tFin)]];
 if(E.mode==='maree')R.push(['DÉMONS À L\'ÉCRAN (MAXIMUM)',''+E.maxEcran],['ARMES RAMASSÉES',''+E.ramasse],['NID',E.nid&&E.nid.mort?'BRISÉ':rond(100*max(0,E.nid?E.nid.pv:0)/NIDPV)+' % DE VIE']);
 else if(E.mode==='boucherie')R.push(['MEMBRES ARRACHÉS',''+E.membres],['TÊTES ET MORCEAUX LANCÉS',''+E.lances],['GROS ENCORE DEBOUT',''+(E.gros+(E.vague<2?3:0))]);
 else R.push(['SÉRIE LA PLUS LONGUE',''+E.serieMax],['OR (DONT BONUS DE SÉRIE)',h.or+' ('+E.orBonus+')'],['ÉCLIPSES GAGNÉES',''+E.eclipses]);
 for(let i=0;i<R.length;i++){const y=40+i*11;drawT(g,R[i][0],W/2-100,y,i===1?'#ff7a6a':'#9c9cac');drawT(g,R[i][1],W/2+100,y,i===1?'#ff5a40':'#ffe8a0',{al:'r'})}
 drawT(g,blagueSang(G.sang),W/2,42+R.length*11,'#e83a30',{al:'c'});
 const by=min(H-22,58+R.length*11+12);
 bouton(g,rond(W/2-170),by,104,18,'REJOUER','#ffd24a',()=>lanceEssai(E.mode));bouton(g,rond(W/2-58),by,116,18,'ESSAYER UNE AUTRE',M.c,()=>{G.etat='choix'});bouton(g,rond(W/2+66),by,104,18,'RETOUR','#9c9cac',retourTitre)}

// ---------- le robot (?auto=1) dans un essai
function butEssai(h){BOT.veut=-1;const E=ES;if(!E)return null;
 for(const p of PK)if(p.vie>0&&p.z<=0&&(p.k==='arme'||E.mun<3))return[p.x,p.y];
 if(E.nid&&!E.nid.mort)return[E.nid.x-50,E.nid.y];
 let b=null,bd=1e9;for(const e of ENN){if(e.mort||!e.actif)continue;const d=hyp(e.x-h.x,e.y-h.y);if(d<bd){bd=d;b=e}}return b?[b.x,b.y]:null}
function robotEssai(h,I,dt){const E=ES;if(!E||h.mort)return;const c=h.cible;
 if(E.mode==='maree'){const N=E.nid;let pk=null;for(const p of PK)if(p.vie>0&&p.k==='arme'&&p.z<=0){pk=p;break}
  if(pk&&hyp(pk.x-h.x,pk.y-h.y)<300)botVa(h,pk.x,pk.y);
  else if(N&&!N.mort){const dx=N.x-h.x,dy=N.y-h.y,d=hyp(dx,dy)||1;
   if(d>90)botVa(h,N.x-60,N.y+BOT.sens*24);else{I.mx=-dy/d*BOT.sens*.9-dx/d*(d<60?.6:0);I.my=dx/d*BOT.sens*.9-dy/d*(d<60?.6:0)}
   if(d<190&&(!c||c===N||h.cibleD>30)){const ay=N.y-N.hc-(h.y-10);I.ax=dx/d;I.ay=ay/(hyp(dx,ay)||1);I.ax=dx/(hyp(dx,ay)||1);I.tir=true}}}
 else if(E.mode==='boucherie'){if(E.mun<3&&(!c||h.cibleD>70))for(const p of PK)if(p.vie>0&&p.z<=0&&p.k!=='arme'){botVa(h,p.x,p.y);break}}
 else if(!I.basc&&BOT.bT<=0&&h.furT<=0){let danger=false;const hx_=h.x,hy_=h.y-11;for(let i=0;i<nT;i++){if(bC[i]===h.omb)continue;const dx=bX[i]-hx_,dy=bY[i]-hy_;if(dx*dx+dy*dy<38*38){danger=true;break}}
  if(!danger){const w=c&&h.cibleD<48?0:1;if(w!==h.omb){I.basc=true;BOT.bT=.4}}}}

Promise.all([peintCharge(),decorCharge()]).then(demarre);   // les images peintes (data URI) se décodent avant le démarrage : la première image et ?perf=1 les ont déjà
