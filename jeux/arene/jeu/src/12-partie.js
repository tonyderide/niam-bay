// ====================================================================
// KAGÉ — 12 PARTIE : l'état du jeu (G), butin et raretés, expérience et niveaux,
// coffres, interrupteur, clé, salles, quête, boutique, sauvegarde automatique.
// ====================================================================
const BUTIN=[
 {n:'CHAUSSETTE DE CHANCE',d:'ELLE SENT LA VICTOIRE. ENTRE AUTRES.',ico:7,r:0,st:'chance',v:1},
 {n:'TICKET DE MÉTRO PÉRIMÉ',d:'VALABLE DANS UNE AUTRE VIE.',ico:8,r:0,st:'adresse',v:1},
 {n:'CORNE DE TOFU',d:'FERME. TRÈS FERME.',ico:5,r:0,st:'force',v:1},
 {n:'BOL DE NOUILLES TIÈDE',d:'UN CŒUR DE PLUS. NE PAS SECOUER.',ico:6,r:1,st:'vitalite',v:1},
 {n:'TALISMAN MAL ÉCRIT',d:'« PROTECSION ». ÇA MARCHE QUAND MÊME.',ico:4,r:1,st:'chance',v:2},
 {n:'ŒIL DE PÉBROC',d:'IL TE SUIT DU REGARD.',ico:4,r:2,st:'adresse',v:2},
 {n:'DENT EN OR DE DÉMON',d:"IL NE S'EN SERVAIT PLUS.",ico:5,r:2,st:'force',v:2},
 {n:'BATTANT DE CLOCHE',d:'DONG.',ico:5,r:3,st:'force',v:3},
 {n:'MASQUE DE RECHANGE',d:'AU CAS OÙ LE PREMIER SE FENDRAIT. AH.',ico:4,r:3,st:'vitalite',v:2},
 {n:'LANTERNE DE LA DAME',d:'ELLE EN AVAIT MILLE. IL EN RESTE UNE.',ico:4,r:4,st:'chance',v:5}];
const STN={force:'FORCE',adresse:'ADRESSE',vitalite:'VITALITÉ',chance:'CHANCE'};
const STD={force:'CHAÎNE ET KATANA FRAPPENT PLUS FORT',adresse:'ÉTOILES ET SULFATEUSE PLUS FORTES, PLUS VIVES',vitalite:'UN CŒUR DE PLUS',chance:'PLUS DE BUTIN, PLUS DE COUPS CRITIQUES'};
function tireButin(){const c=stat(G.h,'chance'),x=rnd()*100-c*3;const r=x<3?3:x<15?2:x<42?1:0,l=[];for(let i=0;i<BUTIN.length-1;i++)if(BUTIN[i].r===r)l.push(i);return pick(l)}
// objets posés au sol : médailles, cœurs, clé, butin
const BUTINS=reserve(170,()=>({k:'',x:0,y:0,z:0,vx:0,vy:0,vz:0,vie:0,v:0,af:0}));let buI=0;
function butin(k,x,y,v){let p=null;for(let i=0;i<170;i++){const q=BUTINS[buI=(buI+1)%170];if(q.vie<=0){p=q;break}}if(!p)return;const a=rnd()*TAU,f=rr(20,60);
 p.k=k;p.x=x;p.y=y;p.z=6;p.vx=cos(a)*f;p.vy=sin(a)*f*.7;p.vz=rr(70,130);p.vie=k==='med'?4.2:k==='cle'||k==='objet'?9999:14;p.v=v||0;p.af=rnd()*4;return p}
