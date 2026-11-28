// ====================================================================
// KAGÉ — 06 MONDE : la carte d'un seul tenant (rue du vieux quartier, arrière-cour
// cachée, donjon de quatre salles, parvis du sceau), sol peint pixel par pixel,
// collisions, mobilier, lumières fixes, portes, mini-carte.
// Tout est en tuiles de 16 pixels. Pour agrandir le monde : creuse() + zones.
// ====================================================================
const MW=126,MH=48,PW=MW*TU,PH=MH*TU;
const VIDE=0,PAVE=1,DALLE=2,EAU=3,BOIS=4,SCEAU=5,HERBE=6,TERRE=7;
const tu=new Uint8Array(MW*MH),sol=new Uint8Array(MW*MH).fill(1),sangT=new Uint8Array(MW*MH);   // sol : 0 libre, 1 mur, 2 eau (arrête les pieds, pas les tirs)
function creuse(x0,y0,x1,y1,t){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){tu[y*MW+x]=t;sol[y*MW+x]=t===EAU?2:0}}
const ZONES=[
 {id:'rue',nom:'RUE DES LANTERNES',x0:0,y0:15,x1:69,y1:36,ext:1},
 {id:'cache',nom:"ARRIÈRE-COUR QUI N'EXISTE PAS",x0:25,y0:5,x1:37,y1:14,ext:1},
 {id:'s1',nom:'VESTIBULE DES SANDALES PERDUES',x0:70,y0:19,x1:88,y1:34},
 {id:'s2',nom:'SALLE DE LA CLÉ (ÉVIDEMMENT)',x0:71,y0:2,x1:86,y1:18},
 {id:'s3',nom:'BAINS DES DÉMONS - FERMÉ POUR TRAVAUX',x0:69,y0:35,x1:88,y1:46},
 {id:'s4',nom:'RÉSERVE INTERDITE AU PERSONNEL',x0:89,y0:35,x1:101,y1:46},
 {id:'s5',nom:'GALERIE DES LANTERNES ÉTEINTES',x0:87,y0:2,x1:103,y1:11},
 {id:'s6',nom:'CRYPTE DU GOUFFRE (NE PAS TOMBER)',x0:102,y0:36,x1:122,y1:46},
 {id:'boss',nom:'PARVIS DU SCEAU',x0:89,y0:12,x1:122,y1:34}];
function zoneDe(x,y){const tx=x/TU,ty=y/TU;for(let i=ZONES.length-1;i>=0;i--){const z=ZONES[i];if(tx>=z.x0&&tx<z.x1+1&&ty>=z.y0&&ty<z.y1+1)return z}return ZONES[0]}
const BOSSC={x:108.5*TU,y:24*TU};       // centre du parvis
(function carte(){
 creuse(2,22,63,32,PAVE);creuse(2,22,63,22,BOIS);                 // la rue et le trottoir de bois
 creuse(30,12,32,21,TERRE);creuse(26,6,36,11,HERBE);              // la ruelle et l'arrière-cour
 creuse(64,25,69,28,DALLE);creuse(66,24,67,24,DALLE);             // le seuil du sanctuaire
 creuse(70,20,87,33,DALLE);                                       // salle 1
 creuse(78,17,79,19,DALLE);creuse(72,6,85,16,DALLE);              // salle 2
 creuse(78,34,79,36,DALLE);creuse(70,37,87,45,DALLE);             // salle 3
 creuse(76,41,81,44,EAU);creuse(78,42,79,43,DALLE);sol[42*MW+78]=sol[42*MW+79]=sol[43*MW+78]=sol[43*MW+79]=2;   // le bassin et son îlot (inaccessible à pied)
 creuse(88,39,90,40,DALLE);creuse(91,36,100,45,DALLE);            // salle 4
 creuse(88,26,94,27,DALLE);creuse(95,13,121,34,SCEAU);            // couloir et parvis
 // acte 1, la moitié cachée du donjon (13-donjon.js) : alcôve de la clé derrière le mur de papier,
 // galerie des lanternes au nord-est (par l'est de la salle de la clé), crypte du gouffre au sud-est (par l'est de la réserve)
 creuse(78,3,79,5,DALLE);
 creuse(86,9,88,10,DALLE);creuse(89,3,102,10,DALLE);
 creuse(101,40,102,41,DALLE);creuse(103,37,121,45,DALLE);
 for(let y=37;y<=45;y++)for(let x=109;x<=113;x++)sol[y*MW+x]=2;   // le gouffre : il arrête les pieds, pas les tirs ; un pont n'existe qu'en Ombre
})();
function solide(px,py){const x=px>>4,y=py>>4;return x<0||y<0||x>=MW||y>=MH?1:sol[y*MW+x]}
function libre(x,y,r){return!solide(x-r,y-r*.6)&&!solide(x+r,y-r*.6)&&!solide(x-r,y+r*.6)&&!solide(x+r,y+r*.6)}
function mur(x,y){return solide(x,y)===1}                          // pour les tirs
// ---------- portes : elles posent ou retirent des tuiles pleines
const PORTES={
 palis:{x0:30,y0:21,x1:32,y1:21,ouv:0,sp:'palissade'},      // n'existe qu'en Jour
 cle:{x0:88,y0:26,x1:88,y1:27,ouv:0,sp:'porteCle'},
 grille:{x0:88,y0:39,x1:88,y1:40,ouv:0,sp:'grilleV'},
 s2:{x0:78,y0:17,x1:79,y1:17,ouv:1,sp:'grilleH'},
 boss:{x0:94,y0:26,x1:94,y1:27,ouv:1,sp:'grilleV'},
 s2e:{x0:86,y0:9,x1:86,y1:10,ouv:1,sp:'grilleV'},          // sortie est de la salle de la clé : fermée pendant les vagues
 bains:{x0:78,y0:34,x1:79,y1:34,ouv:0,sp:'grilleH'},        // s'ouvre quand on pèse sur la dalle du soleil (en Jour)
 papier:{x0:78,y0:5,x1:79,y1:5,ouv:0,sp:'papier'},          // mur de papier : n'existe qu'en Jour
 sceau:{x0:92,y0:26,x1:92,y1:27,ouv:0,sp:'porteSceau'}};    // s'ouvre quand la lanterne-sceau du gouffre brûle
