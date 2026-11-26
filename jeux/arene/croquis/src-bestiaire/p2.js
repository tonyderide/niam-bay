// ===== PLANCHE 2 : les cinq grands démons =====
function lanterne(x,y,r){stroke([[x,y-r*1.9],[x,y-r*1.1]],{w:1.4,taper:false});glow(x,y,r*3.2,'255,170,70',0.7);
  shape(ell(x,y,r*0.8,r,0,8),{fill:['#fff0b0','#ff9a3a','#d8421e'],hatch:false,sketch:false,w:1.6,depth:.3});
  for(const s of[-1,1])shape([[x-r*0.45,y+s*r*0.95-r*0.14],[x+r*0.45,y+s*r*0.95-r*0.14],[x+r*0.45,y+s*r*0.95+r*0.14],[x-r*0.45,y+s*r*0.95+r*0.14]],{straight:true,fill:'#24140f',hatch:false,sketch:false,shade:0,light:0,w:1.2});}
function colporteur(){
  glow(0,-120,230,'255,180,90',0.22);
  const SKN={fill:['#7a5a48','#3a241c','#170d0c'],w:2.4};
  // perche et grappes de lanternes
  limb([-150,-128],[150,-150],6,6,{fill:['#b98450','#5e3a22'],bulge:1,hatch:false,w:2});
  [[-146,-128,[[0,44,13],[-14,84,11],[12,118,12],[-6,158,10]]],[146,-150,[[0,48,13],[12,92,11],[-12,126,12],[4,170,10]]]].forEach(c=>{c[2].forEach(l=>{stroke([[c[0],c[1]],[c[0]+l[0]*0.5,c[1]+l[1]*0.5],[c[0]+l[0],c[1]+l[1]-l[2]]],{w:1.2,taper:false});lanterne(c[0]+l[0],c[1]+l[1],l[2]);});});
  for(const s of[-1,1]){shape([[s*36,226],[s*58,226],[s*60,250],[s*30,250]],{straight:true,fill:['#8a6a48','#3a2616'],hatch:false});}
  // bras arrière
  limb([84,-112],[138,10],13,9,SKN);limb([138,10],[118,176],9,6,SKN);
  // manteau de paille
  const ck=shape([[-62,-160],[62,-160],[104,-40],[122,100],[132,228,1],[92,208],[62,244,1],[22,212],[-20,246,1],[-60,212],[-102,238,1],[-126,100],[-104,-40]],{fill:['#e2c078','#96702e','#3e2a14'],w:3,depth:.24});
  g.save();path(ck,true);g.clip();for(let r=0;r<8;r++){const y=-110+r*46;for(let x=-130;x<=130;x+=9){stroke([[x+rr(-3,3),y+rr(-4,4)],[x+rr(-6,6)+x*0.06,y+44+rr(-6,6)]],{w:1.3,alpha:.42,color:'#3a2410'});}
    stroke([[-140,y+38],[0,y+48],[140,y+38]],{w:2.2,alpha:.5,color:'#2a1808'});}g.restore();
  // bras avant, longue main
  limb([-84,-112],[-140,6],14,10,SKN);limb([-140,6],[-112,170],10,6,SKN);
  for(const h of[[-112,170,-1],[118,176,1]])for(let k=-2;k<=2;k++)stroke([[h[0],h[1]],[h[0]+k*8,h[1]+26],[h[0]+k*13-h[2]*4,h[1]+56]],{w:4.5,taper:'end',color:'#2a1814'});
  // visage dans l'ombre du toit
  shape([[-70,-170],[0,-196],[70,-170],[58,-120],[0,-100],[-58,-120]],{fill:['#2a1a1c','#0c0608'],shade:0,light:0,hatch:false,w:2});
  for(const s of[-1,1]){glow(s*26,-148,26,'255,200,90',1);shape(ell(s*26,-148,11,7,s*-0.2,8),{fill:'#fff3b8',ink:false,sketch:false,shade:0,light:0,hatch:false,tex:false});}
  for(let i=0;i<7;i++){const x=-36+i*12,l=34+((i*37)%29)+ (3-Math.abs(i-3))*10;shape([[x-5,-118],[x+5,-118],[x+6+rr(-3,3),-118+l],[x-4+rr(-3,3),-118+l]],{straight:true,fill:['#fbf3e0','#c8b890'],hatch:false,w:1.4});stroke([[x,-108],[x+1,-118+l-10]],{w:1.6,color:'#c8312b',alpha:.8});}
  // toit-chapeau
  const rf=shape([[-158,-164,1],[-96,-192],[-34,-246],[0,-282,1],[34,-246],[96,-192],[158,-164,1],[84,-172],[0,-162],[-84,-172]],{fill:['#6a8c8a','#2c464c','#0f1a20'],w:3.2,depth:.22});
  g.save();path(rf,true);g.clip();for(let i=-7;i<=7;i++)stroke([[i*5,-282],[i*14,-222],[i*22,-164]],{w:1.4,alpha:.5});for(const y of[-232,-204,-182])stroke([[-150,y+18],[0,y],[150,y+18]],{w:1.2,alpha:.35});g.restore();
  shape([[-8,-282],[0,-300,1],[8,-282]],{fill:['#e0b84a','#8a6418'],hatch:false,w:1.8});
  lanterne(-150,-136,9);lanterne(152,-134,9);
}
function murene(){
  // eau
  for(let i=0;i<5;i++)soft(rr(-80,80),236+rr(-6,10),rr(80,150),rr(14,26),'40,90,130',.4);
  const BD={fill:['#58a0a8','#1f4a6a','#0c1630'],w:3,depth:.3};
  const tail=ribbon([[104,252],[136,178],[128,104],[96,70],[70,96]],t=>26*(1-t)+3,BD);
  shape([[70,96],[40,84,1],[62,112],[44,128,1],[76,112]],{fill:['#e0705a','#7a2a3a'],hatch:false,w:1.8});
  // nageoires dorsales derrière le corps
  for(const f of[[-96,-6,-2.2],[-52,-118,-1.2],[66,-196,0.3]]){shape(mv(rot([[-22,0],[-16,-40],[-30,-66,1],[-4,-52],[2,-84,1],[14,-48],[30,-58,1],[22,0]],f[2]),f[0],f[1]),{fill:['#f08a6a','#a03a4a','#4a1a34'],w:2});}
  const bd=ribbon([[30,256],[58,160],[-10,84],[-78,10],[-70,-82],[6,-140],[76,-186],[66,-232]],t=>48-16*t,BD);
  // ventre clair et écailles
  g.save();path(bd.out,true);g.clip();
  ribbon(bd.P.filter((p,i)=>i%6===0).map(p=>[p[0]-14,p[1]+6]),t=>17-5*t,{fill:['#f4e8c0','#b9a070'],ink:false,sketch:false,shade:.2,hatch:false});
  for(let i=4;i<bd.P.length-2;i+=5){const p=bd.P[i],q=bd.P[i+1];const a=Math.atan2(q[1]-p[1],q[0]-p[0]);for(const o of[14,30]){g.save();g.translate(p[0]-Math.sin(a)*-o,p[1]+Math.cos(a)*-o);g.rotate(a);g.strokeStyle='rgba(8,14,30,.5)';g.lineWidth=1.2;g.beginPath();g.arc(0,0,8,-1.3,1.3);g.stroke();g.restore();}}
  g.restore();
  // chaîne et ancre
  for(let i=0;i<9;i++){const t=i/8,x=-104+t*96,y=30-t*34+Math.sin(t*3.14)*10;shape(ell(x,y,7,5,i%2?1.2:-.3,7),{fill:['#b9a890','#4a3a30'],hatch:false,sketch:false,w:1.6});}
  stroke([[-104,34],[-112,80]],{w:5,taper:false,color:'#4a3a30'});stroke([[-138,62],[-112,92],[-88,66]],{w:6,taper:false,color:'#4a3a30'});
  // tête
  for(const f of[[52,-246,-0.2],[80,-232,0.5],[92,-208,1.1]])shape(mv(rot([[-12,0],[-6,-44,1],[4,-20],[12,-52,1],[14,0]],f[2]),f[0],f[1]),{fill:['#f08a6a','#a03a4a'],w:1.8,hatch:false});
  shape([[60,-196],[12,-190],[-70,-176,1],[-30,-164],[30,-160],[70,-170]],BD);
  shape([[-60,-178],[-10,-184],[40,-190],[30,-200],[-20,-204]],{fill:['#7a1a2a','#2a0810'],shade:0,light:0,hatch:false,w:1.4});
  shape([[84,-250],[40,-274],[-24,-266],[-96,-232,1],[-46,-218],[16,-204],[70,-196],[92,-220]],BD);
  for(let i=0;i<7;i++){const x=-80+i*17,y=-226+i*3.4;shape([[x-4,y],[x+2,y+17,1],[x+7,y+1]],{fill:'#fff6e0',hatch:false,sketch:false,shade:0,w:1.1});if(i<6)shape([[x+6,y+46-i*2.2],[x+11,y+31-i*2,1],[x+15,y+46-i*2.2]],{fill:'#fff6e0',hatch:false,sketch:false,shade:0,w:1.1});}
  shape([[8,-250],[26,-258],[42,-248],[26,-240]],{fill:['#ffe58a','#e06a1c'],hatch:false,w:1.8,shade:0});g.fillStyle='#120608';g.beginPath();g.ellipse(26,-249,2.4,6,0.3,0,TAU);g.fill();stroke([[0,-256],[26,-268],[50,-256]],{w:4,taper:'start'});
  for(const b of[[-88,-236,-150,-214,-140,-150],[-80,-230,-128,-190,-104,-130]])stroke([[b[0],b[1]],[b[2],b[3]],[b[4],b[5]]],{w:2.6,taper:'end',color:'#1f4a6a'});
  // leurre lumineux
  stroke([[30,-270],[-10,-306],[-70,-300],[-106,-268]],{w:2.4,taper:'end'});glow(-108,-264,46,'255,225,140',1);shape(ell(-108,-264,9,9,0,8),{fill:['#ffffff','#ffd75a'],hatch:false,sketch:false,w:1.4,shade:0});
  // écume
  for(const x of[-10,70,118]){for(let k=0;k<3;k++)stroke([[x-44+k*8,250-k*5],[x,236-k*8],[x+44-k*8,250-k*5]],{w:2.2,color:'#eaf6fa',alpha:.9});}
}
function neonroi(){
  const SK={fill:['#6a74a8','#2c2c50','#0e0c1c'],w:2.8},PT={fill:['#3a3a52','#18182a','#07070e'],w:2.6};
  const base={x:0,y:250,h:452,heads:7,build:{sh:1.42,hip:.7,torso:2.6},lL:[-.26,.04],lR:[.26,-.04]};
  const J=rig(Object.assign({},base,{aL:[-2.35,-3.0],aR:[2.35,3.0]}));
  const J2=rig(Object.assign({},base,{shDrop:.55,aL:[-.75,1.15],aR:[.75,-1.15]}));
  const J3=rig(Object.assign({},base,{shDrop:1.0,build:{sh:1.2,hip:.7,torso:2.6},aL:[-.5,-.15],aR:[.5,.15]}));
  const u=J.u;
  // câbles dans le dos
  for(const c of[[-40,-60,-150,60,-128,230],[40,-60,150,40,134,236],[-20,-40,-120,150,-150,250]])stroke([J.T(c[0]/u,-2+c[1]/u*0),[c[2],c[3]],[c[4],c[5]]],{w:4,taper:'end',color:'#16121e'});
  arm(J3,'L',Object.assign({wd:1.25},SK),SK);arm(J3,'R',Object.assign({wd:1.25},SK),SK);
  arm(J,'L',Object.assign({wd:1.35},SK),SK);arm(J,'R',Object.assign({wd:1.35},SK),SK);
  leg(J,'L',Object.assign({wd:1.7,bulge:1.25},PT),PT);leg(J,'R',Object.assign({wd:1.7,bulge:1.25},PT),PT);
  torso(J,Object.assign({waist:.85,chest:.98},SK));
  stroke([J.T(-1.1,-1.55),J.T(-0.5,-1.3),J.T(0,-1.48),J.T(0.5,-1.3),J.T(1.1,-1.55)],{w:2.2,alpha:.6});stroke([J.T(0,-1.48),J.T(0,-0.5)],{w:1.6,alpha:.5});
  for(const y of[-1.0,-0.7])stroke([J.T(-0.5,y),J.T(0,y+0.06),J.T(0.5,y)],{w:1.4,alpha:.45});
  // tatouages néon
  neon([J.T(-0.9,-2.1),J.T(-0.5,-1.75),J.T(-0.75,-1.45),J.T(-0.3,-1.1)],'60,235,255',2.2);neon([J.T(0.9,-2.1),J.T(0.5,-1.75),J.T(0.75,-1.45),J.T(0.3,-1.1)],'255,70,200',2.2);
  // ceinture et pan de tissu
  shape([J.T(-1.0,-0.4),J.T(1.0,-0.4),J.T(1.05,0.2),J.T(0.5,0.5),J.T(0.36,2.3,1),J.T(0,2.0),J.T(-0.36,2.3,1),J.T(-0.5,0.5),J.T(-1.05,0.2)],{fill:['#c8312b','#7a1a22','#2a0a12'],w:2.4});
  stroke([J.T(-1.02,-0.3),J.T(0,-0.16),J.T(1.02,-0.3)],{w:8,color:'#e0b84a',taper:false});
  neon([J.T(-0.14,0.6),J.T(0.14,0.6),J.T(0,0.95),J.T(-0.14,0.6)],'60,235,255',1.8);
  arm(J2,'L',Object.assign({wd:1.3},SK),SK);arm(J2,'R',Object.assign({wd:1.3},SK),SK);
  { const a=J2.wL,b=J2.wR,c=[(a[0]+b[0])/2,(a[1]+b[1])/2-4];glow(c[0],c[1],44,'255,255,255',.8);bullet(c[0],c[1],9,false);bullet(c[0]-16,c[1]+10,6,true);bullet(c[0]+16,c[1]+10,6,true); }
  // tête : masque et couronne de tubes
  for(let i=-3;i<=3;i++){const a=i*0.3;const p=J.Hd(Math.sin(a)*0.42,-0.4*Math.cos(a)),q=J.Hd(Math.sin(a)*1.1,-0.4-1.0*Math.cos(a)+Math.abs(i)*0.1);neon([p,q],i%2?'255,70,200':'60,235,255',3);}
  neckHead(J,Object.assign({hw:1.15,nw:1.5},SK));
  shape([J.Hd(-0.42,-0.3),J.Hd(0,-0.42),J.Hd(0.42,-0.3),J.Hd(0.36,0.16),J.Hd(0.14,0.5),J.Hd(0,0.42),J.Hd(-0.14,0.5),J.Hd(-0.36,0.16)],{fill:['#f0ece4','#a8a2b0','#4a4458'],w:2.2});
  for(const s of[-1,1]){shape([J.Hd(s*0.3,-0.36),J.Hd(s*0.62,-0.8),J.Hd(s*0.5,-1.2,1),J.Hd(s*0.2,-0.6)].map(p=>p),{fill:['#e0b84a','#7a5414'],hatch:false,w:2});
    neon([J.Hd(s*0.08,-0.03),J.Hd(s*0.2,-0.1),J.Hd(s*0.33,-0.12)],'60,235,255',2.4);
    shape([J.Hd(s*0.1,0.32),J.Hd(s*0.17,0.12,1),J.Hd(s*0.24,0.32)],{fill:'#fff6e0',hatch:false,sketch:false,w:1.2,shade:0});}
  stroke([J.Hd(-0.26,0.3),J.Hd(0,0.26),J.Hd(0.26,0.3)],{w:2.6});
  // enseignes brandies
  for(const s of['L','R']){const w=J['w'+s],d=s==='L'?-1:1;g.save();g.translate(w[0],w[1]-10);g.rotate(d*0.22);
    shape([[-13,-64],[13,-64],[13,10],[-13,10]],{straight:true,fill:['#2a2640','#0c0a16'],hatch:false,w:2});
    neon([[-6,-56],[6,-56],[6,-40],[-6,-40],[-6,-24],[6,-24]],d<0?'255,70,200':'60,235,255',1.8);neon([[0,-14],[0,4]],d<0?'60,235,255':'255,70,200',1.8);g.restore();}
}
function metro(){
  const MT={fill:['#a8b8a8','#55676a','#1a2228'],w:2.8},LG={fill:['#3a3038','#120c12'],w:2,hatch:false,bulge:1};
  const car=(x,y,s,front)=>{g.save();g.translate(x,y);g.scale(s,s);
    for(const d of[-1,1])for(let k=0;k<(front?3:2);k++){const yy=30+k*36;limb([d*84,yy],[d*138,yy-26],8,6,LG);limb([d*138,yy-26],[d*150,yy+52],6,2,LG);}
    shape([[-92,-96],[-60,-124],[60,-124],[92,-96],[98,70],[80,110],[-80,110],[-98,70]],MT);
    shape([[-96,-10],[96,-10],[96,6],[-96,6]],{straight:true,fill:'#c8312b',ink:false,sketch:false,shade:.3,hatch:false});
    if(front){
      shape([[-78,-92],[-52,-110],[52,-110],[78,-92],[72,-36],[0,-22],[-72,-36]],{fill:['#2a3440','#0a0e14'],hatch:false,w:2.2,shade:.2});
      for(const d of[-1,1]){shape([[d*20,-60],[d*62,-78],[d*58,-50],[d*26,-44]],{fill:['#fff6b0','#ffb23a'],hatch:false,sketch:false,w:1.6,shade:0});glow(d*42,-58,34,'255,220,120',.9);g.fillStyle='#120608';g.beginPath();g.ellipse(d*40,-60,3,8,d*0.4,0,TAU);g.fill();}
      for(const d of[-1,1]){glow(d*70,36,40,'255,250,220',1);shape(ell(d*70,36,15,15,0,9),{fill:['#ffffff','#ffe58a'],hatch:false,sketch:false,w:2,shade:0});}
      shape([[-56,52],[56,52],[66,104],[-66,104]],{fill:['#1a0a10','#060204'],hatch:false,shade:0,light:0,w:2.2});
      for(let i=0;i<8;i++){const xx=-52+i*14.6;shape([[xx-6,54],[xx,78,1],[xx+6,54]],{fill:'#e8e4d8',hatch:false,sketch:false,shade:.2,w:1.1});shape([[xx-6,103],[xx+1,84,1],[xx+7,103]],{fill:'#cfcabc',hatch:false,sketch:false,shade:.2,w:1.1});}
      for(const d of[-1,1])shape([[d*70,92],[d*104,112],[d*84,160],[d*40,176,1],[d*62,140],[d*62,112]],{fill:['#55676a','#1a2228'],w:2.2});
      shape([[-40,-122],[40,-122],[34,-140],[-34,-140]],{straight:true,fill:['#1a2228','#0a0e14'],hatch:false,w:1.8});neon([[-24,-131],[24,-131]],'255,120,60',1.6);
    }else{for(let i=-2;i<=2;i++){shape([[i*34-13,-84],[i*34+13,-84],[i*34+13,-30],[i*34-13,-30]],{straight:true,fill:['#ffe9a0','#e0a03a'],hatch:false,sketch:false,w:1.6,shade:.15});}
      glow(0,-56,90,'255,220,120',.4);}
    g.restore();};
  // tunnel suggéré
  g.save();g.strokeStyle='rgba(30,22,30,.55)';g.lineWidth=3;g.beginPath();g.arc(96,-200,84,Math.PI*0.95,Math.PI*2.1);g.stroke();g.restore();soft(96,-190,80,84,'20,14,26',.6);
  car(100,-196,0.34,false);car(58,-140,0.46,false);car(-6,-78,0.6,false);car(-44,12,0.78,false);
  car(6,118,1.0,true);
}
function gardien(){
  // roue brisée
  g.save();g.lineCap='round';for(const q of[[0.15,1.35,'255,215,120'],[1.7,2.9,'255,215,120'],[3.3,4.5,'190,90,255'],[4.85,6.05,'190,90,255']]){for(const w of[[14,.25],[6,.9]]){g.strokeStyle='rgba('+q[2]+','+w[1]+')';g.lineWidth=w[0];g.beginPath();g.arc(0,-150,132,q[0]-Math.PI/2,q[1]-Math.PI/2);g.stroke();}}g.restore();
  for(let i=0;i<16;i++){const a=i/16*TAU;const day=Math.sin(a)<0;stroke([[Math.cos(a)*100,-150+Math.sin(a)*100],[Math.cos(a)*128,-150+Math.sin(a)*128]],{w:2.4,color:Math.cos(a)<0?'#c89a2a':'#7a3aa8',taper:false});}
  const D={fill:['#fffaf0','#ead9a8','#b0905a'],w:2.6},N={fill:['#6a4a8a','#2c1840','#0c0614'],w:2.6};
  const side=(s,P)=>{ // s=-1 jour, s=1 ombre
    // bras levé portant l'astre
    limb([s*58,-150],[s*112,-214],15,11,P);limb([s*112,-214],[s*96,-292],11,8,P);
    if(s<0){glow(s*96,-322,60,'255,220,120',1);shape(ell(s*96,-322,24,24,0,10),{fill:['#ffffff','#ffd75a','#f09a2a'],hatch:false,w:2,shade:.15});for(let i=0;i<10;i++){const a=i/10*TAU;stroke([[s*96+Math.cos(a)*30,-322+Math.sin(a)*30],[s*96+Math.cos(a)*42,-322+Math.sin(a)*42]],{w:2.6,color:'#e09a20'});}}
    else{glow(s*96,-322,54,'190,90,255',.8,'source-over');shape(ell(s*96,-322,24,24,0,10),{fill:['#3a2450','#0c0614'],hatch:false,w:2});shape([[s*96-6,-344],[s*96+16,-336],[s*96+20,-316],[s*96+8,-302],[s*96+10,-320],[s*96+2,-334]],{fill:'#e9d8ff',ink:false,sketch:false,hatch:false,shade:0,light:0});}
    // robe, moitié
    shape([[0,-176],[s*56,-166],[s*70,-90],[s*62,-10],[s*96,80],[s*118,180,1],[s*80,150],[s*66,226,1],[s*40,170],[s*22,252,1],[0,190]],P);
    for(const f of[[20,-40,34,150],[46,-20,84,120]])stroke([[s*f[0],f[1]],[s*(f[0]+f[2])/2,(f[1]+f[3])/2-8],[s*f[2],f[3]]],{w:1.8,alpha:.5});
    // bras bas, main ouverte
    limb([s*60,-130],[s*128,-64],14,10,P);limb([s*128,-64],[s*138,6],10,7,P);shape(ell(s*140,20,10,13,0,8),Object.assign({},P,{hatch:false}));
    if(s<0)bullet(s*140,46,7,false);else bullet(s*140,46,7,true);
    // demi-visage
    shape([[0,-262],[s*32,-254],[s*44,-218],[s*36,-184],[s*16,-164],[0,-160]],P);
  };
  side(-1,D);side(1,N);
  stroke([[0,-262],[0,250]],{w:2,alpha:.7,taper:false});
  // traits du visage : serein / féroce
  stroke([[-30,-226],[-18,-232],[-7,-226]],{w:2.2});stroke([[-28,-212],[-18,-209],[-8,-212]],{w:2.4});stroke([[-16,-180],[-6,-176],[0,-177]],{w:2,color:'#b0483a'});
  shape([[-6,-246],[-1,-254],[-1,-238]],{fill:'#c8312b',ink:false,sketch:false,hatch:false,shade:0,light:0});
  stroke([[30,-236],[18,-228],[6,-222]],{w:3.4,color:'#0a0410'});glow(19,-212,14,'255,90,200',1,'source-over');g.fillStyle='#fff';g.beginPath();g.arc(19,-212,2.4,0,TAU);g.fill();
  stroke([[0,-178],[10,-172],[22,-180]],{w:2.2,color:'#e9d8ff'});shape([[10,-178],[14,-164,1],[18,-180]],{fill:'#fff6e0',hatch:false,sketch:false,w:1,shade:0});
  shape([[14,-256],[30,-296,1],[36,-250]],{fill:['#3a2450','#0c0614'],w:2,hatch:false});
  shape([[-36,-252],[-16,-270],[0,-262],[-14,-250]],{fill:['#e0b84a','#8a6418'],w:1.8,hatch:false});
  // corde du sceau rompue, papiers
  const rp=spline([[-74,-96],[-30,-74],[0,-70],[34,-76],[60,-92]],false,10);ink(rp,{w:9,color:'#d9c08a',taper:false});ink(rp,{w:1.2,color:'#4a3414',taper:false});
  for(let i=6;i<rp.length-4;i+=4)stroke([[rp[i][0]-3,rp[i][1]-4],[rp[i][0]+3,rp[i][1]+4]],{w:1.2,taper:false,color:'#4a3414'});
  for(const x of[-48,-16,18]){const y=-68-Math.abs(x)*0.25;shape([[x-6,y],[x+6,y],[x+9,y+16],[x-2,y+16],[x+4,y+34],[x-8,y+34],[x-4,y+16],[x-9,y+16]],{straight:true,fill:['#fffdf4','#d9cdb2'],hatch:false,sketch:false,w:1.4});}
  stroke([[60,-92],[84,-70],[78,-40]],{w:7,color:'#d9c08a',taper:'end'});
}
function vignette(x,y,w,h,i){panel(x,y,w,h,10);g.save();g.beginPath();g.rect(x+3,y+3,w-6,h-6);g.clip();const cx=x+w/2,by=y+26;
  g.fillStyle='rgba(255,255,255,.07)';for(let k=0;k<5;k++)g.fillRect(x,y+k*h/5,w,1);
  if(i===0){for(const c of[[-70,0],[0,6],[70,0]])for(const r of[30,56]){const n=r>40?16:10;for(let k=0;k<n;k++){const a=k/n*TAU+r;bullet(cx+c[0]+Math.cos(a)*r,by+18+c[1]+Math.sin(a)*r,3.4,false);}}
    for(let k=-2;k<=2;k++)for(let d=1;d<=3;d++){const a=Math.PI/2+k*0.2;bullet(cx+Math.cos(a)*d*34,by+10+Math.sin(a)*d*34,4,true);}}
  if(i===1){for(let r=0;r<4;r++)for(let k=0;k<24;k++){const xx=x+8+k*(w-16)/23,yy=by+16+r*30+Math.sin(k*0.55+r*1.6)*11;if((k+r*5)%12<2)continue;bullet(xx,yy,3.4,r%2===1);}}
  if(i===2){for(let arm=0;arm<6;arm++)for(let d=1;d<=9;d++){const a=arm/6*TAU+d*0.2;bullet(cx+Math.cos(a)*d*14,by+50+Math.sin(a)*d*11,3.4,arm%2===1);}}
  if(i===3){for(let c=0;c<7;c++){const xx=x+26+c*(w-52)/6;if(c===4){g.fillStyle='rgba(120,255,160,.10)';g.fillRect(xx-14,y,28,h);continue;}for(let d=0;d<6;d++)bullet(xx,by+4+d*20+(c%2)*10,3.6,true);}
    for(const s of[-1,1])for(let d=1;d<=4;d++)bullet(cx+s*d*30,by+28+d*d*4,3.2,false);}
  if(i===4){for(let k=0;k<64;k++){const a=k/64*TAU,r=58*Math.abs(Math.cos(3*a))+8;bullet(cx+Math.cos(a)*r*1.5,by+56+Math.sin(a)*r*0.95,3.2,Math.cos(a)>0);}
    for(let k=0;k<20;k++){const a=k/20*TAU;bullet(cx+Math.cos(a)*118,by+56+Math.sin(a)*74,2.8,Math.cos(a)<=0);}}
  // boss et héros
  g.fillStyle='#c8312b';g.beginPath();g.moveTo(cx,by-16);g.lineTo(cx+12,by-2);g.lineTo(cx,by+6);g.lineTo(cx-12,by-2);g.closePath();g.fill();
  const hx=i===3?x+26+4*(w-52)/6:cx+(i===1?40:-18),hy=y+h-20;g.strokeStyle='#eaf6ff';g.lineWidth=1.6;g.beginPath();g.moveTo(hx,hy-9);g.lineTo(hx+7,hy+6);g.lineTo(hx-7,hy+6);g.closePath();g.stroke();g.fillStyle='#ff3b3b';g.beginPath();g.arc(hx,hy,2,0,TAU);g.fill();
  g.restore();}