const COFFRES=[{k:'coffre',id:'cache',x:31.5*TU,y:8.6*TU,ouv:0,omb:1},{k:'coffre',id:'sulf',x:96*TU,y:41*TU,ouv:0,omb:0,chJ:1}];   // chJ : tenu par des chaînes de lumière (elles n'existent pas en Ombre)
const INTER={k:'inter',x:79*TU,y:43*TU,on:0,tg:-9};
function banniere(t,s,d){if(ESSAI&&G)(window.__ev=window.__ev||[]).push(flo(G.temps)+' '+t);G.ban.t=t;G.ban.s=s||'';G.ban.vie=G.ban.max=min(1.8,(d||2.6)*.7)}
function note(t,c){G.note.t=t;G.note.c=c||'#ffe8a0';G.note.vie=2.6}
function nouvellePartie(){
 G={t:0,n:0,etat:'jeu',h:nouveauHeros(),cam:{x:0,y:0},zone:ZONES[0],secousse:0,gel:0,flash:0,rouge:0,ban:{t:'',s:'',vie:0,max:1},note:{t:'',c:'',vie:0},quete:0,fait:{},ne:{},
  nbActifs:0,nbZone:0,nbZone0:0,dame:null,fin:'',finT:0,tues:0,froles:0,touches:0,bascules:0,bombesL:0,dial:null,sauveT:0,boutique:0,check:{x:6*TU,y:27*TU},niveauT:0,pression:0,temps:0,pluie:1,sac:0,morts:0,sang:0,shoots:0,pm:-1,
  mz:{},vagues:0,combo:0,comboT:0,comboMax:0,comboTxt:'',comboTxtT:0,comboPop:0,bouclierT:-99,arretT:-9,aspire:0,sangGain:0,sangGainT:0,runFin:0,bilan:null,cartes:[],chausT:6,elites:0,autelN:0,vus:{},mini:null,casses:0,minis:0,cartesTitre:''};
 for(const c of GCOF)c.vie=0;remetDecor();
 nSG=0;EXQ.length=0;KQ.length=0;OUV=[];appliqueMeta(G.h);if(MINIJ)minjx.clearRect(0,0,MW,MH);
 ENN.length=0;nT=0;for(const p of BUTINS)p.vie=0;for(const s of HT)s.vie=0;for(const c of COFFRES)c.ouv=0;INTER.on=0;G.dj=etatDJ();G.chat=0;remetPrincesse();NOTEQ=null;
 for(const k in ZVU)delete ZVU[k];minix.clearRect(0,0,MW,MH);setPorte('palis',0);setPorte('cle',0);setPorte('grille',0);setPorte('s2',1);setPorte('boss',1);setPorte('s2e',1);setPorte('bains',0);setPorte('sceau',0);mondeBascule(G.h);
 peuple();decouvre(ZONES[0]);return G}
function peuple(){ // (re)fait naître les démons des lieux non nettoyés
 for(let i=ENN.length-1;i>=0;i--)ENN.splice(i,1);G.dame=null;G.ne={};nT=0;
 for(const id of['cache'])if(!G.fait[id]){for(const[ty,x,y]of NAISS[id])nait(ty,x*TU,y*TU,id,1);G.ne[id]=1}
 setPorte('s2',1);setPorte('boss',1)}
// ---------- expérience, niveaux
function xpPour(n){return 20+n*12}
const PALIERS=[6,16,32,56,90,140];
function chaineVal(h){if(!G.mode)return max(1,rond(comboMult()));let i=0;while(i<6&&h.chn>=PALIERS[i])i++;return 1<<i}
function gagneXp(v){if(G.mode)return;const h=G.h;h.xp+=v;while(h.xp>=xpPour(h.niv)){h.xp-=xpPour(h.niv);h.niv++;h.pts++;h.pv=min(pvMax(h),h.pv+1);G.niveauT=.55;jouer(h,'niveau',.9,.5);h.inv=max(h.inv,2);anneau(h.x,h.y-10,6,80,'#ffd24a',.6);eclair(h.x,h.y-10,140,'or',1,.6);son('niv');effaceTirs(h.x,h.y,70,true);
  chiffre(h.x,h.y-40,'NIVEAU '+h.niv+' !','#ffd24a',2,1.6)}}