function setPorte(id,ouv){const p=PORTES[id];p.ouv=ouv?1:0;for(let y=p.y0;y<=p.y1;y++)for(let x=p.x0;x<=p.x1;x++)sol[y*MW+x]=ouv?0:1}
// ---------- le sol, peint une fois
let SOL,solx,MASQ,DEVANT,MINI,minix,MINIJ=null,minjx=null;   // mini-carte : MINI côté Ombre (nuit), MINIJ côté Jour (claire)
const props=[],LUM=[],FEN=[],GUIR=[],ENSEIGNES=[],VAPEURS=[],LINGES=[],TORCHES=[];
const DEC={};
function lum(x,y,r,c,a,m){LUM.push({x,y,r,c,a,s:hash(x,y)*30,m:m|0})}
function prop(nom,x,y,r,h){const o={k:'prop',x,y,s:DEC[nom],r:r||0,h:h||0,nom};props.push(o);if(r)for(let yy=flo((y-r*.5)/TU);yy<=flo((y+r*.3)/TU);yy++)for(let xx=flo((x-r)/TU);xx<=flo((x+r)/TU);xx++){}return o}
function peindreSol(){
 SOL=mkCv(PW,PH);solx=SOL.getContext('2d');MASQ=mkCv(PW,PH);const mx=MASQ.getContext('2d');
 const im=solx.createImageData(PW,PH),d=new Uint32Array(im.data.buffer),mi=mx.createImageData(PW,PH),md=new Uint32Array(mi.data.buffer);
 const Pv=PAL.pave.s,Dl=PAL.dalle.s,Bo=PAL.bois.s,Sc=PAL.sceau.s,He=PAL.herbe.s,Ea=PAL.eau.s,Br=PAL.brique.s,Or=PAL.or.s;
 const T=(x,y)=>x<0||y<0||x>=MW||y>=MH?0:tu[y*MW+x],S_=(x,y)=>x<0||y<0||x>=MW||y>=MH?1:(sol[y*MW+x]===1||tu[y*MW+x]===VIDE?1:0);
 for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++){const t=tu[ty*MW+tx],bas=T(tx,ty+1),plein=t===VIDE;
  for(let j=0;j<TU;j++)for(let i=0;i<TU;i++){const x=tx*TU+i,y=ty*TU+j;let c=0,flaque=0;
   if(plein){
    if(bas!==VIDE){const row=j>>2,k=(i+(row&1)*4)&7;c=(j&3)===3||k===0?Br[0]:Br[1+min(3,flo(hash((x+(row&1)*4)>>3,y>>2)*2.4)+(j<4?1:0))];if(j<2)c=Br[4];if(j>=14)c=Br[0]}   // face du mur
    else{c=hash(x>>2,y>>2)>.93?hx('0e0b16'):hx('08060e');
     if((T(tx,ty-1)!==VIDE&&j<3)||(T(tx-1,ty)!==VIDE&&i<3)||(T(tx+1,ty)!==VIDE&&i>12))c=Br[j===2||i===2||i===13?2:1]}}           // dessus du mur, liseré
   else if(t===PAVE){const row=flo(y/7),xx=x+(row&1)*5+flo(hash(row,3)*4),col=flo(xx/10),jx=xx%10,jy=y%7,h=hash(col,row);
    let l=1+flo(h*3.2);if(jx===0||jy===0)l=0;else if(jx===1||jy===1)l=min(4,l+1);if(hash(x,y)>.93)l=max(0,l-1);
    const f=vnoise(x/46+3,y/30+7)+vnoise(x/17,y/13)*.35;if(f>.86){flaque=1;l=f>.885?0:3;if(f>.885&&hash(x>>1,y)>.93)l=1}c=Pv[min(4,l)]}
   else if(t===BOIS){const pl=flo(x/11),jx=x%11;c=Bo[jx===0?0:1+flo(hash(pl,ty)*2.6)+(j===0?1:0)];if(j===15)c=Bo[0];if(hash(x>>1,y)>.94)c=Bo[1]}
   else if(t===TERRE){c=He[hash(x>>1,y>>1)>.7?1:0];if(hash(x,y)>.9)c=Pv[2];if(vnoise(x/9,y/9)>.72){flaque=1;c=Pv[0]}}
   else if(t===HERBE){const n=vnoise(x/11,y/11)+hash(x,y)*.35;c=He[n>1.05?3:n>.8?2:n>.5?1:0];if(hash(x*3,y*7)>.985)c=PAL.violet.s[3]}
   else if(t===EAU){const n=vnoise(x/13,y/6+2);c=Ea[n>.7?2:n>.4?1:0];flaque=1;if(T(tx,ty-1)!==EAU&&j<5)c=j<1?Dl[4]:j<4?Dl[1]:Ea[0]}
   else if(t===DALLE){const sx=x&15,sy=y&15,h=hash(x>>4,y>>4);let l=1+flo(h*2.6);if(sx===0||sy===0)l=0;else if(sx===1||sy===1)l=min(5,l+1);
    if(hash(x,y)>.94)l=max(0,l-1);const cr=vnoise(x/5+9,y/5);if(h>.7&&abs(cr-.5)<.03)l=0;const f=vnoise(x/38+11,y/26+5);if(f>.8){flaque=1;l=max(0,l-1)}
    if(T(tx,ty-1)===VIDE&&j<4)l=max(0,l-2);c=Dl[min(5,l)]}
   else{ // SCEAU : dalles rouges et grand cercle doré du sceau
    const sx=x%24,sy=y%12,h=hash(flo(x/24),flo(y/12));let l=1+flo(h*2.4);if(sx===0||sy===0)l=0;c=Sc[min(4,l)];
    const dx=x-BOSSC.x,dy=(y-BOSSC.y)*1.25,r=hyp(dx,dy),a=atan2(dy,dx);
    if(abs(r-118)<1.5||abs(r-108)<1||abs(r-46)<1.5)c=Or[1+((x+y)&1)];else if(r<108&&r>100&&((a*18/PI+18)|0)%2===0)c=Or[1];
    else if(r<44){c=dx<0?(r>38?Or[2]:PAL.papier.s[2+((x^y)&1)]):(r>38?Or[1]:PAL.nuit.s[1+((x^y)&1)]);if(hyp(dx-(dx<0?-16:16),dy)<8)c=dx<0?PAL.nuit.s[1]:PAL.papier.s[3]}
    else if(r<100&&r>50&&abs(((a+TAU)%(PI/4))-PI/8)<.02)c=Or[0];
    if(T(tx,ty-1)===VIDE&&j<4)c=Sc[0]}
   d[y*PW+x]=c;if(flaque)md[y*PW+x]=0xffffffff}}
 solx.putImageData(im,0,0);mx.putImageData(mi,0,0)}
