const cv=document.getElementById('c'), ctx=cv.getContext('2d'), W=1600,H=1000;
paper(ctx,W,H,5);
const INK='#2b2740';
note(ctx,'KAGÉ',34,46,{size:44,w:'bold',col:'#b8371f'});
note(ctx,'— recherches du héros · planche 1/3 : trois costumes, de face et de trois quarts',148,44,{size:25});
note(ctx,'masque fendu en deux moitiés · écharpe qui change avec l’état · chaîne-fouet (son antivol de coursier) · armes de lancer',150,68,{size:17,col:'#6a5d55'});
const COLS=[
 {d:'A',name:'Le Veilleur',sub:'capuche, demi-masque, écharpe · chaîne à lame',tip:'lame',w:['lame','etoile','disque']},
 {d:'B',name:'Le Garde-Démon',sub:'heaume à cornes, demi-cape · chaîne à masse',tip:'masse',w:['lame','chakram','etoile']},
 {d:'C',name:'Le Coureur des toits',sub:'blouson, loup, bandeau · chaîne à antivol',tip:'cadenas',w:['etoile','chakram','lame']}];
const S=43, GJ=510, GO=945;
wash(ctx,800,330,760,150,'rgba(255,214,130,.20)',9,40);
{ const g=ctx.createLinearGradient(0,548,0,600); g.addColorStop(0,'rgba(34,30,72,0)'); g.addColorStop(1,'rgba(34,30,72,.94)'); ctx.fillStyle=g; ctx.fillRect(0,548,W,60); ctx.fillStyle='rgba(34,30,72,.94)'; ctx.fillRect(0,607,W,400);
  seed(11); ctx.save(); ctx.filter='blur(7px)'; ctx.fillStyle='rgba(34,30,72,.9)'; for(let k=0;k<70;k++){ctx.beginPath();ctx.ellipse(k*24+rnd()*20,588+rnd()*10,26+rnd()*30,10+rnd()*16,0,0,7);ctx.fill()} ctx.restore(); wash(ctx,800,800,700,120,'rgba(70,50,140,.35)',8,50); }
note(ctx,'JOUR',26,330,{size:30,w:'bold',col:'#c98a1c',rot:-Math.PI/2,align:'center'});
note(ctx,'OMBRE',26,790,{size:30,w:'bold',col:'#b9a6ff',rot:-Math.PI/2,align:'center'});
COLS.forEach((c,i)=>{
  const x0=34+i*512; seed(40+i);
  tag(ctx,c.d,x0+26,108,21);
  note(ctx,c.name,x0+56,114,{size:30,w:'bold'});
  note(ctx,c.sub,x0+58,136,{size:17,col:'#6a5d55'});
  if(i) { ctx.strokeStyle='rgba(120,110,150,.4)'; ctx.setLineDash([3,6]); ctx.beginPath(); ctx.moveTo(x0-14,90); ctx.lineTo(x0-14,985); ctx.stroke(); ctx.setLineDash([]); }
  for(const [st,gy] of [['J',GJ],['O',GO]]){
    const pal=PAL[c.d][st], dark=st==='O', fx0=x0+190, fx=x0+408;
    seed(100+i*7+(dark?3:0));
    const jf=drawFigure(ctx,{design:c.d,state:st,pose:POSES.face,yaw:0,x:fx0,y:gy,s:S,guides:!dark});
    { const h=jf.hdR; chainDraw(ctx,[[h[0]+2,h[1]],[h[0]-16,h[1]+34],[h[0]-4,h[1]+62],[h[0]+12,h[1]+30],[h[0]+2,h[1]+4],[h[0]-10,h[1]+50],[h[0]-22,h[1]+120],[h[0]-14,h[1]+176]],{pal,link:5.5,tip:c.tip,glow:dark}); }
    const pose=dark?POSES.arme:POSES.chaine, yaw=dark?-.6:.62;
    const j=drawFigure(ctx,{design:c.d,state:st,pose,yaw,x:fx,y:gy,s:S});
    if(!dark){ const h=j.hdR; chainDraw(ctx,[[h[0],h[1]],[h[0]+30,h[1]-26],[h[0]+105,h[1]-30],[h[0]+178,h[1]+20],[h[0]+186,h[1]+120],[h[0]+150,h[1]+205],[h[0]+166,h[1]+280]],{pal,link:6.5,tip:c.tip}); }
    else { const h=j.hdR; ctx.strokeStyle=pal.glow; ctx.lineWidth=1.4; for(let k=0;k<3;k++) prop(ctx,c.w[0],h[0]-4+k*9,h[1]-17-(k==1?5:0),11,-1.95+k*.38,pal,true); }
    note(ctx,'face',fx0,gy+22,{size:15,align:'center',col:dark?'#cfc8f5':'#6a5d55'});
    note(ctx,'trois quarts',fx,gy+22,{size:15,align:'center',col:dark?'#cfc8f5':'#6a5d55'});
    c.w.forEach((k,n)=>prop(ctx,k,x0+300+(n%2)*8,gy-4.0*S+n*40,k==='lame'?15:13,k==='lame'?-.9:.3,pal,dark));
    if(!dark) note(ctx,'à lancer',x0+300,gy-4.0*S+118,{size:14,align:'center',col:'#6a5d55'});
  }
});
const N=(t,x,y,a,o)=>{note(ctx,t,x,y,Object.assign({size:15},o)); if(a)arrow(ctx,a[0],a[1],a[2],a[3],{bend:a[4]===undefined?.15:a[4],col:(o||{}).col})};
const NA=[
 [['masque fendu :\nmoitié active\n= œil allumé',0,300,[78,290,172,196,-.25]],['emblème\njour / ombre',0,380,[76,372,160,268,-.2]],['lames au\ncuissard',0,452,[56,446,128,392,-.2]]],
 [['cornes d’or,\ncrinière',0,300,[62,288,160,176,-.25]],['plastron et\ndemi-cape',0,372,[80,366,150,280,-.2]],['corde tressée,\ngantelets',0,446,[84,440,136,346,-.2]]],
 [['cheveux libres,\nloup + bandeau',0,300,[82,288,166,192,-.25]],['chakram\ndans le dos',0,372,[70,366,124,280,-.2]],['pantalon\nlarge, bandes',0,446,[70,440,118,430,0]]]];
NA.forEach((L,i)=>L.forEach(n=>{const x0=36+i*512; N(n[0],x0+n[1],n[2],n[3]&&[x0+n[3][0],n[3][1],x0+n[3][2],n[3][3],n[3][4]])}));
const OC={col:'#e6e0ff'};
[['mêmes formes,\ncouleurs inversées ;\nl’autre œil s’allume','écharpe : fil\nde lumière'],['heaume noir,\nyeux magenta','cape et crinière\nau violet'],['blouson noir,\nliserés turquoise','semelles\nlumineuses']].forEach((L,i)=>{const x0=36+i*512; N(L[0],x0,700,null,OC); N(L[1],x0,800,null,OC)});
N('armé pour lancer : trois lames en éventail',34+330,606,null,{col:'#e6e0ff',align:'right'});
note(ctx,'À choisir : A, B ou C — ou un mélange (par exemple la silhouette de A avec le blouson de C).',44,990,{size:17,col:'#f3ecff'});
