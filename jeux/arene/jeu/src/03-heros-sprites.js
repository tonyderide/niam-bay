// ====================================================================
// KAGÉ — 03 HÉROS : « le Veilleur » (capuche, masque fendu, longue écharpe)
// Marionnette 3D (x devant, y à droite, z en haut) projetée en trois quarts,
// posée pixel par pixel, 8 directions, états Jour et Ombre.
// Pour ajouter une animation : une ligne dans ANIMS, un cas dans heroPose.
// ====================================================================
const ANIMS={
 attente:{n:8,fps:6,lab:'ATTENTE QUI RESPIRE'},attente2:{n:12,fps:7,once:1,lab:'ATTENTE LONGUE : RAJUSTE LE MASQUE'},
 marche:{n:8,fps:11,lab:'MARCHE'},course:{n:8,fps:15,lab:'COURSE (BRAS EN ARRIÈRE)'},arret:{n:4,fps:14,once:1,lab:"DÉRAPAGE D'ARRÊT"},
 roulade:{n:6,fps:17,once:1,lab:'ROULADE'},fouet:{n:6,fps:16,once:1,lab:'COUP DE CHAÎNE-FOUET'},
 katana1:{n:5,fps:20,once:1,lab:'KATANA 1 : REVERS'},katana2:{n:5,fps:20,once:1,lab:'KATANA 2 : RETOUR'},katana3:{n:6,fps:16,once:1,lab:'KATANA 3 : SAUT ET FENTE'},
 sulfateuse:{n:4,fps:22,lab:'TIR À LA SULFATEUSE (RECUL)'},etoiles:{n:4,fps:16,once:1,lab:"LANCER D'ÉTOILES"},
 bascule:{n:6,fps:22,once:1,lab:'BASCULE JOUR / OMBRE'},bombe:{n:8,fps:13,once:1,lab:'BOMBE : ÉCLIPSE'},furie:{n:8,fps:12,once:1,lab:'ENTRÉE EN FURIE'},
 touche:{n:3,fps:9,once:1,lab:'TOUCHÉ'},ramasse:{n:6,fps:14,once:1,lab:'RAMASSAGE'},coffre:{n:10,fps:8,once:1,lab:'OUVERTURE DE COFFRE, OBJET BRANDI'},
 niveau:{n:8,fps:9,once:1,lab:'MONTÉE DE NIVEAU'},parle:{n:8,fps:7,lab:'PARLER'},
 mort1:{n:10,fps:9,once:1,lab:'MORT 1 : RAIDE COMME UNE PLANCHE'},mort2:{n:10,fps:9,once:1,lab:'MORT 2 : PLANTÉ SUR LA TÊTE'},victoire:{n:8,fps:10,lab:'VICTOIRE'},
 // acte 1 : 25 de plus (docs/kage.md §7) ; d = direction montrée sur la planche
 attente3:{n:8,fps:12,lab:'ATTENTE : FAIT TOURNER LA CHAÎNE'},assis:{n:6,fps:8,once:1,lab:'REPOS : S\'ASSOIT EN TAILLEUR'},dort:{n:8,fps:3,lab:'REPOS : S\'ENDORT (ZZZ)'},
 reculons:{n:8,fps:13,lab:'COURSE À RECULONS EN VISANT',d:0},pasCote:{n:8,fps:12,lab:'PAS DE CÔTÉ',d:1},demiTour:{n:4,fps:18,once:1,lab:'DEMI-TOUR VIF',d:0},sprint:{n:8,fps:17,lab:'SPRINT DE FURIE',d:0},
 ruee:{n:5,fps:20,once:1,lab:'RUÉE D\'OMBRE',d:0},saut:{n:6,fps:16,once:1,lab:'SAUT SUR PLACE (ESQUIVE)',d:1},atterrit:{n:4,fps:14,once:1,lab:'ATTERRISSAGE ACCROUPI',d:1},
 fouetRetour:{n:6,fps:16,once:1,lab:'CHAÎNE : FOUETTÉ RETOUR',d:0},moulinet:{n:8,fps:18,once:1,lab:'CHAÎNE : MOULINET',d:1},eventail:{n:5,fps:18,once:1,lab:'ÉTOILES : LANCER EN ÉVENTAIL',d:0},
 lancerCourse:{n:8,fps:15,lab:'ÉTOILES : LANCER EN COURANT',d:0},sulfChauffe:{n:4,fps:24,lab:'SULFATEUSE : ELLE CHAUFFE',d:0},
 toucheLourd:{n:8,fps:11,once:1,lab:'TOUCHÉ LOURD : PROJETÉ, SUR LES FESSES',d:1},mort3:{n:10,fps:10,once:1,lab:'MORT 3 : LA TOUPIE'},mort4:{n:10,fps:8,once:1,lab:'MORT 4 : FONDU, IL RESTE LE MASQUE'},
 victoire2:{n:8,fps:9,lab:'VICTOIRE : PETITE DANSE'},basculeJ:{n:6,fps:22,once:1,lab:'BASCULE VERS LE JOUR : LE MASQUE S\'ALLUME'},basculeO:{n:6,fps:22,once:1,lab:'BASCULE VERS L\'OMBRE : IL SE FOND'},
 contreJour:{n:6,fps:18,once:1,lab:'CONTRE-JOUR'},brandit:{n:10,fps:8,once:1,lab:'BRANDIT LA LANTERNE DU GARDIEN'},pousse:{n:6,fps:12,once:1,lab:'PÈSE SUR LA DALLE, TIRE LE LEVIER',d:0},
 plouf:{n:8,fps:10,once:1,lab:'PLOUF : TOMBE DANS LE BASSIN'}};