function repartir(k){const h=G.h;if(h.pts<=0)return;h.pts--;h.st[k]++;if(k==='vitalite')h.pv=pvMax(h);son('med');if(h.pts<=0&&G.etat==='niveau')G.etat='jeu';sauver()}
// ---------- ramassage
function majButins(dt){const h=G.h,aim=46+stat(h,'chance')*4;
 for(const p of BUTINS){if(p.vie<=0)continue;p.vie-=dt;p.af+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=380*dt;if(p.z<0){p.z=0;p.vz=-p.vz*.4;p.vx*=.5;p.vy*=.5;if(abs(p.vz)<14)p.vz=0}
  if(solide(p.x,p.y)===1){p.x-=p.vx*dt*2;p.y-=p.vy*dt*2;p.vx=p.vy=0}
  if(p.vie<=0&&p.k==='med'){if(G.mode){if(h.chn>0)chiffre(h.x,h.y-30,'CHAÎNE PERDUE','#9c9cac',1,.8);h.chn=0}continue}
  if(h.mort)continue;const dx=h.x-p.x,dy=h.y-4-p.y,d=hyp(dx,dy)||1;
  if(d<aim&&p.af>.35&&p.k!=='cle'){const v=(1-d/aim)*230+50;p.x+=dx/d*v*dt;p.y+=dy/d*v*dt}
  if(d<9&&p.af>.3){p.vie=0;
   if(p.k==='med'){const val=chaineVal(h);h.or+=val;h.chn++;if(val>=4)chiffre(p.x,p.y-10,'×'+val,val>=32?'#40d0e0':'#ffd24a',1,.5);gagneFurie(h,1);son('med')}
   else if(p.k==='coeur'){h.pv=min(pvMax(h),h.pv+1);chiffre(h.x,h.y-30,'+1 CŒUR','#ff7a6a',1,.9);son('niv')}
   else if(p.k==='bonus')prendBonus(h,p.v);
   else if(p.k==='cle'){
h.cle=1;G.quete=max(G.quete,2);jouer(h,'ramasse',.42,.2);banniere('LA CLÉ !','ELLE OUVRE LA PORTE DE L\'EST. ÉVIDEMMENT.',2.6);son('niv');sauver()}
   else{const b=BUTIN[p.v];h.butin.push(p.v);if(b.st==='vitalite')h.pv=min(pvMax(h),h.pv+b.v);jouer(h,'ramasse',.42,.2);note(RARE[b.r].n+' : '+b.n+'  +'+b.v+' '+STN[b.st],RARE[b.r].c);son('niv');sauver()}}}
 // coffres
 for(const c of COFFRES){if(c.ouv||(c.omb&&!h.omb)||h.mort)continue;if(c.chJ&&!h.omb&&!G.mode){if(hyp(h.x-c.x,h.y-c.y)<26)dit('chJ','DES CHAÎNES DE LUMIÈRE TIENNENT LE COFFRE. EN OMBRE, ELLES N\'EXISTENT PAS.');continue}if(hyp(h.x-c.x,h.y-c.y)<17&&h.jeuT<=0){c.ouv=1;c.t=G.t;h.dir=((rond(atan2(c.y-h.y,c.x-h.x)/(PI/4))%8)+8)%8;jouer(h,'coffre',1.25,1.25);h.inv=max(h.inv,1.4);eclair(c.x,c.y-6,90,'or',1,.8);son('niv');
   if(c.id==='sulf'){h.armes.sulf=h.armes.sulf===undefined?1:min(5,h.armes.sulf+1);h.dist='sulf';G.quete=max(G.quete,4);banniere('LA SULFATEUSE !','TRÈS LOURDE. TRÈS BRUYANTE. TRÈS BIEN.',3);G.embT=1.5}
   else{h.butin.push(8);h.or+=40;h.armes.katana=max(h.armes.katana||0,2);banniere('COFFRE DE L\'OMBRE','MASQUE DE RECHANGE (ÉPIQUE), 40 OR, KATANA AIGUISÉ',3)}
   for(let i=0;i<8;i++)butin('med',c.x+rr(-8,8),c.y+rr(2,8),0);sauver()}}
 if(G.embT>0){G.embT-=dt;if(G.embT<=0&&!G.fait.s4&&!G.ne.s4){G.ne.s4=1;if(G.mode){for(const[ty,x,y]of NAISS.s4)nait(ty,x*TU,y*TU,'s4',0);G.nbZone0=NAISS.s4.length}else demarreMaree('s4');banniere('EMBUSCADE !','C\'ÉTAIT LEUR SULFATEUSE.',2)}}
 // la porte à clé
 if(h.cle&&!PORTES.cle.ouv&&hyp(h.x-88.5*TU,h.y-27*TU)<26){h.cle=0;setPorte('cle',1);G.quete=max(G.quete,5);G.secousse=5;fumee(88.5*TU,27*TU,4,10,'#c49a5c');son('ploc');note('CLIC. LA PORTE S\'OUVRE.','#ffd24a');sauver()}
 // l'autel : sauvegarde, soins, bombes
 if(hyp(h.x-67*TU,h.y-(25*TU+8))<20&&G.t-(G.autelT||-9)>6&&!h.mort&&(G.mode||G.autelN<=ZORD.filter(z=>G.fait[z]).length)){G.autelT=G.t;G.autelN++;h.pv=pvMax(h);if(G.mode)h.bombes=max(h.bombes,2);G.check.x=67*TU;G.check.y=26.5*TU;anneau(67*TU,25*TU-10,4,50,'#ffd24a',.5);note(G.mode?'AUTEL : PARTIE SAUVÉE, CŒURS ET BOMBES REFAITS':'AUTEL : CŒURS REFAITS. (UNE FOIS PAR SALLE PURIFIÉE)','#ffe8a0');sauver(1)}}