// ---------- mobilier, maisons, lumières
function tamponne(s,x,y){solx.drawImage(s.c,rond(x-s.ox),rond(y-s.oy))}
function ombreSol(x,y,rx,ry){solx.fillStyle='rgba(4,4,14,.4)';for(let j=-ry;j<=ry;j++){const w=rond(rx*Math.sqrt(1-j*j/(ry*ry+.01)));solx.fillRect(rond(x-w),rond(y+j),w*2,1)}}
function meuble(nom,x,y,r,rx){ombreSol(x,y,rx||r+3,max(2,(rx||r+3)*.4));return prop(nom,x,y,r)}
function construire(){
 Object.assign(DEC,{lampadaire:mkLampadaire(),tonneau:mkTonneau(),caisse:mkCaisse(),pot0:mkPot(0),pot1:mkPot(1),banc:mkBanc(),velo:mkVelo(),echoppe:mkEchoppe(),charrette:mkCharrette(),
  autel:mkAutel(0),autelO:mkAutel(1),torii:mkToriiPoteau(),toriiH:mkToriiHaut(),panneau:mkPanneau(),palissade:mkPalissade(),torche:mkTorche(),brasero:mkBrasero(),pilier:mkPilier(),lantPierre:mkLantPierre(),
  coffre:mkCoffre(0,0),coffreO:mkCoffre(1,0),coffreS:mkCoffre(0,1),coffreSO:mkCoffre(1,1),inter0:mkInterrupteur(0),inter1:mkInterrupteur(1),grilleV:mkGrille(1),grilleH:mkGrille(0),porteCle:mkPorteCle(),
  cle:mkCle(),coeur:mkCoeur()});
 for(let f=0;f<4;f++){FLAM[0].push(mkFlamme(f,0));FLAM[1].push(mkFlamme(f,1))}
 for(let i=0;i<10;i++)ICO.push(mkIcone(i));
 // --- les maisons du nord (façades sur les rangées 12 à 21) ; la ruelle cachée coupe entre 480 et 528
 const larg=[[32,104],[136,88],[224,120],[344,136],[528,112],[640,96],[736,128],[864,104],[968,56]];let v=0;
 const ENS=['THÉ','NOUILLES','BAINS','SAKÉ','','RIZ','MASQUES','',''];
 for(const[x0,w]of larg){const m=mkMaison(w,v),by=22*TU;solx.drawImage(m.c,x0,by-160);MAISONS.push({x0,w,v,m});
  for(const f of m.fen){FEN.push({x:x0+f.x,y:by+f.y,w:f.w,h:f.h});lum(x0+f.x+f.w/2,by+14,46,'chaud',.5,1)}
  lum(x0+m.porte,by+6,30,'chaud',.3,1);lum(x0+m.porte,by-12,60,'sang',.6,2);lum(x0+w/2,by-112,110,'sang',.3,2);
  if(ENS[v]){const t=ENS[v],ex=x0+m.porte+(m.porte>w/2?-22:15),ey=by-58;solx.fillStyle='#1c1018';solx.fillRect(ex-1,ey-2,9,t.length*8+3);solx.fillStyle=v===1?'#200818':'#3a2224';solx.fillRect(ex,ey-1,7,t.length*8+1);
   for(let i=0;i<t.length;i++)drawT(solx,t[i],ex+3.5,ey+i*8,v===1?'#7a2040':'#c49a5c',{al:'c',ol:''});ENSEIGNES.push({x:ex,y:ey,t,neon:v===1||v===6,c:v===1?'#ff5aa0':'#5af0ff'})}
  v++}
 solx.fillStyle='#060610';solx.fillRect(480,12*TU-8,48,8);
 // portail fermé à l'ouest, panneau
 for(let y=22*TU-40;y<33*TU;y++)for(let x=0;x<32;x++){const B=PAL.bois.s;solx.fillStyle='#'+['1c1018','3a2224','5a3828','7c5230'][(x%8===0||y%40===0)?0:1+flo(hash(x>>3,y>>4)*2.4)];solx.fillRect(x,y,1,1)}
 // --- premier plan : les toits du sud, par-dessus lesquels on ne passe pas
 DEVANT=mkCv(64*TU,76);const dx=DEVANT.getContext('2d');let xx=24;v=0;for(const w of[120,96,136,104,88,128,112,96,120]){const m=mkToitDevant(w,v++);dx.drawImage(m.c,xx,4);dx.fillStyle='rgba(2,2,10,.55)';dx.fillRect(xx+w,4,6,72);xx+=w+6}
 // --- mobilier de la rue
 meuble('velo',88,26.2*TU,0,12);meuble('banc',212,23.4*TU,7,14);meuble('pot0',262,23.2*TU,4);meuble('pot1',420,23.1*TU,4);meuble('tonneau',548,23.3*TU,6);meuble('caisse',566,23.6*TU,6);meuble('caisse',700,31.2*TU,6);
 meuble('pot1',612,23.2*TU,4);meuble('tonneau',130,31.4*TU,6);meuble('pot0',905,23.2*TU,4);meuble('panneau',52,24*TU,3);meuble('caisse',452,31.5*TU,6);meuble('tonneau',940,31.3*TU,6);
 const ech=meuble('echoppe',316,24.4*TU,0,30);sol[23*MW+18]=sol[23*MW+19]=sol[23*MW+20]=sol[23*MW+21]=1;lum(316,24*TU,70,'chaud',.75,1);VAPEURS.push({x:304,y:24.4*TU-26});
 meuble('charrette',716,24.2*TU,0,22);sol[23*MW+44]=sol[23*MW+45]=1;lum(700,24.6*TU,56,'or',.6,0);
 for(const x of[168,400,592,812])  {meuble('lampadaire',x,23.2*TU,2,5);lum(x+7,24*TU,84,'chaud',.85,1);lum(x+7,24*TU,72,'sang',.8,2);TORCHES.push({x:x+7,y:23.2*TU,h:26,lant:1})}
 for(const x of[280,500,690,900]){meuble('lampadaire',x,31.9*TU,2,5);lum(x+7,31.6*TU,84,'chaud',.8,1);lum(x+7,31.6*TU,72,'sang',.8,2);TORCHES.push({x:x+7,y:31.9*TU,h:26,lant:1})}
 // bouche d'égout qui fume
 for(let a=0;a<TAU;a+=.05){solx.fillStyle='#0a0a18';solx.fillRect(rond(620+cos(a)*8),rond(28*TU+sin(a)*5),1,1)}solx.fillStyle='#14142a';for(let j=-4;j<=4;j++){const w=rond(7*Math.sqrt(1-j*j/25));solx.fillRect(620-w,28*TU+j,w*2,1)}
 solx.fillStyle='#0a0a18';for(let i=-5;i<=5;i+=2)solx.fillRect(620+i,28*TU-3,1,7);VAPEURS.push({x:620,y:28*TU});
 // --- guirlandes de lanternes en zigzag au-dessus de la rue
 const gx=[70,150,236,330,420,470,560,650,740,830,920,1000];for(let i=0;i<gx.length-1;i++){const hautA=i&1,g={x0:gx[i],y0:hautA?31.5*TU:22.6*TU,x1:gx[i+1],y1:hautA?22.6*TU:31.5*TU,h:44,lan:[]};
  for(let k=1;k<=4;k++){const t=k/5,x=lerp(g.x0,g.x1,t),y=lerp(g.y0,g.y1,t),h=g.h-sin(t*PI)*10;g.lan.push({x,y,h,c:(i+k)%3,ph:hash(i,k)*9});if(k%2)lum(x,y,40,['rouge','chaud','or'][(i+k)%3],.55,1);else lum(x,y,38,'braise',.5,2)}
  GUIR.push(g)}
 // linge au-dessus de la ruelle et entre deux maisons
 LINGES.push({x0:476,x1:532,y:18.6*TU,h:30,n:5},{x0:214,x1:240,y:22.3*TU,h:52,n:3});
 // --- arrière-cour cachée
 meuble('lantPierre',27.5*TU,8*TU,5);meuble('lantPierre',35.5*TU,8*TU,5);lum(27.5*TU,8*TU,60,'sang',.8,2);lum(35.5*TU,8*TU,60,'sang',.8,2);lum(31.5*TU,9*TU,70,'cyan',.5,0);
 // --- seuil : torii, autel
 meuble('torii',64*TU+2,25*TU-2,3);meuble('torii',64*TU+2,29*TU-4,3);
 lum(64*TU,27*TU,70,'rouge',.45,0);meuble('autel',67*TU,25*TU-3,6);lum(67*TU,25*TU,60,'or',.75,0);
 // --- donjon : torches sur les murs du nord, braseros, piliers
 const tor=(tx,ty)=>{TORCHES.push({x:tx*TU+8,y:ty*TU+2,h:8});lum(tx*TU+8,ty*TU+14,92,'feu',.95,0);solx.drawImage(DEC.torche.c,tx*TU+3,ty*TU-5)};
 for(const[x,y]of[[72,19],[77,19],[80,19],[85,19],[74,5],[83,5],[72,36],[76,36],[81,36],[85,36],[93,35],[98,35],[90,25],[98,12],[104,12],[113,12],[119,12],[91,2],[96,2],[100,2],[105,36],[116,36],[120,36]])tor(x,y);
 const bra=(x,y)=>{const p=meuble('brasero',x,y,6);TORCHES.push({x,y,h:16,gros:1});lum(x,y,110,'feu',.95,0)};
 bra(71.5*TU,32.5*TU);bra(86.5*TU,32.5*TU);bra(73*TU,15.5*TU);bra(85*TU,15.5*TU);bra(71*TU,45*TU);bra(87*TU,45*TU);bra(92*TU,45*TU);bra(100*TU,45*TU);bra(89.5*TU,10*TU);bra(102*TU,10*TU);bra(104*TU,45*TU);bra(120.5*TU,45*TU);
 for(const[x,y]of[[97,15],[120,15],[97,33],[120,33],[97,24],[120,24]])bra(x*TU,y*TU);
 for(const[x,y]of[[74,23],[84,23],[74,30],[84,30],[75,9],[82,9],[101,17],[116,17],[101,31],[116,31]])meuble('pilier',x*TU,y*TU+8,6);
 for(const[x,y]of[[72,38],[86,38]])meuble('lantPierre',x*TU,y*TU,5),lum(x*TU,y*TU,56,'cyan',.6,0);
 lum(78.5*TU,43*TU,60,'cyan',.5,0);
 // portes fermées au départ
 setPorte('palis',0);setPorte('cle',0);setPorte('grille',0);setPorte('s2',1);setPorte('boss',1);setPorte('bains',0);setPorte('papier',0);setPorte('sceau',0);
 // colliders ronds des meubles -> tuiles (grossier mais sans surprise)
 // mini-carte
 MINI=mkCv(MW,MH);minix=MINI.getContext('2d');MINIJ=mkCv(MW,MH);minjx=MINIJ.getContext('2d')}