const ATKMV={fouet:1,katana1:1,katana2:1,etoiles:1,sulfateuse:1,fouetRetour:1,eventail:1,sulfChauffe:1};   // animations de frappe qui acceptent des jambes en marche
function heroPose(an,fr,mv){
 const P={hip:[0,0,7],ch:[0,0,11.5],hd:[0,0,18.2],fL:[0,-2.5,1.3],fR:[0,2.5,1.3],hL:[.5,-5.2,8.5],hR:[.8,5.2,8.5],
  arme:null,gt:[6,0,0],eye:1,hda:0,scL:8,scW:.7,scUp:0,scDir:[-.92,-.4],scSp:.5,scDrop:1.3,ph:0,tuck:0,obj:0,masque:null};
 const N=ANIMS[an].n,ph=fr/N*TAU,s=sin(ph),c=cos(ph);P.ph=ph;
 const J=['hip','ch','hd','fL','fR','hL','hR'];
 const legs=(st,lift)=>{P.fL[0]+=s*st;P.fL[2]+=max(0,c)*lift;P.fR[0]-=s*st;P.fR[2]+=max(0,-c)*lift};
 const up=z=>{for(const k of J)P[k][2]+=z};
 const rot=(th,pz,lift)=>{const C=cos(th),S_=sin(th);for(const k of J){const p=P[k],dz=p[2]-pz,x=p[0];p[0]=x*C-dz*S_;p[2]=pz+x*S_+dz*C+lift}};
 const spin=a=>{const C=cos(a),S_=sin(a);for(const k of J){const p=P[k],x=p[0],y=p[1];p[0]=x*C-y*S_;p[1]=x*S_+y*C}if(P.gt){const x=P.gt[0],y=P.gt[1];P.gt=[x*C-y*S_,x*S_+y*C,P.gt[2]]}P.hda+=a};   // tout le corps tourne autour de la verticale
 const assis=k=>{P.hip[2]-=4.2*k;P.ch[2]-=4.4*k;P.hd[2]-=4.4*k;P.ch[0]-=.4*k;P.fL=[3*k,lerp(-2.5,1.8,k),1.3];P.fR=[3.4*k,lerp(2.5,-1.6,k),1.3+.5*k];P.hL=[lerp(.5,3,k),-4.4,lerp(8.5,4.4,k)];P.hR=[lerp(.8,3.2,k),4.4,lerp(8.5,4.4,k)];P.scDrop=1.6;P.scSp=.6};
 switch(an){
 case'attente':P.ch[2]+=s*.5;P.hd[2]+=sin(ph-.7)*.8;P.hL[2]+=s*.5;P.hR[2]+=s*.4;P.eye=fr===5?0:1;P.scW=.9;break;
 case'attente2':{const k=sin(fr/11*PI);P.hR=[.8+3.4*k,5.2-3.6*k,8.5+9*k];P.hda=.5*sin(fr/11*TAU);P.hd[2]+=k*.4;P.ch[2]+=s*.3;P.hL=[.5,-5.6,9];P.eye=fr>3&&fr<8?0:1}break;
 case'marche':P.scDir=[-1,0];legs(3,1.8);P.ch[2]+=abs(c)*.8-.3;P.hd[2]+=abs(c)*.9-.3;P.hL[0]-=s*2.2;P.hR[0]+=s*2.2;P.scW=1;P.scSp=.75;P.scDrop=1;break;
 case'course':P.scDir=[-1,0];legs(5,3.2);P.ch[0]+=1.8;P.hd[0]+=3;P.hip[0]+=.3;{const b=abs(c)*1.4-.5;P.ch[2]+=b-.6;P.hd[2]+=b-1;P.hip[2]+=b*.5}
  P.hL=[-4.5+s*.8,-5.4,10.5+c*.6];P.hR=[-4.5-s*.8,5.4,10.5-c*.6];P.scL=9;P.scW=1.3;P.scSp=1.1;P.scDrop=.25;break;
 case'arret':{const k=[1,.85,.5,.2][fr];P.ch[0]-=1.8*k;P.hd[0]-=2.2*k;P.hip[2]-=1.4*k;P.ch[2]-=1.4*k;P.hd[2]-=1.6*k;P.fL[0]+=4.2*k;P.fR[0]+=2*k;P.hL=[3*k,-6.4,10];P.hR=[3*k,6.2,10.5];P.scDir=[1,0];P.scSp=.8*k+.3;P.scDrop=.5}break;
 case'roulade':P.tuck=1;break;
 case'fouet':{P.scDir=[-1,0];const th=[2.3,1.7,.5,-.7,-1.1,-.5][fr],k=[0,.3,1,1,.6,.2][fr];P.hR=[cos(th)*6.2+1,sin(th)*6.2,12.5-k];P.gt=[cos(th)*3,sin(th)*3,0];P.arme='chaine';
  P.ch[0]+=k*1.4;P.hd[0]+=k*1.6;P.hL=[-1-k*2,-5.5,9.5+k];P.fL[0]+=1.8*k;P.fR[0]-=1.5*k;P.hip[2]-=k*.6;P.ch[2]-=k*.6;P.hd[2]-=k*.7;P.scW=1.4;P.scSp=.8}break;
 case'katana1':case'katana2':{P.scDir=[-1,0];const sg=an==='katana1'?1:-1,th=sg*[1.9,1.0,-.3,-1.3,-1.5][fr],k=[0,.5,1,.8,.4][fr];
  P.hR=[cos(th)*5+1.5,sin(th)*5,11.5];P.hL=[cos(th)*4+1,sin(th)*4-.8*sg,10.8];P.gt=[cos(th)*10,sin(th)*10,1.5-k*2];P.arme='katana';
  P.ch[0]+=k*1.6;P.hd[0]+=k*1.4;P.fL[0]+=2*k*sg;P.fR[0]-=2*k*sg;P.hip[2]-=k;P.ch[2]-=k;P.hd[2]-=k;P.scW=1.3;P.scSp=.9}break;
 case'katana3':{P.scDir=[-1,0];const A=[[-1.5,22.5,-4,8,3],[.5,23.5,0,10,4.5],[5,15,8,3,2],[6.8,9.5,9,-4,0],[6,9.5,9,-3,0],[3.5,10,7,2,0]][fr];
  P.hR=[A[0],1.2,A[1]];P.hL=[A[0]-.4,-1.2,A[1]-.6];P.gt=[A[2],0,A[3]];P.arme='katana';up(A[4]);const k=fr>=2?[1,1,.8,.4][fr-2]:0;
  P.ch[0]+=2.6*k;P.hd[0]+=2.8*k;P.fR[0]+=4*k;P.fL[0]-=2*k;P.hip[2]-=1.6*k;P.ch[2]-=2*k;P.hd[2]-=2.4*k;P.eye=fr<2?3:1;P.scUp=fr<2?.8:0}break;
 case'sulfateuse':{P.scDir=[-1,0];const r=[0,1.3,.4,1][fr];P.hR=[1.5-r,3.6,9.2];P.hL=[5.5-r,-1.6,9.6];P.gt=[9.5,-2.2,.3];P.arme='sulf';P.ch[0]-=.8+r*.5;P.hd[0]-=.3+r*.4;
  P.fL[0]+=2.4;P.fR[0]-=2.4;P.fL[1]-=.8;P.fR[1]+=.8;P.hip[2]-=.8;P.ch[2]-=.8+(fr&1)*.4;P.hd[2]-=.9;P.scW=1.6;P.scSp=1;P.scDrop=.4}break;
 case'etoiles':{P.scDir=[-1,0];P.hR=[[-2,-1.5,14.5],[3,3,14.5],[7.8,1.5,13],[6,4.5,11]][fr];P.gt=[2,0,0];P.arme=fr<2?'etoile':null;P.hL=[2.5,-4,10];
  const f=fr>=2?1:0;P.ch[0]+=f?1.4:-.6;P.hd[0]+=f?1.2:-.3;P.fL[0]+=f?2:0;P.fR[0]-=f?1.5:0}break;
 case'bascule':{const k=sin(fr/5*PI);P.hda=fr/6*TAU;up(k*2.5);P.hL=[0,-6.5-k*1.5,10+k*5];P.hR=[0,6.5+k*1.5,10+k*5];P.fL[2]+=k*1.5;P.scW=2;P.scUp=k*1.2;P.scSp=.9;P.eye=3}break;
 case'bombe':if(fr<5){const z=[2,5,7.5,8,6][fr];up(z);P.hL=[0,-5-fr*.4,16+z*.5+fr];P.hR=[0,5+fr*.4,16+z*.5+fr];P.fL=[-1,-2,2+z];P.fR=[1,2,1.3+z];P.scUp=1.4;P.eye=3}
  else{const k=[1,.7,.3][fr-5];P.hip[2]-=3.4*k;P.ch[2]-=4.8*k;P.ch[0]+=2*k;P.hd[2]-=6.2*k;P.hd[0]+=3.2*k;P.hR=[5*k+1,2.5,8.5-7*k];P.hL=[-1,-6.5,9+2*k];P.fL[1]-=1.4*k;P.fR[1]+=1.4*k;P.fL[0]-=1.5*k;P.scUp=k}break;
 case'furie':if(fr<3){const k=[.5,.9,1][fr];P.hip[2]-=2.6*k;P.ch[2]-=3.6*k;P.hd[2]-=4.4*k;P.hd[0]+=1.5*k;P.hL=[2.5,-2,8-2*k];P.hR=[2.5,2,8-2*k];P.eye=0}
  else{const v=(fr&1)?.5:-.5;up(1+v);P.ch[0]-=1.2;P.hd[0]-=2.2;P.hd[2]+=.6;P.hL=[-1,-7.5+v,13+v];P.hR=[-1,7.5-v,13-v];P.fL[1]-=1.6;P.fR[1]+=1.6;P.scUp=1.6;P.scW=2;P.scL=9;P.eye=2}break;
 case'touche':{const k=[1,.7,.3][fr];P.ch[0]-=2*k;P.hd[0]-=3.2*k;P.hd[2]-=k;P.hL=[-k,-5.2-1.5*k,8.5+5*k];P.hR=[-k,5.2+1.5*k,8.5+5*k];P.fL[0]+=1.5*k;P.fR[0]-=k;P.eye=2;P.scUp=.5*k}break;
 case'ramasse':{const k=[.5,1,1,.7,.3,0][fr];P.hip[2]-=3*k;P.ch=[2.2*k,0,11.5-4.5*k];P.hd=[3.8*k,0,18.2-6.5*k];P.hL=[.5+5*k,-2.5,8.5-6.5*k];P.fL[0]+=1.5*k}break;
 case'coffre':if(fr<4){const k=[.5,1,1,1][fr],q=fr===3?3:0;P.hip[2]-=3.4*k;P.ch=[1.6*k,0,11.5-4.2*k];P.hd=[2.6*k,0,18.2-5.5*k];P.hL=[5,-2.5,6+q];P.hR=[5,2.5,6+q];P.fL[0]+=2*k;P.fR[0]-=2.5*k}
  else if(fr<6){const k=fr===4?.5:1;P.hL=[3,-2.5,10+8*k];P.hR=[3,2.5,10+8*k];P.eye=3;P.obj=1}
  else{const j=[2.5,1,2.5,0][fr-6];up(j);P.hL=[.5,-2.2,24+j];P.hR=[.5,2.2,24+j];P.hd[0]-=.8;P.eye=3;P.obj=1;P.scUp=.6}break;
 case'niveau':{const k=sin(PI*fr/7),j=4.5*k;up(j);P.hL=[0,-6.5-k,13+7*k+j];P.hR=[0,6.5+k,13+7*k+j];P.hd[0]-=.8;P.eye=k>.5?3:1;P.fL=[-.5,-1.6,1.3+j*1.1];P.fR=[.5,1.6,1.3+j];P.scUp=1.2*k;P.scL=9;P.scW=1.2}break;
 case'parle':{const q=sin(ph*2);P.hR=[4+q,3.5,12.5+s*2.2];P.hL=[.5,-4.6,8.2];P.hda=.25*s;P.hd[2]+=abs(q)*.5;P.ch[2]+=s*.3;P.eye=fr===3?0:1}break;
 case'mort1':if(fr<3){const j=[2.5,4,2][fr];up(j);P.hL=[0,-8,14+j];P.hR=[0,8,14+j];P.eye=2;P.fL[1]-=1;P.fR[1]+=1}
  else{const i=fr-3,th=[.5,1.05,PI/2,PI/2,PI/2,PI/2,PI/2][i],b=[0,0,0,2.2,0,.8,0][i];P.hL=[0,-5.5,11];P.hR=[0,5.5,11];P.eye=2;rot(th,0,1.6+b);
   if(fr>=7){P.fR[2]+=fr===8?5:2.5;P.fR[0]+=1.5}P.scDir=[-.3,-1];P.scDrop=.2;P.scSp=.8;if(fr>=5)P.masque=[-23-(fr-5)*1.4,7,1.4]}break;
 case'mort2':if(fr<2){up(fr?7:3);P.hL=[0,-7,16];P.hR=[0,7,16];P.eye=2}
  else if(fr<5){P.hL=[0,-7,14];P.hR=[0,7,14];rot(-[1,2.1,PI][fr-2],10,[8,7,3][fr-2]);P.eye=2}
  else{const w=sin((fr-5)*1.9);rot(-PI,10,1.5);P.fL[0]+=w*3.4;P.fR[0]-=w*3.4;P.fL[2]-=abs(w);P.hL=[2.5,-6,2];P.hR=[-2.5,6,2];P.eye=2;P.scDir=[-1,0];P.scDrop=0;P.scSp=.7}break;
 case'victoire':{const j=[0,2,5,6.5,5,2,0,0][fr],q=(fr===0||fr>=6)?1.6:0;up(j-q);P.fL[2]+=q;P.fR[2]+=q;P.hR=[0,4.5,21+j-q+(fr&1)];P.hL=[1.5,-5.5,12+j*1.2];P.eye=3;P.scUp=j*.15;P.scW=1.3}break;
 // ---------- acte 1
 case'attente3':{const a=ph*2;P.hR=[2.5,5,12.5];P.gt=[cos(a)*7,sin(a)*7,2+sin(a)];P.arme='chaine';P.hL=[.5,-5.4,8.4];P.ch[2]+=s*.3;P.hd[2]+=s*.3;P.hda=.25*sin(ph);P.eye=fr===5?3:1}break;
 case'assis':assis([.2,.45,.7,.9,1,1][fr]);P.eye=fr===5?0:1;break;
 case'dort':assis(1);P.hd[0]+=1.4;P.hd[2]-=1+.3*s;P.ch[2]+=s*.25;P.eye=0;P.zz=1;break;
 case'reculons':P.scDir=[1,0];legs(-3.6,2);P.ch[0]-=1;P.hd[0]-=1.4;{const b=abs(c)*.8;P.ch[2]+=b-.4;P.hd[2]+=b-.5}P.hR=[6.5,2,12];P.hL=[6,-2.2,11.5];P.scSp=.9;P.scDrop=.6;P.eye=2;break;
 case'pasCote':P.fL[1]=-2.5+s*1.8;P.fR[1]=2.5+s*1.8;P.fL[2]+=max(0,c)*1.5;P.fR[2]+=max(0,-c)*1.5;P.hip[1]+=s*.6;P.ch[1]+=s*.5;P.hR=[5,2.5,11.5];P.hL=[4,-3,11];P.scDir=[-.3,-1];P.scSp=.8;P.ch[2]+=abs(c)*.5-.3;break;
 case'demiTour':{const k=1-fr/3;P.hL=[1,-7,11];P.hR=[1,7,11];P.ch[0]+=1;P.hip[2]-=1;P.ch[2]-=1;P.fL[0]-=2;P.fR[0]+=2;spin(PI*k*.9);P.scW=2;P.scSp=1.2;P.scDrop=.3;P.eye=2}break;
 case'sprint':P.scDir=[-1,0];legs(6,3.6);P.ch[0]+=2.8;P.hd[0]+=4.2;P.ch[2]-=1;P.hd[2]-=1.6;P.hip[0]+=.6;P.hL=[-6.5,-3,9.5+c*.4];P.hR=[-6.5,3,9.5-c*.4];P.scL=10;P.scW=1.6;P.scSp=1.3;P.scDrop=.1;P.eye=2;break;
 case'ruee':{const k=[.6,1,1,.8,.4][fr];P.scDir=[-1,0];P.ch[0]+=3.5*k;P.hd[0]+=4.5*k;P.hip[2]-=k;P.ch[2]-=2*k;P.hd[2]-=3*k;P.fL[0]-=3*k;P.fR[0]+=4*k;P.hR=[7*k,2,9];P.hL=[-5*k,-4,8];P.scL=10;P.scSp=1.7;P.scDrop=0;P.scW=.4;P.eye=2}break;
 case'saut':{const z=[0,3,8,10,8,4][fr];if(fr===0){P.hip[2]-=1.6;P.ch[2]-=1.8;P.hd[2]-=2}up(z);if(z>5){P.fL[2]+=2.5;P.fR[2]+=2.5;P.fL[0]+=1.2;P.fR[0]+=1.2}P.hL=[0,-6,13+z*.3];P.hR=[0,6,13+z*.3];P.eye=z>7?3:1;P.scUp=z*.1;P.scDrop=.6}break;
 case'atterrit':{const k=[1,.8,.5,.2][fr];P.hip[2]-=3*k;P.ch[2]-=3.6*k;P.ch[0]+=1.5*k;P.hd[2]-=4*k;P.hd[0]+=2*k;P.fL[1]-=1.5*k;P.fR[1]+=1.5*k;P.hL=[3,-4,4+5*(1-k)];P.hR=[-1,6.5,9+3*k];P.scDrop=.4}break;
 case'fouetRetour':{P.scDir=[-1,0];const th=[-2.3,-1.7,-.5,.7,1.1,.5][fr],k=[0,.3,1,1,.6,.2][fr];P.hR=[cos(th)*6.2+1,sin(th)*6.2+1.5,11.5-k];P.gt=[cos(th)*3,sin(th)*3,0];P.arme='chaine';
  P.ch[0]+=k;P.hd[0]+=k*1.2;P.hL=[-1-k,-5.5,9];P.fL[0]-=1.5*k;P.fR[0]+=1.8*k;P.hip[2]-=k*.5;P.ch[2]-=k*.5;P.scW=1.4;P.scSp=.8;P.hda=-.3*k}break;
 case'moulinet':{P.hR=[3,5.5,11.5];P.hL=[.5,-5.2,10];P.gt=[0,9,1.5];P.arme='chaine';P.hip[2]-=.8;P.ch[2]-=.6;P.fL[1]-=1;P.fR[1]+=1;spin(fr/8*TAU);P.scW=2.2;P.scSp=1.1;P.eye=2}break;
 case'eventail':{P.scDir=[-1,0];const a=[-1.5,-.8,0,.8,1.3][fr];P.hR=[cos(a)*6+1,sin(a)*6+1,12];P.gt=[1,0,0];P.arme=fr<2?'etoile':null;P.hL=[2,-4.5,10];P.hda=a*.2;P.ch[0]+=fr>=2?1:0;P.fL[0]+=1.5;P.fR[0]-=1.5}break;
 case'lancerCourse':{P.scDir=[-1,0];legs(5,3.2);P.ch[0]+=1.6;P.hd[0]+=2.4;{const b=abs(c)*1.2-.4;P.ch[2]+=b-.5;P.hd[2]+=b-.8}const q=fr&3;P.hR=[[-2,4,15],[2,4,15.5],[7.5,2,13],[5,4,10]][q];P.gt=[2,0,0];P.arme=q<2?'etoile':null;P.hL=[-4.5+s,-5.4,10.5];P.scL=9;P.scW=1.3;P.scSp=1.1;P.scDrop=.25}break;
 case'sulfChauffe':{P.scDir=[-1,0];const j=(fr&1)?.5:-.5;P.hR=[1.5,3.6,9.2];P.hL=[5.5,-1.6,9.6];P.gt=[9.5,-2.2,.3+j*.6];P.arme='sulf';P.ch[0]-=.8;P.ch[1]+=j*.5;P.hd[1]+=j*.7;P.hd[0]-=.3;
  P.fL[0]+=2.4;P.fR[0]-=2.4;P.fL[1]-=.8;P.fR[1]+=.8;P.hip[2]-=.8;P.ch[2]-=.8;P.hd[2]-=.9;P.scW=1.2;P.scSp=1;P.scDrop=.4;P.eye=2}break;
 case'toucheLourd':if(fr<2){rot([.35,.75][fr],0,[1.5,3.2][fr]);P.hL=[2,-7,13];P.hR=[2,7,13];P.eye=2;P.scUp=.8}
  else if(fr<6){assis([1,1,.95,.9][fr-2]);P.hd[2]+=fr&1?.4:0;P.hL=[-1.5,-5.5,3];P.hR=[-1.5,5.5,3];P.eye=2;P.etoiles=1}
  else{assis(fr===6?.55:.15);P.hL=[1,-5.5,8];P.hR=[1,5.5,8]}break;
 case'mort3':if(fr<6){spin(fr*1.3);up(1+(fr&1));P.hL[1]-=3;P.hL[2]+=4;P.hR[1]+=3;P.hR[2]+=4;P.eye=2;P.scW=2.4;P.scSp=1.2}
  else{const i=fr-6;rot([.6,1.2,PI/2,PI/2][i],0,[1.6,1.6,1.6,2.4][i]);P.hL=[0,-6.5,11];P.hR=[0,6.5,11];if(i>=2)P.fL[2]+=(i&1)?3:1.5;P.eye=2;P.etoiles=1;P.scDir=[-.3,-1];P.scDrop=.2}break;
 case'mort4':{const k=fr/9,f=1-k*.88;for(const q of J){P[q][2]=max(.6,P[q][2]*f);P[q][1]*=1+k*.7}P.hL[2]=max(.8,P.hL[2]-k*4);P.hR[2]=max(.8,P.hR[2]-k*4);P.flaque=k;P.eye=2;P.scDrop=1.6;P.scSp=.5;if(fr>=7){P.vide=1;P.masque=[1,0,1.6+(fr&1)*.6]}}break;
 case'victoire2':{const sw=s*1.3,hi=(fr&2)?1:0;P.hip[1]+=sw*.9;P.ch[1]+=sw*1.4;P.hd[1]+=sw*1.7;P.hR=[0,5.5,hi?20:10];P.hL=[0,-5.5,hi?10:20];P.fL[2]+=hi?1.6:0;P.fR[2]+=hi?0:1.6;P.eye=3;P.scUp=.5;P.scW=1.4;P.hda=.3*s}break;
 case'basculeJ':{const k=sin(fr/5*PI);up(k*1.5);P.hL=[0,-7-k,12+k*6];P.hR=[0,7+k,12+k*6];P.eye=3;P.scUp=k;P.rayons=k>.4?1:0}break;
 case'basculeO':{const k=sin(fr/5*PI);P.hip[2]-=2*k;P.ch[2]-=2.5*k;P.hd[2]-=3*k;P.hd[0]+=1.5*k;P.hL=[2.4,-1.6,8-k*2];P.hR=[2.4,1.6,8-k*2];P.eye=0;P.scW=2.5;P.scUp=k*1.5}break;
 case'contreJour':if(fr<2){P.hL=[4,2,13];P.hR=[4,-2,13];P.ch[0]+=.6}else{up(1);P.hL=[1,-8.5,13+(fr&1)];P.hR=[1,8.5,13+(fr&1)];P.eye=3;P.scW=2.2;P.scUp=.6;P.rayons=fr<4?1:0}break;
 case'brandit':if(fr<3){const k=[.5,1,1][fr];P.hip[2]-=3*k;P.ch=[1.6*k,0,11.5-4*k];P.hd=[2.6*k,0,18.2-5*k];P.hL=[5,-2.5,6];P.hR=[5,2.5,6];P.fL[0]+=2*k;P.fR[0]-=2.5*k}
  else{const j=[0,2.5,1,2.5,1,0,0][fr-3];up(j);P.hL=[.5,-2,23+j];P.hR=[.5,2,23+j];P.hd[0]-=.8;P.eye=3;P.obj=2;P.scUp=.6}break;
 case'pousse':{const k=[.3,.7,1,1,.7,.3][fr];P.ch[0]+=2*k;P.hd[0]+=2*k;P.hL=[5+k,-2.5,9-k];P.hR=[5+k,2.5,9-k];P.fL[0]-=2*k;P.fR[0]+=1.5*k;P.fR[2]+=fr===1?3:0;P.hip[2]-=.6*k;P.eye=fr>=2&&fr<4?2:1}break;
 case'plouf':{const z=[0,3,7,11,15,18,21,23][fr];up(-z);P.hL=[0,-7,16+((fr&1)?2:0)];P.hR=[0,7,16+((fr&1)?0:2)];P.eye=2;P.scUp=1.2;P.coupe=1}break;
 }
 if(mv&&ATKMV[an])legs(2.6,1.6);
 return P}
