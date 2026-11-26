// ===== PLANCHE 1 : huit démons et esprits ordinaires =====
function lampion(){
  glow(0,0,190,'255,190,80',0.55);
  stroke([[0,-150],[6,-135],[0,-118]],{w:3});
  shape([[-28,-128],[28,-128],[42,-106],[-42,-106]],{straight:true,fill:['#5a3428','#1c0f10'],hatch:false,w:2.4});
  const B=shape([[0,-112],[60,-96],[90,-32],[86,42],[56,98],[0,110],[-56,98],[-86,42],[-90,-32],[-60,-96]],{fill:['#fff3bf','#f6b048','#c2532a'],w:2.8,depth:.28});
  g.save();path(B,true);g.clip();
  for(const y of[-78,-46,-12,22,56,86]){const hw=92*Math.sqrt(Math.max(0.05,1-(y/118)*(y/118)));stroke([[-hw,y-6],[0,y+7],[hw,y-6]],{w:1.3,alpha:.5,color:'#6a2c18'});}
  glow(0,25,80,'255,250,200',0.75);g.restore();
  // gueule déchirée
  shape([[-74,12,1],[-50,2],[-34,20,1],[-14,4],[6,22,1],[30,5],[52,20,1],[76,10,1],[58,50],[40,40,1],[26,60],[6,44,1],[-10,62],[-28,46,1],[-44,58],[-60,40,1]],{fill:['#4a1210','#1a0606'],shade:.2,light:0,hatch:false,w:2.2});
  shape([[-16,40],[10,36],[30,62],[46,100],[40,158,1],[26,128],[14,146,1],[4,116],[-10,92]],{fill:['#ffd75a','#ff8a22','#d8361a'],shade:.12,hatch:false,w:2});shape([[-4,48],[8,48],[22,80],[26,112,1],[10,96]],{fill:'#fff6c0',ink:false,sketch:false,shade:0,light:0,hatch:false,tex:false});
  glow(18,100,60,'255,170,60',0.6);
  // oeil unique
  shape(ell(0,-48,38,25,-.06,12),{fill:['#fffdf0','#f0d79a'],hatch:false,w:2.4});
  shape(ell(4,-46,15,16),{fill:['#ffb020','#c2281c'],hatch:false,w:1.6,shade:.3});
  g.fillStyle='#160808';g.beginPath();g.ellipse(4,-46,3.6,13,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(-3,-53,3.4,0,TAU);g.fill();
  stroke([[-46,-66],[-10,-82],[40,-70]],{w:5.5,taper:'start'});
  shape([[-34,104],[34,104],[26,124],[-26,124]],{straight:true,fill:['#5a3428','#1c0f10'],hatch:false,w:2.2});
  for(const x of[-9,0,9])stroke([[x,124],[x+rr(-4,4),150],[x*1.6+8,176]],{w:2.6,color:'#b3261e',taper:'end'});
  // petites mains
  for(const s of[-1,1]){const hx=s*124,hy=s<0?6:-26;stroke([[s*86,10],[s*104,hy+18],[hx,hy]],{w:2,alpha:.55,color:'#8a4a20'});
    shape([[hx-s*10,hy-8],[hx+s*4,hy-16],[hx+s*20,hy-22,1],[hx+s*12,hy-8],[hx+s*26,hy-4,1],[hx+s*12,hy+2],[hx+s*20,hy+14,1],[hx+s*2,hy+10],[hx-s*10,hy+6]],{fill:['#fff0b5','#eaa040'],hatch:false,w:1.6});}
  for(let i=0;i<10;i++){const a=rr(0,TAU),d=rr(110,165);g.fillStyle='rgba(255,225,140,.9)';g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d*0.9,rr(1,2.6),0,TAU);g.fill();}
}
function renard(){
  glow(60,-40,170,'150,220,255',0.35);
  const tail=[[-13,0],[-34,-62],[-26,-128],[0,-190,1],[30,-122],[34,-60],[13,0]];
  [[1.25,.9],[.72,1],[.2,.92]].forEach((t,i)=>{const P=rot(mv(tail,0,0,t[1]),t[0],0,0);const Q=mv(P,62,48);
    shape(Q,{fill:['#ffffff','#e4ecf6','#b9c6dd'],w:2.4,depth:.3});
    const tip=rot(mv([[-12,-140],[0,-192,1],[14,-138],[4,-150],[0,-128],[-5,-150]],0,0,t[1]),t[0],0,0);shape(mv(tip,62,48),{fill:['#bff3ff','#48b6ff'],hatch:false,shade:.1,w:1.4});
    const e=rot([[0,-190*t[1]]],t[0])[0];glow(62+e[0],48+e[1],34,'150,230,255',0.9);});
  const WH={fill:['#ffffff','#eceef5','#b7bcd2'],w:2.4};
  shape([[-44,52],[-28,56],[-32,96],[-28,128],[-34,146],[-48,150],[-54,146],[-44,124],[-46,96]],Object.assign({},WH,{fill:['#dfe2ee','#9ea5c0']}));
  shape([[84,50],[104,70],[98,100],[104,132],[100,150],[82,150],[84,134],[78,110],[84,92],[70,74]],Object.assign({},WH,{fill:['#dfe2ee','#9ea5c0']}));
  shape([[48,36],[88,54],[84,90],[66,108],[74,132],[72,150],[50,150],[54,134],[46,112],[56,92],[34,72]],WH);
  shape([[-80,4],[-22,-14],[40,-8],[88,22],[84,60],[40,70],[-20,74],[-80,56]],WH);
  shape([[-72,46],[-52,54],[-56,96],[-52,128],[-58,146],[-74,150],[-80,146],[-68,124],[-70,96]],WH);
  shape([[-86,22],[-70,28,1],[-74,44],[-60,40,1],[-58,60],[-46,50,1],[-40,20],[-60,-4]],Object.assign({},WH,{hatch:false}));
  shape([[-84,20],[-46,-8],[-56,-62],[-98,-56],[-104,-10]],WH);
  shape([[-70,-98],[-54,-72],[-66,-46],[-108,-36],[-156,-20,1],[-152,-32],[-120,-60],[-100,-88]],WH);
  shape([[-96,-84],[-106,-140,1],[-78,-98]],WH);shape([[-76,-94],[-64,-146,1],[-52,-80]],WH);
  shape([[-93,-92],[-102,-126,1],[-84,-100]],{fill:'#d9483a',ink:false,sketch:false,hatch:false,shade:0});
  shape([[-72,-98],[-65,-132,1],[-58,-90]],{fill:'#d9483a',ink:false,sketch:false,hatch:false,shade:0});
  // oeil, marques rouges, truffe
  shape([[-112,-64],[-98,-72],[-86,-66],[-98,-60]],{fill:['#ffe07a','#e09a20'],hatch:false,w:1.8,shade:0});g.fillStyle='#120808';g.beginPath();g.ellipse(-99,-66,2.2,5,0.2,0,TAU);g.fill();
  stroke([[-84,-70],[-70,-78],[-60,-74]],{w:4,color:'#c8312b',taper:'end'});stroke([[-98,-90],[-92,-100]],{w:4,color:'#c8312b'});stroke([[-86,-50],[-72,-46]],{w:3.4,color:'#c8312b',taper:'end'});
  g.fillStyle='#1a1010';g.beginPath();g.ellipse(-153,-25,5,4,0,0,TAU);g.fill();stroke([[-146,-22],[-128,-30],[-112,-36]],{w:1.4});
  // collier et grelot
  stroke([[-98,-18],[-74,-2],[-50,-14]],{w:6,color:'#c8312b',taper:false});shape(ell(-76,10,10,10),{fill:['#ffe58a','#c88a1c'],hatch:false,w:1.6});stroke([[-82,12],[-70,12]],{w:1.6});
  for(const p of[[-150,-110],[120,-150],[-120,70]]){glow(p[0],p[1],36,'160,235,255',0.95);g.fillStyle='#fff';g.beginPath();g.arc(p[0],p[1],5,0,TAU);g.fill();}
}
function sonneur(){
  glow(0,-90,150,'255,220,130',0.35);
  const RB={fill:['#fbf4e2','#d9cdb2','#9d8f76'],w:2.6};
  shape([[-34,138],[-10,138],[-8,152],[-44,152]],{fill:['#7a5a3a','#3a2616'],hatch:false});shape([[14,138],[38,138],[46,152],[10,152]],{fill:['#7a5a3a','#3a2616'],hatch:false});
  const rb=shape([[-58,-34],[58,-34],[84,50],[104,132,1],[52,144],[0,136],[-50,146],[-106,134,1],[-86,50]],RB);
  g.save();path(rb,true);g.clip();for(const f of[[-40,20,-62,140],[-8,10,-14,138],[28,30,44,142],[60,40,84,136]])stroke([[f[0],f[1]],[(f[0]+f[2])/2+6,(f[1]+f[3])/2],[f[2],f[3]]],{w:1.8,alpha:.55});g.restore();
  shape([[-58,-36],[-18,-40],[52,46],[84,118],[44,134],[-18,44],[-68,4]],{fill:['#e8962e','#a8481a'],w:2.2});
  // cloche
  shape([[-70,-22],[0,-10],[70,-22],[0,-40]],{fill:'#140c10',ink:false,sketch:false,tex:false,shade:0,light:0});
  for(const s of[-1,1]){glow(s*22,-27,18,'255,230,120',1);g.fillStyle='#fff7c0';g.beginPath();g.ellipse(s*22,-27,7,3.6,s*-0.25,0,TAU);g.fill();}
  const bl=shape([[-16,-170],[16,-170],[44,-146],[56,-86],[66,-44],[78,-24,1],[0,-34],[-78,-24,1],[-66,-44],[-56,-86],[-44,-146]],{fill:['#e9d58a','#8a8c52','#3b4a3c'],w:3,depth:.3});
  g.save();path(bl,true);g.clip();for(const y of[-140,-62,-48])stroke([[-80,y+6],[0,y-5],[80,y+6]],{w:2,alpha:.6});
  for(let i=-3;i<=3;i++)for(const y of[-124,-106,-88]){g.fillStyle='rgba(30,28,20,.55)';g.beginPath();g.arc(i*15,y-Math.abs(i)*-1.5,2.6,0,TAU);g.fill();g.fillStyle='rgba(255,240,180,.6)';g.beginPath();g.arc(i*15-0.8,y-0.8-Math.abs(i)*-1.5,1,0,TAU);g.fill();}
  g.restore();
  stroke([[-10,-170],[-12,-186],[0,-192],[12,-186],[10,-170]],{w:4});
  // madrier de sonneur et manches
  limb([-150,26],[138,46],15,14,{fill:['#c99560','#6a4226'],bulge:1,w:2.4});
  for(const x of[-112,-104,96,104])stroke([[x,10+x*0.07+16],[x+3,30+x*0.07+14]],{w:3,color:'#3a2a20',taper:false});
  for(const s of[-1,1]){shape([[s*52,-34],[s*88,-10],[s*98,36],[s*70,52],[s*46,20]],RB);shape(ell(s*74,32+s*5,13,10),{fill:['#e8c9a0','#a87a58'],hatch:false,w:1.8});}
  // chapelet
  for(let i=0;i<9;i++){const t=i/8,x=-34+t*60,y=58+Math.sin(t*Math.PI)*34;shape(ell(x,y,5,5,0,6),{fill:['#7a3a2a','#2a120c'],hatch:false,sketch:false,w:1.2});}
  g.save();g.strokeStyle='rgba(255,215,110,.85)';g.lineWidth=2.4;for(const r of[112,140]){g.beginPath();g.arc(0,-60,r,-2.5,-0.64);g.stroke();}g.restore();
}
function masque(){
  glow(0,-40,170,'235,225,255',0.4);
  g.save();g.strokeStyle='rgba(255,220,130,.95)';g.lineWidth=4;g.beginPath();g.arc(0,-50,104,0,TAU);g.stroke();g.lineWidth=1.2;g.beginPath();g.arc(0,-50,114,0,TAU);g.stroke();g.restore();
  for(let i=0;i<12;i++){const a=i/12*TAU;g.fillStyle='rgba(255,225,150,.95)';g.beginPath();g.arc(Math.cos(a)*109,-50+Math.sin(a)*109,3.4,0,TAU);g.fill();}
  // voiles
  [[-52,-12,-74,160,16],[-22,6,-30,178,18],[14,8,22,170,18],[46,-10,70,156,15],[-4,10,0,150,12]].forEach((v,i)=>{const mx=(v[0]+v[2])/2+(i%2?16:-16),my=(v[1]+v[3])/2;
    shape([[v[0]-v[4],v[1]],[v[0]+v[4],v[1]],[mx+v[4]*0.8,my],[v[2]+3,v[3],1],[mx-v[4]*0.8,my+6]],{fill:i%2?['#f1ecff','#9a8fc8']:['#ffffff','#c4b6e0'],w:2,alpha:.94});});
  shape([[0,-128],[54,-112],[74,-58],[64,4],[36,48],[0,64],[-36,48],[-64,4],[-74,-58],[-54,-112]],{fill:['#ffffff','#f1e9e2','#b9a9b8'],w:3,depth:.26});
  for(const s of[-1,1]){shape([[s*52,-44],[s*36,-58],[s*14,-46],[s*34,-40]],{fill:'#1a1016',hatch:false,shade:0,light:0,w:1.8,sketch:false});glow(s*33,-47,12,'255,215,110',1);
    g.fillStyle='rgba(40,28,34,.8)';g.beginPath();g.ellipse(s*30,-94,9,5.5,s*0.3,0,TAU);g.fill();}
  stroke([[-2,-36],[4,-6],[-6,-2]],{w:1.8,alpha:.7});
  shape([[-16,24],[-6,19],[0,22],[6,19],[16,24],[0,32]],{fill:['#d4382e','#8a1a1c'],hatch:false,w:1.4,sketch:false});
  stroke([[-34,20],[-20,28]],{w:1.4,alpha:.6});stroke([[34,20],[20,28]],{w:1.4,alpha:.6});
  stroke([[20,-126],[30,-98],[22,-84],[40,-62]],{w:1.8});stroke([[30,-98],[44,-96]],{w:1.2});
  stroke([[-33,-38],[-36,-12],[-33,6]],{w:3,color:'#c8312b',taper:'end'});
  // mains flottantes
  const hand=(x,y,a,point)=>{g.save();g.translate(x,y);g.rotate(a);const o={fill:['#ffffff','#cfc4d8'],hatch:false,w:1.7};
    const f=point?[[-.5,34],[-.15,14],[.2,13],[.5,12]]:[[-.5,30],[-.17,35],[.17,33],[.5,26]];
    f.forEach(q=>limb([q[0]*9,-12],[q[0]*26,-12-q[1]],3.6,2.4,Object.assign({bulge:1},o)));
    limb([12,0],[30,-8],4,2.6,Object.assign({bulge:1},o));shape([[-14,-14],[13,-14],[15,10],[8,22],[-8,22],[-15,10]],o);g.restore();};
  hand(-118,38,-0.5,false);hand(120,-6,1.15,true);
  g.save();g.strokeStyle='rgba(255,235,170,.95)';g.lineWidth=3;g.beginPath();g.moveTo(152,-22);g.lineTo(205,-46);g.stroke();g.restore();glow(152,-22,20,'255,235,170',1);
}
function rampant(){
  for(let i=0;i<6;i++){const x=rr(-50,70),y=rr(-150,-60);soft(x,y,rr(24,44),rr(34,60),'40,20,60',.3,rr(-.4,.4));}
  const SK={fill:['#7a55a0','#35204c','#170c22'],w:2.6},FK={fill:['#4a3068','#150b20'],w:2.2};
  for(const q of[[[70,60],[128,6],[142,150]],[[-30,50],[-62,-34],[-80,150]]]){limb(q[0],q[1],12,7,FK);limb(q[1],q[2],7,3.4,Object.assign({bulge:1.05},FK));}
  g.save();g.translate(0,30);
  const bd=shape([[-96,36],[-64,-22],[-6,-52],[60,-34],[100,20],[84,62],[22,56],[-40,70]],SK);
  g.save();path(bd,true);g.clip();for(let i=0;i<6;i++)stroke([[-50+i*22,0],[-44+i*22,30],[-52+i*22,62]],{w:1.6,alpha:.45});g.restore();
  for(let i=0;i<6;i++){const x=-50+i*24,y=-40+Math.abs(i-2)*9;shape([[x-7,y+6],[x+4,y-26-(i%2)*10,1],[x+9,y+6]],{fill:['#5a3a7a','#1c1026'],hatch:false,w:1.8});}
  g.restore();
  for(const q of[[[58,60],[108,-6],[116,150]],[[-60,40],[-110,-26],[-134,150]]]){limb(q[0],q[1],14,8,SK);limb(q[1],q[2],8,3.6,Object.assign({bulge:1.05},SK));shape(ell(q[1][0],q[1][1],8,8,0,7),Object.assign({},SK,{hatch:false,sketch:false}));}
  for(const f of[[-134,150],[-80,150],[116,150],[142,150]])for(let k=-1;k<=1;k++)shape([[f[0]+k*6-3,f[1]-5],[f[0]+k*10-14,f[1]+8,1],[f[0]+k*6+3,f[1]-1]],{fill:['#f4ecd8','#a89a80'],hatch:false,sketch:false,w:1.2});
  g.save();g.translate(0,34);
  shape([[-90,-4],[-104,-40],[-140,-50],[-180,-40],[-214,-14,1],[-206,10],[-170,32],[-132,42],[-102,34]],SK);
  shape([[-208,-8,1],[-170,2],[-130,4],[-104,-8],[-110,20],[-140,32],[-176,24]],{fill:'#120610',hatch:false,shade:0,light:0,w:1.8});
  for(let i=0;i<10;i++){const x=-198+i*9.4;shape([[x,-2+i*0.5],[x+4,11+i*0.3,1],[x+8,-1+i*0.5]],{fill:'#fff6e0',ink:false,sketch:false,tex:false,shade:0,light:0,hatch:false});if(i>1)shape([[x+2,26-Math.abs(i-6)*1.2],[x+6,14,1],[x+10,25-Math.abs(i-6)*1.2]],{fill:'#e8dcc0',ink:false,sketch:false,tex:false,shade:0,light:0,hatch:false});}
  for(const e of[[-160,-28,5.5],[-138,-34,4.2],[-120,-26,3.2],[-178,-22,3.4]]){glow(e[0],e[1],e[2]*3.4,'255,90,200',1,'source-over');g.fillStyle='#fff';g.beginPath();g.arc(e[0],e[1],e[2]*0.6,0,TAU);g.fill();}
  shape([[-130,-46],[-118,-86,1],[-110,-44]],SK);shape([[-106,-38],[-86,-72,1],[-90,-30]],SK);
  g.restore();
  stroke([[70,22],[40,30],[0,18],[-30,28]],{w:2,color:'#ff5ad0',alpha:.8});
}
function corbac(){
  const CL={fill:['#55507e','#252240','#0f0c18'],w:2.6};
  for(const s of[-1,1]){const o={fill:['#d8b060','#6a4a20'],bulge:1,hatch:false,w:1.8};limb([s*14,60],[s*8,108],6,4,o);limb([s*8,108],[s*22,146],4,3,o);for(const d of[-1,0,1])stroke([[s*22,146],[s*22+d*13+s*4,157]],{w:3,taper:'end'});}
  g.save();g.translate(0,-30);g.scale(0.9,0.92);
  // bras tendu, lames-plumes
  limb([-56,-44],[-112,-26],13,9,CL);
  for(const a of[-0.75,-0.3,0.15]){const P=rot([[0,0],[9,-34],[4,-76,1],[-8,-34]],a-1.2,0,0);shape(mv(P,-118,-24),{fill:['#3a3560','#0f0c18'],hatch:false,w:1.8});const t=rot([[0,-70]],a-1.2)[0];g.fillStyle='#ff5ad0';g.beginPath();g.arc(-118+t[0],-24+t[1],2.6,0,TAU);g.fill();}
  shape(ell(-116,-24,9,8),{fill:['#d8b060','#6a4a20'],hatch:false,w:1.6});
  const ck=shape([[-30,-96],[30,-96],[72,-50],[92,30],[104,114,1],[78,90],[62,128,1],[42,96],[22,134,1],[0,100],[-20,134,1],[-40,96],[-62,126,1],[-74,88],[-100,108,1],[-90,30],[-68,-50]],CL);
  g.save();path(ck,true);g.clip();for(let r=0;r<5;r++)for(let i=-4;i<=4;i++){const x=i*22+(r%2)*11,y=-50+r*32;stroke([[x-10,y],[x,y+16],[x+10,y]],{w:1.3,alpha:.5,color:'#0a0812'});}g.restore();
  shape([[-36,-150],[6,-168],[38,-142],[34,-94],[-36,-88],[-48,-120]],CL);
  shape([[-20,-142],[12,-150],[32,-132],[84,-100,1],[34,-106],[18,-96],[-14,-100],[-28,-118]],{fill:['#fbf3e0','#d9cbb0','#8f7f66'],w:2.4});
  stroke([[30,-120],[56,-110],[80,-101]],{w:1.4});
  shape(ell(4,-126,9,7,.2),{fill:'#140a10',hatch:false,shade:0,light:0,sketch:false,w:1.4});glow(4,-126,12,'255,60,90',1,'source-over');g.fillStyle='#fff';g.beginPath();g.arc(4,-126,2,0,TAU);g.fill();
  stroke([[-30,-92],[0,-70],[30,-92]],{w:4,color:'#c8312b',taper:false});for(const x of[-12,12])shape(ell(x,-70,8,8,0,7),{fill:['#f0f0f0','#b9b9c6'],hatch:false,w:1.4});
  shape([[-70,-146,1],[-10,-184],[4,-190,1],[20,-180],[66,-134,1],[0,-152]],{fill:['#d9b56a','#8a6428','#4a3214'],w:2.4});for(const x of[-40,-18,6,30])stroke([[2,-186],[x,-150]],{w:1,alpha:.5});
  g.restore();
}
function ogre(){
  const SK={fill:['#b85a4e','#6a2a38','#2a1220'],w:2.8},CLO={fill:['#3a3550','#16121e'],w:2.4};
  const J=rig({x:6,y:150,h:286,heads:6.6,lean:-0.1,headTilt:-0.08,build:{sh:1.7,hip:.75,torso:2.2,leg:.86,arm:1.1},aL:[-.5,.25],aR:[1.5,3.6],lL:[-.3,.05],lR:[.3,-.02]});
  const u=J.u;
  // massue derrière
  const hx=J.wR[0],hy=J.wR[1];g.save();g.translate(hx,hy);g.rotate(0.55);
  limb([0,20],[0,-40],7,8,{fill:['#7a5a40','#2a1a10'],bulge:1,hatch:false});
  shape([[-10,-40],[10,-40],[24,-150],[18,-196],[0,-204],[-18,-196],[-24,-150]],{fill:['#6a6a78','#34343e','#16161c'],w:2.6});
  for(let r=0;r<5;r++)for(const s of[-1,0,1]){const y=-64-r*28,x=s*(11+r*1.5);shape([[x-5,y+4],[x+s*5,y-7,1],[x+5,y+4]],{fill:['#d8d8e0','#6a6a78'],hatch:false,sketch:false,w:1.2});}
  g.restore();
  // crinière
  shape([J.Hd(-0.5,0.2),J.Hd(-0.95,0.5,1),J.Hd(-0.7,-0.1),J.Hd(-1.05,-0.4,1),J.Hd(-0.55,-0.5),J.Hd(-0.5,-0.95,1),J.Hd(0,-0.65),J.Hd(0.5,-0.95,1),J.Hd(0.55,-0.5),J.Hd(1.0,-0.45,1),J.Hd(0.7,-0.05),J.Hd(0.9,0.5,1),J.Hd(0.4,0.3)].map(p=>p),{fill:['#2a2030','#0c0810'],w:2.2});
  leg(J,'L',Object.assign({wd:1.55},SK),SK);leg(J,'R',Object.assign({wd:1.55},SK),SK);
  arm(J,'R',Object.assign({wd:1.75},SK),SK);
  torso(J,Object.assign({waist:1.15,chest:1.0},SK));
  // pectoraux, ventre
  stroke([J.T(-1.3,-1.55),J.T(-0.6,-1.3),J.T(0,-1.5),J.T(0.6,-1.3),J.T(1.3,-1.55)],{w:2,alpha:.6});stroke([J.T(0,-1.5),J.T(0.03,-0.5)],{w:1.6,alpha:.5});
  for(const c of[[[-.9,-2.0],[-.6,-1.7],[-.75,-1.4],[-.4,-1.1]],[[.5,-1.0],[.8,-.75],[.6,-.5]]]){const P=c.map(p=>J.T(p[0],p[1]));stroke(P,{w:2.4,color:'#ff5ad0'});}
  shape([J.T(-1.2,-0.35),J.T(1.2,-0.35),J.T(1.25,0.3),J.T(0.9,1.3,1),J.T(0.5,0.9),J.T(0.1,1.5,1),J.T(-0.3,0.95),J.T(-0.8,1.35,1),J.T(-1.25,0.3)],CLO);
  stroke([J.T(-1.22,-0.3),J.T(0,-0.12),J.T(1.22,-0.3)],{w:7,color:'#c9a45a',taper:false});stroke([J.T(-1.22,-0.3),J.T(0,-0.12),J.T(1.22,-0.3)],{w:1.2,color:'#4a3414',taper:false});
  neckHead(J,Object.assign({hw:1.3,nw:1.8},SK));
  for(const s of[-1,1]){shape([J.Hd(s*0.22,-0.45),J.Hd(s*0.5,-0.9),J.Hd(s*0.42,-1.35,1),J.Hd(s*0.72,-0.8),J.Hd(s*0.52,-0.36)],{fill:['#f4ead0','#b89a68'],w:2,hatch:false});
    stroke([J.Hd(s*0.42,-0.2),J.Hd(s*0.2,-0.1),J.Hd(s*0.05,-0.02)],{w:4.5,taper:'start'});
    const e=J.Hd(s*0.22,0.02);glow(e[0],e[1],12,'255,90,200',1,'source-over');g.fillStyle='#fff';g.beginPath();g.arc(e[0],e[1],2.4,0,TAU);g.fill();
    shape([J.Hd(s*0.14,0.36),J.Hd(s*0.22,0.02+0.1,1),J.Hd(s*0.3,0.36)],{fill:['#fff6e0','#c9b890'],hatch:false,sketch:false,w:1.4});}
  stroke([J.Hd(-0.34,0.36),J.Hd(0,0.3),J.Hd(0.34,0.36)],{w:3});stroke([J.Hd(-0.06,0.12),J.Hd(0,0.2),J.Hd(0.06,0.12)],{w:1.8});
  arm(J,'L',Object.assign({wd:1.75},SK),SK);
  for(const s of['L','R']){const w=J['w'+s],e=J['e'+s];const d=Math.atan2(w[1]-e[1],w[0]-e[0]);const c=[w[0]-Math.cos(d)*10,w[1]-Math.sin(d)*10];shape(ell(c[0],c[1],8,16,d,8),{fill:['#6a6a78','#22222a'],hatch:false,w:1.8});}
}
function tisseuse(){
  stroke([[24,-112],[20,-175],[26,-230]],{w:1.4,color:'#f4f0ff',alpha:.9,taper:false});
  const LG={fill:['#5e3a70','#1e1028'],w:2.2,hatch:false};
  const legs=[[-1,[-26,20],[-96,-86],[-176,96]],[-1,[-28,30],[-130,-50],[-150,150]],[-1,[-24,42],[-88,-6],[-106,150]],[-1,[-18,52],[-56,30],[-58,150]]];
  const leg1=(l,s)=>{const a=[l[1][0]*s,l[1][1]],b=[l[2][0]*s,l[2][1]],c=[l[3][0]*s,l[3][1]];limb(a,b,9,6,Object.assign({bulge:1},LG));limb(b,c,6.5,1.6,Object.assign({bulge:1},LG));
    for(const t of[.3,.55]){const x=b[0]+(c[0]-b[0])*t,y=b[1]+(c[1]-b[1])*t;g.fillStyle='#d4382e';g.beginPath();g.arc(x,y,3.2-t*2,0,TAU);g.fill();}
    shape(ell(b[0],b[1],6.5,6.5,0,7),Object.assign({},LG,{sketch:false}));};
  for(const l of legs){leg1(l,1);}
  // abdomen au masque peint
  shape([[24,-128],[84,-106],[104,-50],[84,2],[30,22],[-28,4],[-52,-50],[-34,-104]],{fill:['#7a4a8a','#3a1e4a','#150a1e'],w:3,depth:.26});
  shape([[26,-98],[60,-86],[70,-50],[58,-16],[28,-4],[-2,-16],[-16,-50],[-6,-86]],{fill:['#fbf3ea','#d9c8c8'],w:1.8,hatch:false,shade:.25});
  for(const s of[-1,1]){shape([[27+s*10,-58],[27+s*24,-68],[27+s*36,-56],[27+s*22,-52]],{fill:'#1a0e16',hatch:false,shade:0,light:0,sketch:false,w:1.4});g.fillStyle='rgba(40,28,34,.8)';g.beginPath();g.ellipse(27+s*20,-84,6,3.6,0,0,TAU);g.fill();}
  shape([[16,-26],[27,-30],[38,-26],[27,-18]],{fill:'#c8312b',hatch:false,sketch:false,w:1.2,shade:0});
  for(const l of legs){leg1(l,-1);}
  shape([[-34,26],[0,12],[34,26],[40,58],[20,84],[-20,84],[-40,58]],{fill:['#5e3a70','#24122e'],w:2.6});
  for(const e of[[-18,44,5],[18,44,5],[-7,36,3.4],[7,36,3.4],[-26,58,2.6],[26,58,2.6]]){glow(e[0],e[1],e[2]*3,'255,60,90',1,'source-over');g.fillStyle='#ffe0e0';g.beginPath();g.arc(e[0],e[1],e[2]*0.55,0,TAU);g.fill();}
  for(const s of[-1,1])shape([[s*6,78],[s*16,80],[s*12,106,1],[s*3,90]],{fill:['#f4ecd8','#a89a80'],hatch:false,w:1.4});
}