const ZVU={};
function decouvre(z){if(ZVU[z.id])return false;ZVU[z.id]=1;const C=['','#3e426e','#584b62','#2c5c84','#7c5230','#8a3c3e','#2a6438','#3c3f55'];
 const CJ=['','#b8aa94','#d8cdb4','#4aa8d8','#b07848','#d0584a','#7ab85a','#c0a070'];
 for(let y=z.y0;y<=z.y1;y++)for(let x=z.x0;x<=z.x1;x++){const t=tu[y*MW+x];if(t){minix.fillStyle=C[t];minix.fillRect(x,y,1,1);minjx.fillStyle=CJ[t];minjx.fillRect(x,y,1,1)}}return true}

// ---------- où naissent les démons : [type, tuile x, tuile y]  (0 tofu, 1 lampion, 2 pébroc, 3 goulu, 4 cloche)
const NAISS={
 rue:[[0,16,27],[0,17,29],[1,24,26],[0,38,29],[1,40,25],[2,48,28],[0,52,30],[0,53,26],[1,57,28]],
 cache:[[2,29,8],[0,33,9]],
 s1:[[0,76,24],[0,81,24],[0,76,30],[0,81,30],[1,84,26],[1,79,22],[2,84,31]],
 s2:[[1,75,8],[1,82,8],[2,78,12],[0,74,13],[0,83,13],[0,78,8],[4,78.5,10]],
 s3:[[2,72,39],[2,85,39],[1,73,44],[1,84,44],[0,83,38]],
 s4:[[3,93,38],[0,98,38],[0,98,43],[0,93,43],[1,99,40],[2,92,41],[4,96,37]],
 s5:[[1,92,5],[1,99,5],[0,94,8],[0,97,8],[2,100,8.5],[0,91,8.5],[0,96,4.5]],
 s6:[[2,105,39],[0,106,43],[0,104,41],[1,117,38.5],[1,119,43.5],[3,116,41],[0,118,40]]};