function actionne(){INTER.on=1;setPorte('grille',1);G.quete=max(G.quete,3);G.secousse=5;eclair(INTER.x,INTER.y-14,120,'cyan',1,.6);anneau(INTER.x,INTER.y-14,4,50,'#a8fff0',.5);son('dong');banniere('CLONG !','LA GRILLE DE L\'EST S\'OUVRE.',2.2);sauver()}
// ---------- salles : naissance des démons, portes de combat, récompenses
function majZones(dt){const h=G.h,z=zoneDe(h.x,h.y);
 if(z!==G.zone){G.zone=z;if(decouvre(z))banniere(z.nom,z.ext?'':'DONJON DU SANCTUAIRE',2.4);
  if(!G.mode&&!h.mort&&VAGUES[z.id]&&!G.fait[z.id]&&!G.mz[z.id]){G.check.x=h.x;G.check.y=h.y;sauver(1)}   // « Continuer » reprend au début de la salle, jamais en pleine vague
  if(NAISS[z.id]&&!VAGUES[z.id]&&!G.fait[z.id]&&!G.ne[z.id]&&z.id!=='s4'){G.ne[z.id]=1;const L=NAISS[z.id].map(a=>[a[0],a[1],a[2],z.id]);if(G.mode)for(const[ty,x,y]of L)nait(ty,x*TU,y*TU,z.id,0);else{const[ty,x,y]=L.shift();nait(ty,x*TU,y*TU,z.id,0);G.fileN=L;G.fileT=.35}}   // 07/12 : les gardiens d'une salle sans vagues sortent un par un (0,35 s), plus de +7 d'un coup
  G.nbZone0=vivantsZone(z.id)}
 G.nbZone=vivantsZone(z.id);const id=z.id;
 if(id==='s2'&&G.ne.s2&&!G.fait.s2&&PORTES.s2.ouv&&h.y<16.4*TU&&h.x<85.5*TU){setPorte('s2',0);setPorte('s2e',0);note('LES GRILLES SE REFERMENT. ÉVIDEMMENT.','#ff7a6a');son('dong')}
 if(G.ne[id]&&!G.fait[id]&&G.nbZone===0&&id!=='boss'&&mareeFinie(id)&&!(G.fileN&&G.fileN.length)){G.fait[id]=1;if(!G.mode)salleGagnee(id);
  if(id==='s2'){setPorte('s2',1);setPorte('s2e',1);if(!G.mode){const k=butin('cle',79*TU,3.9*TU,0);if(k){k.vx=k.vy=0}note('CLING... LA CLÉ EST TOMBÉE DERRIÈRE LE MUR DE PAPIER.','#ffd24a')}else butin('cle',78.5*TU,11*TU,0)}
  else if(id==='s5')note('GALERIE NETTOYÉE. LES LANTERNES ATTENDENT.','#ffd24a');else if(id==='s6')note('CRYPTE NETTOYÉE. LE GOUFFRE, LUI, RESTE.','#ffd24a');
  else if(id==='s1'){butin('coeur',79*TU,27*TU,0);note('VESTIBULE NETTOYÉ.','#ffd24a')}
  else if(id==='s4'){for(let i=0;i<10;i++)butin('med',96*TU+rr(-20,20),40*TU+rr(-14,14),0);note('RÉSERVE NETTOYÉE. ELLE EST À TOI.','#ffd24a')}
  else if(id==='rue'){note('LA RUE EST CALME. CÔTÉ OMBRE AUSSI.','#b48cff')}
  sauver()}
 if(id==='boss'&&!G.fait.boss&&!G.dame&&h.x>97.5*TU){if(!G.mode&&!G.ckBoss){const o=etatSauve();o.x=h.x;o.y=h.y;G.ckBoss=JSON.stringify(o)}naitDame();setPorte('boss',0)}}