const BEST=[
 {n:'Lampion',f:lampion,hp:300,gy:160,r:0.6,dark:0,atk:'crache trois braises claires en éventail,\npuis s’approche en flottant.',notes:[['gueule de papier déchiré',-120,-128,-40,20],['langue de flamme',70,140,34,118]]},
 {n:'Feu-renard',f:renard,hp:300,gy:152,r:0.8,dark:0,atk:'tourne autour du héros et sème\ndes feux follets en spirale.',notes:[['trois queues = trois salves',20,-180,84,-120],['grelot : on l’entend venir',-170,60,-84,16]]},
 {n:'Sonneur',f:sonneur,hp:346,gy:154,r:1.5,dark:0,atk:'frappe sa cloche : des anneaux de tirs\nclairs s’élargissent autour de lui.',notes:[['la cloche EST sa tête',-170,-130,-62,-110],['lent, très résistant',70,168,60,140]]},
 {n:'Masque pâle',f:masque,hp:300,gy:170,r:0.9,dark:0,atk:'pointe du doigt, trait de visée,\npuis rayon fin qui balaie.',notes:[['mains détachées',-180,-20,-128,26],['fissure : point faible',110,-150,40,-110]]},
 {n:'Rampant',f:rampant,hp:230,gy:152,r:0.55,dark:1,atk:'arrive en meute, bondit au contact ;\néclate en six tirs sombres.',notes:[['toujours par cinq ou six',-10,-130,10,-60],['quatre yeux, zéro pitié',-190,80,-150,-10]]},
 {n:'Corbac',f:corbac,hp:330,gy:156,r:1.15,dark:1,atk:'garde ses distances, lance trois\nlames-plumes visées, puis se déplace.',notes:[['bec d’os',110,-150,70,-110],['cape = ailes repliées',112,60,96,24]]},
 {n:'Ogre de suie',f:ogre,hp:340,gy:152,r:1.9,dark:1,atk:'charge, abat sa massue : onde de choc\net gerbe de tirs sombres au sol.',notes:[['fissures de braise',-176,-60,-70,-70],['massue cloutée',40,-176,104,-150]]},
 {n:'Tisseuse',f:tisseuse,hp:300,gy:150,r:1.3,dark:1,atk:'tend des fils de tirs sombres entre\ndeux murs : il faut passer en Ombre.',notes:[['faux visage peint sur le dos',-180,-150,-10,-96],['descend du plafond',96,-166,30,-160]]},
];

