const cv=document.getElementById('c'), ctx=cv.getContext('2d'), W=1600,H=1000;
paper(ctx,W,H,13);
const INK='#2b2740', GR='#6a5d55', PIT=.78, HS=1.3;
note(ctx,'KAGÉ',34,46,{size:44,w:'bold',col:'#b8371f'});
note(ctx,'— planche 3/3 : le héros en jeu, vu de dessus à trois quarts',148,44,{size:25});
note(ctx,'tête un peu grossie pour rester lisible sur un téléphone · l’écharpe traîne toujours à l’opposé du mouvement : on lit la direction d’un coup d’œil',150,68,{size:17,col:GR});
const game=(o)=>drawFigure(ctx,Object.assign({design:'A',pitch:PIT,pose:Object.assign({hs:HS},POSES.marche),wind:[-.3,-.15,-1],hatch:false},o));
function withChain(j,k,pal,glow){ const h=j.hdR; chainDraw(ctx,[[h[0],h[1]],[h[0]-3*k,h[1]+5*k],[h[0]+1*k,h[1]+9*k],[h[0]-2*k,h[1]+13*k]],{pal,link:Math.max(1.6,1.1*k),tip:'lame',glow}); }
/* ---- 1. écran à taille réelle ---- */
tag(ctx,'1',52,104,15); note(ctx,'À taille réelle sur l’écran (téléphone en paysage, 800 × 360 points)',76,110,{size:24,w:'bold'});
const SX=40,SY=128,SW=800,SH=360;
ctx.save(); ctx.fillStyle='#16131f'; ctx.beginPath(); ctx.roundRect(SX-14,SY-12,SW+28,SH+24,26); ctx.fill(); ctx.beginPath(); ctx.roundRect(SX,SY,SW,SH,14); ctx.clip();
// moitié jour / moitié ombre du même toit
const gJ=ctx.createLinearGradient(SX,SY,SX,SY+SH); gJ.addColorStop(0,'#d9c8a4'); gJ.addColorStop(1,'#c9b48c'); ctx.fillStyle=gJ; ctx.fillRect(SX,SY,SW,SH);
ctx.fillStyle='#2b2a4e'; ctx.beginPath(); ctx.moveTo(SX+430,SY); ctx.lineTo(SX+SW,SY); ctx.lineTo(SX+SW,SY+SH); ctx.lineTo(SX+370,SY+SH); ctx.closePath(); ctx.fill();
seed(4); for(let r=0;r<10;r++)for(let c=0;c<22;c++){ const x=SX+c*40+(r%2)*20-10,y=SY+r*40-8, dk=x>SX+430-(y-SY)/6; ctx.strokeStyle=dk?'rgba(140,130,220,.22)':'rgba(90,70,40,.22)'; ctx.lineWidth=1; ctx.strokeRect(x+rnd()*2,y+rnd()*2,40,40); }
// lanternes, bordure de toit
for(const [x,y,dk] of [[150,60,0],[330,300,0],[620,80,1],[720,290,1]]){ ctx.fillStyle=dk?'rgba(140,100,255,.25)':'rgba(255,200,90,.35)'; ctx.beginPath(); ctx.arc(SX+x,SY+y,34,0,7); ctx.fill(); ctx.fillStyle=dk?'#8f4de6':'#d7452c'; ctx.strokeStyle='#231c26'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.ellipse(SX+x,SY+y,9,12,0,0,7); ctx.fill(); ctx.stroke(); }
// tirs clairs et sombres (rideau lisible)
for(let k=0;k<26;k++){ const a=k/26*6.283, r=92+18*Math.sin(k*1.7), x=SX+560+Math.cos(a)*r*1.25, y=SY+170+Math.sin(a)*r*.8, clair=k%2; ctx.fillStyle=clair?'#fff3c4':'#1a1030'; ctx.strokeStyle=clair?'#f0a020':'#c06cff'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,y,5,0,7); ctx.fill(); ctx.stroke(); }
// héros en Jour (à gauche) et en Ombre (à droite), taille réelle
seed(50); let j=game({state:'J',yaw:.6,x:SX+230,y:SY+200,s:8.6}); withChain(j,2,PAL.A.J);
seed(51); j=game({state:'O',yaw:-2.2,x:SX+560,y:SY+196,s:8.6}); withChain(j,2,PAL.A.O,true);
ctx.fillStyle='#fff'; ctx.strokeStyle='#d7452c'; ctx.lineWidth=1.2; for(const x of [230,560]){ctx.beginPath();ctx.arc(SX+x,SY+(x==230?200:196)-27,2.6,0,7);ctx.fill();ctx.stroke()}
// pouces
ctx.strokeStyle='rgba(255,255,255,.55)'; ctx.lineWidth=2; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.arc(SX+95,SY+275,52,0,7); ctx.stroke(); ctx.beginPath(); ctx.arc(SX+705,SY+275,52,0,7); ctx.stroke(); ctx.setLineDash([]);
ctx.fillStyle='rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(SX+108,SY+262,20,0,7); ctx.fill(); ctx.beginPath(); ctx.arc(SX+690,SY+262,20,0,7); ctx.fill();
ctx.restore();
note(ctx,'pouce gauche : bouger',SX+85,SY+SH+32,{size:15,align:'center'}); note(ctx,'pouce droit : viser, frapper',SX+715,SY+SH+32,{size:15,align:'center'});
note(ctx,'héros : 58 points de haut',SX+285,SY+SH+32,{size:15,align:'center'}); arrow(ctx,SX+270,SY+SH+16,SX+238,SY+212,{bend:.1});
note(ctx,'point blanc : zone de touche',SX+505,SY+SH+32,{size:15,align:'center'}); arrow(ctx,SX+530,SY+SH+16,SX+558,SY+178,{bend:-.1});
/* ---- 2. agrandi ---- */
tag(ctx,'2',892,104,15); note(ctx,'Agrandi quatre fois',916,110,{size:24,w:'bold'});
seed(3); wash(ctx,1010,330,110,130,'rgba(255,214,130,.22)',5,30); seed(6); panel(ctx,1262,136,300,352,null,.01);
seed(60); j=game({state:'J',yaw:.6,x:1010,y:440,s:34.4,hatch:true}); withChain(j,8,PAL.A.J);
seed(61); j=game({state:'O',yaw:-.6,x:1412,y:440,s:34.4,hatch:true}); withChain(j,8,PAL.A.O,true);
for(const x of [1010,1412]){ ctx.fillStyle='#fff'; ctx.strokeStyle='#d7452c'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(x,440-108,9,0,7); ctx.fill(); ctx.stroke(); }
note(ctx,'JOUR',900,150,{size:22,w:'bold',col:'#c98a1c'}); note(ctx,'OMBRE',1276,160,{size:22,w:'bold',col:'#b9a6ff'});
const N=(t,x,y,a,col)=>{note(ctx,t,x,y,{size:15,col}); if(a)arrow(ctx,a[0],a[1],a[2],a[3],{bend:a[4]||.15,col})};
N('masque toujours\nvisible : on sait\noù il regarde',1120,170,[1116,196,1054,216,-.1]);
N('zone de touche\nminuscule, au cœur',1120,290,[1118,296,1024,330,-.1]);
N('écharpe =\ntraînée de\ndirection',886,300,[905,284,935,232,.2]);
N('ombre portée\nau sol',1120,420,[1116,428,1060,446,-.1]);
N('contour\nlumineux,\nlisible sur\nfond noir',1476,330,null,'#e6e0ff');
N('œil et écharpe\nphosphorescents',1272,200,null,'#e6e0ff');
/* ---- 3. huit directions ---- */
ctx.strokeStyle='rgba(60,50,80,.3)'; ctx.setLineDash([3,6]); ctx.beginPath(); ctx.moveTo(30,534); ctx.lineTo(1570,534); ctx.stroke(); ctx.setLineDash([]);
tag(ctx,'3',52,558,15); note(ctx,'Les huit directions, en Jour puis en Ombre (grand = ×2,5 · petit = taille réelle)',76,564,{size:24,w:'bold'});
const DIR=['bas','bas-droite','droite','haut-droite','haut','haut-gauche','gauche','bas-gauche'];
seed(9); panel(ctx,34,782,1532,196,null,0);
DIR.forEach((d,k)=>{ const cx=128+k*192, yaw=k*Math.PI/4;
  for(const [st,gy] of [['J',748],['O',944]]){ const dark=st==='O';
    if(!dark){ seed(70+k); wash(ctx,cx,gy-70,60,60,'rgba(255,214,130,.16)',3,24); }
    seed(80+k); let j=game({state:st,yaw,x:cx-14,y:gy,s:21.5,lw:1.2}); withChain(j,5,PAL.A[st],dark);
    seed(90+k); j=game({state:st,yaw,x:cx+66,y:gy,s:8.6}); withChain(j,2,PAL.A[st],dark);
    // flèche de direction
    const ax=cx+66, ay=gy-82, dx=Math.sin(yaw), dy=Math.cos(yaw)*.7; arrow(ctx,ax-dx*11,ay-dy*11,ax+dx*13,ay+dy*13,{bend:0,w:2,col:dark?'#e6e0ff':'#b8371f'});
    if(!dark) note(ctx,d,cx+88,gy+24,{size:15,align:'center',col:GR});
  }
});
