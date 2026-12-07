// ====================================================================
// KAGÉ — 13 VIE : rien d'immobile. Habitants (échos pâles côté Ombre), Mamie
// Tsuru et sa quête, le marchand, le cuisinier, chats, moineaux, rats, pluie,
// feuilles, vapeur, braises, esprits de l'Ombre.
// ====================================================================
const PNJ=[],CHATS=[],OISEAUX=[],RATS=[];
const PAROLES=['IL PLEUT DES DÉMONS, DIT LA MÉTÉO.','BEAU MASQUE. IL EST FENDU, NON ?','MON CHAT REGARDE LE VIDE. ENCORE.','LES LANTERNES CLIGNOTENT. MAUVAIS SIGNE.','TU ES LE PETIT-FILS DE TSURU ? PAUVRE FEMME.','J\'AI VU UN PARAPLUIE COURIR. JE RENTRE.','PAS DE VÉLO SUR LE TROTTOIR, COURSIER.'];
const DIAL0=['HARU ! TU AS ENCORE SÉCHÉ TA GARDE.','RÉSULTAT : UNE DAME DE DIX MÈTRES DANS LE SANCTUAIRE.','PRENDS LE KATANA DE TON GRAND-PÈRE.','ET NE LE RAYE PAS. IL EST DE COLLECTION.'];
const DIAL1=['BASCULE CÔTÉ OMBRE : TU VERRAS CE QUI SE CACHE.',(PEINT?'TIR CYAN : RESTE EN JOUR. TIR VERT : PASSE EN OMBRE.':'TIR DORÉ : RESTE EN JOUR. TIR VIOLET : PASSE EN OMBRE.'),'FRAPPE UN DÉMON DE L\'AUTRE COULEUR : DOUBLE DÉGÂT.','LE SANCTUAIRE EST À L\'EST. FILE.'];
const DIAL2=['PAS MAL. LA PROCHAINE FOIS, FAIS TA GARDE.','LE PORT T\'ATTEND. DANS LA VERSION COMPLÈTE.'];
function peupleVie(){PNJ.length=0;CHATS.length=0;OISEAUX.length=0;RATS.length=0;
 const P=(v,x,y,o)=>{const p=Object.assign({k:'pnj',v,x,y,x0:x-60,x1:x+60,vx:0,st:'att',t:rr(0,3),af:rnd()*4,face:1,fixe:0,par:0},o||{});PNJ.push(p);return p};
 P(5,188,24.3*TU,{fixe:1,nom:'mamie',face:1});P(6,748,24.6*TU,{fixe:1,nom:'marchand',face:-1});P(7,318,23.25*TU,{fixe:1,nom:'cuistot',face:1});
 P(0,120,25.5*TU,{x0:60,x1:300});P(1,420,29.5*TU,{x0:340,x1:620});P(2,560,26*TU,{x0:380,x1:860,vite:1});P(3,860,25*TU,{x0:780,x1:980});P(4,640,30.4*TU,{x0:140,x1:940});P(0,930,29*TU,{x0:800,x1:990});P(1,270,27.5*TU,{x0:230,x1:330,fixe:0,client:1});
 for(const[c,x,y,toit]of[[0,236,23*TU,0],[1,592,31.4*TU,0],[2,31*TU,10*TU,0],[0,400,33.4*TU,1],[1,820,22*TU-98,1]])CHATS.push({k:'chat',c,x,y,x0:x,y0:y,st:'assis',t:rr(1,5),af:rnd()*3,face:1,vx:0,vy:0,toit});
 for(let i=0;i<7;i++)OISEAUX.push({k:'oiseau',x:610+rr(-30,30),y:29.5*TU+rr(-14,14),x0:610+rr(-30,30),y0:29.5*TU+rr(-14,14),z:0,st:0,t:rr(0,2),af:rnd()*3,vx:0,vy:0,face:rnd()<.5?1:-1});
 for(const[x,y]of[[73,21],[86,33],[74,44],[99,37],[100,14]])RATS.push({k:'rat',x:x*TU,y:y*TU,vx:0,vy:0,t:rr(0,2),af:0,face:1});ajouteVieRue()}