function plancheUn(){
  seed(77);paper();
  note('Kagé',34,58,{size:54,rot:-0.02});note('carnet de recherche — bestiaire 1/3',150,56,{size:30,rot:-0.012});
  brushLine(32,68,560,64,'#c8312b',6);
  label('DÉMONS ET ESPRITS ORDINAIRES',590,44,{size:25,color:'#3a2c24'});
  note('huit propositions — entoure celles que tu gardes',590,70,{size:21,color:'#5a4638'});
  bullet(1040,36,9,false);note('tir CLAIR : traverse le héros en état Jour',1058,43,{size:21,rot:0});
  bullet(1040,64,9,true);note('tir SOMBRE : traverse le héros en état Ombre',1058,71,{size:21,rot:0});
  BEST.forEach((b,i)=>{const c=i%4,r=(i/4)|0,x0=20+c*394,y0=90+r*446;seed(1000+i*37);
    const cx=x0+166,cy=y0+212;
    if(b.dark)wash(cx,cy,150,150,['#f1a85c','#e98562','#f6cf8a','#e7b06a'],{a:.36});else wash(cx,cy,152,152,['#2a2452','#3d2c66','#1c2c52','#32265a'],{a:.52,n:6});
    // ombre au sol
    soft(cx,cy+150,120,14,'20,10,25',.5);
    const s=Math.min(0.97,300/b.hp);
    at(cx,cy+(150-b.gy+ (b.hp>310?10:0))*s,s,()=>{b.f();});
    // titre
    g.save();g.fillStyle=b.dark?'#2a1838':'#c8922a';g.beginPath();g.arc(x0+24,y0+22,17,0,TAU);g.fill();g.restore();
    label(String(i+1),x0+24,y0+30,{size:24,color:'#fff8e8',align:'center'});
    label(b.n.toUpperCase(),x0+50,y0+31,{size:26,color:'#2a1e18'});
    const tw=(()=>{g.save();g.font='bold 26px "Fira Sans Condensed"';const w=g.measureText(b.n.toUpperCase()).width;g.restore();return w;})();
    bullet(x0+66+tw,y0+22,7,!!b.dark);note(b.dark?'sombre':'clair',x0+80+tw,y0+29,{size:20,rot:0,color:b.dark?'#5a2a7a':'#9a6a10'});
    for(const nt of b.notes){const nx=cx+nt[1]*s,ny=cy+nt[2]*s;const lx=Math.max(x0+4,Math.min(x0+250,nx-40));const ly=Math.max(y0+56,ny);
      note(nt[0],lx,ly,{size:18,color:'#2c1c14',halo:'rgba(240,228,200,.78)'});
      const tx=cx+nt[3]*s,ty=cy+nt[4]*s;const sx=lx+60,sy=ly+(ty>ly?6:-16);if(Math.hypot(tx-sx,ty-sy)>26)arrow(sx,sy,tx,ty,0.18,{color:'#2c1c14'});}
    // échelle
    const hh=44,mx=x0+322,my=y0+372;const k=b.r*hh/b.hp;
    scaleMark(mx,my,hh,b.r,()=>{seed(500+i);at(mx+26+b.r*hh*0.42,my,k,()=>{g.translate(0,-b.gy+(b.gy>155?-30:0));b.f();});},'héros / ×'+String(b.r).replace('.',','));
    seed(2000+i);
    note('Attaque : '+b.atk,x0+8,y0+404,{size:19.5,rot:0,color:'#241a14'});
    if(c<3){g.save();g.strokeStyle='rgba(90,60,40,.22)';g.setLineDash([3,7]);g.beginPath();g.moveTo(x0+389,y0+10);g.lineTo(x0+389,y0+430);g.stroke();g.restore();}
  });
  finish();
}
plancheUn();