const BOSS=[
 {n:'Le Colporteur',sub:'aux cent lanternes',q:'Vieux quartier',f:colporteur,w:['#2a2452','#4a2c50','#1c2c52'],wa:.42,pat:'Chaque lanterne lâche un anneau clair ;\nlui vise en éventail sombre.',ph:'3 phases — il perd ses lanternes'},
 {n:'Dame Murène',sub:'reine des eaux noires',q:'Le port',f:murene,w:['#8ac0c8','#5a90b0','#c8dcd0'],wa:.4,pat:'Vagues de tirs qui ondulent, une claire,\nune sombre : on alterne au rythme.',ph:'3 phases — plonge et ressurgit'},
 {n:'Néon-Roi',sub:'l’ogre aux six bras',q:'Centre aux néons',f:neonroi,w:['#3a1c5a','#1c2c62','#5a1c50'],wa:.44,pat:'Six bras en spirale qui tournent,\nun bras clair, un bras sombre.',ph:'4 phases — une paire de bras par phase'},
 {n:'Le Dernier Métro',sub:'mille-pattes des tunnels',q:'Métro et égouts',f:metro,w:['#6a8a6a','#3a5a5a','#a8b890'],wa:.4,pat:'Colonnes sombres sur les rails : une seule\nvoie libre, qui change à chaque passage.',ph:'3 phases — on casse wagon après wagon'},
 {n:'Le Gardien',sub:'aux deux visages',q:'Colline du temple',f:gardien,w:['#e8c070','#7a4aa0','#f0d8a0','#4a2a70'],wa:.36,pat:'Fleur de tirs mi-claire mi-sombre :\nil faut changer d’état à chaque pétale.',ph:'5 phases — Jour, Ombre, puis les deux'},
];
function plancheDeux(){
  seed(91);paper();
  note('Kagé',34,58,{size:54,rot:-0.02});note('carnet de recherche — bestiaire 2/3',150,56,{size:30,rot:-0.012});brushLine(32,68,560,64,'#c8312b',6);
  label('LES CINQ GRANDS DÉMONS',590,44,{size:25,color:'#3a2c24'});note('un par quartier, un portail-donjon chacun — sous chaque démon, son motif de tirs',590,70,{size:21,color:'#5a4638'});
  bullet(1250,36,8,false);note('clair',1266,43,{size:21,rot:0});bullet(1330,36,8,true);note('sombre',1346,43,{size:21,rot:0});
  g.strokeStyle='#eaf6ff';note('▲ héros (point rouge = zone de touche)',1240,71,{size:18,rot:0,color:'#5a4638'});
  BOSS.forEach((b,i)=>{const x0=14+i*316,cx=x0+158,cy=392;seed(300+i*53);
    wash(cx,cy-10,150,240,b.w,{a:b.wa,n:6});soft(cx,cy+252*0.86,130,14,'20,10,25',.5);
    at(cx,cy+(i===4?26:0),0.86,b.f);
    seed(700+i);
    g.fillStyle='#8a1a1c';g.beginPath();g.arc(x0+24,112,17,0,TAU);g.fill();label(['I','II','III','IV','V'][i],x0+24,120,{size:21,color:'#fff8e8',align:'center'});
    label(b.n.toUpperCase(),x0+48,115,{size:24,color:'#2a1e18',halo:'rgba(236,224,196,.8)'});note(b.sub,x0+50,137,{size:20,color:'#3a2c24',halo:'rgba(236,224,196,.8)',rot:0});
    note(b.q,x0+50,158,{size:19,color:'#8a1a1c',halo:'rgba(236,224,196,.8)',rot:-.02});
    at(x0+34,cy+252*0.86,1,()=>heroSil(44));note('héros',x0+16,cy+252*0.86+16,{size:15,rot:0});
    vignette(x0+18,668,280,190,i);
    note(b.pat,x0+18,884,{size:19,rot:0,color:'#241a14'});note(b.ph,x0+18,934,{size:19,rot:0,color:'#8a1a1c'});
    if(i<4){g.save();g.strokeStyle='rgba(90,60,40,.22)';g.setLineDash([3,7]);g.beginPath();g.moveTo(x0+315,100);g.lineTo(x0+315,950);g.stroke();g.restore();}
  });
  note('Tailles : environ dix fois le héros. Chaque phase change la silhouette (lanternes, bras, wagons) — on voit la vie baisser sans regarder la jauge.',30,978,{size:19,rot:0,color:'#5a4638'});
  finish();
}
plancheDeux();