const HW=72,HH=72,HOX=36,HOY=54,HK=1.2;
const COSTUME=[{cap:'capH',torse:'torseH',pad:'or',pant:'bleuH',bras:'bleuH',ech:'echH',botte:'torseH',oeil:'ffd24a'},
               {cap:'omb',torse:'omb',pad:'ombA',pant:'omb',bras:'omb',ech:'echO',botte:'ombA',oeil:'ffb02e'}];   // côté Ombre : les yeux brûlent
function mkHero(an,fr,dir,omb,mv,sg){
 const S=new Spr(HW,HH),ox=HOX,oy=HOY,a=dir*PI/4,fx=cos(a),fy=sin(a),rx=-fy,ry=fx,P=heroPose(an,fr,mv),K=COSTUME[omb],C={};for(const k in K)C[k]=PAL[K[k]]||K[k];
 S.k=HK;S.kx=ox;S.ky=oy;
 const X=p=>ox+p[0]*fx+p[1]*rx,Y=p=>oy+(p[0]*fy+p[1]*ry)*.62-p[2],D=p=>p[0]*fy+p[1]*ry+p[2]*.15,L=[];
 const OE=hx(C.oeil),MB=[hx('c9c0c0'),hx('f4efe6'),hx('ffffff')],MN=omb?[hx('10040c'),hx('1e0814'),hx('300c1c')]:[hx('1a1638'),hx('2a2458'),hx('3e3880')],FJ=hx('ffd24a'),OC=C.cap.o;
 const headDraw=hd=>{const ha=a+P.hda,hfx=cos(ha),hfy=sin(ha),hrx=-hfy,hry=hfx,x=X(hd),y=Y(hd);
  S.ball(x-hfx*4.2,y-hfy*2-1.2,2.2,2,C.cap,{b:-.12});                          // pointe de la capuche, vers l'arrière
  S.ball(x-hfx*1.1,y-hfy*.5-.4,4.7,4.5,C.cap,{d:.15});                         // capuche
  if(hfy>-.6){const q=S.T(x+hfx*1.5,y+hfy*.7+1.1),mx=q[0],my=q[1],rxm=3.5*HK,rym=3.3*HK;   // masque fendu
   for(let py=flo(my-rym);py<=my+rym;py++)for(let px=flo(mx-rxm);px<=mx+rxm;px++){const nx=(px+.5-mx)/rxm,ny=(py+.5-my)/rym,d2=nx*nx+ny*ny;if(d2>1)continue;
    const v=(px+.5-mx)*(hrx-hfx*.55)+hry*1.1,l=ny<-.4?2:ny>.5?0:1;S.raw(px,py,omb&&abs(v)<1.3?((py&1)?hx('fff8d0'):hx('12040a')):omb&&v>0&&v<2.3?hx('a01826'):!omb&&abs(v)<.62?FJ:v>0?MB[l]:MN[l],OC)}   // en Jour, la fente est recousue d'or : elle se lit de face comme de profil ; côté Ombre, la fente du masque est une gueule : dents et gencive
   for(const sd of[-1,1]){if(sd*hry<-.75)continue;const e=S.T(x+hfx*3+hrx*sd*1.7,y+1.2+hfy*.8),ex=e[0],ey=e[1],blanc=((ex+.5-mx)*(hrx-hfx*.55)+hry*1.1)>0,allume=omb?true:blanc,
     dk=blanc?hx('3a3048'):hx('7a70b0'),c1=omb?OE:blanc?hx('16122a'):OE;
    if(P.eye===0){S.raw(ex,ey+1,dk)}else if(P.eye===2){S.raw(ex,ey,c1);S.raw(ex+1,ey+1,c1);S.raw(ex-1,ey+1,c1);S.raw(ex+1,ey-1,c1);S.raw(ex-1,ey-1,c1)}
    else if(P.eye===3){S.raw(ex,ey,c1);S.raw(ex-1,ey+1,c1);S.raw(ex+1,ey+1,c1)}
    else{S.raw(ex,ey,c1);S.raw(ex,ey+1,omb?hx('ff3a20'):c1);if(allume||!omb)S.raw(ex-Math.sign(hrx*sd||1),ey,c1);if(!omb&&blanc)S.raw(ex,ey+2,hx('e8342c'))}
    if(omb&&P.eye)S.raw(ex+(((fr+sd)&1)?0:-Math.sign(hfx||1)),ey-1-((fr>>1)&1),hx('ff5a1c'))}}   // la flamme au-dessus de l'œil
 };
 if(P.flaque)L.push([-99,()=>{const k=P.flaque;S.ball(ox,oy-.5,2+9*k,1+3.2*k,omb?PAL.fumee:C.pant,{b:-.1});if(k>.4)S.ball(ox-2,oy-1,2+4*k,.8+1.4*k,C.ech,{b:.05})}]);
 if(P.vide){if(P.masque){const m=P.masque;L.push([0,()=>{S.ball(X(m),Y(m),2.4,1.7,PAL.ivoire,{b:.2});S.px(X(m)+1,Y(m),MN[1],PAL.ivoire.o);S.px(X(m)+1.8,Y(m)+.6,MN[1],PAL.ivoire.o)}])}}
 else if(P.tuck){const th=P.ph,B=[0,0,5.6],hd=[sin(th)*4,0,5.6+cos(th)*4.2],ftz=max(1.3,5.6-cos(th)*4.2);
  L.push([D(B),()=>{S.ball(X(B),Y(B),4.9,4.7,C.torse,{d:.25});S.ball(X(B)-fx*1,Y(B)+1,3,2.2,C.pant)}]);
  L.push([D(hd)+(hd[2]>5.6?.6:-1),()=>headDraw(hd)]);
  for(const sd of[-1,1]){const f=[-sin(th)*4.2,sd*2,ftz];L.push([D(f)+(ftz>5.6?.4:-1.2),()=>S.ball(X(f),Y(f),2.3,1.8,C.botte)]);
   const hn=[sin(th+1)*2,sd*4.7,5.6+cos(th+1)*2];L.push([D(hn),()=>S.ball(X(hn),Y(hn),1.5,1.5,C.pad,{b:.15})])}
  for(let i=1;i<=7;i++){const p=[hd[0]-i*1.9,sin(th+i)*1.1,max(1,hd[2]*(1-i/9)+2.5-i*.2)];L.push([D(p),()=>omb?S.ball(X(p),Y(p)-i*.5,1.5+i*.2,1.3+i*.16,PAL.fumee,{clip:(x,y)=>hash(x+fr*3,y+i)>i*i/64}):S.ball(X(p),Y(p),1.8-i*.12,1.5-i*.1,C.ech,{b:i>5?.15:0})])}
 }else{
  // jambes : pantalon sombre, genouillère, botte
  for(const sd of[-1,1]){const f=sd<0?P.fL:P.fR,h=[P.hip[0],sd*1.9,P.hip[2]],kn=[(h[0]+f[0])/2+.6,(h[1]+f[1])/2,(h[2]+f[2])/2+.3];
   L.push([D(f)-.6,()=>{S.seg(X(h),Y(h),X(f),Y(f)-1,1.6,C.pant);S.ball(X(kn),Y(kn),1.3,1.2,C.pad,{b:.1});S.ball(X(f)+fx*.8,Y(f)+fy*.3,2.3,1.7,C.botte);S.px(X(f)+fx*1.6,Y(f)+fy*.6-.6,C.botte.s[3],C.botte.o)}])}
  // torse, ceinture rouge, emblème jour/ombre
  L.push([(D(P.hip)+D(P.ch))/2,()=>{S.ball(X(P.hip),Y(P.hip)+.6,4.1,2.5,C.pant,{b:-.05,d:.2});S.seg(X(P.hip),Y(P.hip)-2.6,X(P.ch),Y(P.ch),3.5,C.torse,{d:.2});
   const by=Y(P.hip)-.6,bx=X(P.hip);for(let i=-5;i<=5;i+=.4)if(S.has(bx+i,by)&&S.has(bx+i,by+1))S.px(bx+i,by,C.ech.s[i<0?2:1],C.ech.o);
   S.px(bx+rx*2.6,by+1.2,C.ech.s[2],C.ech.o);S.px(bx+rx*2.8,by+2.4,C.ech.s[1],C.ech.o);
   if(fy>-.3){const ex=X(P.ch)+fx*2.2,ey=Y(P.ch)+1.2;S.px(ex,ey,C.pad.s[2],C.torse.o);S.px(ex-rx*.9,ey,omb?C.ech.s[3]:C.nuit?C.pant.s[0]:C.pant.s[0],C.torse.o)}}]);
  // bras : épaulière, manche sombre, canon d'avant-bras, gant
  for(const sd of[-1,1]){const h=sd<0?P.hL:P.hR,sh=[P.ch[0],sd*3.9,P.ch[2]+1],fa=[lerp(sh[0],h[0],.68),lerp(sh[1],h[1],.68),lerp(sh[2],h[2],.68)];
   L.push([D(h)*.6+D(sh)*.4+(h[2]>P.ch[2]+4?1.2:0),()=>{S.seg(X(sh),Y(sh),X(h),Y(h),1.4,C.bras,{b:.05});S.ball(X(sh),Y(sh)-.4,2,1.8,C.pad,{b:.08});S.ball(X(fa),Y(fa),1.5,1.4,C.pad);S.ball(X(h),Y(h),1.5,1.5,C.botte,{b:.15})}])}
  // arme tenue
  if(P.arme){const g=P.hR,t=[g[0]+P.gt[0],g[1]+P.gt[1],g[2]+P.gt[2]],dz=D(g)+P.gt[0]*fy*.5+.2+(P.gt[2]>3?1.5:0);
   if(P.arme==='katana')L.push([dz,()=>{S.seg(X(g),Y(g),X(t),Y(t),.75,PAL.acier,{b:.3});S.px(X(t),Y(t),PAL.acier.s[5],PAL.acier.o);S.px(X(g)+fx*.8,Y(g)+fy*.4,PAL.or.s[3],PAL.or.o)}]);
   else if(P.arme==='sulf')L.push([dz,()=>{const b=[g[0]-2.5,g[1]+.5,g[2]];S.ball(X(b),Y(b),2.6,2.3,PAL.gris,{b:.05});S.seg(X(g),Y(g),X(t),Y(t),2,PAL.gris,{b:-.05});
     const m=[lerp(g[0],t[0],.55),lerp(g[1],t[1],.55),lerp(g[2],t[2],.55)];S.seg(X(m),Y(m)-((fr&1)?.8:-.8),X(t),Y(t)-((fr&1)?.8:-.8),.6,PAL.acier,{b:.2});S.ball(X(t),Y(t),2.1,2.1,PAL.bronze,{b:.1});S.px(X(t),Y(t),PAL.gris.o);
     S.px(X(m),Y(m)+1.5,PAL.or.s[3],PAL.gris.o);S.px(X(b),Y(b)+2.5,PAL.or.s[2],PAL.gris.o)}]);
   else if(P.arme==='chaine')L.push([dz,()=>{S.seg(X(g),Y(g),X(t),Y(t),.8,PAL.chaine,{b:.2})}]);
   else if(P.arme==='etoile')L.push([dz+.5,()=>{const x=X(g),y=Y(g)-1.5;for(const d of[[0,0],[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]])S.px(x+d[0],y+d[1],PAL.acier.s[d[0]||d[1]?3:5],PAL.acier.o)}])}
  if(P.obj===2){const m=[(P.hL[0]+P.hR[0])/2,0,(P.hL[2]+P.hR[2])/2+4];L.push([D(m)+2,()=>{const x=X(m),y=Y(m);S.rect(x-.5,y-6,1,2,PAL.gris.s[2],PAL.gris.o);S.ball(x,y-3.6,2.6,1,PAL.bois,{b:.1});S.ball(x,y,3,3.4,PAL.papier,{b:.3});S.rect(x-.5,y-1,1,2,PAL.feu.s[4],PAL.papier.o);S.ball(x,y+3.6,2.2,.9,PAL.bois)}])}   // la lanterne du gardien
  else if(P.obj){const m=[(P.hL[0]+P.hR[0])/2,0,(P.hL[2]+P.hR[2])/2+3];L.push([D(m)+2,()=>{S.ball(X(m),Y(m),2.8,2.8,PAL.or,{b:.25});S.px(X(m)-.8,Y(m)-.8,PAL.or.s[4],PAL.or.o)}])}
  if(P.masque){const m=P.masque;L.push([D(m),()=>{S.ball(X(m),Y(m),2.4,1.7,PAL.ivoire,{b:.2});S.px(X(m)+1,Y(m),MN[1],PAL.ivoire.o);S.px(X(m)+1.8,Y(m)+.6,MN[1],PAL.ivoire.o)}])}
  // écharpe : nœud au cou puis longue traîne
  const nk=[P.ch[0]*.6+P.hd[0]*.4,0,P.ch[2]*.5+P.hd[2]*.5+.2];L.push([D(nk),()=>S.ball(X(nk),Y(nk),3.3,1.9,C.ech)]);
  const d2=P.scDir,pp=[-d2[1],d2[0]],nb=[nk[0]-1.2,1.3,nk[2]];
  for(let i=1;i<=P.scL;i++){const w=sin(P.ph+i*1.1)*P.scW*(i/P.scL+.3),p=[nb[0]+d2[0]*i*1.7*P.scSp+pp[0]*w,nb[1]+d2[1]*i*1.7*P.scSp+pp[1]*w,max(.8,nb[2]-i*P.scDrop+P.scUp*i*1.5)];
   L.push([D(p)-(fy>.3?1.5:0),omb?()=>{const q=i/P.scL;S.ball(X(p),Y(p)-q*q*5,1.6+q*1.7,1.3+q*1.4,PAL.fumee,{b:-q*.08,clip:(x,y)=>hash(x+fr*3,y+i)>q*q*.8});if(i===P.scL)S.px(X(p)+((fr&1)?1:-1),Y(p)-7,hx('ff5a1c'))}   // côté Ombre, l'écharpe est une fumée noire qui monte et se défait
    :()=>S.ball(X(p),Y(p),1.9-i*.1,1.6-i*.08,C.ech,{b:i>=P.scL-1?.18:0})])}
  L.push([D(P.hd)+.3,()=>headDraw(P.hd)]);
 }
 L.sort((p,q)=>p[0]-q[0]);for(const p of L)p[1]();
 // petits signes par-dessus : ZZZ, étoiles du vertige, rayons du masque, l'eau qui avale
 const tX=X(P.hd),tY=Y(P.hd);
 if(P.zz){const W_=hx('e8e4ff');for(let i=0;i<3;i++){if(((fr>>1)+i)%3===2)continue;const zx=rond(tX+5+i*3+((fr+i)&1)),zy=rond(tY-9-i*4-(fr%4));S.raw(zx,zy,W_);S.raw(zx+1,zy,W_);S.raw(zx+1,zy+1,W_);S.raw(zx,zy+2,W_);S.raw(zx,zy+3,W_);S.raw(zx+1,zy+3,W_)}}
 if(P.etoiles){for(let i=0;i<3;i++){const a=fr*.9+i*TAU/3,x=rond(tX+cos(a)*5),y=rond(tY-6+sin(a)*1.6);S.raw(x,y,PAL.or.s[3]);S.raw(x,y-1,PAL.or.s[4]);S.raw(x-1,y,PAL.or.s[2])}}
 if(P.rayons){const c=omb?hx('d0b0ff'):hx('fff3a8');for(let i=0;i<8;i++){const a=i*PI/4+fr*.2;for(let r=7;r<10;r++)S.raw(rond(tX+cos(a)*r),rond(tY-1+sin(a)*r*.8),c)}}
 if(P.coupe){const yc=oy+1;for(let y=yc;y<HH;y++)for(let x=0;x<HW;x++)S.c[y*HW+x]=0;const E=omb?PAL.sang.s:PAL.cyan.s;for(let x=-7;x<=7;x++){S.raw(ox+x,yc-((x+fr)&1),E[abs(x)>5?1:3]);if(abs(x)<4&&(fr&1))S.raw(ox+x,yc-2,E[4])}}
 // le héros se salit : taches de sang accrochées au torse
 if(sg>0){const tx=rond(X(P.tuck?[0,0,5.6]:P.ch)),ty=rond(Y(P.tuck?[0,0,5.6]:P.ch)),R=PAL.sang.s;
  for(let y=0;y<HH;y++)for(let x=0;x<HW;x++){const i=y*HW+x;if(!S.c[i])continue;const u=x-tx,v=y-ty;if(v<-9||v>16||abs(u)>9)continue;
   const h=hash(u*3+omb,v*5);if(h<.07*sg)S.c[i]=R[h<.02?3:2];else if(sg>1&&hash(u>>1,(v>>1)+9)<.05*(sg-1))S.c[i]=R[1]}}
 return S.fin(ox,oy)}
function heroSpr(an,fr,dir,omb,mv,sg){return sp('h|'+an+'|'+fr+dir+omb+(mv|0)+(sg|0),()=>mkHero(an,fr,dir,omb|0,mv|0,sg|0))}