function victoire(){const h=G.h;finRun(true);G.fait.boss=1;G.quete=6;setPorte('boss',1);jouer(h,'victoire',4,4);h.inv=9;h.pv=pvMax(h);G.finT=5.5;
 banniere('LA DAME EST '+G.fin+'.',G.fin==='PURIFIÉE'?'TU L\'AS ACHEVÉE EN JOUR : ELLE VEILLERA SUR LE QUARTIER.':'TU L\'AS ACHEVÉE EN OMBRE : IL N\'EN RESTE QU\'UNE LANTERNE.',4.5);sauver()}
function objectif(){const q=G.quete,h=G.h,D=G.dj;if(G.fait.boss)return'RETOURNER VOIR MAMIE TSURU';if(G.dame)return'';if(q===0)return'PARLER À MAMIE TSURU (À DROITE)';
 if(!ZVU.s1)return'ENTRER DANS LE SANCTUAIRE, TOUT À L\'EST';
 if(!G.fait.s2)return'SALLE DE LA CLÉ, AU NORD';
 if(!h.cle&&!PORTES.cle.ouv)return'CLÉ DERRIÈRE LE MUR DE PAPIER : EN OMBRE';
 if(!D.objet)return D.cof?'OUVRIR LE COFFRE DU GARDIEN':'GALERIE (EST) : 3 LANTERNES EN OMBRE';
 if(!PORTES.bains.ouv)return'VESTIBULE : DALLE DU SOLEIL, EN JOUR';
 if(!INTER.on)return'BAINS : LEVIER SUR L\'ÎLOT (EN OMBRE)';
 if(!COFFRES[1].ouv)return'RÉSERVE : COFFRE ENCHAÎNÉ (EN OMBRE)';
 if(!G.fait.s4)return'RÉSERVE : TENIR L\'EMBUSCADE';
 if(!D.sceau)return'CRYPTE : PONT EN OMBRE, SCEAU EN JOUR';
 if(!PORTES.cle.ouv)return'PORTE À CLÉ, À L\'EST DU VESTIBULE';
 return'PARVIS DU SCEAU : LA DAME T\'ATTEND'}
// ---------- mort et retour à l'autel
// la mort finit la partie : bilan, âmes, puis une nouvelle partie (13-maree.js)
function renaitre(){const ck=G.ckBoss,mo=G.morts,te=G.temps;if(ck&&!G.fait.boss&&!G.mode&&chargerD(JSON.parse(ck))){G.ckBoss=ck;G.morts=mo;G.temps=te;G.etat='jeu';centreCamera();son('dong');G.banQ={t:'REPRISE',s:'À LA PORTE DE LA DAME. MORTS : '+mo+'.',d:2.4,at:G.t+3.4};return}relance()}   // tour 4 : morts et chrono gardés ; la bannière attend celle de la Dame qui rentre   // tour 3 : perdu contre la Dame, on repart à sa porte (pas 14 min plus tôt)
// ---------- boutique du marchand ambulant
const BOUT=[{n:'BOL DE SOUPE',d:'TOUS LES CŒURS',p:25,ico:6},{n:'BOMBE ÉCLIPSE',d:'UNE DE PLUS',p:50,ico:9},{n:'AIGUISAGE',d:'MÊLÉE +1',p:120,ico:1}];
function achete(i){const h=G.h,b=BOUT[i];if(!b)return;if(h.or<b.p){note('« PAS ASSEZ D\'OR. JE NE FAIS PAS CRÉDIT AUX MASQUÉS. »','#ff7a6a');return}
 if(i===0){if(h.pv>=pvMax(h)){note('« TU ES DÉJÀ EN PLEINE FORME. HÉLAS. »','#ffe8a0');return}h.pv=pvMax(h)}else if(i===1){if(h.bombes>=4){note('« QUATRE BOMBES, C\'EST DÉJÀ BEAUCOUP. »','#ffe8a0');return}h.bombes++}
 else{if(h.armes[h.melee]>=4){note('« ON NE PEUT PAS FAIRE PLUS TRANCHANT. »','#ffe8a0');return}h.armes[h.melee]++}
 h.or-=b.p;son('niv');note('ACHETÉ : '+b.n,'#6ad46a');sauver()}
