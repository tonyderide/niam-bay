// ====================================================================
// KAGÉ — 13 RUE : plus de vie dans le vieux quartier (acte 1).
// · Les passants fuient les démons en criant ; le marchand se cache derrière sa charrette.
// · Quête de Kenta : sa chatte Princesse est « passée derrière la palissade qui
//   n'existe pas ». Elle est dans l'arrière-cour (côté Ombre). Elle te suit ; ramène-la :
//   une carte en cadeau et 25 or.
// · Les lanternes de Mio : trois lanternes mortes dans la rue ; avec la lanterne du
//   gardien (trouvée dans la galerie du donjon), en Jour, on les rallume et Mio parle.
//   Les trois : 100 or et une carte.
// État : G.chat (0 rien, 1 demandé, 2 elle suit, 3 rendue), G.dj.mio.
// ====================================================================
const MIOL=[[120,22.9],[652,22.9],[968,22.9]];   // lanternes de Mio (x en pixels, y en tuiles)
const KENTA={x:452,y:23.6*TU};
const MIOD=['HARU ? C\'EST MIO. IL FAIT FROID DE CE CÔTÉ.','LA DAME RONFLE SUR UN MORCEAU DU SCEAU. JE L\'ENTENDS D\'ICI.','ENCORE UNE LANTERNE ET JE TE PARDONNE. PEUT-ÊTRE.'];
function ajouteVieRue(){
 const P=(v,x,y,o)=>{const p=Object.assign({k:'pnj',v,x,y,x0:x-60,x1:x+60,vx:0,st:'att',t:rr(0,3),af:rnd()*4,face:1,fixe:0,par:0},o||{});PNJ.push(p);return p};
 P(2,KENTA.x,KENTA.y,{fixe:1,nom:'kenta',face:-1});P(3,300,30.6*TU,{x0:200,x1:520});P(4,780,27.4*TU,{x0:620,x1:960,vite:1});P(0,560,23.8*TU,{x0:470,x1:700});
 CHATS.push({k:'chat',c:1,x:33.5*TU,y:9.6*TU,x0:33.5*TU,y0:9.6*TU,st:'assis',t:2,af:0,face:-1,vx:0,vy:0,toit:0,pq:1,suit:0});
 CHATS.push({k:'chat',c:2,x:660,y:30.8*TU,x0:660,y0:30.8*TU,st:'assis',t:3,af:1,face:1,vx:0,vy:0,toit:0})}
function princesse(){if(G.chat>=3)return null;for(const c of CHATS)if(c.pq)return c;return null}
function remetPrincesse(){for(const c of CHATS){c.par=-9;if(c.pq){c.suit=0;c.x=c.x0=33.5*TU;c.y=c.y0=9.6*TU;c.st='assis'}}
 for(const p of PNJ)p.par=-9}   // nouvelle partie : G.t repart de zéro, les « déjà dit à t = … » aussi (sinon Kenta restait muet aussi longtemps qu'avait duré la partie d'avant, et sa quête ne démarrait plus)