function majVie(dt){const h=G.h,t=G.t,ext=G.zone.ext,cm=G.cam;
 // --- habitants : ils vont et viennent, s'arrêtent, regardent le héros ; côté Ombre ils se figent en échos
 let pres=null,pd=40;
 for(const p of PNJ){p.af+=dt;if(h.omb){continue}const d=hyp(h.x-p.x,h.y-p.y);
  if(p.fixe){p.st=d<46?'parle':'att';if(d<46)p.face=h.x<p.x?-1:1;const dq=p.nom==='mamie'&&G.quete===0?d-26:d;if(dq<pd){pd=dq;pres=p}continue}   // tant qu'elle n'a pas donné le katana, Mamie interpelle de plus loin (on passait à 43 px sans rien déclencher)
  p.t-=dt;if(d<26&&p.st==='marche'){p.st='att';p.t=1.2;p.face=h.x<p.x?-1:1;if(t-(p.par||-9)>9&&rnd()<.6){p.par=t;bulle(p,pick(PAROLES),2.6,-38)}}
  if(p.st==='marche'){const nx=p.x+p.vx*dt;if(nx<p.x0||nx>p.x1||solide(nx,p.y)||propBloque(nx,p.y,4,p)){p.vx=-p.vx;p.face=-p.face}else p.x=nx;if(p.t<=0){p.st='att';p.t=rr(1,3.5)}}
  else if(p.t<=0){p.st='marche';p.t=rr(2,6);p.face=rnd()<.5?-1:1;p.vx=p.face*(p.vite?40:rr(12,20))}}
 // --- Mamie Tsuru : la quête ; le marchand : la boutique
 G.boutique=0;
 if(pres&&!h.mort){if(pres.nom==='marchand'){G.boutique=1;if(t-(pres.par||-9)>7){pres.par=t;bulle(pres,pick(['TOUT EST GARANTI. PAS PAR MOI.','SOUPE, BOMBES, AIGUISAGE !','J\'ACCEPTE L\'OR ET LES MÉDAILLES.']),2.4,-44)}}
  else if(pres.nom==='cuistot'){if(t-(pres.par||-9)>6){pres.par=t;bulle(pres,pick(['NOUILLES ! ELLES BOUGENT ENCORE !','GOÛTE, C\'EST DU DÉMON. NON, JE PLAISANTE.','UN BOL ET ON N\'A PLUS PEUR DE RIEN.']),2.4,-36)}}
  else if(pres.nom==='mamie'){const D=G.fait.boss?DIAL2:G.quete===0?DIAL0:DIAL1;if(!G.dial||G.dial.D!==D)G.dial={D,i:0,t:0};const dl=G.dial;dl.t-=dt;
   if(dl.t<=0&&dl.i<D.length){bulle(pres,D[dl.i],2.5,-38);dl.t=2.5;dl.i++;h.parleT=1.2;
    if(D===DIAL0&&dl.i===3){h.armes.katana=max(1,h.armes.katana||0);h.melee='katana';banniere('KATANA DE GRAND-PÈRE','ARME DE MÊLÉE. CHANGE-LA DANS LE SAC (EN HAUT À DROITE).',3.2);son('niv')}
    if(D===DIAL0&&dl.i===D.length){G.quete=1;sauver(1)}}
   else if(dl.t<=0&&dl.i>=D.length&&D!==DIAL0){dl.i=0;dl.t=5}}}
 else if(G.dial&&G.dial.D!==DIAL0)G.dial=null;
 // débutant qui file vers l'est sans s'arrêter : Mamie lui lance le katana (avant : il entrait au donjon sans lui et sans que la rue se réveille)
 if(G.quete===0&&!G.mode&&!h.mort&&!h.omb&&(h.x>290||!G.zone.ext)){h.armes.katana=max(1,h.armes.katana||0);h.melee='katana';G.quete=1;G.dial=null;
  banniere('KATANA DE GRAND-PÈRE','MAMIE TE L\'A LANCÉ. '+(TACTILE?'POUCE DROIT':'CLIC GAUCHE')+' : VISE ET FRAPPE.',3.2);anneau(h.x,h.y-10,4,46,'#ffd24a',.4);etincelles(h.x,h.y,14,10,'#ffe46a',80);jouer(h,'ramasse',.42,.2);son('niv');sauver(1)}
 // --- chats : assis, la queue qui bat ; ils se promènent ; ils fuient les démons (ils voient les deux mondes)
 for(const c of CHATS){if(c.suit)continue;c.af+=dt;c.t-=dt;if(c.toit){if(c.t<=0){c.t=rr(2,5)}continue}
  let peur=null;for(const e of ENN)if(e.actif&&!e.mort&&hyp(e.x-c.x,e.y-c.y)<50){peur=e;break}
  if(peur){c.st='fuite';c.t=.8;const d=hyp(c.x-peur.x,c.y-peur.y)||1;c.vx=(c.x-peur.x)/d*90;c.vy=(c.y-peur.y)/d*60}
  if(c.st==='assis'){if(c.t<=0){c.st='marche';c.t=rr(1,3);const a=atan2(c.y0-c.y+rr(-20,20),c.x0-c.x+rr(-40,40));c.vx=cos(a)*18;c.vy=sin(a)*10}}
  else{c.face=c.vx<0?-1:1;if(!solide(c.x+c.vx*dt,c.y+c.vy*dt)){c.x+=c.vx*dt;c.y+=c.vy*dt}else{c.vx=-c.vx;c.vy=-c.vy}if(c.t<=0){c.st='assis';c.t=rr(2,6)}}}
 // --- moineaux : ils picorent et s'envolent quand on approche
 for(const o of OISEAUX){o.af+=dt;o.t-=dt;const d=hyp(h.x-o.x,h.y-o.y);
  if(o.st===0){if(d<34||h.omb){o.st=1;const a=atan2(o.y-h.y,o.x-h.x)+rr(-.6,.6);o.vx=cos(a)*70;o.vy=sin(a)*40-20;o.t=2.5}else if(o.t<=0){o.t=rr(.5,2);o.x+=rr(-3,3);o.face=rnd()<.5?1:-1}}
  else if(o.st===1){o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=50*dt;o.face=o.vx<0?-1:1;if(o.t<=0){o.st=2;o.t=rr(3,7)}}
  else if(o.st===2){if(o.t<=0&&!h.omb&&hyp(h.x-o.x0,h.y-o.y0)>70){o.st=3;o.x=o.x0+60;o.y=o.y0-30;o.z=70}}
  else{o.x+=(o.x0-o.x)*dt*2;o.y+=(o.y0-o.y)*dt*2;o.z-=50*dt;o.face=-1;if(o.z<=0){o.z=0;o.st=0;o.x=o.x0;o.y=o.y0}}}
 // --- rats du donjon
 for(const r of RATS){r.af+=dt;r.t-=dt;const d=hyp(h.x-r.x,h.y-r.y);if(d<40){const a=atan2(r.y-h.y,r.x-h.x);r.vx=cos(a)*80;r.vy=sin(a)*60;r.t=.5}else if(r.t<=0){r.t=rr(.4,2.5);if(rnd()<.6){const a=rnd()*TAU;r.vx=cos(a)*46;r.vy=sin(a)*30}else r.vx=r.vy=0}
  if(r.vx||r.vy){r.face=r.vx<0?-1:1;if(!solide(r.x+r.vx*dt*3,r.y+r.vy*dt*3)){r.x+=r.vx*dt;r.y+=r.vy*dt}else{r.vx=-r.vx;r.vy=-r.vy}}}
 // --- le temps qu'il fait : éclaboussures de pluie, feuilles, vapeur, braises, esprits
 const n=G.n;
 if(ext){for(let i=0;i<3;i++){const x=cm.x+rnd()*VW,y=cm.y+rnd()*VH;if(i===0&&!solide(x,y))part('eclab',x,y,0,0,0,0,.22,'#9ab0e0',1,0)}
  if((n%26)===0)part('feuille',cm.x-6,cm.y+rnd()*VH,rr(6,30),rr(40,80),rr(-8,14),rr(-6,4),6,pick(['#d8342c','#ff6638','#d89a28','#8a3c3e']),rnd()<.5?2:1,12);
  if((n%7)===0)for(const v of VAPEURS)if(abs(v.x-h.x)<VW)part('fum',v.x+rr(-3,3),v.y,2,rr(-3,5),rr(-2,0),rr(14,24),rr(1,1.8),'#c8d0e8',rnd()<.5?2:3,0)}
 else if((n%9)===0){const x=cm.x+rnd()*VW,y=cm.y+rnd()*VH;if(!solide(x,y))part('eclab',x,y,0,0,0,0,.3,'#6078a8',1,0)}
 if((n%5)===0)for(const tq of TORCHES){if(tq.lant||abs(tq.x-h.x)>VW*.7||abs(tq.y-h.y)>VH)continue;if(rnd()<.35)part('braise',tq.x+rr(-2,2),tq.y,tq.h+8,rr(-6,6),rr(-3,3),rr(18,40),rr(.6,1.3),rnd()<.5?'#ffb02e':'#f26a1c',1,0)}
 if(h.omb&&(n&11)===0){const x=cm.x+rnd()*VW,y=cm.y+rnd()*VH;part('esprit',x,y,rr(0,20),rr(-4,4),0,rr(8,18),rr(1.2,2.4),rnd()<.5?'#ff5a40':'#ffb02e',1,0)}}