// ---------- sauvegarde automatique (jamais en mode démonstration)
const CLE_SAUV='kage-tranche-1';
function sauver(force){if(ESSAI||!G||G.mode||G.h.mort)return;if(!force&&G.nbActifs>0&&G.t-G.sauveT<4)return;G.sauveT=G.t;
 try{localStorage.setItem(CLE_SAUV,JSON.stringify(etatSauve()))}catch(_){}}
// l'état sauvegardé (aussi gardé en mémoire à la porte de la Dame : tour 3, point de reprise du boss)
function etatSauve(){const h=G.h;return{v:1,x:G.check.x,y:G.check.y,pv:h.pv,bombes:h.bombes,or:h.or,xp:h.xp,niv:h.niv,pts:h.pts,st:h.st,armes:h.armes,melee:h.melee,dist:h.dist,butin:h.butin,cle:h.cle,
  quete:G.quete,fait:G.fait,zvu:Object.keys(ZVU),coffres:COFFRES.map(c=>c.ouv),inter:INTER.on,portes:[PORTES.cle.ouv,PORTES.grille.ouv],tues:G.tues,temps:G.temps,morts:G.morts,sang:G.sang,shoots:G.shoots,hsang:h.sang,cartes:h.cartes,cartesL:G.cartes,mz:mzFinies(),dj:G.dj,chat:G.chat,portes2:[PORTES.bains.ouv,PORTES.sceau.ouv],vagues:G.vagues,comboMax:G.comboMax,elites:G.elites,autelN:G.autelN}}
// seules les salles finies gardent leur marée : une vague en cours repart de zéro au retour
function mzFinies(){const o={};for(const k in G.mz)if(G.mz[k].ph==='fin')o[k]=G.mz[k];return o}
function aSauvegarde(){if(ESSAI)return false;try{return!!localStorage.getItem(CLE_SAUV)}catch(_){return false}}
function charger(){let d=null;try{d=JSON.parse(localStorage.getItem(CLE_SAUV)||'null')}catch(_){d=null}return chargerD(d)}
function chargerD(d){if(!d||d.v!==1)return false;
 try{nouvellePartie();const h=G.h;h.x=d.x;h.y=d.y;G.check.x=d.x;G.check.y=d.y;h.bombes=d.bombes;h.or=d.or;h.xp=d.xp;h.niv=d.niv;h.pts=d.pts;Object.assign(h.st,d.st);h.armes=d.armes;h.melee=d.melee;h.dist=d.dist;h.butin=d.butin||[];h.cle=d.cle;h.pv=pvMax(h);
  G.quete=d.quete;G.fait=d.fait||{};for(const id of d.zvu||[])for(const z of ZONES)if(z.id===id)decouvre(z);d.coffres.forEach((o,i)=>COFFRES[i].ouv=o);INTER.on=d.inter;setPorte('cle',d.portes[0]);setPorte('grille',d.portes[1]);
  G.tues=d.tues||0;G.temps=d.temps||0;G.morts=d.morts||0;G.sang=d.sang||0;G.shoots=d.shoots||0;h.sang=d.hsang||0;h.cartes=d.cartes||{};G.cartes=d.cartesL||[];G.mz=d.mz||{};G.vagues=d.vagues||0;G.comboMax=d.comboMax||0;G.elites=d.elites||0;G.autelN=d.autelN||0;if(d.dj)G.dj=Object.assign(etatDJ(),d.dj,{dit:{}});G.chat=d.chat===2?1:d.chat||0;if(d.portes2){setPorte('bains',d.portes2[0]);setPorte('sceau',d.portes2[1])}peuple();if(G.fait.s2&&!h.cle&&!PORTES.cle.ouv){const k=butin('cle',79*TU,3.9*TU,0);if(k)k.vx=k.vy=0}G.zone=zoneDe(h.x,h.y);return true}catch(_){nouvellePartie();return false}}
function effacerSauvegarde(){if(ESSAI)return;try{
localStorage.removeItem(CLE_SAUV)}catch(_){}}