function majRue(dt){const h=G.h,D=G.dj,t=G.t;
 // les passants fuient les démons (côté Jour ; côté Ombre ce sont des échos figés)
 if(!h.omb)for(const p of PNJ){if(p.fixe){if(p.nom==='marchand'){let e=null;for(const q of ENN)if(q.actif&&!q.mort&&hyp(q.x-p.x,q.y-p.y)<110){e=q;break}if(e&&t-(p.par||-9)>6){p.par=t;bulle(p,pick(['FERMÉ POUR CAUSE DE DÉMONS !','JE SUIS PAS LÀ !','REVENEZ APRÈS L\'APOCALYPSE !']),2,-44)}}continue}
  let e=null,bd=80;for(const q of ENN){if(!q.actif||q.mort||q.ty>=8)continue;const d=hyp(q.x-p.x,q.y-p.y);if(d<bd){bd=d;e=q}}
  if(e){p.st='marche';p.t=1.2;p.face=e.x<p.x?1:-1;p.vx=p.face*62;p.fuite=1;if(t-(p.par||-9)>5&&rnd()<.02){p.par=t;bulle(p,pick(['AU SECOURS !','UN DÉMON ! DANS MA RUE !','PAS MES COURSES !','JE RENTRE CHEZ MAMAN !','KYAAAH !']),1.6,-38)}}
  else if(p.fuite&&p.st==='marche'){p.fuite=0;p.vx=p.face*rr(12,20)}}
 // Kenta et sa chatte
 const c=princesse();
 if(c){if(!c.suit&&!h.mort&&hyp(h.x-c.x,h.y-c.y)<22){c.suit=1;G.chat=2;bulle(c,'MIAOU ? (ELLE TE SUIT. ELLE L\'A DÉCIDÉ.)',2.2,-20);son('med');if(!G.fait.chat)note('PRINCESSE TE SUIT. RAMÈNE-LA À KENTA, DEVANT LA PALISSADE.','#ffd24a')}
  if(c.suit){const dx=h.x-c.x,dy=h.y+4-c.y,d=hyp(dx,dy)||1;c.af+=dt;if(d>150){c.x=h.x-12;c.y=h.y+2}else if(d>18){const v=min(118,d*3);c.x+=dx/d*v*dt;c.y+=dy/d*v*dt;c.st='marche';c.face=dx<0?-1:1}else c.st='assis';
   if(t-(c.par||-9)>11&&rnd()<.01){c.par=t;bulle(c,pick(['MIAOU (MÉPRIS).','MRRR.','(ELLE TE JUGE.)']),1.6,-20)}}}
 const k=PNJ.find(p=>p.nom==='kenta');
 if(k&&!h.omb&&!h.mort){const d=hyp(h.x-k.x,h.y-k.y);
  if(d<44&&G.chat===0&&t-(k.par||-9)>3){k.par=t;G.chat=1;bulle(k,'MA CHATTE PRINCESSE EST PASSÉE DERRIÈRE LA PALISSADE. CELLE QUI N\'EXISTE PAS LA NUIT.',3.4,-34);note('QUÊTE : RETROUVER PRINCESSE (DERRIÈRE LA PALISSADE, CÔTÉ OMBRE)','#ffd24a')}
  else if(G.chat===2&&c&&d<50&&hyp(c.x-k.x,c.y-k.y)<70){G.chat=3;G.fait.chat=1;c.suit=0;c.x0=k.x+14;c.y0=k.y+6;c.x=k.x+12;c.y=k.y+6;c.st='assis';
   bulle(k,'PRINCESSE ! ELLE T\'A GRIFFÉ ? ELLE GRIFFE TOUT LE MONDE. TIENS, MA CARTE LA PLUS RARE.',3.4,-34);h.or+=25;chiffre(h.x,h.y-36,'+25 OR','#ffd24a',1,1);son('niv');G.flash=.4;
   banniere('QUÊTE RÉUSSIE','PRINCESSE EST RENTRÉE. KENTA PLEURE UN PEU.',2.4);donneCarte('CADEAU DE KENTA');sauver(1)}
  else if(G.chat===3&&d<40&&t-(k.par||-9)>9){k.par=t;bulle(k,pick(['MERCI MONSIEUR LE MASQUÉ !','PRINCESSE DIT MERCI. ENFIN, ELLE PENSE MERCI.']),2,-34)}}
 // les lanternes de Mio
 for(const p of props){if(!p.mio)continue;const i=MIOL.findIndex(m=>m[0]===p.x);if(i<0||D.mio[i]||h.mort)continue;if(hyp(h.x-p.x,(h.y-p.y)*1.3)>24)continue;
  if(!D.objet){dit('mio0','UNE LANTERNE MORTE. MAMIE DIT QUE MIO PARLE PAR LES LANTERNES.','#ffe8a0');continue}
  if(h.omb){dit('mio1','EN OMBRE ELLE RESTE MORTE. IL LUI FAUT LA FLAMME CLAIRE.','#ffe8a0');continue}
  D.mio[i]=1;const n=D.mio[0]+D.mio[1]+D.mio[2];jouer(h,'brandit',1,1);eclair(p.x+8,p.y-28,100,'or',1,.6);anneau(p.x+8,p.y-28,4,40,'#ffd24a',.4);son('niv');bulle(p,'MIO : '+MIOD[n-1],3.6,-52);
  if(n===3){D.miofin=1;h.or+=100;chiffre(h.x,h.y-40,'+100 OR','#ffd24a',2,1.2);banniere('LES TROIS LANTERNES DE MIO','ELLE T\'A ENTENDU. ELLE T\'ENVOIE CE QU\'ELLE A TROUVÉ.',3);donneCarte('CADEAU DE MIO')}
  else note('LANTERNE DE MIO '+n+' / 3','#ffe8a0');sauver(1)}}
